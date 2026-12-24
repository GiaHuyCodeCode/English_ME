// Every hero's school, source character, named techniques, finisher and multi-phase ultimate.
import { SCHOOLS, type SchoolId } from '../hero-schools';
import type { HeroIdentity, HeroIdentityData } from './types';
import { directorOfCast, HEAVY_IMPACT_HEROES, stagePhases, stagingOfCast } from './stagings';
import { HERO_ULTI_CAST } from './ultimates';
import { BREATHING } from './breathing';
import { NINJA } from './ninja';
import { COSMO } from './cosmo';
import { PIRATE } from './pirate';
import { REAPER } from './reaper';
import { JUJUTSU } from './jujutsu';
import { MAGE } from './mage';
import { ALCHEMY } from './alchemy';
import { HERO } from './hero';
import { BRAWLER } from './brawler';
import { HUNTER } from './hunter';
import { SHADOW } from './shadow';
import { TOWER } from './tower';
import { MURIM } from './murim';
import { LEGEND } from './legend';
import { SCRIPT } from './script';
import { WAVE_E_A } from './wave-e-a';
import { WAVE_E_B } from './wave-e-b';

export type { FxCue, HeroIdentity, StarKit, TechniqueSpec, UltiPhase } from './types';
export type { StagingId, UltiDirectorId } from './stagings';

const DATA: Readonly<Record<string, HeroIdentityData>> = {
  ...BREATHING, ...NINJA, ...COSMO, ...PIRATE, ...REAPER, ...JUJUTSU, ...MAGE, ...ALCHEMY,
  ...HERO, ...BRAWLER, ...HUNTER, ...SHADOW, ...TOWER, ...MURIM, ...LEGEND, ...SCRIPT, ...WAVE_E_A, ...WAVE_E_B,
};

export const HERO_IDENTITY: Readonly<Record<string, HeroIdentity>> = Object.fromEntries(
  Object.entries(DATA).map(([id, hero]) => {
    const cast = HERO_ULTI_CAST[id];
    return [
      id,
      {
        ...hero,
        ulti: {
          name: hero.ulti.name,
          staging: stagingOfCast(cast[0]),
          director: directorOfCast(cast[0]),
          phases: stagePhases(cast, HEAVY_IMPACT_HEROES.has(id)),
        },
      },
    ];
  }),
);

export type HeroKit = Pick<HeroIdentity, 'techniques' | 'finisher'>;

const kits = new Map<string, HeroKit>();

/** The six techniques and the finisher a hero fights with at a star: each star's changes stack on the ones before. */
export function heroKitAt(id: string | null | undefined, form = 1): HeroKit | undefined {
  const base = id ? HERO_IDENTITY[id] : undefined;
  if (!base?.stars || form < 2) return base;
  const tier = Math.min(4, Math.floor(form));
  const key = id + ':' + tier;
  let kit = kits.get(key);
  if (!kit) {
    const techniques = [...base.techniques];
    for (const { slots, techniques: next } of base.stars.slice(0, tier - 1)) slots.forEach((slot, i) => { techniques[slot] = next[i]; });
    kit = { techniques, finisher: base.stars[tier - 2].finisher };
    kits.set(key, kit);
  }
  return kit;
}

/** The few schools allowed each exclusive move, so a signature stays recognisable. */
export const SCHOOL_MOVES: Readonly<Record<string, readonly SchoolId[]>> = {
  cloneRush: ['chakra'],
  spiralOrb: ['chakra'],
  chidoriLance: ['chakra'],
  kiBeam: ['ki'],
  tiaraDisc: ['stage'],
  meteorFist: ['ki'],
  dragonCoil: ['ki'],
  flowingDance: ['breathing'],
  flameTiger: ['breathing'],
  tripleTornado: ['pirate'],
  grappleSpin: ['berserker'],
  hollowOrb: ['domain'],
  shadowRise: ['clan'],
  earthSpikes: ['alchemy'],
  rocketPunch: ['machina'],
  godspeedBlink: ['nen'],
  cardStorm: ['nen'],
  chainLash: ['nen'],
  seriousPunch: ['onepunch'],
  glacierWall: ['academy'],
  plumBlossom: ['murim'],
  giantPalm: ['brawler'],
  chronoSlash: ['domain'],
};

export function schoolOf(warriorId?: string | null): SchoolId | null {
  return (warriorId && HERO_IDENTITY[warriorId]?.school) || null;
}

/** Animation slow-down for a hero (1 = original speed); unknown heroes keep the original tempo. */
export function heroTempo(warriorId?: string | null): number {
  const school = schoolOf(warriorId);
  return school ? SCHOOLS[school].tempo : 1;
}
