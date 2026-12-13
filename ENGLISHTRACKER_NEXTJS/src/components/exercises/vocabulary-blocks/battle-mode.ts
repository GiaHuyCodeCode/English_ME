// How much of the battle a student wants on screen, kept on the device. A mode maps to a profile (a set of switches)
// that the dictation block and the scene read, so there is one code path with different things turned on.
import { useSyncExternalStore } from 'react';
import { DEFAULT_PACING, heroSequenceDurationMs, type ExchangePacing } from './combat-engine';
import { ULTI_PEAK_BUDGET_MS } from './fx-budget';

export type BattleMode = 'simple' | 'normal' | 'cinematic';

export interface BattleProfile {
  /** Mount the battle scene at all (frame loop, effects worker, sprites). */
  arena: boolean;
  /** Keep the word on screen until the hero's whole exchange has played. */
  exchangeHold: boolean;
  /** Pause the lesson clock for the boss stage-clear ultimate. */
  stageClearPause: boolean;
  battleMusic: boolean;
  /** Cut-away that introduces a boss. */
  bossIntro: boolean;
  /** Cut-away before a milestone or finishing ultimate. */
  ultiCutaway: boolean;
  /** Letterbox, palette shift, parallax, phase-two cut-away, stingers. */
  stagingExtras: boolean;
  /** Most the effects worker may be asked for at once in an ultimate, ms. */
  fxBudgetMs: number;
  /** How long the hero's combos and ultimates are given to play (the scene and the word hold both read it). */
  pacing: ExchangePacing;
  /**
   * The next word waits for the scene to say the hero's exchange is over, with no deadline while the page is in view
   * (the fixed safety net only fires for a hidden tab, whose frames stop). Enter still skips.
   */
  waitForScene: boolean;
}

/**
 * Normal: ultimates get a quarter more time and up to 6.5 s, and one that floors the boss waits for it to get up, so a
 * long technique is not cut off by the next word.
 */
export const NORMAL_PACING: ExchangePacing = { combo: 1, ulti: 1.25, ultiMaxMs: 6500, bossGetUp: true };
/**
 * Cinematic: no cap. Combos play 30% slower and ultimates 60% slower, so every stance, blow and effect reads, and the
 * effects that were stacked into a few frames are spread out (the main source of dropped frames).
 */
export const CINEMATIC_PACING: ExchangePacing = { combo: 1.3, ulti: 1.6, ultiMaxMs: Infinity, bossGetUp: true };

const NORMAL: BattleProfile = {
  arena: true,
  exchangeHold: true,
  stageClearPause: true,
  battleMusic: true,
  bossIntro: false,
  ultiCutaway: false,
  stagingExtras: false,
  fxBudgetMs: ULTI_PEAK_BUDGET_MS,
  pacing: NORMAL_PACING,
  waitForScene: false,
};

export const BATTLE_PROFILES: Record<BattleMode, BattleProfile> = {
  simple: {
    arena: false,
    exchangeHold: false,
    stageClearPause: false,
    battleMusic: false,
    bossIntro: false,
    ultiCutaway: false,
    stagingExtras: false,
    fxBudgetMs: 0,
    pacing: DEFAULT_PACING,
    waitForScene: false,
  },
  normal: NORMAL,
  cinematic: { ...NORMAL, bossIntro: true, ultiCutaway: true, stagingExtras: true, pacing: CINEMATIC_PACING, waitForScene: true },
};

/** Simple mode: how long the right answer stays before the next word. */
export const SIMPLE_ADVANCE_MS = 600;

/**
 * How long the word stays after a right answer: simple moves on at once; normal waits for the exchange to play;
 * cinematic waits for it plus the cut-away (a profile without cut-aways ignores `cutawayMs`).
 */
export function exchangeHoldFor(
  profile: BattleProfile,
  params: Parameters<typeof heroSequenceDurationMs>[0] & { cutawayMs?: number },
): number {
  if (!profile.exchangeHold) return SIMPLE_ADVANCE_MS;
  const { cutawayMs = 0, ...exchange } = params;
  return heroSequenceDurationMs({ ...exchange, pacing: profile.pacing }) + (profile.ultiCutaway || profile.bossIntro ? cutawayMs : 0);
}

export const BATTLE_MODE_KEY = 'me_battle_mode';
const TAB_KEY = 'me_battle_mode_tab';

type Store = Pick<Storage, 'getItem' | 'setItem'> & Partial<Pick<Storage, 'removeItem'>>;

export function parseBattleMode(raw: string | null | undefined): BattleMode | null {
  return raw === 'simple' || raw === 'normal' || raw === 'cinematic' ? raw : null;
}

