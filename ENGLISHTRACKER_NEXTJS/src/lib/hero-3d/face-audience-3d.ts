// Keeps a dancing or cheering hero readable: the face to the audience, hat brims off the eyes, the chin clear of the
// collar, hands beside the face and the jump inside the picture. Smooth soft limits on the sampled pose, so nothing
// pops and every accent lands on the same beat. Pure maths, a few dozen operations per frame.
import type { DanceJoints, Vec3 } from './dances-3d';

export type Quat = [number, number, number, number];

export function unit(q: Quat): Quat {
  const n = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  return [q[0] / n, q[1] / n, q[2] / n, q[3] / n];
}

/** Same angle order as the rig's joints (three.js 'XYZ'). */
export function toQuat([x, y, z]: Vec3): Quat {
  const c1 = Math.cos(x / 2), c2 = Math.cos(y / 2), c3 = Math.cos(z / 2);
  const s1 = Math.sin(x / 2), s2 = Math.sin(y / 2), s3 = Math.sin(z / 2);
  return [s1 * c2 * c3 + c1 * s2 * s3, c1 * s2 * c3 - s1 * c2 * s3, c1 * c2 * s3 + s1 * s2 * c3, c1 * c2 * c3 - s1 * s2 * s3];
}

export function toAngles([x, y, z, w]: Quat): Vec3 {
  const m13 = 2 * (x * z + w * y);
  const ay = Math.asin(Math.max(-1, Math.min(1, m13)));
  if (Math.abs(m13) > 0.99999) return [Math.atan2(2 * (y * z + w * x), 1 - 2 * (x * x + z * z)), ay, 0];
  return [Math.atan2(-2 * (y * z - w * x), 1 - 2 * (x * x + y * y)), ay, Math.atan2(-2 * (x * y - w * z), 1 - 2 * (y * y + z * z))];
}

export const times = (a: Quat, b: Quat): Quat => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const back = (q: Quat): Quat => [-q[0], -q[1], -q[2], q[3]];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const plus = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const norm = (a: Vec3): Vec3 => { const n = Math.hypot(...a) || 1; return [a[0] / n, a[1] / n, a[2] / n]; };
/** Turns a vector by a rotation. */
export const spun = (q: Quat, v: Vec3): Vec3 => {
  const u: Vec3 = [q[0], q[1], q[2]];
  const t = cross(u, v);
  const s = cross(u, t);
  return [v[0] + 2 * (q[3] * t[0] + s[0]), v[1] + 2 * (q[3] * t[1] + s[1]), v[2] + 2 * (q[3] * t[2] + s[2])];
};
const about = (axis: Vec3, a: number): Quat => { const s = Math.sin(a / 2); return [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(a / 2)]; };

const RAD = Math.PI / 180;
const TAU = Math.PI * 2;
const step = (lo: number, hi: number, v: number) => { const k = Math.max(0, Math.min(1, (v - lo) / (hi - lo))); return k * k * (3 - 2 * k); };
/** Unchanged up to `free`, then ever slower towards `most`; the slope never jumps. */
export const soften = (v: number, free: number, most: number): number =>
  v <= free ? v : most - (most - free) * Math.exp(-(v - free) / (most - free));

/** The rig: hips to chest, chest to neck, neck to the middle of the head, shoulders, and down the arm (see skeleton.ts). */
const CHEST: Vec3 = [0, 0.32, 0];
const NECK: Vec3 = [0, 0.36, 0];
const HEAD: Vec3 = [0, 0.36, 0];
const SHOULDER_X = 0.44, SHOULDER_Y = 0.22, UPPER = 0.18, FORE = 0.24;
/** Every hero is filmed from here. */
const CAMERA: Vec3 = [0, 1.25, 4.65];
const UP_Y: Vec3 = [0, 1, 0];
const AHEAD: Vec3 = [0, 0, 1];

/** How far the chest may turn from the audience, and the face: sideways, down (a hat brim soon covers the eyes) and up. */
const CHEST_FREE = 25 * RAD, CHEST_MOST = 58 * RAD;
const FACE_SIDE = 34 * RAD, FACE_DOWN = 17 * RAD, FACE_UP = 24 * RAD;
const FACE_FREE = 0.45;
/** A head may lean this far to a shoulder. */
const TILT_FREE = 16 * RAD, TILT_MOST = 28 * RAD;

