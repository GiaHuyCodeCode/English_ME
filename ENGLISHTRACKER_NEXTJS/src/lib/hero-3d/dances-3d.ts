import { CLIP_BEATS, DANCE_CLIPS, KEYS_PER_BEAT, KPOP_CLIPS } from './dance-clips';

/**
 * Dance moves for the Roblox 3D hero rig (Audition, race finish, waiting room, hero card). Every move is eight beats of
 * a real dancer (AIST++ motion capture, refitted to the rig by scripts/bake-dances.py) and joins its own start, so it is
 * a pure function of (move, time, tempo) and everyone on stage stays in step.
 */
export type Vec3 = [number, number, number];

export interface DanceJoints {
  rootYaw: number;
  hipsY: number;
  spine: Vec3;
  head: Vec3;
  armL: Vec3;
  armR: Vec3;
  legL: Vec3;
  legR: Vec3;
  /** Tilt of the pelvis; the trunk and both legs go with it. */
  hips?: Vec3;
  /** Where the weight has carried the hips from the spot, across the stage and towards the audience. */
  shift?: [number, number];
  /** Bend of the hinges: elbows fold forwards (negative), knees backwards (positive). */
  elbowL?: number;
  elbowR?: number;
  kneeL?: number;
  kneeR?: number;
}

export const DANCE_NAMES: readonly string[] = DANCE_CLIPS.map((c) => c[0]);
export const DANCE_COUNT = DANCE_NAMES.length;
/** Names of the KPop-style moves; the routine opens with these. */
export const KPOP_NAMES: readonly string[] = DANCE_NAMES.slice(0, KPOP_CLIPS);

const REST_Y = 0.68;
const TAU = Math.PI * 2;

/** The dance a seat performs; seats beyond the last dance wrap around. */
export function danceStyleForSeat(seat: number): number {
  return ((Math.trunc(seat) % DANCE_COUNT) + DANCE_COUNT) % DANCE_COUNT;
}

type Quat = [number, number, number, number];

function unit(q: Quat): Quat {
  const n = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  return [q[0] / n, q[1] / n, q[2] / n, q[3] / n];
}

/** Same angle order as the rig's joints (three.js 'XYZ'). */
function toQuat([x, y, z]: Vec3): Quat {
  const c1 = Math.cos(x / 2), c2 = Math.cos(y / 2), c3 = Math.cos(z / 2);
  const s1 = Math.sin(x / 2), s2 = Math.sin(y / 2), s3 = Math.sin(z / 2);
  return [s1 * c2 * c3 + c1 * s2 * s3, c1 * s2 * c3 - s1 * c2 * s3, c1 * c2 * s3 + s1 * s2 * c3, c1 * c2 * c3 - s1 * s2 * s3];
}

function toAngles([x, y, z, w]: Quat): Vec3 {
  const m13 = 2 * (x * z + w * y);
  const ay = Math.asin(Math.max(-1, Math.min(1, m13)));
  if (Math.abs(m13) > 0.99999) return [Math.atan2(2 * (y * z + w * x), 1 - 2 * (x * x + z * z)), ay, 0];
  return [Math.atan2(-2 * (y * z - w * x), 1 - 2 * (x * x + y * y)), ay, Math.atan2(-2 * (x * y - w * z), 1 - 2 * (y * y + z * z))];
}

/** Turns one joint into another the short way round. Blending the three angles one by one would swing a raised arm wildly. */
function mixTurn(a: Vec3, b: Vec3, w: number): Vec3 {
  const p = toQuat(a), q = toQuat(b);
  const s = p[0] * q[0] + p[1] * q[1] + p[2] * q[2] + p[3] * q[3] < 0 ? -w : w;
  return toAngles(unit([p[0] * (1 - w) + q[0] * s, p[1] * (1 - w) + q[1] * s, p[2] * (1 - w) + q[2] * s, p[3] * (1 - w) + q[3] * s]));
}

const mix = (a: number, b: number, w: number) => a + (b - a) * w;
/** An angle brought within half a turn either way. */
const wrap = (a: number) => a - TAU * Math.round(a / TAU);

