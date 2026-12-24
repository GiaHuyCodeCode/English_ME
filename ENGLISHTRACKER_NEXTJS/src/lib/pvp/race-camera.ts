/** The part of a racer's lane the camera needs (see RacerLane in the reducer). */
interface CameraLane { corner: number; mode: 'cruise' | 'window'; since: number; cruiseMs: number; entry: 'start' | 'ok' | 'crash' }

/** How long the camera takes to swing in behind the hero as the race opens: well inside the first cruise (4.5 s). */
export const INTRO_MS = 2200;
/** Where that swing begins, in radians round the hero from the place behind it. */
export const INTRO_FROM = 2.7;

const smooth = (k: number) => k * k * (3 - 2 * k);

/** How far round the hero the camera still is, 0 once it is in place. Only on the way to the first word. */
export function introAngle(lane: CameraLane | undefined, now: number): number {
  if (!lane || lane.corner !== 0 || lane.mode !== 'cruise' || lane.entry !== 'start') return 0;
  // Never still swinging when a cruise is shorter than usual (someone who reconnects gets what is left of it).
  const k = (now - lane.since) / Math.min(INTRO_MS, lane.cruiseMs * 0.6);
  return k >= 1 ? 0 : INTRO_FROM * (1 - smooth(Math.max(0, k)));
}

/** 0..1: how much of the low, fast view of the final run is in; it only begins once the last word is behind the racer. */
export function stretchAmount(corners: number, lane: CameraLane | undefined, now: number): number {
  if (!lane || lane.corner < corners) return 0;
  return smooth(Math.max(0, Math.min(1, (now - lane.since) / 900)));
}

/** How far round the camera has gone since the hero crossed the line: half a turn to face them, then a slow sway. */
export function winAngle(sinceMs: number): number {
  const t = Math.max(0, sinceMs);
  return Math.PI * smooth(Math.min(1, t / 1800)) + 0.3 * Math.sin(Math.max(0, t - 1800) / 1700);
}
