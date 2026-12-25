// What the player sees of a fighting hero: the camera every sprite is painted with, and the two things a body does for it.
// The head looks round at the viewer as far as the neck allows, and nothing of it leaves the picture. Pure maths.
import * as THREE from 'three';
import type { Hero3DSkeleton } from './skeleton';

/** The one camera of the 256x192 sprites. */
export const SPRITE_CAMERA = { fov: 34, aspect: 256 / 192, y: 1.25, z: 4.65, lookY: 1.12 } as const;

export function spriteCamera(): THREE.PerspectiveCamera {
  const camera = new THREE.PerspectiveCamera(SPRITE_CAMERA.fov, SPRITE_CAMERA.aspect, 0.1, 30);
  camera.position.set(0, SPRITE_CAMERA.y, SPRITE_CAMERA.z);
  camera.lookAt(0, SPRITE_CAMERA.lookY, 0);
  camera.updateMatrixWorld(true);
  return camera;
}

/** The furthest a face turns from the viewer: sideways, down (a hat brim hides it soon) and up. Radians. */
const SIDE = 0.56;
const DOWN = 0.2;
const UP = 0.42;
/** A neck turns this far from the chest; a body turned further away takes the head with it. */
const NECK = 1.35;

/** Hardly changes small turns, never passes `most`. */
const soft = (a: number, most: number) => most * Math.tanh(a / most);

const body = new THREE.Quaternion(), headTurn = new THREE.Quaternion(), away = new THREE.Quaternion();
const roll = new THREE.Euler();
const face = new THREE.Vector3(), wanted = new THREE.Vector3(), front = new THREE.Vector3();

/**
 * Turns the head towards the viewer: a fighter that is side-on, bent over a blow or whirling still shows its face. The
 * head keeps its roll, so a somersault stays one; `level` takes that share of it away. `share` 0 leaves the drawn head.
 */
export function faceViewer(rig: Hero3DSkeleton, share = 1, level = 0): void {
  body.copy(rig.root.quaternion).multiply(rig.hips.quaternion).multiply(rig.spine.quaternion);
  headTurn.copy(body).multiply(rig.head.quaternion);
  face.set(0, 0, 1).applyQuaternion(headTurn);
  const yaw = soft(Math.atan2(face.x, face.z), SIDE);
  const drop = Math.asin(THREE.MathUtils.clamp(-face.y, -1, 1));
  const pitch = soft(drop, drop > 0 ? DOWN : UP);
  wanted.set(Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
  front.set(0, 0, 1).applyQuaternion(body);
  const twist = front.angleTo(wanted);
  const reach = twist <= NECK ? 1 : THREE.MathUtils.smoothstep(Math.PI - twist, 0, Math.PI - NECK);
  away.setFromUnitVectors(face, wanted);
  const target = away.multiply(headTurn);
  if (level > 0) {
    roll.setFromQuaternion(target, 'YXZ');
    roll.z *= 1 - level;
    target.setFromEuler(roll);
  }
  target.premultiply(body.invert());
  rig.head.quaternion.slerp(target, share * reach);
}

const CHEST = { x: 0.31, y: 0.32, z: 0.19 };
/** The underside of the head box, in the head's own space. */
const JAW = [-0.4, 0, 0.4].flatMap((x) => [-0.36, -0.18, 0, 0.18, 0.36].map((z) => new THREE.Vector3(x, -0.38, z)));
const probe = new THREE.Vector3();

/** How deep the deepest part of the jaw is inside the chest box. */
export function chinSink(rig: Hero3DSkeleton): number {
  let deep = 0;
  for (const p of JAW) {
    probe.copy(p).applyQuaternion(rig.head.quaternion).add(rig.head.position);
    if (Math.abs(probe.x) < CHEST.x && Math.abs(probe.z) < CHEST.z) deep = Math.max(deep, CHEST.y - probe.y);
  }
  return deep;
}

/** Widest directions of a head, hat and hair included, are enough to know whether it is on the picture. */
const WAYS = [-1, 0, 1].flatMap((x) => [-1, 0, 1].flatMap((y) => [-1, 0, 1].map((z) => new THREE.Vector3(x, y, z)))).filter((v) => v.lengthSq() > 0);

/** The outermost points of the head with everything worn on it, in its own space. Measured once per rig, after its gear is on. */
export function headShape(rig: Hero3DSkeleton): readonly THREE.Vector3[] {
  const known = rig.head.userData.shape as THREE.Vector3[] | undefined;
  if (known) return known;
  rig.root.updateMatrixWorld(true);
  const toHead = rig.head.matrixWorld.clone().invert();
  const far = WAYS.map(() => -Infinity), at = WAYS.map(() => new THREE.Vector3());
  const v = new THREE.Vector3(), m = new THREE.Matrix4();
  rig.head.traverse((o) => {
    const mesh = o as THREE.Mesh;
    const position = mesh.isMesh ? mesh.geometry.getAttribute('position') : null;
    const material = mesh.material as THREE.Material | undefined;
    // Glows are light, not the head.
    if (!position || !material || Array.isArray(material) || (material.transparent && material.opacity < 0.95)) return;
    m.copy(toHead).multiply(mesh.matrixWorld);
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(m);
      WAYS.forEach((way, n) => {
        const d = v.dot(way);
        if (d > far[n]) { far[n] = d; at[n].copy(v); }
      });
    }
  });
  return (rig.head.userData.shape = at);
}

const TILT = Math.atan2(SPRITE_CAMERA.y - SPRITE_CAMERA.lookY, SPRITE_CAMERA.z);
const HALF = Math.tan((SPRITE_CAMERA.fov / 2) * (Math.PI / 180));
/** Kept free above and below, as a share of half the picture. */
const MARGIN = 0.03;

/** The heights a point this near the camera can have and still be on the picture. */
const bounds = (z: number): [number, number] => {
  const depth = SPRITE_CAMERA.z - z;
  const slope = (n: number) => SPRITE_CAMERA.y + depth * Math.tan(Math.atan(n) - TILT);
  return [slope(-HALF * (1 - MARGIN)), slope(HALF * (1 - MARGIN))];
};

/** How far the head sticks out above the picture (positive) or below it (negative), in world units. */
export function headOverflow(rig: Hero3DSkeleton): number {
  rig.root.updateMatrixWorld(true);
  let over = 0, under = 0;
  for (const p of headShape(rig)) {
    probe.copy(p).applyMatrix4(rig.head.matrixWorld);
    const [low, high] = bounds(probe.z);
    over = Math.max(over, probe.y - high);
    under = Math.max(under, low - probe.y);
  }
  return over > 0 ? over : -under;
}

/** Radians between where the face points and the viewer: under about 1 both eyes are seen. */
export function faceTurn(rig: Hero3DSkeleton): number {
  rig.root.updateMatrixWorld(true);
  const e = rig.head.matrixWorld.elements;
  const to = new THREE.Vector3(-e[12], SPRITE_CAMERA.y - e[13], SPRITE_CAMERA.z - e[14]);
  return new THREE.Vector3(e[8], e[9], e[10]).angleTo(to);
}
