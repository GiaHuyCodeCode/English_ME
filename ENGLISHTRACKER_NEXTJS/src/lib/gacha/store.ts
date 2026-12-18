import { BffRequestError } from '../api-client';
import { updateBootstrapCacheSnapshot } from '../bootstrap-cache';
import { resetLocalOnboarding } from '../onboarding/store';
import type { HeroGateSnapshot, UserSession } from '../types';
import {
  gachaApi,
  type BagKind,
  type GachaConfigView,
  type GachaState,
  type GiftResult,
  type OpenResult,
  type ScopeType,
} from './api';
import { DEFAULT_PLAY_STYLE, parsePlayStyle, serializePlayStyle, type PlayStyle } from './play-style';

const PLAY_STYLE_KEY = 'et-gacha-play-style';

export const EMPTY_GACHA_STATE: GachaState = {
  coins: 0,
  cards: [],
  pity: 0,
  pityScope: null,
  bagsToday: 0,
  dailyLimit: 5,
  starterLeft: 0,
  freeKhamPha: 0,
  freeThuong: 0,
  goal: { words: 0, target: 50, claimed: false, streak: 0 },
  shop: [],
  config: { factMode: 'BI', weeklySchool: null, animeEnabled: [] },
  playStyle: null,
  loginBag: false,
};

let state: GachaState = EMPTY_GACHA_STATE;
let heroGate: HeroGateSnapshot | null = null;
let coinBaseline: number | null = null;
let playStyle: PlayStyle | null = null;
const listeners = new Set<() => void>();

function readLocalPlayStyle(): PlayStyle | null {
  try {
    return parsePlayStyle(globalThis.localStorage?.getItem(PLAY_STYLE_KEY));
  } catch {
    return null;
  }
}

function emit() {
  listeners.forEach((l) => l());
}

/** For React's useSyncExternalStore. */
export function subscribeGacha(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getGachaState(): GachaState {
  return state;
}

export function getHeroGate(): HeroGateSnapshot | null {
  return heroGate;
}

function deriveHeroGate(next: GachaState): HeroGateSnapshot {
  const heroCount = Array.isArray(next.cards) ? next.cards.length : 0;
  const starterLeft = Number(next.starterLeft ?? 0);
  return {
    heroCount,
    starterLeft,
    gateRequired: heroCount === 0 || starterLeft > 0,
  };
}

export function applyBootstrapHeroGate(gate: HeroGateSnapshot | null | undefined): void {
  if (!gate) return;
  heroGate = {
    heroCount: Number(gate.heroCount ?? 0),
    starterLeft: Number(gate.starterLeft ?? 4),
    gateRequired: Boolean(gate.gateRequired),
  };
  emit();
}

export function markStarterCompletedLocal(): void {
  const heroCount = Math.max(heroGate?.heroCount ?? 0, Array.isArray(state.cards) ? state.cards.length : 0, 4);
  state = { ...state, starterLeft: 0 };
  heroGate = { heroCount, starterLeft: 0, gateRequired: false };
  emit();
  try {
    const raw = globalThis.localStorage?.getItem('et_session');
    const user = raw ? (JSON.parse(raw) as UserSession) : null;
    if (user) {
      void updateBootstrapCacheSnapshot(user, (prev) => ({
        ...prev,
        heroGate: { heroCount, starterLeft: 0, gateRequired: false },
      }));
    }
  } catch {}
}

/** Remembers the wallet when a battle starts, so the end screen can show what the battle paid. */
export function markCoinBaseline(): void {
  coinBaseline = state.coins;
}

export function coinsEarnedSince(): number {
  return coinBaseline === null ? 0 : Math.max(0, state.coins - coinBaseline);
}

/** Forgets everything held for the previous student (on logout or when another student signs in). */
export function resetGachaState(): void {
  state = EMPTY_GACHA_STATE;
  heroGate = null;
  coinBaseline = null;
  playStyle = null;
  unsettledKeys.clear();
  try { globalThis.localStorage?.removeItem(PLAY_STYLE_KEY); } catch {}
  resetLocalOnboarding();
  emit();
}

export function getPlayStyle(): PlayStyle {
  return playStyle ?? readLocalPlayStyle() ?? DEFAULT_PLAY_STYLE;
}

export function dismissLoginBag(): void {
  if (!state.loginBag) return;
  state = { ...state, loginBag: false };
  emit();
}

export async function refreshGachaState(): Promise<GachaState> {
  const next = await gachaApi.state();
  if (next) {
    // The server reports the daily bag once, on the visit that paid it: keep the notice until the student closes it.
    state = { ...next, loginBag: Boolean(next.loginBag || state.loginBag) };
    heroGate = deriveHeroGate(next);
    const server = parsePlayStyle(next.playStyle);
    if (server) {
      playStyle = server;
      try { globalThis.localStorage?.setItem(PLAY_STYLE_KEY, serializePlayStyle(server)); } catch {}
    }
    emit();
  }
  return state;
}

/** Applies the teacher's gacha settings that ride along with the bootstrap payload. */
export function applyBootstrapConfig(config: Partial<GachaConfigView> | null | undefined): void {
  if (!config) return;
  state = { ...state, config: { ...state.config, ...config } as GachaConfigView };
  emit();
}

export async function savePlayStyle(style: PlayStyle): Promise<void> {
  playStyle = style;
  const raw = serializePlayStyle(style);
  try { globalThis.localStorage?.setItem(PLAY_STYLE_KEY, raw); } catch {}
  state = { ...state, playStyle: raw };
  emit();
  await gachaApi.savePrefs(raw);
}

function newKey(): string {
  const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
  return c?.randomUUID ? c.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

/** Keys of openings whose outcome is unknown (network failure): a retry of the same bag reuses its key. */
const unsettledKeys = new Map<string, string>();

export interface BagRequest { kind: BagKind; scopeType: ScopeType; scopeId: string }

export async function openBag(req: BagRequest): Promise<OpenResult> {
  const slot = `${req.kind}|${req.scopeType}|${req.scopeId}`;
  const idempotencyKey = unsettledKeys.get(slot) ?? newKey();
  unsettledKeys.set(slot, idempotencyKey);
  try {
    const result = await gachaApi.open({ ...req, idempotencyKey });
    unsettledKeys.delete(slot);
    state = { ...state, coins: result.coinsAfter, pity: result.pityAfter, pityScope: `${req.scopeType}:${req.scopeId}`, bagsToday: state.bagsToday + 1 };
    emit();
    return result;
  } catch (err) {
    // A definitive answer from the server (4xx) settles the attempt; only network failures and 5xx leave it open.
    if (err instanceof BffRequestError && err.status < 500) unsettledKeys.delete(slot);
    throw err;
  }
}

/** The student presses "Nâng cấp": the hero goes up one star, and the wallet and cards are read again. */
export async function upgradeCard(heroId: string): Promise<{ heroId: string; star: number; mp: number }> {
  const card = await gachaApi.upgrade(heroId);
  await refreshGachaState().catch(() => {});
  return card;
}

export async function ackOpening(id: number): Promise<void> {
  await gachaApi.ack(id);
}

export function pendingOpenings(): Promise<OpenResult[]> {
  return gachaApi.pending();
}

export function giftCard(toStudentId: string, heroId: string): Promise<GiftResult> {
  return gachaApi.gift(toStudentId, heroId);
}
