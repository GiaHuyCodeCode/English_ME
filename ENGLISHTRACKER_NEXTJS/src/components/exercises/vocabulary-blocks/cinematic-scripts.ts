// The cinematic moments of a battle and the scripts that play them. The scene asks `cinematicFor` once per moment: a
// null answer means "play the fight as it is", which is what simple and normal always get.
import type { BattleProfile } from './battle-mode';
import { adaptScript, type CinematicScript } from './cinematic-director';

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

// Filled in as each moment is built (boss intro, ulti cut-away, phase two).
const BUILDERS: Partial<Record<CinematicMoment, (ctx: MomentContext) => CinematicScript | null>> = {};

export function cinematicFor(profile: BattleProfile, moment: CinematicMoment, ctx: MomentContext): CinematicScript | null {
  if (!profile[FEATURE[moment]]) return null;
  const script = BUILDERS[moment]?.(ctx) ?? null;
  return script ? adaptScript(script, ctx) : null;
}
