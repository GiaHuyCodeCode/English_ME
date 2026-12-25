import { CLIP_BEATS, DANCE_CLIPS, KEYS_PER_BEAT, KPOP_CLIPS } from './dance-clips';
import { faceAudience, faceAudienceHead, soften, spun, times, toAngles, toQuat, unit, type Quat } from './face-audience-3d';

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

/** Move `style` at a moment of the song, as it was filmed: it may look away from the audience. */
export function clipJoints(style: number, timeSec: number, bpm: number): DanceJoints {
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

/** Move `style` at a moment of the song, its face kept to the audience. */
export const naturalJoints = (style: number, timeSec: number, bpm: number): DanceJoints => faceAudience(clipJoints(style, timeSec, bpm));

/**
 * Audition: the pose of a hero who just typed a wrong word. They drop out of the shared dance, put their hands on
 * their hips, sag at the knees, look down and shake their head. Independent of the song tempo. The bow stops where a
 * big hat's brim would come down over the eyes, and the shake where the far cheek would be lost.
 */
export function shameJoints(timeSec: number): DanceJoints {
  const shake = Math.sin(timeSec * Math.PI * 2 * 2.2);
  return {
    rootYaw: 0,
    hipsY: REST_Y - 0.04,
    spine: [0.33, 0.06 * shake, 0],
    head: [0.08, 0.4 * shake, 0],
    armL: [-0.35, 0.7, -0.75],
    armR: [-0.35, -0.7, 0.75],
    legL: [-0.6, 0, -0.08],
    legR: [-0.6, 0, 0.08],
    elbowL: -0.5,
    elbowR: -0.5,
    kneeL: 0.6,
    kneeR: 0.6,
  };
}

/** How long a hero celebrates: a spinning jump and a star jump for a level-up, a fist pump and a hop for a GOOD. */
export const CHEER_SEC = { levelUp: 1.5, good: 0.95 } as const;
/** The part of the level-up celebration the spin takes: all of it in the air. */
const SPIN_FROM = 0.14, SPIN_TO = 0.56;
/** Seconds into the level-up spin when the hero's back faces the audience: the moment to change its form. */
export const LEVEL_UP_SWAP_SEC = (CHEER_SEC.levelUp * (SPIN_FROM + SPIN_TO)) / 2;

/** One body of a celebration. Its height comes from its legs, so it is not given. */
type CheerPose = Omit<DanceJoints, 'rootYaw' | 'hipsY' | 'hips' | 'shift'>;
interface Cheer {
  /** Bodies by share of the celebration, the first and the last held to its ends. */
  keys: readonly (readonly [number, CheerPose])[];
  /** Jumps: leaves the floor, lands, how high the boots go. */
  jumps: readonly (readonly [number, number, number])[];
  /** Fully out of the dance by the first, on the way back into it from the second. */
  out: number;
  home: number;
}

const COIL: CheerPose = { spine: [0.3, -0.22, 0], head: [-0.2, 0.1, 0], armL: [0.75, 0, -0.4], armR: [0.75, 0, 0.4], elbowL: -0.5, elbowR: -0.5, legL: [-1.25, 0, -0.2], legR: [-1.25, 0, 0.2], kneeL: 1.35, kneeR: 1.35 };
const LAND: CheerPose = { spine: [0.26, 0, 0], head: [-0.14, 0, 0], armL: [-0.45, 0, -1.05], armR: [-0.45, 0, 1.05], elbowL: -0.35, elbowR: -0.35, legL: [-1.15, 0, -0.26], legR: [-1.15, 0, 0.26], kneeL: 1.25, kneeR: 1.25 };
const CHEERS: Record<keyof typeof CHEER_SEC, Cheer> = {
  levelUp: {
    keys: [
      [0.1, COIL],
      // Off the floor, legs still stretched out behind the push.
      [0.2, { spine: [-0.1, 0.1, 0], head: [-0.08, 0, 0], armL: [-0.35, 0, -1.9], armR: [-0.35, 0, 1.9], elbowL: -0.2, elbowR: -0.2, legL: [0.05, 0, -0.1], legR: [0.05, 0, 0.1], kneeL: 0.15, kneeR: 0.15 }],
      // Knees to the chest while it turns.
      [0.35, { spine: [0.1, 0, 0], head: [-0.05, 0, 0], armL: [-0.3, 0, -2.3], armR: [-0.3, 0, 2.3], elbowL: -0.1, elbowR: -0.1, legL: [-1.45, 0, -0.16], legR: [-1.3, 0, 0.16], kneeL: 1.75, kneeR: 1.85 }],
      [0.5, { spine: [0, 0, 0], head: [-0.05, 0, 0], armL: [-0.35, 0, -1.9], armR: [-0.35, 0, 1.9], elbowL: -0.2, elbowR: -0.2, legL: [-0.25, 0, -0.18], legR: [-0.25, 0, 0.18], kneeL: 0.3, kneeR: 0.3 }],
      [0.6, LAND],
      // The star: arms and legs thrown wide, chin up.
      [0.755, { spine: [-0.14, 0, 0], head: [-0.05, 0, 0], armL: [-0.2, 0, -2.15], armR: [-0.2, 0, 2.15], elbowL: 0, elbowR: 0, legL: [-0.25, 0, -1.05], legR: [-0.25, 0, 1.05], kneeL: 0.2, kneeR: 0.2 }],
      [0.85, { spine: [0, 0, 0], head: [-0.05, 0, 0], armL: [-0.35, 0, -2.0], armR: [-0.35, 0, 2.0], elbowL: -0.2, elbowR: -0.2, legL: [-0.25, 0, -0.25], legR: [-0.25, 0, 0.25], kneeL: 0.3, kneeR: 0.3 }],
      [0.92, LAND],
    ],
    jumps: [[0.15, 0.55, 0.3], [0.65, 0.87, 0.26]],
    out: 0.09, home: 0.86,
  },
  good: {
    keys: [
      [0.14, { ...COIL, spine: [0.26, 0.15, 0], armL: [0.2, 0, -0.5], elbowL: -1.2, armR: [0.4, 0, 0.6], elbowR: -1.3 }],
      // One knee up, the other heel kicked back, the fist punched at the sky.
      [0.4, { spine: [-0.1, -0.1, 0.08], head: [-0.06, 0, -0.05], armL: [0.25, 0, -0.7], elbowL: -1.4, armR: [-0.3, 0, 2.45], elbowR: 0, legL: [-1.3, 0, -0.12], kneeL: 1.6, legR: [0.4, 0, 0.14], kneeR: 1.15 }],
      [0.55, { spine: [0, -0.05, 0.04], head: [-0.05, 0, 0], armL: [0.2, 0, -0.7], elbowL: -1.3, armR: [-0.3, 0, 2.0], elbowR: -0.8, legL: [-0.4, 0, -0.14], kneeL: 0.5, legR: [-0.1, 0, 0.14], kneeR: 0.4 }],
      [0.68, { ...LAND, armR: [-0.3, 0, 2.4], elbowR: -0.1 }],
    ],
    jumps: [[0.2, 0.6, 0.22]],
    out: 0.13, home: 0.7,
  },
};

const ease = (k: number) => k * k * (3 - 2 * k);
const still = { rootYaw: 0, hipsY: REST_Y };

/** The boots' corners seen from the knee, and the hip joint seen from the hips (see skeleton.ts). */
const BOOT_Y = -0.34, HEEL = -0.13, TOE = 0.19;
/** How far below the hips the lowest boot reaches. */
function reachDown(j: DanceJoints): number {
  const hips = toQuat(j.hips ?? [0, 0, 0]);
  let low = 0;
  for (const [leg, knee, side] of [[j.legL, j.kneeL, -1], [j.legR, j.kneeR, 1]] as const) {
    const thigh = times(hips, toQuat(leg));
    const shin = times(thigh, toQuat([knee ?? 0, 0, 0]));
    const y = spun(hips, [0.17 * side, -0.02, 0])[1] + spun(thigh, [0, -0.22, 0])[1];
    for (const z of [HEEL, TOE]) for (const x of [-0.135, 0.135]) low = Math.min(low, y + spun(shin, [x, BOOT_Y, z])[1]);
  }
  return -low;
}

/**
 * A hero's own celebration, laid over whatever the group is dancing: they crouch, jump with the knees up (a level-up
 * also spins once round, then jumps a star), land soft and drop back into the dance. `since` is seconds since it began.
 */
export function cheerJoints(base: DanceJoints, since: number, kind: keyof typeof CHEER_SEC): DanceJoints {
  const length = CHEER_SEC[kind];
  if (since < 0 || since >= length) return base;
  const k = since / length;
  const { keys, jumps, out, home } = CHEERS[kind];
  const w = ease(Math.min(1, k / out)) * (k > home ? 1 - ease((k - home) / (1 - home)) : 1);
  let i = 1;
  while (i < keys.length - 1 && k > keys[i][0]) i++;
  const [from, a] = keys[i - 1], [to, b] = keys[i];
  const pose = mixJoints({ ...still, ...a }, { ...still, ...b }, ease(Math.max(0, Math.min(1, (k - from) / (to - from)))));
  const spin = kind === 'levelUp' ? TAU * ease(Math.max(0, Math.min(1, (k - SPIN_FROM) / (SPIN_TO - SPIN_FROM)))) : 0;
  let lift = 0;
  for (const [up, down, high] of jumps) if (k > up && k < down) lift = (4 * high * (k - up) * (down - k)) / (down - up) ** 2;
  const mixed = mixJoints(base, {
    ...pose,
    rootYaw: spin,
    head: faceAudienceHead(spin, [0, 0, 0], pose.spine, pose.head),
    shift: kind === 'good' ? base.shift : [0, 0],
  }, w);
  // Set down on its boots, however far the two bodies are mixed, and lifted from there.
  const hipsY = mix(base.hipsY - reachDown(base), 0.1 + lift, w) + reachDown(mixed);
  // The legs do the jumping: the head rises less than the boots, so a tall hat stays in the picture.
  return { ...mixed, hipsY: mix(hipsY, soften(hipsY, 0.76, 0.85), w) };
}
