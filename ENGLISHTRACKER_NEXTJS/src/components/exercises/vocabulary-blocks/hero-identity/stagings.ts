// The ten Ulti Director Archetypes (and legacy K1..K12 arena stage mappings). A director fixes the cinematic
// rhythm (when backdrop, transitions, and payoffs land); a hero's cast in ultimates.ts supplies the themed cues.
import { u, type FxCue, type UltiPhase } from './types';
import type { PixelFxId } from '../pixel-fx-catalog';
import { PFX_CONTACT } from '../pixel-fx-contact';

export type StagingId = 'K1' | 'K2' | 'K3' | 'K4' | 'K5' | 'K6' | 'K7' | 'K8' | 'K9' | 'K10' | 'K11' | 'K12';

export type UltiDirectorId =
  | 'D01_DOMAIN_OVERRIDE'
  | 'D02_DUAL_ELEMENT'
  | 'D03_IAIDO_DELAYED'
  | 'D04_CRITTER_SWARM'
  | 'D05_BEAM_OVERDRIVE'
  | 'D06_CHRONO_GLITCH'
  | 'D07_COLOSSAL_DROP'
  | 'D08_FORTRESS_COUNTER'
  | 'D09_SPEED_BLITZ'
  | 'D10_THEATRICAL_FINALE';

export interface UltiDirectorDef {
  staging: StagingId;
  payload: 'a' | 'b' | 'c';
  label: string;
}

export const ULTI_DIRECTORS: Readonly<Record<UltiDirectorId, UltiDirectorDef>> = {
  D01_DOMAIN_OVERRIDE: { staging: 'K2', payload: 'c', label: 'Domain Override' },
  D02_DUAL_ELEMENT: { staging: 'K8', payload: 'c', label: 'Dual-Element Convergence' },
  D03_IAIDO_DELAYED: { staging: 'K1', payload: 'c', label: 'Iaido Delayed Cut' },
  D04_CRITTER_SWARM: { staging: 'K5', payload: 'c', label: 'Critter / Summon Swarm' },
  D05_BEAM_OVERDRIVE: { staging: 'K4', payload: 'c', label: 'Beam Overdrive' },
  D06_CHRONO_GLITCH: { staging: 'K10', payload: 'c', label: 'Chrono / Glitch Freeze' },
  D07_COLOSSAL_DROP: { staging: 'K7', payload: 'c', label: 'Colossal Sky Drop' },
  D08_FORTRESS_COUNTER: { staging: 'K11', payload: 'c', label: 'Fortress / Tactical Counter' },
  D09_SPEED_BLITZ: { staging: 'K6', payload: 'c', label: 'Speed-Blitz Barrage' },
  D10_THEATRICAL_FINALE: { staging: 'K12', payload: 'c', label: 'Theatrical / Musical Finale' },
};

/** Reserved strictly for the 20 heavyweight ultimates so impactFrame keeps its cinematic punch. */
export const HEAVY_IMPACT_HEROES: ReadonlySet<string> = new Set([
  'caped_puncher',
  'sun_saiyan',
  'infinity_sorcerer',
  'abyss_king',
  'rubber_captain',
  'soul_swordsman',
  'shadow_atomic',
  'thunder_ronin',
  'sky_scout',
  'levelling_farmer',
  'murim_log',
  'solar_flux',
  'mecha_pilot',
  'solo_monarch',
  'iron_monk',
  'time_sage',
  'sun_breath',
  'black_clover',
  'crimson_moon',
  'azure_blade',
  'steel_vanguard',
  'saw_berserker',
]);

/** An effect of a cast: just its name, or a cue when it needs a nudge, its own palette or options. */
export type Part = PixelFxId | FxCue;

export type UltiCast = readonly [directorOrStaging: UltiDirectorId | StagingId, a: Part, b: Part, c: Part];

const STAGING_TO_DIRECTOR: Record<StagingId, UltiDirectorId> = {
  K1: 'D03_IAIDO_DELAYED',
  K2: 'D01_DOMAIN_OVERRIDE',
  K3: 'D02_DUAL_ELEMENT',
  K4: 'D05_BEAM_OVERDRIVE',
  K5: 'D04_CRITTER_SWARM',
  K6: 'D09_SPEED_BLITZ',
  K7: 'D07_COLOSSAL_DROP',
  K8: 'D02_DUAL_ELEMENT',
  K9: 'D05_BEAM_OVERDRIVE',
  K10: 'D06_CHRONO_GLITCH',
  K11: 'D08_FORTRESS_COUNTER',
  K12: 'D10_THEATRICAL_FINALE',
};

