// Puts a weapon where it has to be. A blow is drawn by hand as a body position; whether the blade then really meets the
// other one depends on how long it is, how it sits in the hand and how long the arm is. So the arm (and a little of the
// trunk) is worked out backwards from the point where the weapons touch: shoulder, elbow and wrist are turned until the
// weapon runs through that point at the angle asked for, as close to the drawn position as they can stay.
import * as THREE from 'three';
import type { Hero3DSkeleton } from './skeleton';

/** What of a weapon meets the other one, in the hand's own space. */
export interface WeaponShape {
  /** The spot on the metal that takes the blow. */
  spot: THREE.Vector3;
  /** Its far end; null for a bare hand. */
  tip: THREE.Vector3 | null;
}

/** Fists, claws and the like: the arm itself is the weapon. */
export const isShort = ({ tip }: WeaponShape): boolean => !tip || tip.length() < 0.42;

/** On the picture of a fighter facing right: shares of its width and height, and the weapon's angle (0 level, 90 straight up). */
export interface WeaponGoal { x: number; y: number; angle: number }

/** Below this a weapon is part of the hand. */
const HAND_SIZE = 0.24;
/** Blades take a blow a little past their middle. */
const SWEET = 0.6;
const PATCH = 0.12;

/** Reads a weapon's shape off its meshes, whatever it is: the spot is always on the weapon, never in the bend of a scythe. */
export function weaponShapeOf(socket: THREE.Object3D, polearm: boolean): WeaponShape {
  socket.updateWorldMatrix(true, true);
  const toSocket = socket.matrixWorld.clone().invert();
  const points: THREE.Vector3[] = [];
  const corner = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  socket.traverseVisible((o) => {
    const mesh = o as THREE.Mesh;
    const position = mesh.isMesh ? mesh.geometry.getAttribute('position') : null;
    const material = mesh.material as THREE.Material | undefined;
    // Glows and trails are light, not metal.
    if (!position || !material || Array.isArray(material) || (material.transparent && material.opacity < 0.95)) return;
    const m = toSocket.clone().multiply(mesh.matrixWorld);
    const index = mesh.geometry.index;
    const count = index ? index.count : position.count;
    for (let i = 0; i + 2 < count; i += 3) {
      corner.forEach((v, n) => v.fromBufferAttribute(position, index ? index.getX(i + n) : i + n).applyMatrix4(m));
      const steps = Math.min(12, Math.ceil(Math.max(corner[0].distanceTo(corner[1]), corner[1].distanceTo(corner[2]), corner[2].distanceTo(corner[0])) / 0.06));
      for (let a = 0; a <= steps; a++) for (let b = 0; b <= steps - a; b++) {
        points.push(new THREE.Vector3().addScaledVector(corner[0], a / steps).addScaledVector(corner[1], b / steps).addScaledVector(corner[2], (steps - a - b) / steps));
      }
    }
  });
  let far: THREE.Vector3 | null = null;
  for (const v of points) if (!(polearm && v.y < 0) && (!far || v.lengthSq() > far.lengthSq())) far = v;
  if (!far || far.length() < HAND_SIZE) return { spot: new THREE.Vector3(0, -0.02, 0.02), tip: null };
  const length = far.length();
  const axis = far.clone().divideScalar(length);
  const near = points.filter((v) => Math.abs(v.dot(axis) / length - SWEET) < PATCH);
  const spot = axis.clone().multiplyScalar(length * SWEET);
  if (near.length > 0) {
    // The middle of the thickest part around there.
    const spread = 0.12;
    let best = near[0], most = -1;
    const some = near.length > 160 ? near.filter((_, i) => i % Math.ceil(near.length / 160) === 0) : near;
    for (const v of some) {
      const n = some.reduce((sum, w) => sum + (v.distanceTo(w) < spread ? 1 : 0), 0) - v.distanceTo(spot) * 8;
      if (n > most) { most = n; best = v; }
    }
    const around = some.filter((w) => w.distanceTo(best) < spread);
    spot.set(0, 0, 0);
    for (const w of around) spot.add(w);
    spot.divideScalar(around.length);
  }
  return { spot, tip: far };
}

/** The joints the solver turns: trunk (bend, twist), shoulder, elbow, wrist. */
export type ReachJoints = [number, number, number, number, number, number, number];
const read = (rig: Hero3DSkeleton): ReachJoints => [
  rig.spine.rotation.x, rig.spine.rotation.y, rig.armR.rotation.x, rig.armR.rotation.y, rig.armR.rotation.z, rig.elbowR.rotation.x, rig.weaponSocketR.rotation.x,
];
const write = (rig: Hero3DSkeleton, j: ArrayLike<number>) => {
  rig.spine.rotation.x = j[0];
  rig.spine.rotation.y = j[1];
  rig.armR.rotation.set(j[2], j[3], j[4]);
  rig.elbowR.rotation.x = j[5];
  rig.weaponSocketR.rotation.x = j[6];
};
export const addReach = (rig: Hero3DSkeleton, by: ReachJoints, share: number): void => write(rig, read(rig).map((v, i) => v + by[i] * share));

