// The cinematic moments of a battle and the scripts that play them. The scene asks `cinematicFor` once per moment: a
// null answer means "play the fight as it is", which is what simple and normal always get.
import type { BattleProfile } from './battle-mode';
import { adaptScript, type CinematicScript, type Shot } from './cinematic-director';
import { BOSS_ARCHETYPES, type BossArchetypeId } from './boss-stages';

export type CinematicMoment = 'bossIntro' | 'ulti' | 'phaseTwo';

export interface MomentContext {
  warriorId?: string | null;
  bossId?: string | null;
  keyboardOpen: boolean;
  reducedMotion: boolean;
}

const FEATURE: Record<CinematicMoment, keyof Pick<BattleProfile, 'bossIntro' | 'ultiCutaway' | 'stagingExtras'>> = {
  bossIntro: 'bossIntro',
  ulti: 'ultiCutaway',
  phaseTwo: 'stagingExtras',
};

const WHITEOUT_MS = 250;

/** The boss's entrance: its area, the boss dropping in, its name, then a flash that hides the cut to the fight. */
export function bossIntroScript(bossId: BossArchetypeId | string): CinematicScript {
  const boss = BOSS_ARCHETYPES[bossId as BossArchetypeId] ?? BOSS_ARCHETYPES.spectral_lich;
  const wheel = { type: 'sunwheel', spin: 0.08, color: boss.color } as const;
  const shots: Shot[] = [
    { kind: 'cutaway', ms: 650, costMs: 0, enter: 'tintFade', sfx: 'intro',
      palette: { from: ['#0b0714'], to: [boss.color], at: 0.6 },
      layers: [wheel, { type: 'marquee', text: boss.area }] },
    { kind: 'cutaway', ms: 800, costMs: 0, layers: [wheel, { type: 'boss', id: boss.id, drop: true, ripple: true }] },
    { kind: 'cutaway', ms: 700, costMs: 0, layers: [wheel, { type: 'boss', id: boss.id, drop: false, ripple: false }, { type: 'marquee', text: boss.name }] },
    { kind: 'transition', ms: WHITEOUT_MS, costMs: 0, enter: 'whiteout', exit: 'whiteout' },
  ];
  return { id: 'bossIntro:' + boss.id, shots, skippable: true };
}

// Filled in as each moment is built (boss intro, ulti cut-away, phase two).
const BUILDERS: Partial<Record<CinematicMoment, (ctx: MomentContext) => CinematicScript | null>> = {
  bossIntro: (ctx) => (ctx.bossId ? bossIntroScript(ctx.bossId) : null),
};

export function cinematicFor(profile: BattleProfile, moment: CinematicMoment, ctx: MomentContext): CinematicScript | null {
  if (!profile[FEATURE[moment]]) return null;
  const script = BUILDERS[moment]?.(ctx) ?? null;
  return script ? adaptScript(script, ctx) : null;
}
