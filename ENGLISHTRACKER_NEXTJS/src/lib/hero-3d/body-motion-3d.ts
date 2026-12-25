// How a body moves under force, shared by the bosses and the heroes: planting the feet, passing from one position to
// the next with weight in it, the three ways a blow lands, and going down and getting up. Pure maths, no drawing.
import type { Hero3DSkeleton } from './skeleton';
import { GUARD, blendKeys, type CombatKey } from './combat-keys-3d';

type V = [number, number, number];

/** A combat position plus how the whole body stands in the arena. `y` is ignored: the body is always set down on the floor, then `lift`ed. */
export interface BodyKey extends CombatKey {
  /** Turn of the whole body: 0 faces the camera, 0.85 faces the hero. */
  yaw: number;
  /** The body tipped over its hips: -1.5 lies on its back. */
  tilt: number;
  /** Height off the floor. */
  lift: number;
  /** 0: the weapon rests as it does when standing idle, 1: held for combat. */
  grip: number;
}

const FACING = 0.85;
const THIGH = 0.22;
const SHIN = 0.34;

export const legDepth = (leg: V, knee: number) => (THIGH * Math.cos(leg[0]) + SHIN * Math.cos(leg[0] + knee)) * Math.cos(leg[2]);

/** Bends the longer leg until both soles are level, so neither foot hangs in the air. */
export function level<K extends CombatKey>(k: K): K {
  const dl = legDepth(k.legL, k.kneeL), dr = legDepth(k.legR, k.kneeR);
  const goal = Math.min(dl, dr);
  const solve = (leg: V, knee: number) => {
    let lo = knee, hi = 2.6;
    for (let i = 0; i < 18; i++) {
      const mid = (lo + hi) / 2;
      if (legDepth(leg, mid) > goal) lo = mid; else hi = mid;
    }
    return lo;
  };
  return dl > dr ? { ...k, kneeL: solve(k.legL, k.kneeL) } : { ...k, kneeR: solve(k.legR, k.kneeR) };
}

export const FIGHT: BodyKey = { ...GUARD, yaw: FACING, tilt: 0, lift: 0, grip: 1 };
export const pose = (over: Partial<BodyKey>, from: BodyKey = FIGHT): BodyKey => level({ ...from, ...over });
/** For bodies whose feet are not on the floor. */
export const free = (over: Partial<BodyKey>, from: BodyKey = FIGHT): BodyKey => ({ ...from, ...over });

/** The idle stance a fighter leaves from and comes back to. */
export const BODY_REST: BodyKey = {
  y: 0, spine: [0, 0, 0], head: [0, 0, 0], armL: [0.1, 0, -0.18], armR: [0.1, 0, 0.18], elbowL: 0, elbowR: 0,
  legL: [0, 0, 0], legR: [0, 0, 0], kneeL: 0, kneeR: 0, wrist: 0, cape: 0.08, twist: 0, yaw: 0, tilt: 0, lift: 0, grip: 0,
};

/** The three ways a blow lands, before each body's own flinch is mixed in. */
export const BLOWS: readonly BodyKey[] = [
  // Body shot: folds over it, hips driven back.
  pose({ spine: [0.72, 0, 0], head: [0.35, 0, 0], armL: [-1.1, 0.2, -0.15], elbowL: -0.7, armR: [-1.0, -0.2, 0.2], elbowR: -0.7, legL: [-0.75, 0, -0.1], kneeL: 0.7, legR: [0.1, 0, 0.12], kneeR: 0.8, cape: 0.9 }),
  // Hook: the head whips round and the trunk follows.
  pose({ spine: [-0.12, -0.75, 0.14], head: [-0.1, -0.7, 0.2], armL: [-0.7, 0, -0.95], elbowL: -0.4, armR: [0.6, 0, 0.75], elbowR: -0.5, legL: [-0.55, 0, -0.18], kneeL: 0.55, legR: [0.6, 0, 0.15], kneeR: 0.5, cape: 0.9 }),
  // Upper: chin up, chest open, arms left behind.
  pose({ spine: [-0.62, 0.2, 0], head: [-0.6, 0.1, 0], armL: [-0.75, 0, -0.75], elbowL: -0.35, armR: [-0.7, 0, 0.8], elbowR: -0.35, legL: [-0.6, 0, -0.1], kneeL: 0.2, legR: [0.65, 0, 0.12], kneeR: 0.75, cape: 0.15 }),
];