/** The body `w` of the way from `a` to `b`: 0 is exactly `a`, 1 exactly `b`. */
export function mixJoints(a: DanceJoints, b: DanceJoints, w: number): DanceJoints {
  if (w <= 0) return a;
  if (w >= 1) return b;
  const sa = a.shift ?? [0, 0], sb = b.shift ?? [0, 0];
  return {
    rootYaw: wrap(a.rootYaw + wrap(b.rootYaw - a.rootYaw) * w),
    hipsY: mix(a.hipsY, b.hipsY, w),
    hips: mixTurn(a.hips ?? [0, 0, 0], b.hips ?? [0, 0, 0], w),
    shift: [mix(sa[0], sb[0], w), mix(sa[1], sb[1], w)],
    spine: mixTurn(a.spine, b.spine, w),
    head: mixTurn(a.head, b.head, w),
    armL: mixTurn(a.armL, b.armL, w),
    armR: mixTurn(a.armR, b.armR, w),
    legL: mixTurn(a.legL, b.legL, w),
    legR: mixTurn(a.legR, b.legR, w),
    elbowL: mix(a.elbowL ?? 0, b.elbowL ?? 0, w),
    elbowR: mix(a.elbowR ?? 0, b.elbowR ?? 0, w),
    kneeL: mix(a.kneeL ?? 0, b.kneeL ?? 0, w),
    kneeR: mix(a.kneeR ?? 0, b.kneeR ?? 0, w),
  };
}

const KEYS = CLIP_BEATS * KEYS_PER_BEAT;
/** Numbers per key: 7 turns of 4, 4 hinges, yaw, height, shift x and z. */
const WIDTH = 36;
const clipCache = new Map<number, Int8Array>();

function clipKeys(id: number): Int8Array {
  let keys = clipCache.get(id);
  if (!keys) {
    const raw = atob(DANCE_CLIPS[id][2]);
    keys = Int8Array.from(raw, (c) => (c.charCodeAt(0) << 24) >> 24);
    clipCache.set(id, keys);
  }
  return keys;
}

/**
 * How hard a move hits (0: exactly as filmed). Within every half beat the body rushes through the middle and brakes into
 * the count, so on these short limbs each pose still lands and is read.
 */
const HIT = 0.6;
const punch = (beat: number) => beat - (HIT * Math.sin(2 * TAU * beat)) / (2 * TAU);

/** Move `style` at a moment of the song. */
export function naturalJoints(style: number, timeSec: number, bpm: number): DanceJoints {
  const d = clipKeys(danceStyleForSeat(style));
  const beat = (timeSec * bpm) / 60;
  const at = punch(beat - CLIP_BEATS * Math.floor(beat / CLIP_BEATS)) * KEYS_PER_BEAT;
  const i = Math.floor(at);
  const u = at - i;
  const row = (n: number) => (((n % KEYS) + KEYS) % KEYS) * WIDTH;
  const rows = [row(i - 1), row(i), row(i + 1), row(i + 2)];
  // A smooth curve through the keys (Catmull-Rom), so speed carries across each key.
  const weights = [((2 - u) * u - 1) * u / 2, ((3 * u - 5) * u * u + 2) / 2, (((4 - 3 * u) * u + 1) * u) / 2, ((u - 1) * u * u) / 2];
  const value = (c: number, scale: number) => scale * (weights[0] * d[rows[0] + c] + weights[1] * d[rows[1] + c] + weights[2] * d[rows[2] + c] + weights[3] * d[rows[3] + c]);
  const turn = (joint: number): Vec3 => {
    const c = joint * 4;
    const q: Quat = [0, 0, 0, 0];
    for (let k = 0; k < 4; k++) {
      let dot = 0;
      for (let n = 0; n < 4; n++) dot += d[rows[k] + c + n] * d[rows[1] + c + n];
      const w = dot < 0 ? -weights[k] : weights[k]; // q and -q are the same turn: keep all four on one side
      for (let n = 0; n < 4; n++) q[n] += w * d[rows[k] + c + n];
    }
    return toAngles(unit(q));
  };
  const angle = Math.PI / 127;
  const yaw0 = d[rows[1] + 32] * angle;
  return {
    rootYaw: wrap(yaw0 + rows.reduce((sum, r, k) => sum + weights[k] * wrap(d[r + 32] * angle - yaw0), 0)),
    hipsY: REST_Y + value(33, 0.4 / 127),
    hips: turn(0),
    shift: [value(34, 0.32 / 127), value(35, 0.32 / 127)],
    spine: turn(1),
    head: turn(2),
    armL: turn(3),
    armR: turn(4),
    legL: turn(5),
    legR: turn(6),
    elbowL: value(28, angle),
    elbowR: value(29, angle),
    kneeL: value(30, angle),
    kneeR: value(31, angle),
  };
}