/** Which of a, b, c carries the payload: two heroes of one school sharing a director/staging must differ in it. */
export const STAGING_PAYLOAD: Record<StagingId | UltiDirectorId, 'a' | 'b' | 'c'> = {
  K1: 'c', K2: 'c', K3: 'b', K4: 'c', K5: 'b', K6: 'c', K7: 'b', K8: 'c', K9: 'b', K10: 'c', K11: 'c', K12: 'b',
  D01_DOMAIN_OVERRIDE: 'c',
  D02_DUAL_ELEMENT: 'c',
  D03_IAIDO_DELAYED: 'c',
  D04_CRITTER_SWARM: 'c',
  D05_BEAM_OVERDRIVE: 'c',
  D06_CHRONO_GLITCH: 'c',
  D07_COLOSSAL_DROP: 'c',
  D08_FORTRESS_COUNTER: 'c',
  D09_SPEED_BLITZ: 'c',
  D10_THEATRICAL_FINALE: 'c',
};

const at = (start: number, part: Part, o: Omit<UltiPhase, 'fx' | 'start'> = {}): UltiPhase => {
  const cue = typeof part === 'string' ? { fx: part } : part;
  const { fx, ...rest } = { ...o, ...cue };
  return u(start, fx, rest);
};

const flash = (start: number): UltiPhase => u(start, 'impactFrame');

const DIRECTOR_BUILDERS: Record<UltiDirectorId, (a: Part, b: Part, c: Part, heavyImpact: boolean) => UltiPhase[]> = {
  // 1. Domain Override: arena backdrop changes on back layer, wipe cuts in, domain judgement lands.
  D01_DOMAIN_OVERRIDE: (a, b, c, heavyImpact) => [
    at(0.04, a, { at: 'screen', layer: 'back', fit: 1.4 }),
    at(0.48, b, { at: 'screen', fit: 0.65 }),
    ...(heavyImpact ? [flash(0.66)] : []),
    at(0.68, c, { shake: heavyImpact ? 5 : 4 }),
  ],
  // 2. Dual-Element Convergence: opposing element gathers, converges at mid, combined burst lands.
  D02_DUAL_ELEMENT: (a, b, c, heavyImpact) => [
    at(0.04, a, { at: 'hero', layer: 'back', fit: 1.35 }),
    at(0.46, b, { at: 'mid', fit: 0.68 }),
    ...(heavyImpact ? [flash(0.66)] : []),
    at(0.68, c, { shake: heavyImpact ? 6 : 5 }),
  ],
  // 3. Iaido Delayed Cut: focus on hero, stillness, razor wipe at 0.50, delayed burst at 0.70.
  D03_IAIDO_DELAYED: (a, b, c, heavyImpact) => [
    at(0.02, a, { at: 'hero', layer: 'back', fit: 1.25 }),
    at(0.5, b, { at: 'screen', fit: 0.6 }),
    ...(heavyImpact ? [flash(0.68)] : []),
    at(0.7, c, { shake: heavyImpact ? 6 : 5 }),
  ],
  // 4. Critter / Summon Swarm: familiars emerge in back layer, swarm coordinates, payoff strikes.
  D04_CRITTER_SWARM: (a, b, c, heavyImpact) => [
    at(0.06, a, { at: 'floor', dx: -24, layer: 'back', fit: 1.0 }),
    at(0.24, a, { at: 'floor', dx: 12, layer: 'back', fit: 0.85 }),
    at(0.5, b, { fit: 0.65 }),
    ...(heavyImpact ? [flash(0.69)] : []),
    at(0.71, c, { shake: heavyImpact ? 5 : 4 }),
  ],
  // 5. Beam Overdrive: hero aura charges on back layer, lens/wipe triggers, full-screen beam fires.
  D05_BEAM_OVERDRIVE: (a, b, c, heavyImpact) => [
    at(0.02, a, { at: 'hero', layer: 'back', fit: 1.35 }),
    at(0.48, b, { at: 'screen', fit: 0.6 }),
    ...(heavyImpact ? [flash(0.65)] : []),
    at(0.67, c, { at: 'hero', shake: heavyImpact ? 6 : 5 }),
  ],
  // 6. Chrono / Glitch Freeze: time/space warp in back, reality glitches/freezes, simultaneous detonation.
  D06_CHRONO_GLITCH: (a, b, c, heavyImpact) => [
    at(0.04, a, { at: 'screen', layer: 'back', fit: 1.1 }),
    at(0.36, b, { at: 'boss', fit: 0.75 }),
    ...(heavyImpact ? [flash(0.64)] : []),
    at(0.66, c, { shake: heavyImpact ? 6 : 5 }),
  ],
  // 7. Colossal Sky Drop: sky darkens on back, colossal mass drops from sky, crater impact lands.
  D07_COLOSSAL_DROP: (a, b, c, heavyImpact) => [
    at(0.06, a, { at: 'screen', layer: 'back', fit: 1.2 }),
    at(0.42, b, { at: 'sky', motion: 'drop', fit: 0.75 }),
    ...(heavyImpact ? [flash(0.64)] : []),
    at(0.66, c, { at: 'floor', shake: heavyImpact ? 7 : 6 }),
  ],
  // 8. Fortress / Tactical Counter: defensive formation on hero back, snare/scan on boss, counter finisher.
  D08_FORTRESS_COUNTER: (a, b, c, heavyImpact) => [
    at(0.06, a, { at: 'hero', layer: 'back', fit: 1.1 }),
    at(0.38, b, { at: 'boss', fit: 0.8 }),
    ...(heavyImpact ? [flash(0.64)] : []),
    at(0.66, c, { shake: heavyImpact ? 5 : 4 }),
  ],
  // 9. Speed-Blitz Barrage: speed aura on hero, twin criss-cross strikes, decisive blitz finish.
  D09_SPEED_BLITZ: (a, b, c, heavyImpact) => [
    at(0.04, a, { at: 'hero', layer: 'back', fit: 1.1 }),
    at(0.36, b, { dx: -8, fit: 0.55 }),
    at(0.54, b, { dx: 8, flip: true, fit: 0.5 }),
    ...(heavyImpact ? [flash(0.7)] : []),
    at(0.72, c, { shake: heavyImpact ? 6 : 5 }),
  ],
  // 10. Theatrical / Musical Finale: stage backdrop opens, curtain transition, grand finale burst.
  D10_THEATRICAL_FINALE: (a, b, c, heavyImpact) => [
    at(0.04, a, { at: 'screen', layer: 'back', fit: 1.4 }),
    at(0.48, b, { at: 'screen', fit: 0.65 }),
    ...(heavyImpact ? [flash(0.66)] : []),
    at(0.68, c, { shake: heavyImpact ? 5 : 4 }),
  ],
};