const FALL_TILT = -1.48;
const LYING: BodyKey = {
  ...FIGHT, yaw: 1.2, tilt: FALL_TILT, spine: [0, 0, 0], head: [0.1, 0.25, 0], armL: [-0.1, 0, -1.15], elbowL: -0.35, armR: [-0.05, 0, 1.1], elbowR: -0.3, wrist: 0.5,
  legL: [-0.12, 0, -0.18], kneeL: 0.35, legR: [-0.35, 0, 0.16], kneeR: 0.85, cape: 0,
};
/** [time of the fall 0..1, body]. The times follow FALL in boss-art, which the arena's timing is built on. */
const FALL_KEYS: readonly (readonly [number, BodyKey])[] = [
  [0, BLOWS[2]],
  [0.06, free({ ...BLOWS[2], tilt: -0.25, lift: 0.03, yaw: 1 })],
  // Thrown clear of the floor: hips first, limbs trailing.
  [0.14, free({ yaw: 1.15, tilt: -0.85, lift: 0.22, spine: [0.3, 0, 0], head: [0.35, 0, 0], armL: [-1.5, 0, -0.7], elbowL: -0.2, armR: [-1.4, 0, 0.75], elbowR: -0.2, legL: [-0.9, 0, -0.15], kneeL: 0.5, legR: [-0.6, 0, 0.18], kneeR: 0.8, cape: 0.2 })],
  // Lands on its back: the head and the arms slap down, the legs kick up.
  [0.215, free({ ...LYING, head: [-0.2, 0.1, 0], armL: [-0.9, 0, -1.0], armR: [-0.8, 0, 1.0], legL: [-0.95, 0, -0.18], kneeL: 0.6, legR: [-1.05, 0, 0.18], kneeR: 0.9 })],
  [0.3, free({ ...LYING, lift: 0.05, legL: [-0.4, 0, -0.18], legR: [-0.55, 0, 0.18] })],
  [0.4, LYING],
  [0.6, LYING],
  // Sits up on one arm...
  [0.72, free({ yaw: 1.1, tilt: -0.72, spine: [0.42, 0.2, 0], head: [0.35, 0, 0], armL: [0.75, 0, -0.45], elbowL: -0.1, armR: [-0.5, 0, 0.3], elbowR: -0.7, legL: [-0.75, 0, -0.2], kneeL: 1.25, legR: [-0.55, 0, 0.18], kneeR: 0.5, cape: 0 })],
  // ...gets a knee under it, a hand on the other knee...
  [0.84, pose({ yaw: 0.95, spine: [0.68, 0, 0], head: [0.15, 0, 0], armL: [-0.75, 0, -0.05], elbowL: -0.35, armR: [-0.5, 0, 0.3], elbowR: -0.3, legL: [-1.45, 0, -0.15], kneeL: 1.7, legR: [0.1, 0, 0.15], kneeR: 1.6, cape: 0.3 })],
  // ...and heaves itself upright.
  [0.94, pose({ yaw: 0.45, spine: [0.22, 0, 0], head: [0.1, 0, 0], armL: [-0.25, 0, -0.3], elbowL: -0.4, armR: [-0.2, 0, 0.3], elbowR: -0.4, legL: [-0.35, 0, -0.1], kneeL: 0.6, legR: [0.1, 0, 0.1], kneeR: 0.45, grip: 0.4 })],
  [1, BODY_REST],
];
/** Fraction of the fall at which a fighter that is out for good stays down. */
export const DOWN_AT = 0.5;

export const clamp = (n: number) => Math.max(0, Math.min(1, n));
export const smooth = (k: number) => k * k * (3 - 2 * k);
export const easeOut = (k: number) => 1 - (1 - k) ** 3;
export const easeIn = (k: number) => k * k;
export const mix = (a: number, b: number, w: number) => a + (b - a) * w;

export function blend(a: BodyKey, b: BodyKey, w: number): BodyKey {
  return { ...blendKeys(a, b, w), yaw: mix(a.yaw, b.yaw, w), tilt: mix(a.tilt, b.tilt, w), lift: mix(a.lift, b.lift, w), grip: mix(a.grip, b.grip, w) };
}

/**
 * From one body to another with weight in it: hips, legs and trunk move first, the head follows, and arms and cloth
 * arrive last. `drag` is the share of the time the last part is late by.
 */
export function flow(a: BodyKey, b: BodyKey, u: number, ease: (k: number) => number, drag = 0.3): BodyKey {
  const at = (late: number) => ease(clamp((u - drag * late) / (1 - drag)));
  const body = blend(a, b, at(0));
  const head = blend(a, b, at(0.4)), arms = blend(a, b, at(0.6)), hands = blend(a, b, at(0.85)), cloth = blend(a, b, at(1));
  return { ...body, head: head.head, armL: arms.armL, armR: arms.armR, elbowL: hands.elbowL, elbowR: hands.elbowR, wrist: hands.wrist, cape: cloth.cape };
}

