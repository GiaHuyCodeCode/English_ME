// A hero's ultimate at a star: ★1 is its base ultimate; ★2/★3/★4 play the canon move of that form (its name) staged by the
// hero's theme (ulti-themes) in the form's colours, so each level's ultimate looks and reads differently.
import { HERO_ARCS } from '../../../../lib/hero-arcs';
import { ULTI_THEMES, type UltiTheme } from '../../../../lib/ulti-themes';
import { evolutionStage } from '../hero-evolution';
import { HERO_IDENTITY } from './index';
import { HEAVY_IMPACT_HEROES, directorOfCast, stagePhases, stagingOfCast, type UltiCast } from './stagings';
import type { FxCue, HeroIdentity } from './types';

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

const back = (fx: FxCue['fx'], at: FxCue['at'] = 'screen'): FxCue => ({ fx, layer: 'back', at });
const on = (fx: FxCue['fx'], o: Omit<FxCue, 'fx'> = {}): FxCue => ({ fx, ...o });

/** Flagship heroes whose ultimates are staged by hand, move by move, instead of by element. */
const HAND_STAGED: Readonly<Record<string, Partial<Record<2 | 3 | 4, UltiCast>>>> = {
  // Gojo: Blue (pull) → Hollow Purple (erase) → Domain Expansion
  infinity_sorcerer: {
    2: ['D05_BEAM_OVERDRIVE', back('blackHole', 'hero'), on('implosion', { at: 'boss' }), on('voidOrb')],
    3: ['D02_DUAL_ELEMENT', back('hexSigil', 'floor'), on('voidOrb', { at: 'hero' }), on('darkExplosion')],
    4: ['D01_DOMAIN_OVERRIDE', back('blackHole', 'mid'), on('starIris', { at: 'screen' }), on('eclipse', { at: 'screen' })],
  },
  // Goku: Super Saiyan blast → Super Saiyan 3 lightning storm → Ultra Instinct
  sun_saiyan: {
    2: ['D05_BEAM_OVERDRIVE', back('chargeUp', 'hero'), on('flamethrower', { at: 'hero' }), on('sunburst')],
    3: ['D02_DUAL_ELEMENT', back('storm'), on('chainLightning', { at: 'hero' }), on('lightningStrike')],
    4: ['D10_THEATRICAL_FINALE', back('godRays'), on('slashWipe', { at: 'screen' }), on('sunburst')],
  },
  // Jinwoo: Shadow Exchange → Shadow Army → Monarch's Domain
  solo_monarch: {
    2: ['D09_SPEED_BLITZ', back('shadowFlames', 'hero'), on('slashWipe', { at: 'screen' }), on('darkExplosion')],
    3: ['D02_DUAL_ELEMENT', back('hexSigil', 'floor'), on('curse', { at: 'boss', actorProxy: 'boss' }), on('voidOrb')],
    4: ['D01_DOMAIN_OVERRIDE', back('eclipse'), on('shatterWipe', { at: 'screen' }), on('blackHole', { at: 'boss' })],
  },
  // Luffy: Gear Second barrage → Gear Fourth Kong Gun → Gear Fifth: Dawn
  rubber_captain: {
    2: ['D09_SPEED_BLITZ', back('wisp', 'hero'), on('slashWipe', { at: 'screen' }), on('thunderclap', { actorProxy: 'boss' })],
    3: ['D07_COLOSSAL_DROP', back('clouds'), on('groundSlam'), on('quake', { at: 'floor' })],
    4: ['D10_THEATRICAL_FINALE', back('godRays'), on('starIris', { at: 'screen' }), on('thunderclap', { actorProxy: 'boss' })],
  },
};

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
  // ★2 plays the pure element; ★3 brings in a second element's payoff; ★4 also takes that element's opening.
  const staged = HAND_STAGED[id]?.[tier];
  const own = ULTI_THEMES[theme][tier];
  const mix = ULTI_THEMES[pick(id, theme)][tier];
  const cast: UltiCast = staged ?? (tier === 2 ? own : tier === 3 ? [own[0], own[1], mix[2], own[3]] : [own[0], mix[1], own[2], mix[3]]);
  const ulti = {
    name,
    staging: stagingOfCast(cast[0]),
    director: directorOfCast(cast[0]),
    phases: stagePhases(cast, HEAVY_IMPACT_HEROES.has(id)),
  };
  cache.set(key, ulti);
  return ulti;
}