const STAGINGS: Record<StagingId, (a: Part, b: Part, c: Part, heavyImpact: boolean) => UltiPhase[]> = {
  K1: (a, b, c) => [at(0.02, a, { at: 'hero', layer: 'back' }), at(0.52, b, { fit: 0.5 }), at(0.7, c, { shake: 4 })],
  K2: (a, b, c) => [at(0.05, a, { at: 'screen', layer: 'back', fit: 1.4 }), at(0.45, b, { fit: 0.7 }), at(0.68, c, { shake: 3 })],
  K3: (a, b, c, heavy) => [
    at(0.05, a, { at: 'hero', dy: -20, layer: 'back', fit: 1.3 }),
    at(0.52, a, { travel: true, fit: 0.45 }),
    ...(heavy ? [flash(0.68)] : []),
    at(0.7, b, { shake: 5 }),
    at(0.82, c),
  ],
  K4: (a, b, c, heavy) => [
    at(0.02, a, { at: 'hero', layer: 'back' }),
    ...(heavy ? [flash(0.5)] : []),
    at(0.52, b, { at: 'hero', fit: 0.7 }),
    at(0.7, c, { shake: 4 }),
  ],
  K5: (a, b, c) => [at(0.05, a, { at: 'floor', dx: -26, layer: 'back', fit: 1.0 }), at(0.24, a, { at: 'floor', dx: 12, layer: 'back', fit: 0.85 }), at(0.52, b, { shake: 3 }), at(0.7, c)],
  K6: (a, b, c, heavy) => [
    at(0.04, a, { at: 'hero', layer: 'back', fit: 1.1 }),
    at(0.36, b, { dx: -8, fit: 0.55 }),
    at(0.54, b, { dx: 8, fit: 0.5, flip: true }),
    ...(heavy ? [flash(0.7)] : []),
    at(0.72, c, { shake: 5 }),
  ],
  K7: (a, b, c, heavy) => [
    at(0.06, a, { at: 'floor', layer: 'back', fit: 1.2 }),
    at(0.42, b, { at: 'sky', motion: 'drop', fit: 0.75 }),
    ...(heavy ? [flash(0.64)] : []),
    at(0.66, c, { at: 'floor', shake: 5 }),
  ],
  K8: (a, b, c) => [at(0.05, a, { at: 'floor', layer: 'back', fit: 1.2 }), at(0.42, b, { at: 'floor', dx: -16, fit: 0.7 }), at(0.68, c, { at: 'floor', shake: 5 })],
  K9: (a, b, c, heavy) => [
    at(0.02, a, { at: 'hero', layer: 'back', fit: 1.3 }),
    ...(heavy ? [flash(0.55)] : []),
    at(0.56, b, { shake: 6, fit: 0.6 }),
    at(0.72, c),
  ],
  K10: (a, b, c) => [at(0.05, a, { at: 'hero', layer: 'back', fit: 1.1 }), at(0.36, b, { dx: -10, dy: -8, fit: 0.75 }), at(0.66, c, { shake: 5 })],
  K11: (a, b, c) => [at(0.08, a, { travel: true, layer: 'back', fit: 0.9 }), at(0.4, b, { fit: 0.75 }), at(0.66, c, { shake: 4 })],
  K12: (a, b, c) => [at(0.04, a, { at: 'hero', layer: 'back', fit: 1.4 }), at(0.48, b, { travel: true, fit: 0.6 }), at(0.68, c, { at: 'floor', shake: 4 })],
};