export const shake = (k: BodyKey, amp: number, n: number): BodyKey => amp === 0 ? k : {
  ...k,
  spine: [k.spine[0] + amp * 0.5 * Math.sin(n * 2.1), k.spine[1], k.spine[2] + amp * Math.sin(n * 3.3)],
  head: [k.head[0], k.head[1], k.head[2] - amp * Math.sin(n * 3.3)],
  armL: [k.armL[0] + amp * 1.6 * Math.sin(n * 4.7), k.armL[1], k.armL[2]],
  armR: [k.armR[0] + amp * 1.6 * Math.cos(n * 4.1), k.armR[1], k.armR[2]],
};

export function fallKey(u: number): BodyKey {
  let i = 1;
  while (i < FALL_KEYS.length - 1 && u > FALL_KEYS[i][0]) i++;
  const [t0, a] = FALL_KEYS[i - 1], [t1, b] = FALL_KEYS[i];
  const k = clamp((u - t0) / (t1 - t0));
  // Falls gather speed; everything after the landing is muscle.
  return blend(a, b, t1 <= 0.06 ? easeOut(k) : t1 <= 0.215 ? (t1 > 0.14 ? easeIn(k) : k) : smooth(k));
}

/** Height of the soles on the picture. */
export const FLOOR = 0.07;
/** Points of the plain body that can touch the floor: [part, corners]. */
const CONTACT: readonly (readonly ['kneeL' | 'kneeR' | 'elbowL' | 'elbowR' | 'chest' | 'head', readonly V[]])[] = [
  ['kneeL', [[-0.13, -0.34, -0.13], [0.13, -0.34, -0.13], [-0.13, -0.34, 0.19], [0.13, -0.34, 0.19], [0, 0, 0.13]]],
  ['kneeR', [[-0.13, -0.34, -0.13], [0.13, -0.34, -0.13], [-0.13, -0.34, 0.19], [0.13, -0.34, 0.19], [0, 0, 0.13]]],
  ['elbowL', [[0, -0.32, 0]]],
  ['elbowR', [[0, -0.32, 0]]],
  ['chest', [[-0.31, -0.32, -0.19], [0.31, -0.32, -0.19], [-0.31, 0.32, -0.19], [0.31, 0.32, -0.19]]],
  ['head', [[-0.4, 0.36, -0.38], [0.4, 0.36, -0.38], [0, -0.36, -0.38]]],
];

/** How far a side-on fighter is turned back to the viewer, so it stands three quarters on, as fighting games show theirs. */
export const STANCE_TURN = 0.35;
/** The feet spread this much with it, or one leg hides the other. */
const STANCE_SPREAD = 0.15;

/**
 * Share of that turn a body yaw gets: none facing the camera or facing away, all of it from the fighting side-on angle
 * to a quarter turn. Continuous all the way round, so a spin has no jump in it.
 */
export function stanceOpen(yaw: number): number {
  const a = yaw - Math.PI * 2 * Math.round(yaw / (Math.PI * 2));
  if (a <= 0) return 0;
  return Math.min(1, a / FACING, (Math.PI - a) / (Math.PI / 2));
}

/** Sets the rig's joints, then puts the body's lowest point on the floor, so nothing hovers or sinks. */
export function applyBodyKey(rig: Hero3DSkeleton, k: BodyKey): void {
  const open = stanceOpen(k.yaw);
  rig.root.rotation.set(0, k.yaw - STANCE_TURN * open, 0);
  rig.hips.position.set(0, 0.65, 0);
  rig.hips.rotation.set(k.tilt, k.twist, 0);
  rig.spine.rotation.set(...k.spine);
  rig.head.rotation.set(...k.head);
  rig.armL.rotation.set(...k.armL);
  rig.armR.rotation.set(...k.armR);
  rig.elbowL.rotation.set(k.elbowL, 0, 0);
  rig.elbowR.rotation.set(k.elbowR, 0, 0);
  rig.legL.rotation.set(...k.legL);
  rig.legR.rotation.set(...k.legR);
  rig.kneeL.rotation.set(k.kneeL, 0, 0);
  rig.kneeR.rotation.set(k.kneeR, 0, 0);
  rig.capeSocket.rotation.set(k.cape, 0, 0);
  rig.weaponSocketR.userData.wrist = k.wrist;
  rig.weaponSocketL.userData.wrist = -Math.max(0, k.spine[0] + k.armL[0] + k.elbowL + 0.8);
  rig.weaponSocketR.userData.grip = k.grip;
  rig.weaponSocketL.userData.grip = k.grip;
  rig.legL.rotation.z -= STANCE_SPREAD * open;
  rig.legR.rotation.z += STANCE_SPREAD * open;
  rig.hips.position.y += FLOOR + k.lift - lowestPoint(rig);
}

export function lowestPoint(rig: Hero3DSkeleton): number {
  rig.root.updateMatrixWorld(true);
  let low = Infinity;
  for (const [part, points] of CONTACT) {
    const e = rig[part].matrixWorld.elements;
    for (const [x, y, z] of points) low = Math.min(low, e[1] * x + e[5] * y + e[9] * z + e[13]);
  }
  return low;
}
