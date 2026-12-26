// Shared pieces for the heroine gear sheets.
// Blades and hand pieces hang along -Y from the grip (idle turns them point up); polearms grow along +Y.
// Head box: 0.84 wide, 0.76 tall (top y = 0.38, face z = 0.38), so headgear stays above the brow or beside the face.
import * as THREE from 'three';
import { flatMat, toonMat } from '../materials';
import { box, cone, slab, torus, type Pt, type SignatureWeaponColours } from './signature-gear';

export interface Mats {
  blade: THREE.Material; edge: THREE.Material; core: THREE.Material; hilt: THREE.Material; guard: THREE.Material;
}
export type WeaponMaker = (g: THREE.Group, m: Mats) => void;
export type HeadMaker = (g: THREE.Group, accent: THREE.Material) => void;
export type BackMaker = (g: THREE.Group, a: THREE.Material, b: THREE.Material) => void;

export const mats = (c: SignatureWeaponColours): Mats => ({
  blade: toonMat(c.blade, c.edge, 0.35), edge: flatMat(c.edge), core: flatMat(c.core), hilt: toonMat(c.hilt), guard: toonMat(c.guard),
});

/** A hilt round the grip, for a blade that hangs below it. */
export const grip = (g: THREE.Group, m: Mats, w = 0.18) =>
  g.add(box(0.08, 0.26, 0.08, m.hilt, 0, 0.04), box(w, 0.05, 0.12, m.guard, 0, -0.1), box(0.11, 0.07, 0.1, m.guard, 0, 0.2));
/** A shaft that stands up from the hand, its head at `top`. */
export const shaft = (g: THREE.Group, m: Mats, top: number, w = 0.065) =>
  g.add(box(w, top + 0.35, w, m.hilt, 0, (top - 0.35) / 2), box(w * 2, 0.08, w * 2, m.guard, 0, top), box(w * 1.6, 0.07, w * 1.6, m.guard, 0, -0.35));

export function gem(r: number, m: THREE.Material, x: number, y: number, z = 0, sy = 1): THREE.Mesh {
  const o = new THREE.Mesh(new THREE.OctahedronGeometry(r, 0), m);
  o.position.set(x, y, z);
  o.scale.y = sy;
  return o;
}
export function ball(r: number, m: THREE.Material, x: number, y: number, z = 0): THREE.Mesh {
  const o = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m);
  o.position.set(x, y, z);
  return o;
}
/** A flat many-pointed star. */
export function star(r: number, m: THREE.Material, x: number, y: number, z: number, points = 5, inner = 0.45, spin = 0): THREE.Mesh {
  const pts: Pt[] = [];
  for (let i = 0; i < points * 2; i++) {
    const t = Math.PI / 2 + spin + (i * Math.PI) / points;
    const k = i % 2 ? r * inner : r;
    pts.push([x + Math.cos(t) * k, y + Math.sin(t) * k]);
  }
  return slab(pts, 0.04, m, z);
}
/** A flat oval leaf or petal from (x, y) pointing at angle t. */
export function petal(len: number, w: number, m: THREE.Material, x: number, y: number, z: number, t: number): THREE.Mesh {
  const c = Math.cos(t), s = Math.sin(t);
  const at = (along: number, side: number): Pt => [x + c * along - s * side, y + s * along + c * side];
  return slab([at(0, 0), at(len * 0.45, w / 2), at(len, 0), at(len * 0.45, -w / 2)], 0.035, m, z);
}
/** A five-petal blossom. */
export function blossom(g: THREE.Group, r: number, m: THREE.Material, heart: THREE.Material, x: number, y: number, z: number) {
  for (let i = 0; i < 5; i++) g.add(petal(r, r * 0.8, m, x, y, z, Math.PI / 2 + (i * Math.PI * 2) / 5));
  g.add(box(r * 0.4, r * 0.4, 0.03, heart, x, y, z + 0.03, Math.PI / 4));
}
/** A chain of links through the points. */
export function chain(g: THREE.Group, pts: readonly Pt[], r: number, m: THREE.Material, z = 0) {
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / (r * 1.6)));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const link = torus(r, r * 0.3, m, ax + (bx - ax) * t, ay + (by - ay) * t, z);
      link.scale.set(k % 2 ? 0.35 : 0.8, 1.15, 1);
      link.rotation.z = Math.atan2(by - ay, bx - ax) - Math.PI / 2;
      g.add(link);
    }
  }
}
export { box, cone, slab, torus, flatMat, toonMat };