const CHEST_RATE = 1.2, FACE_RATE = 1.3;
const HANDOVER = 24 * RAD;

/**
 * A turn away from the audience, held back near the front. Past the side it goes on at `rate` times the speed until both
 * meet at the back, so a full spin still goes all the way round and shows the back only briefly.
 */
const heldBack = (v: number, free: number, most: number, rate: number): number => {
  const front = soften(v, free, most), round = Math.PI - rate * (Math.PI - v);
  const near = Math.max(0, 1 - Math.abs(front - round) / HANDOVER);
  return Math.max(front, round) + (HANDOVER * near * near) / 4;
};
/**
 * The turn that brings a face looking along `ahead` within sight of the camera, by the shortest way. The limit is an
 * ellipse round the line to the camera, so there is no corner to snap at. A look up or down is never part of a spin: the
 * higher rate keeps it at the limit.
 */
function faceTurn(ahead: Vec3, eye: Vec3): Quat {
  const cos = Math.max(-1, Math.min(1, dot(ahead, eye)));
  const off = Math.acos(cos);
  const axis = cross(ahead, eye);
  const n = Math.hypot(...axis);
  if (n < 1e-6) return [0, 0, 0, 1];
  const side = norm(cross(UP_Y, eye)), up = cross(eye, side);
  const x = dot(ahead, side) / n, y = dot(ahead, up) / n;
  const most = 1 / Math.hypot(x / FACE_SIDE, y / (y < 0 ? FACE_DOWN : FACE_UP));
  return about([axis[0] / n, axis[1] / n, axis[2] / n], off - heldBack(off, FACE_FREE * most, most, FACE_RATE + y * y));
}

/** The head brought to the audience: first where it looks, then how far it hangs to one side. */
function headToAudience(raw: Quat, eye: Vec3): Quat {
  const q = times(faceTurn(spun(raw, AHEAD), eye), raw);
  const ahead = spun(q, AHEAD), up = spun(q, UP_Y);
  const level = cross(UP_Y, ahead);
  const tilt = Math.atan2(dot(up, level), dot(up, cross(ahead, level)));
  const over = Math.abs(tilt) - soften(Math.abs(tilt), TILT_FREE, TILT_MOST);
  return over === 0 ? q : times(about(ahead, Math.sign(tilt) * over * step(0.2, 0.6, Math.hypot(...level))), q);
}

/** Height of the middle of the head at which hair starts to leave the picture (standing: 1.72). */
const HEAD_FREE = 1.82, HEAD_MOST = 1.93;

/** Half the face, with room for the fist, on the plane of the face. */
const FACE_X = 0.52, FACE_Y = 0.52;

/**
 * How deep a point covers the face, as the camera sees it (0 beside it or behind it), and how much of the way out is
 * down: a hand at the jaw, or across the body, drops under the chin; one up at the eyes goes out to its own side.
 */
function covers(point: Vec3, head: Vec3, headTurn: Quat, side: number): [number, number] {
  const inv = back(headTurn);
  const p = spun(inv, plus(point, [-head[0], -head[1], -head[2]]));
  const c = spun(inv, plus(CAMERA, [-head[0], -head[1], -head[2]]));
  const k = (c[2] - 0.38) / Math.max(0.5, c[2] - p[2]);
  const x = c[0] + (p[0] - c[0]) * k, y = c[1] + (p[1] - c[1]) * k;
  const deep = Math.max(0, FACE_X - Math.abs(x)) * step(0, 0.12, FACE_Y - Math.abs(y)) * step(0.1, 0.4, p[2]);
  return [deep, 1 - step(-0.1, 0.25, y) * step(-0.1, 0.2, x * side)];
}

/** The head that keeps its face in sight on this body, in the head's own angles. */
export function faceAudienceHead(rootYaw: number, hips: Vec3, spine: Vec3, head: Vec3): Vec3 {
  const chest = times(times(about(UP_Y, rootYaw), toQuat(hips)), toQuat(spine));
  const turned = headToAudience(times(chest, toQuat(head)), norm([0, CAMERA[1] - 1.65, CAMERA[2]]));
  return toAngles(unit(times(back(chest), turned)));
}

