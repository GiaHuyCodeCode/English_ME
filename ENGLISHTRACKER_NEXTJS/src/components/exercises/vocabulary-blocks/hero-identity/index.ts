// Every hero's school, source character, named techniques, finisher and multi-phase ultimate.
import { SCHOOLS, type SchoolId } from '../hero-schools';
import type { HeroIdentity } from './types';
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

export type { FxCue, HeroIdentity, TechniqueSpec, UltiPhase } from './types';

export const HERO_IDENTITY: Readonly<Record<string, HeroIdentity>> = {
  ...BREATHING, ...NINJA, ...COSMO, ...PIRATE, ...REAPER, ...JUJUTSU, ...MAGE, ...ALCHEMY,
  ...HERO, ...BRAWLER, ...HUNTER, ...SHADOW, ...TOWER, ...MURIM, ...LEGEND, ...SCRIPT,
};

/** Which school may use each exclusive move. Every original owner sits in its move's school. */
export const SCHOOL_MOVES: Readonly<Record<string, SchoolId>> = {
  cloneRush: 'ninja', spiralOrb: 'ninja', chidoriLance: 'ninja',
  kiBeam: 'cosmo', tiaraDisc: 'cosmo', meteorFist: 'cosmo', dragonCoil: 'cosmo',
  flowingDance: 'breathing', flameTiger: 'breathing',
  tripleTornado: 'pirate',
  grappleSpin: 'legend',
  hollowOrb: 'jujutsu', shadowRise: 'jujutsu',
  earthSpikes: 'alchemy', rocketPunch: 'alchemy',
  godspeedBlink: 'hunter', cardStorm: 'hunter', chainLash: 'hunter',
  seriousPunch: 'hero', glacierWall: 'hero',
  plumBlossom: 'murim',
  giantPalm: 'brawler',
  chronoSlash: 'shadow',
};

export function schoolOf(warriorId?: string | null): SchoolId | null {
  return (warriorId && HERO_IDENTITY[warriorId]?.school) || null;
}

/** Animation slow-down for a hero (1 = original speed); unknown heroes keep the original tempo. */
export function heroTempo(warriorId?: string | null): number {
  const school = schoolOf(warriorId);
  return school ? SCHOOLS[school].tempo : 1;
}