/** How unwilling each joint is to leave the drawn position, and how far it can go at all. */
const STIFF: ReachJoints = [0.5, 0.16, 0.035, 0.05, 0.06, 0.035, 0.012];
const LIMITS: readonly (readonly [number, number])[] = [[-0.35, 0.42], [-1.0, 0.5], [-3.0, 0.9], [-0.9, 0.9], [-0.55, 1.1], [-2.3, -0.04], [-20, 20]];
/** A bare hand is short: the back stays straight, or the head hangs in front of the fist. */
const UPRIGHT_BACK: readonly [number, number] = [-0.35, 0.02];
/** Height matters most: the ground under the fighters can be shared out, a blade in the air cannot. */
const PULL = { x: 2.6, y: 8, aim: 0.55, fist: 0.12 } as const;
const ROUNDS = 26;
/** Slightly towards the viewer, so the weapon passes in front of its own body. */
const OUT = 0.22;

const eye = new THREE.Matrix4();
/** Where a point of the weapon hand is on the picture, 0..1 from the left and from the top. */
export function onPicture(v: THREE.Vector3, camera: THREE.Camera): [number, number] {
  const p = v.clone().project(camera);
  return [p.x * 0.5 + 0.5, 0.5 - p.y * 0.5];
}

/** Turns the arm until the weapon is at its goal; returns by how much each joint moved. */
export function reachWeapon(rig: Hero3DSkeleton, camera: THREE.Camera, shape: WeaponShape, goal: WeaponGoal): ReachJoints {
  camera.updateMatrixWorld();
  eye.copy((camera as THREE.PerspectiveCamera).projectionMatrix).multiply(camera.matrixWorldInverse);
  rig.hips.updateWorldMatrix(true, false);
  const hips = rig.hips.matrixWorld;
  const chain = [rig.spine, rig.chest, rig.armR, rig.elbowR, rig.weaponSocketR];
  const world = new THREE.Matrix4(), elbowAt = new THREE.Vector3(), hand = new THREE.Vector3(), spot = new THREE.Vector3(), end = new THREE.Vector3();
  const a = (goal.angle * Math.PI) / 180;
  const aim = new THREE.Vector3(Math.cos(a), Math.sin(a), OUT).normalize();
  const start = read(rig);
  const limits = !isShort(shape) ? LIMITS : [UPRIGHT_BACK, ...LIMITS.slice(1)];
  const pull = shape.tip ? PULL.aim : PULL.fist;
  const miss = (j: number[]): number[] => {
    write(rig, j);
    world.copy(hips);
    for (const part of chain) {
      part.updateMatrix();
      world.multiply(part.matrix);
      if (part === rig.elbowR) elbowAt.setFromMatrixPosition(world);
    }
    hand.setFromMatrixPosition(world);
    spot.copy(shape.spot).applyMatrix4(world);
    if (shape.tip) end.copy(shape.tip).applyMatrix4(world).sub(hand).normalize();
    else end.copy(hand).sub(elbowAt).normalize();
    spot.applyMatrix4(eye);
    return [
      (spot.x * 0.5 + 0.5 - goal.x) * PULL.x, (0.5 - spot.y * 0.5 - goal.y) * PULL.y,
      (end.x - aim.x) * pull, (end.y - aim.y) * pull, (end.z - aim.z) * pull * 0.6,
      ...j.map((v, i) => (v - start[i]) * STIFF[i]),
      ...j.map((v, i) => Math.max(0, limits[i][0] - v, v - limits[i][1]) * 3),
    ];
  };
  const cost = (r: number[]) => r.reduce((sum, v) => sum + v * v, 0);
  const n = start.length;
  let best = Infinity, found: number[] = [...start];
  // The wrist can start from anywhere: a shaft and a blade lie opposite ways in the hand.
  for (const turn of [0, 1.6, -1.6]) {
    let j: number[] = [...start];
    j[6] += turn;
    let r = miss(j), c = cost(r), damp = 0.01;
    for (let round = 0; round < ROUNDS; round++) {
      const slope = j.map((_, i) => {
        const k = [...j];
        k[i] += 1e-4;
        return miss(k).map((v, m) => (v - r[m]) / 1e-4);
      });
      const square = slope.map((p, i) => [...slope.map((q, m) => p.reduce((sum, v, s) => sum + v * q[s], 0) + (i === m ? damp : 0)), -p.reduce((sum, v, s) => sum + v * r[s], 0)]);
      const step = solve(square);
      const next = j.map((v, i) => v + Math.max(-0.5, Math.min(0.5, step[i])));
      const nr = miss(next), nc = cost(nr);
      if (nc < c) {
        const gain = c - nc;
        j = next; r = nr; c = nc; damp = Math.max(1e-6, damp * 0.4);
        if (gain < 1e-7) break;
      } else {
        damp *= 6;
        if (damp > 1e3) break;
      }
    }
    if (c < best - 1e-4) { best = c; found = j; }
    if (best < 0.02) break;
  }
  write(rig, found);
  return found.map((v, i) => v - start[i]).slice(0, n) as ReachJoints;
}

/** Gauss with row swaps on [A | b]. */
function solve(m: number[][]): number[] {
  const n = m.length;
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let k = i + 1; k < n; k++) if (Math.abs(m[k][i]) > Math.abs(m[p][i])) p = k;
    [m[i], m[p]] = [m[p], m[i]];
    for (let k = i + 1; k < n; k++) {
      const f = m[k][i] / m[i][i];
      for (let c = i; c <= n; c++) m[k][c] -= f * m[i][c];
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let i = n - 1; i >= 0; i--) x[i] = (m[i][n] - m[i].slice(i + 1, n).reduce((sum, v, k) => sum + v * x[i + 1 + k], 0)) / m[i][i];
  return x;
}