export function isDirectorId(id: UltiDirectorId | StagingId): id is UltiDirectorId {
  return id in ULTI_DIRECTORS;
}

export function directorOfCast(id: UltiDirectorId | StagingId): UltiDirectorId {
  return isDirectorId(id) ? id : STAGING_TO_DIRECTOR[id];
}

export function stagingOfCast(id: UltiDirectorId | StagingId): StagingId {
  return isDirectorId(id) ? ULTI_DIRECTORS[id].staging : id;
}

/** Signature moves that fly out of the hero themselves (they read the hero-to-target distance), whatever the staging says. */
const FLIES_FROM_HERO: ReadonlySet<string> = new Set(['groundSlam', 'quake', 'fireRing', 'flamethrower', 'healAoe', 'frostNova', 'iceSpikes', 'meleeThrust', 'magicMissile', 'thunderclap', 'kiBeam', 'fugaArrow', 'snapInferno', 'phoenixRebirth', 'blackFlameInk', 'bullseyeGale', 'butterflyBolts', 'constellationBow', 'crimsonStampede', 'dialBullet', 'diamondSkin', 'fountainFan', 'frozenHowl', 'heartVolley', 'iceCavalry', 'ironDustBlade', 'lotusFist', 'markedFist', 'parallelVolley', 'petalCrater', 'promiseArrow', 'quietShot', 'silverHand', 'solsticeRay', 'thornCharge', 'triplePop', 'twinRail', 'waterballBarrage', 'wedgeThunder', 'whiteWaveAvalanche', 'windHerald', 'windSheath', 'poundCannon', 'hollowPurple', 'sunHaloDragon', 'bungeeGum', 'butterflySting', 'finalFlash', 'fireDragonRoar', 'fireFist', 'flameTiger', 'flashingPenetrator', 'flyingRaijin', 'gaeBolg', 'gatsuga', 'getsuga', 'gigaDrill', 'godspeed', 'gomuGatling', 'inkBeasts', 'kamehameha', 'moonTiara', 'northernFrost', 'shunko', 'snapFlame', 'soundScore', 'thunderclapFlash']);

/** The payoff is the blow: only a beam or a thrown thing leaves the hero's hand, anything else opens on the boss. */
const landed = (p: UltiPhase): UltiPhase =>
  (p.at === 'hero' || p.at === 'screen' || p.at === 'mid') && !p.travel && !p.motion && !PFX_CONTACT[p.fx]?.forward ? { ...p, at: 'boss' } : p;

export function stagePhases([directorOrStaging, a, b, c]: UltiCast, heavyImpact = false): UltiPhase[] {
  const phases = isDirectorId(directorOrStaging)
    ? DIRECTOR_BUILDERS[directorOrStaging](a, b, c, heavyImpact)
    : STAGINGS[directorOrStaging](a, b, c, heavyImpact);
  const last = phases.length - 1;
  return phases.map((p, i) => (FLIES_FROM_HERO.has(p.fx) ? { ...p, at: 'hero' as const, dx: 0, dy: 0, travel: false, motion: 'static' as const, layer: 'front' as const } : i === last ? landed(p) : p));
}
