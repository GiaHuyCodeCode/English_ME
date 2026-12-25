import { bffFetch } from '../api-client';
import type { CoinRates } from './coins-message';
import type { GachaFeed } from './feed-view';

export type BagKind = 'THUONG' | 'KHAM_PHA' | 'WAIFU';
export type ScopeType = 'SCHOOL' | 'ANIME' | 'ALL';

export interface GachaCard { heroId: string; star: number; mp: number }
export interface ShopEntry {
  scopeType: ScopeType;
  scopeId: string;
  size: number;
  owned: number;
  weekly: boolean;
  prices: Record<BagKind, number>;
}
export interface GachaConfigView { factMode: 'EN' | 'BI'; weeklySchool: string | null; animeEnabled: string[]; coins?: CoinRates }
export interface GachaState {
  coins: number;
  cards: GachaCard[];
  pity: number;
  pityScope: string | null;
  bagsToday: number;
  starterLeft: number;
  freeKhamPha: number;
  freeThuong: number;
  goal: { words: number; target: number; claimed: boolean; streak: number };
  shop: ShopEntry[];
  config: GachaConfigView;
  playStyle: string | null;
  /** True when this very visit paid the day's free Lữ Hành bag. */
  loginBag?: boolean;
}
export interface OpenRequest { kind: BagKind; scopeType: ScopeType; scopeId: string; idempotencyKey: string }
export interface OpenResult {
  openingId: number;
  heroId: string;
  isNew: boolean;
  mpGained: number;
  starBefore: number;
  starAfter: number;
  pityAfter: number;
  coinsAfter: number;
  legendary: boolean;
}
export interface GiftResult { heroId: string; recipientIsNew: boolean; recipientStar: number; giftsLeft: number }
export interface GachaConfig { animeEnabled: string[]; factMode: 'EN' | 'BI'; weeklySchool: string | null; coins: CoinRates }

const json = (body: unknown): RequestInit => ({ body: JSON.stringify(body) });

export const gachaApi = {
  state: () => bffFetch<GachaState>('/api/gacha/state'),
  starter: () => bffFetch<OpenResult[]>('/api/gacha/starter', { method: 'POST', ...json({}) }),
  open: (req: OpenRequest) => bffFetch<OpenResult>('/api/gacha/open', { method: 'POST', ...json(req) }),
  pending: () => bffFetch<OpenResult[]>('/api/gacha/openings/pending'),
  upgrade: (heroId: string) => bffFetch<GachaCard>(`/api/gacha/cards/${encodeURIComponent(heroId)}/upgrade`, { method: 'POST' }),
  ack: (id: number) => bffFetch<void>(`/api/gacha/openings/${id}/ack`, { method: 'POST' }),
  gift: (toStudentId: string, heroId: string) =>
    bffFetch<GiftResult>('/api/gacha/gift', { method: 'POST', ...json({ toStudentId, heroId }) }),
  savePrefs: (playStyle: string) =>
    bffFetch<void>('/api/gacha/prefs', { method: 'PUT', skipWhenOffline: true, ...json({ playStyle }) }),
  feed: () => bffFetch<GachaFeed>('/api/gacha/feed'),
  getConfig: () => bffFetch<GachaConfig>('/api/gamification/gacha-config'),
  putConfig: (config: GachaConfig) =>
    bffFetch<GachaConfig>('/api/gamification/gacha-config', { method: 'PUT', ...json(config) }),
  adminGrantCoins: (studentId: string, amount: number) =>
    bffFetch<{ coins: number }>('/api/gacha/admin/coins', { method: 'POST', ...json({ studentId, amount }) }),
  adminResetHeroes: (studentId: string) =>
    bffFetch<void>('/api/gacha/admin/reset', { method: 'POST', ...json({ studentId }) }),
};
