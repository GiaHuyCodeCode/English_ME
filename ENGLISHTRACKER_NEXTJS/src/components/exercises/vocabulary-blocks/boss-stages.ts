export type BossArchetypeId = 'spectral_lich' | 'magma_demon' | 'crimson_juggernaut' | 'shadow_monarch' | 'curse_king' | 'six_eyed_swordsman' | 'ant_emperor' | 'storm_dragon';

export interface BossStageDef {
  id: BossArchetypeId;
  name: string;
  area: string;
  armor: string;
  color: string;
  glow: string;
}

export const BOSS_ARCHETYPES: Record<BossArchetypeId, BossStageDef> = {
  spectral_lich: {
    id: 'spectral_lich',
    name: 'Ainz · Chúa Tể Xương',
    area: 'Tháp Linh Hồn',
    armor: 'Áo Choàng Linh Hỏa',
    color: '#38bdf8',
    glow: '#67e8f9',
  },
  magma_demon: {
    id: 'magma_demon',
    name: 'Akainu · Đô Đốc Dung Nham',
    area: 'Lò Hắc Ám',
    armor: 'Giáp Hỏa Ngục',
    color: '#f97316',
    glow: '#fde047',
  },
  crimson_juggernaut: {
    id: 'crimson_juggernaut',
    name: 'Reiner · Titan Thiết Giáp',
    area: 'Pháo Đài Obsidian',
    armor: 'Đại Khiên Huyết Rune',
    color: '#ef4444',
    glow: '#fca5a5',
  },
  shadow_monarch: { id: 'shadow_monarch', name: 'Ashborn · Quân Vương Bóng Tối', area: 'Cổng Bóng Đêm', armor: 'Áo Choàng Hắc Ảnh', color: '#a855f7', glow: '#e9d5ff' },
  curse_king: { id: 'curse_king', name: 'Sukuna · Vua Nguyền Ấn', area: 'Điện Huyết Chú', armor: 'Ấn Thuật Tứ Nhãn', color: '#f43f5e', glow: '#fda4af' },
  six_eyed_swordsman: { id: 'six_eyed_swordsman', name: 'Kokushibo · Kiếm Quỷ Lục Nhãn', area: 'Nguyệt Điện', armor: 'Giáp Trăng Máu', color: '#c084fc', glow: '#f0abfc' },
  ant_emperor: { id: 'ant_emperor', name: 'Beru · Hoàng Đế Kiến', area: 'Tổ Kiến Đen', armor: 'Giáp Cánh Hắc Trùng', color: '#84cc16', glow: '#d9f99d' },
  storm_dragon: { id: 'storm_dragon', name: 'Kaido · Long Vương Lôi', area: 'Thiên Không Lôi', armor: 'Vảy Rồng Lam', color: '#38bdf8', glow: '#fde047' },
};

export const DEFAULT_BOSS_ORDER: readonly BossArchetypeId[] = [
  'spectral_lich',
  'magma_demon',
  'crimson_juggernaut',
  'shadow_monarch',
  'curse_king',
  'six_eyed_swordsman',
  'ant_emperor',
  'storm_dragon',
];

export const BOSS_STAGES: readonly BossStageDef[] = DEFAULT_BOSS_ORDER.map((id) => BOSS_ARCHETYPES[id]);

export function bossStageSizes(total: number, stageCount: 1 | 3 = 3): number[] {
  if (!Number.isFinite(total) || total <= 0) return [];
  const safeTotal = Math.trunc(total);
  if (stageCount === 1) return [safeTotal];
  if (safeTotal < 3) return Array(safeTotal).fill(1);
  const base = Math.floor(safeTotal / 3);
  return [base, base, safeTotal - base * 2];
}

export function currentBossIndex(completed: number, sizes: readonly number[]): number {
  let end = 0;
  for (let index = 0; index < sizes.length; index++) {
    end += sizes[index];
    if (completed < end) return index;
  }
  return Math.max(0, sizes.length - 1);
}

export function rollRound1BossOrder(rng: () => number = Math.random): BossArchetypeId[] {
  const pool: BossArchetypeId[] = [...DEFAULT_BOSS_ORDER];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 3);
}

export function rollRevengeBoss(
  excludeId?: BossArchetypeId,
  rng: () => number = Math.random
): BossArchetypeId {
  const candidates = excludeId
    ? DEFAULT_BOSS_ORDER.filter((id) => id !== excludeId)
    : [...DEFAULT_BOSS_ORDER];
  const pool = candidates.length > 0 ? candidates : DEFAULT_BOSS_ORDER;
  const idx = Math.min(pool.length - 1, Math.max(0, Math.floor(rng() * pool.length)));
  return pool[idx];
}

export function getBossStageByOrder(
  order: readonly BossArchetypeId[] | undefined,
  index: number
): BossStageDef {
  const safeOrder = order && order.length > 0 ? order : DEFAULT_BOSS_ORDER;
  const safeIdx = Number.isFinite(index)
    ? ((Math.trunc(index) % safeOrder.length) + safeOrder.length) % safeOrder.length
    : 0;
  return BOSS_ARCHETYPES[safeOrder[safeIdx]] ?? BOSS_STAGES[0];
}
