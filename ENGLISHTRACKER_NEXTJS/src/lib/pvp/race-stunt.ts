import type { Vehicle } from './race';

/** Right words in a row before a racer starts showing off; every further right word earns another stunt. */
export const STUNT_RUN = 3;
/** The stunt sits inside the drift that follows a right word (race-motion DRIFT_MS), so it is over before the next word. */
export const STUNT_DELAY_MS = 300;
export const STUNT_MS = 1500;

/** jump: a kart hops and spins flat; leap: a boat shoots out of the water; roll and loop: a plane's barrel roll and loop. */
export type StuntKind = 'jump' | 'leap' | 'roll' | 'loop';
export interface Stunt { kind: StuntKind; turns: 1 | 2 }

const cache = new Map<string, Stunt>();
const stunt = (kind: StuntKind, turns: 1 | 2): Stunt => {
  const key = kind + turns;
  let s = cache.get(key);
  if (!s) cache.set(key, (s = { kind, turns }));
  return s;
};

/** What a right word earns, from the vehicle and the racer's run of right words. A plane swaps roll and loop; every third word in a row spins twice. */
export function stuntFor(vehicle: Vehicle, run: number): Stunt | null {
  if (run < STUNT_RUN) return null;
  const turns = run >= STUNT_RUN * 2 && run % STUNT_RUN === 0 ? 2 : 1;
  if (vehicle === 'kart') return stunt('jump', turns);
  if (vehicle === 'boat') return stunt('leap', 1);
  return turns === 2 || run % 2 === 1 ? stunt('roll', turns) : stunt('loop', 1);
}

/** How a vehicle's body sits relative to its place on the road: angles in radians, offsets in map units. */
export interface BodyPose {
  /** Nose up is positive. */
  pitch: number;
  roll: number;
  yaw: number;
  lift: number;
  /** Along the travel direction. */
  ahead: number;
}

export const restPose = (): BodyPose => ({ pitch: 0, roll: 0, yaw: 0, lift: 0, ahead: 0 });

const TAU = Math.PI * 2;
const LOOP_RADIUS = 1.7;

/** Progress (0..1) of a stunt this long after the right word, or -1 outside it. */
export function stuntProgress(sinceAnswerMs: number): number {
  const k = (sinceAnswerMs - STUNT_DELAY_MS) / STUNT_MS;
  return k > 0 && k < 1 ? k : -1;
}

/** Adds a stunt to `out`. It begins and ends level, on the road, facing forward, so it never snaps. */
export function addStunt(out: BodyPose, s: Stunt, k: number): void {
  const turn = TAU * k * k * (3 - 2 * k);
  const arc = Math.sin(Math.PI * k);
  if (s.kind === 'jump') {
    out.lift += 2.3 * arc;
    out.yaw += turn * s.turns;
    out.pitch += 0.2 * Math.sin(TAU * k);
  } else if (s.kind === 'leap') {
    out.lift += 2.6 * arc;
    out.pitch += 0.7 * Math.sin(TAU * k);
    out.roll += 0.35 * Math.sin(TAU * k);
  } else if (s.kind === 'roll') {
    out.roll += turn * s.turns;
    out.lift += 0.5 * arc;
  } else {
    out.pitch += turn;
    out.lift += LOOP_RADIUS * (1 - Math.cos(turn));
    out.ahead += LOOP_RADIUS * Math.sin(turn);
  }
}

/**
 * Adds the everyday liveliness: a kart jiggles with the road, a boat rides the swell, a plane floats, and all of them
 * lift the nose as they pick up speed and dip it as they brake. `speed` is in map units a second, `accel` its change.
 */
export function addFeel(out: BodyPose, vehicle: Vehicle, s: number, speed: number, accel: number, timeSec: number): void {
  const going = Math.max(0, Math.min(1, speed / 12));
  out.pitch += Math.max(-0.1, Math.min(0.13, accel * 0.012));
  if (vehicle === 'kart') {
    out.lift += going * (0.035 + 0.035 * Math.sin(s * 1.9));
    out.roll += going * 0.018 * Math.sin(s * 1.3);
  } else if (vehicle === 'boat') {
    out.lift += 0.1 * Math.sin(timeSec * 2.6);
    out.pitch += 0.06 * Math.sin(timeSec * 2.1) + 0.07 * going;
    out.roll += 0.05 * Math.sin(timeSec * 1.7);
  } else {
    out.lift += 0.12 * Math.sin(timeSec * 1.6);
    out.roll += 0.05 * Math.sin(timeSec * 1.1);
  }
}

/** The hero is a flat picture facing the camera: when the vehicle pitches over it squashes, then stands on its head. */
export function flatPitch(pitch: number): { height: number; upsideDown: boolean } {
  const c = Math.cos(pitch);
  return { height: Math.max(0.35, Math.abs(c)), upsideDown: c < 0 };
}
