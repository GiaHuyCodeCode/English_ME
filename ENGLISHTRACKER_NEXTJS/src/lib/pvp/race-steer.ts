import { sampleAt, type RaceMap } from './race-map';

/** Heading change per map unit that counts as a fully turned wheel (a hairpin is about this tight). */
const FULL_LOCK = 0.08;
const SPAN = 6;
const SMOOTH_MS = 180;

/**
 * How far the wheel is turned at distance `s` along the road, as the viewer behind the vehicle sees it:
 * -1 (full left) .. 1 (full right), 0 on a straight. The map's heading grows toward +x, which is the viewer's left,
 * so the sign is the opposite of a corner's `dir`.
 */
export function steerAt(map: RaceMap, s: number): number {
  const a = sampleAt(map, s - SPAN);
  const b = sampleAt(map, s + SPAN);
  const span = b.s - a.s;
  if (span <= 0) return 0;
  const rate = (b.heading - a.heading) / span;
  return Math.max(-1, Math.min(1, -rate / FULL_LOCK));
}

/** The wheel does not jump: it eases toward the target (first order, ~180 ms). */
export function smoothSteer(prev: number, target: number, dtMs: number): number {
  const k = 1 - Math.exp(-Math.max(0, dtMs) / SMOOTH_MS);
  return prev + (target - prev) * k;
}
