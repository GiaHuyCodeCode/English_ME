import type { MapCorner } from './race-map';

/** How slow the racers get as the wall nears (a fraction of normal speed). */
export const SLOW_FLOOR = 0.3;
/** Distance before the apex where a racer is when the word opens. */
export const APPROACH = 40;
/** How long the drift round a corner plays, in slow motion. */
export const DRIFT_MS = 1600;
/** How far a crash throws the racer back from the wall. */
export const CRASH_BACK = 12;
const CRASH_MS = 650;

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const easeOut = (k: number) => 1 - (1 - k) * (1 - k);

/** Share (0..1) of the approach covered after `elapsedMs`; the speed falls linearly from 1 to SLOW_FLOOR. */
export function approachFraction(elapsedMs: number, windowMs: number): number {
  const t = clamp01(elapsedMs / windowMs);
  const slow = 1 - SLOW_FLOOR;
  return (t - (slow / 2) * t * t) / (1 - slow / 2);
}

/** Speed of the scene relative to normal while a word is open. */
export function timeScaleAt(elapsedMs: number, windowMs: number): number {
  return SLOW_FLOOR + (1 - SLOW_FLOOR) * (1 - clamp01(elapsedMs / windowMs));
}

export interface RacerInput {
  corner: MapCorner;
  /** Distance behind the leader, in map units (0 for the leader or a solo racer). */
  behindUnits: number;
  /** Milliseconds since the word opened (can be far past the window for a late joiner). */
  elapsedMs: number;
  windowMs: number;
  /** When the racer typed the right word, in ms since the window opened; null while they have not. */
  answeredAtMs: number | null;
  /** The window ended without a right word. */
  crashed: boolean;
}

function approachS(i: RacerInput, atMs: number): number {
  return i.corner.apexS - APPROACH * (1 - approachFraction(atMs, i.windowMs)) - i.behindUnits;
}

/** Where along the road a racer is while a corner's word is open. */
export function racerS(i: RacerInput): number {
  if (i.answeredAtMs !== null) {
    const from = approachS(i, i.answeredAtMs);
    const k = clamp01((i.elapsedMs - i.answeredAtMs) / DRIFT_MS);
    return from + (i.corner.exitS - from) * easeOut(k);
  }
  const s = approachS(i, i.elapsedMs);
  if (!i.crashed) return s;
  return s - CRASH_BACK * easeOut(clamp01((i.elapsedMs - i.windowMs) / CRASH_MS));
}

/** The camera rides behind and above the racer, looking down at 45 degrees. */
export function chaseCamera(
  p: { x: number; z: number; heading: number },
  back = 14,
  height = 14,
): { position: [number, number, number]; lookAt: [number, number, number] } {
  return {
    position: [p.x - Math.sin(p.heading) * back, height, p.z - Math.cos(p.heading) * back],
    lookAt: [p.x, 0, p.z],
  };
}

/** How far a racer swings across the road to dodge an obstacle, or into it, in map units. */
export const DODGE = 2.2;

/**
 * Sideways offset of a racer from the road's centre at a corner: positive towards the inside of the bend, where the
 * dodge goes; negative towards the outside, where the obstacle stands. A racer who typed the right word swings in and
 * back out over the drift; one who has not yet drifts out towards the obstacle, and a crashed one is thrown back.
 */
export function lateralAt(i: RacerInput): number {
  if (i.answeredAtMs !== null) {
    const k = clamp01((i.elapsedMs - i.answeredAtMs) / DRIFT_MS);
    return DODGE * Math.sin(Math.PI * k);
  }
  const out = -DODGE * easeOut(clamp01(i.elapsedMs / i.windowMs));
  if (!i.crashed) return out;
  return out * (1 - easeOut(clamp01((i.elapsedMs - i.windowMs) / CRASH_MS)));
}
