// What each boss move looks like: pixelfx effects played by the worker, timed on the exchange's progress.
import type { PixelFxId } from './pixel-fx-catalog';
import type { FxCue } from './hero-identity/types';
import type { BossArchetypeId } from './boss-stages';
import { bossUltimateFor, selectBossSkill, type BossSkillId, type BossUltimateId } from './combat-engine';

export type BossCue = FxCue & { start: number };

/** Boss effects face left, towards the hero. `at: 'boss'` is the target (the hero), `at: 'hero'` the caster. */
const at = (fx: PixelFxId, start: number, where: NonNullable<FxCue['at']> = 'boss', more: Partial<FxCue> = {}): BossCue =>
  ({ fx, start, at: where, flip: true, fit: 0.45, ...more });
/** Flies from the boss to the hero, landing on the first blow. */
const shot = (fx: PixelFxId, start = 0.28, more: Partial<FxCue> = {}) => at(fx, start, 'boss', { travel: true, fit: 0.25, ...more });

export const BOSS_MOVE_CUES: Record<BossSkillId, BossCue[]> = {
  soulReap: [at('scytheReap', 0.32)],
  azurePhantomBolt: [shot('chainLightning')],
  necroticNova: [at('necroSkulls', 0.3)],
  magmaClaw: [shot('flamethrower')],
  infernoManeRoar: [shot('fireBreath')],
  volcanicEruption: [at('flamePillar', 0.34, 'floor')],
  shieldRam: [at('hammerSmash', 0.34)],
  runeGauntletSmash: [at('groundSlam', 0.34, 'floor')],
  crimsonOverdrive: [shot('boulder')],
  shadowLegion: [at('summonRise', 0.3, 'floor')],
  shadowExchange: [at('doubleSlash', 0.34)],
  rulerAuthority: [at('graspingHands', 0.32, 'floor')],
  curseCleave: [at('clawSwipe', 0.34)],
  dismantleGrid: [at('daggerFlurry', 0.34)],
  flameArrow: [shot('fireball')],
  moonCrescent: [at('swordSlash', 0.34)],
  moonDragonTail: [at('doubleSlash', 0.34)],
  crescentFlurry: [shot('energyDisc')],
  antRush: [at('clawSwipe', 0.34)],
  clawFrenzy: [shot('acidSplash')],
  royalRoar: [at('poisonCloud', 0.3)],
  dragonThunder: [shot('chainLightning')],
  thunderBagua: [at('hammerSmash', 0.34)],
  dragonTwister: [at('tornado', 0.3)],
};

export const BOSS_ULTI_CUES: Record<BossUltimateId, { p1: BossCue[]; p2: BossCue[] }> = {
  deathKnell: {
    p1: [at('timeStop', 0.25, 'screen'), at('soulDrain', 0.45), at('graspingHands', 0.65, 'floor', { fit: 0.7 })],
    p2: [at('eclipse', 0.2, 'screen', { fit: 1.4 }), at('necroSkulls', 0.45), at('darkExplosion', 0.76, 'boss', { fit: 0.7 })],
  },
  meteorVolcano: {
    p1: [at('meteor', 0.35, 'floor', { dx: -14 }), at('meteor', 0.5, 'floor', { dx: 16 }), at('smallExplosion', 0.78)],
    p2: [at('meteor', 0.3, 'floor', { dx: -24 }), at('meteor', 0.42, 'floor', { dx: 22 }), at('fireTornado', 0.55, 'floor'), at('bigExplosion', 0.8, 'boss', { fit: 0.7 })],
  },
  titanFall: {
    p1: [at('lightningStrike', 0.28, 'hero'), at('groundSlam', 0.5, 'floor')],
    p2: [at('earthSpike', 0.4, 'floor', { dx: 20 }), at('earthSpike', 0.52, 'floor'), at('earthSpike', 0.62, 'floor', { dx: -20 }), at('nuke', 0.8, 'floor', { fit: 0.7 })],
  },
  ariseLegion: {
    p1: [at('spawnPortal', 0.2, 'hero'), at('summonRise', 0.4, 'floor', { dx: 28 }), at('summonRise', 0.52, 'floor'), at('darkExplosion', 0.78)],
    p2: [at('blackHole', 0.2, 'screen', { fit: 1.3 }), at('shadowFlames', 0.5, 'floor'), at('darkExplosion', 0.78, 'boss', { fit: 0.7 })],
  },
  malevolentShrine: {
    p1: [at('hexSigil', 0.2, 'floor', { fit: 1.2 }), at('spinSlash', 0.48), at('spinSlash', 0.66), at('slashWipe', 0.8, 'screen')],
    p2: [at('eclipse', 0.2, 'screen', { fit: 1.4 }), at('flamePillar', 0.55, 'floor'), at('bigExplosion', 0.8, 'boss', { fit: 0.7 })],
  },
  moonbowCascade: {
    p1: [shot('energyDisc', 0.35, { dy: -10 }), shot('energyDisc', 0.46), shot('energyDisc', 0.57, { dy: 10 }), at('spinSlash', 0.68), at('iceShatter', 0.8)],
    p2: [at('eclipse', 0.2, 'screen', { fit: 1.4 }), at('slashWipe', 0.6, 'screen'), at('darkExplosion', 0.78, 'boss', { fit: 0.7 })],
  },
  swarmApocalypse: {
    p1: [at('sporeBurst', 0.3), at('clawSwipe', 0.48), at('clawSwipe', 0.62, 'boss', { dy: 8 }), at('groundSlam', 0.76, 'floor')],
    p2: [at('poisonCloud', 0.2, 'boss', { fit: 1.4 }), at('acidSplash', 0.55), at('plasmaExplosion', 0.8, 'boss', { fit: 0.7 })],
  },
  boroBreath: {
    p1: [shot('fireBreath', 0.32, { fit: 0.8 }), at('lightningStrike', 0.55), at('flamePillar', 0.75, 'floor')],
    p2: [at('stormCloud', 0.2, 'screen', { fit: 1.4 }), at('fireTornado', 0.5, 'floor'), at('bigExplosion', 0.8, 'boss', { fit: 0.7 })],
  },
};

/** Every effect one boss's moves and ultimate can spawn. */
export function bossCueIds(boss: BossArchetypeId): PixelFxId[] {
  const ulti = BOSS_ULTI_CUES[bossUltimateFor(boss)];
  const cues = [0, 1, 2].flatMap((i) => BOSS_MOVE_CUES[selectBossSkill(boss, i)]).concat(ulti.p1, ulti.p2);
  return Array.from(new Set(cues.map((c) => c.fx)));
}