/**
 * Audition: the pose of a hero who just typed a wrong word. They drop out of the shared dance, put their hands on
 * their hips, look at the floor and shake their head. Independent of the song tempo. The bow comes from the trunk: the
 * head turns about its own middle, so nodding it far down sinks the chin into the chest.
 */
export function shameJoints(timeSec: number): DanceJoints {
  const shake = Math.sin(timeSec * Math.PI * 2 * 2.2);
  return {
    rootYaw: 0,
    hipsY: REST_Y - 0.03,
    spine: [0.4, 0, 0],
    head: [0.12, 0.55 * shake, 0],
    armL: [-0.35, 0.7, -0.75],
    armR: [-0.35, -0.7, 0.75],
    legL: [0, 0, -0.06],
    legR: [0, 0, 0.06],
    elbowL: -0.5,
    elbowR: -0.5,
  };
}

/** How long a hero celebrates: a spin and two jumps for a level-up, a fist pump and a hop for a GOOD. */
export const CHEER_SEC = { levelUp: 1.5, good: 0.95 } as const;
/** The part of the level-up celebration the spin takes. */
const SPIN_SHARE = 0.7;
/** Seconds into the level-up spin when the hero's back faces the audience: the moment to change its form. */
export const LEVEL_UP_SWAP_SEC = (CHEER_SEC.levelUp * SPIN_SHARE) / 2;

/**
 * A hero's own celebration, laid over whatever the group is dancing: they throw their arms up, jump (a level-up also
 * spins once round) and land back into the dance. `since` is seconds since it began.
 */
export function cheerJoints(base: DanceJoints, since: number, kind: keyof typeof CHEER_SEC): DanceJoints {
  const length = CHEER_SEC[kind];
  if (since < 0 || since >= length) return base;
  const k = since / length;
  // Up fast, held, then eased back into the dance over the last fifth.
  const w = Math.min(1, k / 0.1) * (k > 0.8 ? 1 - (k - 0.8) / 0.2 : 1);
  const hop = (n: number) => Math.abs(Math.sin(Math.PI * k * n));
  const pose: DanceJoints = kind === 'levelUp'
    ? {
        rootYaw: TAU * (k < SPIN_SHARE ? 0.5 - 0.5 * Math.cos(Math.PI * (k / SPIN_SHARE)) : 1),
        hipsY: REST_Y + 0.15 * hop(2),
        spine: [-0.12, 0, 0],
        head: [-0.25, 0, 0],
        armL: [-0.3, 0, -2.55 + 0.25 * Math.sin(k * TAU * 3)],
        armR: [-0.3, 0, 2.55 - 0.25 * Math.sin(k * TAU * 3)],
        legL: [0.15, 0, -0.25],
        legR: [-0.15, 0, 0.25],
      }
    : {
        rootYaw: 0,
        hipsY: base.hipsY + 0.08 * hop(1),
        spine: [-0.05, 0, 0.08],
        head: [-0.12, 0, 0],
        armL: base.armL,
        armR: [-2.7 + 0.2 * Math.sin(k * TAU * 2), 0, 0.35],
        legL: base.legL,
        legR: base.legR,
        elbowL: base.elbowL,
        kneeL: base.kneeL,
        kneeR: base.kneeR,
        hips: base.hips,
        shift: base.shift,
      };
  return mixJoints(base, pose, w);
}
