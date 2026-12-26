import type { PixelFxId } from '../pixel-fx-catalog';
// A hero's ultimate at a star: ★1 is its base ultimate; ★2/★3/★4 play the canon move of that form (its name) staged by the
// hero's theme (ulti-themes) in the form's colours, so each level's ultimate looks and reads differently.
import { HERO_ARCS } from '../../../../lib/hero-arcs';
import { ULTI_THEMES, type UltiTheme } from '../../../../lib/ulti-themes';
import { evolutionStage } from '../hero-evolution';
import { HERO_IDENTITY } from './index';
import { CASTS_A } from './ulti-casts-a';
import { CASTS_B } from './ulti-casts-b';
import { CASTS_C } from './ulti-casts-c';
import { HEAVY_IMPACT_HEROES, directorOfCast, stagePhases, stagingOfCast, type UltiCast } from './stagings';
import type { FxCue, HeroIdentity } from './types';
import { withAftershock } from './ulti-aftershock';

/** The pilot heroes' themes (everyone else takes theirs from their arc). */
const PILOT_THEME: Readonly<Record<string, UltiTheme>> = { rubber_captain: 'cosmic', solo_monarch: 'dark', nine_tails: 'light' };

/** The elements each theme mixes with in its heroes' later forms; which one a hero takes is fixed by its id, so heroes of one theme still differ. */
const MIX: Readonly<Record<UltiTheme, readonly [UltiTheme, UltiTheme]>> = {
  fire: ['volt', 'light'], ice: ['water', 'wind'], volt: ['wind', 'arcane'], wind: ['nature', 'water'], water: ['ice', 'nature'],
  earth: ['fire', 'nature'], light: ['fire', 'cosmic'], dark: ['blood', 'arcane'], blood: ['dark', 'fire'], arcane: ['cosmic', 'light'],
  cosmic: ['arcane', 'time'], nature: ['earth', 'wind'], time: ['cosmic', 'arcane'], tech: ['volt', 'arcane'],
};
function pick(id: string, theme: UltiTheme): UltiTheme {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return MIX[theme][h % 2];
}

/** One of Jinwoo's own pictures as a beat of his ultimate: behind the boss as the opening, or on it. */
const own = (dance: string, back = false): FxCue => ({ fx: 'soloMonarchStrike', opts: { dance }, at: 'boss', ...(back ? { layer: 'back' } : { motion: 'static' }) });

/** Every hero's ultimates are staged by hand, move by move (ulti-casts-a / -b); Jinwoo's, a pilot, sits here. */
const HAND_STAGED: Readonly<Record<string, Partial<Record<2 | 3 | 4, UltiCast>>>> = {
  ...Object.fromEntries(Object.entries({ ...CASTS_A, ...CASTS_B, ...CASTS_C }).map(([id, casts]) => [id, { 2: casts[0], 3: casts[1], 4: casts[2] }])),
  // Jinwoo: Shadow Exchange → Shadow Army → Monarch's Domain
  solo_monarch: {
    2: ['D09_SPEED_BLITZ', own('swap', true), own('authority'), { fx: 'soloMonarchStar2' }],
    3: ['D04_CRITTER_SWARM', own('authority', true), own('swap'), { fx: 'soloMonarchStar3' }],
    4: ['D01_DOMAIN_OVERRIDE', own('swap', true), own('authority'), { fx: 'soloMonarchStar4' }],
  },
};

const cache = new Map<string, HeroIdentity['ulti']>();

/** Heroes whose ultimate fills the pause after its first blow with a picture of their own (the `omen` dance). */
const OMEN_HEROES = new Set('byakugan_princess red_diva crimson_explosion titania_knight lycoris_ace electro_archon jade_lightning railgun_ace crimson_archer scarf_sentinel bamboo_demon control_devil starlight_idol zenin_blade blood_fiend'.split(' '));
const opened = new Map<string, HeroIdentity['ulti']>();
export function heroUltiAt(id: string, form: number): HeroIdentity['ulti'] | undefined {
  const ulti = stagedUltiAt(id, form);
  if (!ulti || !OMEN_HEROES.has(id)) return ulti;
  const key = id + ':' + form;
  let hit = opened.get(key);
  if (!hit) {
    const fx = (id.replace(/_(\w)/g, (_, ch: string) => ch.toUpperCase()) + 'Strike') as PixelFxId;
    const omen = { fx, start: 0.22, at: 'boss' as const, opts: { dance: 'omen' } };
    hit = { ...ulti, phases: [...ulti.phases, omen].sort((a, b) => a.start - b.start) };
    opened.set(key, hit);
  }
  return hit;
}

function stagedUltiAt(id: string, form: number): HeroIdentity['ulti'] | undefined {
  const base = HERO_IDENTITY[id]?.ulti;
  if (!base || form < 2) return base;
  const tier = Math.min(4, form) as 2 | 3 | 4;
  const key = id + ':' + tier;
  const hit = cache.get(key);
  if (hit) return hit;
  const theme = HERO_ARCS[id]?.theme ?? PILOT_THEME[id];
  const name = evolutionStage(id, tier)?.ulti;
  if (!theme || !name) return base;
  // ★2 plays the pure element; ★3 brings in a second element's payoff; ★4 also takes that element's opening.
  const staged = HAND_STAGED[id]?.[tier];
  const own = ULTI_THEMES[theme][tier];
  const mix = ULTI_THEMES[pick(id, theme)][tier];
  const cast: UltiCast = staged ?? (tier === 2 ? own : tier === 3 ? [own[0], own[1], mix[2], own[3]] : [own[0], mix[1], own[2], mix[3]]);
  const ulti = {
    name,
    staging: stagingOfCast(cast[0]),
    director: directorOfCast(cast[0]),
    phases: withAftershock(id, tier, stagePhases(cast, HEAVY_IMPACT_HEROES.has(id))),
  };
  cache.set(key, ulti);
  return ulti;
}