const safeGet = (store: Store | null | undefined, key: string): string | null => {
  try {
    return store?.getItem(key) ?? null;
  } catch {
    return null;
  }
};

const deviceStore = (kind: 'localStorage' | 'sessionStorage'): Store | null => {
  try {
    return typeof window === 'undefined' ? null : window[kind];
  } catch {
    return null;
  }
};

/**
 * The mode for this tab: `?mode=` (remembered for the tab) over what the student picked on this device, else normal.
 * Storages and the query are parameters so it can be tested; omitted, they come from the page.
 */
export function readBattleMode(
  storage: Store | null = deviceStore('localStorage'),
  search: string = typeof window === 'undefined' ? '' : window.location.search,
  tab: Store | null = deviceStore('sessionStorage'),
): BattleMode {
  const asked = parseBattleMode(new URLSearchParams(search).get('mode'));
  if (asked) {
    try {
      tab?.setItem(TAB_KEY, asked);
    } catch {
      return asked;
    }
    return asked;
  }
  return parseBattleMode(safeGet(tab, TAB_KEY)) ?? parseBattleMode(safeGet(storage, BATTLE_MODE_KEY)) ?? 'normal';
}

/** Remembers the student's pick for this device; their pick also clears a `?mode=` override for the tab. */
export function writeBattleMode(mode: BattleMode, storage: Store | null = deviceStore('localStorage'), tab: Store | null = deviceStore('sessionStorage')): void {
  try {
    storage?.setItem(BATTLE_MODE_KEY, mode);
  } catch {
    // storage blocked: the pick lasts for this page only
  }
  try {
    tab?.removeItem?.(TAB_KEY);
  } catch {
    // nothing to clear
  }
}

// One shared state, so the switch, the dictation block and the scene's frame guard all see the same mode.
export type BattleNotice = 'demoted' | 'suggestSimple' | null;
interface ModeState {
  mode: BattleMode;
  demoted: boolean;
  notice: BattleNotice;
}
let state: ModeState | null = null;
const listeners = new Set<() => void>();
let storageHooked = false;
const HINTED_KEY = 'me_battle_mode_hinted';
let hinted = false;

const current = (): ModeState => (state ??= { mode: readBattleMode(), demoted: false, notice: null });

export function getBattleState(): Readonly<ModeState> {
  return current();
}

function publish(next: ModeState) {
  state = next;
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!storageHooked && typeof window !== 'undefined') {
    storageHooked = true;
    window.addEventListener('storage', (e) => {
      if (e.key === BATTLE_MODE_KEY) publish({ ...current(), mode: readBattleMode(), demoted: false });
    });
  }
  return () => {
    listeners.delete(listener);
  };
}

/** The student's pick: remembered on this device, and it clears any demotion or notice. */
export function chooseBattleMode(mode: BattleMode): void {
  writeBattleMode(mode);
  publish({ mode, demoted: false, notice: null });
}

export function dismissBattleNotice(): void {
  const s = current();
  if (s.notice) publish({ ...s, notice: null });
}

/**
 * The scene's frame guard reports each exchange. A slow one in cinematic drops to normal until the page is reloaded
 * (the saved pick stays); in normal it offers simple, once ever on this device.
 */
export function reportFrameVerdict(verdict: 'ok' | 'demote'): void {
  if (verdict !== 'demote') return;
  const s = current();
  if (s.mode === 'cinematic' && !s.demoted) {
    publish({ ...s, demoted: true, notice: 'demoted' });
    return;
  }
  if (s.mode === 'simple' || hinted || s.notice) return;
  hinted = true;
  try {
    if (typeof window !== 'undefined') {
      if (window.localStorage.getItem(HINTED_KEY)) return;
      window.localStorage.setItem(HINTED_KEY, '1');
    }
  } catch {
    // storage blocked: offered once for this page
  }
  publish({ ...s, notice: 'suggestSimple' });
}

const SERVER: ModeState = { mode: 'normal', demoted: false, notice: null };

export function useBattleMode() {
  const s = useSyncExternalStore(subscribe, current, () => SERVER);
  const effectiveMode: BattleMode = s.demoted && s.mode === 'cinematic' ? 'normal' : s.mode;
  return {
    mode: s.mode,
    effectiveMode,
    profile: BATTLE_PROFILES[effectiveMode],
    setMode: chooseBattleMode,
    demoted: s.demoted && s.mode === 'cinematic',
    notice: s.notice,
    dismissNotice: dismissBattleNotice,
  };
}
