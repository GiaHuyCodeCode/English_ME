// A hero's ultimate at a star: ★1 is its base ultimate; ★2/★3/★4 play the canon move of that form (its name) staged by the
// hero's theme (ulti-themes) in the form's colours, so each level's ultimate looks and reads differently.
import { HERO_ARCS } from '../../../../lib/hero-arcs';
import { ULTI_THEMES, type UltiTheme } from '../../../../lib/ulti-themes';
import { evolutionStage } from '../hero-evolution';
import { HERO_IDENTITY } from './index';
import { HEAVY_IMPACT_HEROES, directorOfCast, stagePhases, stagingOfCast, type UltiCast } from './stagings';
import type { HeroIdentity } from './types';

/** The pilot heroes' themes (everyone else takes theirs from their arc). */
const PILOT_THEME: Readonly<Record<string, UltiTheme>> = { rubber_captain: 'cosmic', solo_monarch: 'dark', nine_tails: 'light' };

const cache = new Map<string, HeroIdentity['ulti']>();

export function heroUltiAt(id: string, form: number): HeroIdentity['ulti'] | undefined {
  const base = HERO_IDENTITY[id]?.ulti;
  if (!base || form < 2) return base;
  const tier = Math.min(4, form) as 2 | 3 | 4;
  const key = id + ':' + tier;
  const hit = cache.get(key);
  if (hit) return hit;
  const theme = HERO_ARCS[id]?.theme ?? PILOT_THEME[id];
  const name = evolutionStage(id, tier)?.ulti;
  if (!theme || !name) return base;
  const cast: UltiCast = ULTI_THEMES[theme][tier];
  const ulti = {
    name,
    staging: stagingOfCast(cast[0]),
    director: directorOfCast(cast[0]),
    phases: stagePhases(cast, HEAVY_IMPACT_HEROES.has(id)),
  };
  cache.set(key, ulti);
  return ulti;
}