/** A dance pose as the audience should see it. */
export function faceAudience(j: DanceJoints): DanceJoints {
  const hips = toQuat(j.hips ?? [0, 0, 0]);
  // The whole body turns back towards the front, hips, feet and all.
  const trunk = times(hips, toQuat(j.spine));
  const front = spun(times(about(UP_Y, j.rootYaw), trunk), AHEAD);
  const yaw = Math.atan2(front[0], front[2]);
  const eased = Math.sign(yaw) * heldBack(Math.abs(yaw), CHEST_FREE, CHEST_MOST, CHEST_RATE);
  let rootYaw = j.rootYaw + eased - yaw;
  rootYaw -= TAU * Math.round(rootYaw / TAU);
  const pelvis = times(about(UP_Y, rootYaw), hips);
  const at: Vec3 = [j.shift?.[0] ?? 0, j.hipsY, j.shift?.[1] ?? 0];

  let spine = j.spine;
  let chest = times(pelvis, toQuat(spine));
  let chestAt = plus(at, spun(chest, CHEST));
  let headAt = plus(chestAt, spun(chest, plus(NECK, HEAD)));
  // Only a jump brings the head this high, and a tall one would leave the picture.
  const sink = headAt[1] - soften(headAt[1], HEAD_FREE, HEAD_MOST);
  at[1] -= sink;
  headAt[1] -= sink;
  const raw = times(chest, toQuat(j.head));
  const headTurn = unit(headToAudience(raw, norm(plus(CAMERA, [-headAt[0], -headAt[1], -headAt[2]]))));
  // A nod the head had to give up goes on in the trunk, so the bow still reads.
  const lost = Math.max(0, spun(headTurn, AHEAD)[1] - spun(raw, AHEAD)[1]);
  const front2 = spun(chest, AHEAD);
  spine = toAngles(unit(times(toQuat(spine), about([1, 0, 0], soften(0.3 * lost, 0, 0.16) * Math.max(0, front2[2])))));
  chest = times(pelvis, toQuat(spine));
  chestAt = plus(at, spun(chest, CHEST));
  headAt = plus(plus(chestAt, spun(chest, NECK)), spun(headTurn, HEAD));

  const arm = (turn: Vec3, elbow: number, side: -1 | 1): [Vec3, number] => {
    const shoulder = plus(chestAt, spun(chest, [SHOULDER_X * side, SHOULDER_Y, 0]));
    const facing = step(0.1, 0.8, spun(chest, AHEAD)[2]);
    let q = toQuat(turn);
    let fold = elbow, moved = false;
    for (let i = 0; i < 4; i++) {
      const world = times(chest, q);
      const elbowAt = plus(shoulder, spun(world, [0, -UPPER, 0]));
      const reach = spun(times(world, about([1, 0, 0], fold)), [0, -FORE, 0]);
      const hand = plus(elbowAt, reach);
      const [atHand, handDown] = covers(hand, headAt, headTurn, side);
      const [atFore, foreDown] = covers(plus(elbowAt, [reach[0] / 2, reach[1] / 2, reach[2] / 2]), headAt, headTurn, side);
      const deep = atHand + 0.6 * atFore;
      if (deep <= 0) break;
      const down = (atHand * handDown + 0.6 * atFore * foreDown) / deep;
      // Swung about the shoulder towards the way out; a folded arm opens, or its fist would stay put.
      const way = cross(norm(plus(hand, [-shoulder[0], -shoulder[1], -shoulder[2]])), [side * (1 - down), -down, 0]);
      const n = Math.hypot(...way);
      q = times(back(chest), times(about(norm(way), Math.min(0.5, deep * 1.3) * n * facing), world));
      fold *= 1 - Math.min(0.5, deep) * facing;
      moved = true;
    }
    return moved ? [toAngles(unit(q)), fold] : [turn, elbow];
  };
  const [armL, elbowL] = arm(j.armL, j.elbowL ?? 0, -1), [armR, elbowR] = arm(j.armR, j.elbowR ?? 0, 1);
  return {
    ...j,
    rootYaw,
    hipsY: at[1],
    spine,
    head: toAngles(unit(times(back(chest), headTurn))),
    armL, armR, elbowL, elbowR,
  };
}
