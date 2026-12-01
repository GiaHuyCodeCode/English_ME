export type BossArchetypeId = 'spectral_lich' | 'magma_demon' | 'crimson_juggernaut';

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
    name: 'Hồn Ma Pháp Sư',
    area: 'Tháp Linh Hồn',
    armor: 'Áo Choàng Linh Hỏa',
    color: '#38bdf8',
    glow: '#67e8f9',
  },
  magma_demon: {
    id: 'magma_demon',
    name: 'Ác Quỷ Dung Nham',
    area: 'Lò Hắc Ám',
    armor: 'Giáp Hỏa Ngục',
    color: '#f97316',
    glow: '#fde047',
  },
  crimson_juggernaut: {
    id: 'crimson_juggernaut',
    name: 'Chiến Giáp Huyết Thạch',
    area: 'Pháo Đài Obsidian',
    armor: 'Đại Khiên Huyết Rune',
    color: '#ef4444',
    glow: '#fca5a5',
  },
};

export const BOSS_STAGES: readonly BossStageDef[] = [
  BOSS_ARCHETYPES.spectral_lich,
  BOSS_ARCHETYPES.magma_demon,
  BOSS_ARCHETYPES.crimson_juggernaut,
];

export const DEFAULT_BOSS_ORDER: readonly BossArchetypeId[] = [
  'spectral_lich',
  'magma_demon',
  'crimson_juggernaut',
];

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
  return pool;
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
