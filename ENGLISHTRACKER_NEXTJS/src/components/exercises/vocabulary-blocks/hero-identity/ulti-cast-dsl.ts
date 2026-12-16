// Compact notation for hand-staged ultimates: k('D05', back, middle, payoff) is a cast of the director D05 (Beam Overdrive).
import type { PixelFxId } from '../pixel-fx-catalog';
import type { UltiCast, UltiDirectorId } from './stagings';

const DIRECTORS = {
  D01: 'D01_DOMAIN_OVERRIDE', D02: 'D02_DUAL_ELEMENT', D03: 'D03_IAIDO_DELAYED', D04: 'D04_CRITTER_SWARM', D05: 'D05_BEAM_OVERDRIVE',
  D06: 'D06_CHRONO_GLITCH', D07: 'D07_COLOSSAL_DROP', D08: 'D08_FORTRESS_COUNTER', D09: 'D09_SPEED_BLITZ', D10: 'D10_THEATRICAL_FINALE',
} as const satisfies Record<string, UltiDirectorId>;

export type DirectorCode = keyof typeof DIRECTORS;
/** A hero's three casts: ★2, ★3, ★4. */
export type StarCasts = readonly [UltiCast, UltiCast, UltiCast];

export const k = (d: DirectorCode, a: PixelFxId, b: PixelFxId, c: PixelFxId): UltiCast => [DIRECTORS[d], a, b, c];
