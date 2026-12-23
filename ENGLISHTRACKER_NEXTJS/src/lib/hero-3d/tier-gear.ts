import type { WarriorArchetypeId } from '@/components/exercises/vocabulary-blocks/combat-engine';
import { CANON_TIER_OVERRIDES, type CanonTierOverride, type EvolutionTier } from './canon-overrides';
import { TIER_GEAR_A } from './tier-gear-a';
import { TIER_GEAR_B } from './tier-gear-b';
import { TIER_GEAR_C } from './tier-gear-c';
import { TIER_GEAR_D } from './tier-gear-d';
import { TIER_GEAR_E } from './tier-gear-e';
import { TIER_GEAR_F } from './tier-gear-f';
import { TIER_GEAR_G } from './tier-gear-g';
import { TIER_GEAR_H } from './tier-gear-h';
import { TIER_GEAR_I } from './tier-gear-i';
import { TIER_GEAR_J } from './tier-gear-j';
import { TIER_GEAR_K } from './tier-gear-k';

export type TierSheet = Partial<Record<WarriorArchetypeId, Record<EvolutionTier, CanonTierOverride>>>;

/**
 * Per-hero, per-tier costume sheets for all 100 heroes. Each hero lists ★1..★4 as the canon story goes
 * (Tanjiro: Water Breathing → Sun Breathing, Zoro: three swords → Asura …): hair, headgear, outfit kit,
 * back effect and weapon upgrade change at every level.
 * Hand-tuned entries in canon-overrides.ts win over these on any key they both set.
 */
export const TIER_GEAR: TierSheet = { ...TIER_GEAR_A, ...TIER_GEAR_B, ...TIER_GEAR_C, ...TIER_GEAR_D, ...TIER_GEAR_E, ...TIER_GEAR_F, ...TIER_GEAR_G, ...TIER_GEAR_H, ...TIER_GEAR_I, ...TIER_GEAR_J, ...TIER_GEAR_K };

export function resolveTierOverride(id: WarriorArchetypeId, tier: EvolutionTier): CanonTierOverride | undefined {
  const gear = TIER_GEAR[id]?.[tier];
  const canon = CANON_TIER_OVERRIDES[id]?.[tier];
  if (!gear) return canon;
  if (!canon) return gear;
  return { ...gear, ...canon };
}
