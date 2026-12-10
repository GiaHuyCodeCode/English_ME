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
