// Bespoke weapons, ★4 headgear and ★4 back effects for the lead heroes that used to share the themed template.
// Weapons hang along -Y from the grip and are extruded thin in z, so idle holds them point up, flat to the viewer.
// Head box: 0.84 wide, 0.76 tall (top y = 0.38, face z = 0.38); eyes sit at y 0, x ±0.19, so nothing covers them.
import * as THREE from 'three';
import { flatMat, toonMat } from '../materials';

export const SIGNATURE_WEAPON_IDS = [
  'snake-chokuto', 'fang-chokuto', 'fork-raiton',
  'surge-brace', 'tendril-gauntlet', 'surge-gauntlet',
  'crystal-edge', 'spine-cleaver',
  'notched-slab', 'fang-slab', 'twin-fang-slab',
  'curse-claws', 'cleave-arcs', 'shrine-flame',
  'short-kunai', 'fork-tanto', 'white-chakra-saber', 'vortex-glaive',
  'disc-yoyo', 'volt-claws', 'godspeed-talons',
  'tongue-katana', 'wave-katana', 'tiger-fang-katana',
  'nen-wrap', 'boulder-fist', 'three-sign-fist',
] as const;
export type SignatureWeaponId = (typeof SIGNATURE_WEAPON_IDS)[number];
export const SIGNATURE_HEADGEAR_IDS = [
  'hawkBrow', 'sparkCrest', 'boneJaw', 'devilHorn', 'curseHalfMask', 'houndVisage', 'voltEars', 'flameMane', 'leafSprig',
] as const;
export type SignatureHeadgearId = (typeof SIGNATURE_HEADGEAR_IDS)[number];
export const SIGNATURE_BACK_IDS = [
  'hawk-bolts', 'surge-rings', 'titan-spine', 'devil-shard-wing', 'curse-gate', 'eye-vortex', 'bolt-tail', 'flame-tiger', 'forest-surge',
] as const;
export type SignatureBackId = (typeof SIGNATURE_BACK_IDS)[number];

const has = <T extends string>(list: readonly T[], id: string): id is T => (list as readonly string[]).includes(id);
export const isSignatureWeapon = (id: string): id is SignatureWeaponId => has(SIGNATURE_WEAPON_IDS, id);
export const isSignatureHeadgear = (id: string): id is SignatureHeadgearId => has(SIGNATURE_HEADGEAR_IDS, id);
export const isSignatureBack = (id: string): id is SignatureBackId => has(SIGNATURE_BACK_IDS, id);

export interface SignatureWeaponColours { blade: string; edge: string; core: string; hilt: string; guard: string }

export const DARK = '#0b0e16';
export type Pt = readonly [number, number];

/** A flat polygon in the x/y plane, `d` thick. */
export function slab(pts: readonly Pt[], d: number, m: THREE.Material, z = 0): THREE.Mesh {
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  geo.translate(0, 0, z - d / 2);
  return new THREE.Mesh(geo, m);
}
export function box(w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0, rz = 0): THREE.Mesh {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  b.position.set(x, y, z);
  b.rotation.z = rz;
  return b;
}
export function cone(r: number, h: number, m: THREE.Material, x: number, y: number, z: number, rz = 0, seg = 4): THREE.Mesh {
  const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), m);
  c.position.set(x, y, z);
  c.rotation.z = rz;
  return c;
}
export function torus(r: number, t: number, m: THREE.Material, x = 0, y = 0, z = 0, arc = Math.PI * 2, rz = 0): THREE.Mesh {
  const c = new THREE.Mesh(new THREE.TorusGeometry(r, t, 5, 20, arc), m);
  c.position.set(x, y, z);
  c.rotation.z = rz;
  return c;
}
/** A zigzag bar through the points. */
export function zigzag(pts: readonly Pt[], w: number, m: THREE.Material, z = 0): THREE.Group {
  const g = new THREE.Group();
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    g.add(box(w, Math.hypot(bx - ax, by - ay) + w * 0.6, w * 0.7, m, (ax + bx) / 2, (ay + by) / 2, z, Math.atan2(by - ay, bx - ax) - Math.PI / 2));
  }
  return g;
}

/** The great blades are drawn smaller so they stay in frame and clear of the face. */
const SHRINK: Partial<Record<SignatureWeaponId, number>> = { 'spine-cleaver': 0.58, 'twin-fang-slab': 0.8, 'tiger-fang-katana': 0.74 };

export function buildSignatureWeapon(id: SignatureWeaponId, c: SignatureWeaponColours): THREE.Group {
  const g = new THREE.Group();
  const blade = toonMat(c.blade, c.edge, 0.35);
  const edge = flatMat(c.edge);
  const core = flatMat(c.core);
  const hilt = toonMat(c.hilt);
  const guard = toonMat(c.guard);
  const dark = toonMat(DARK);
  const grip = (w = 0.12) => g.add(box(0.08, 0.26, 0.08, hilt, 0, 0.04), box(w, 0.05, 0.12, guard, 0, -0.1), box(0.11, 0.07, 0.1, guard, 0, 0.2));
  const fist = (s: number, m: THREE.Material) => g.add(box(s, s, s, m, 0, 0, 0), box(s + 0.04, 0.07, s + 0.04, guard, 0, s / 2, 0));

  switch (id) {
    case 'snake-chokuto':
      grip(0.2);
      g.add(slab([[-0.06, -0.12], [0.06, -0.12], [0.06, -1.14], [-0.06, -1.3]], 0.045, blade), box(0.022, 1.05, 0.055, edge, 0.042, -0.66));
      for (let i = 0; i < 5; i++) g.add(torus(0.085, 0.022, guard, 0, -0.18 - i * 0.09, 0, Math.PI, i % 2 ? Math.PI / 2 : -Math.PI / 2));
      break;
    case 'fang-chokuto':
      grip(0.24);
      g.add(slab([[-0.07, -0.12], [0.07, -0.12], [0.07, -0.42], [0.18, -0.52], [0.07, -0.58], [0.07, -0.82], [0.18, -0.92], [0.07, -0.98], [0.07, -1.18], [-0.07, -1.36]], 0.045, blade));
      g.add(zigzag([[0.0, -0.18], [0.04, -0.45], [-0.03, -0.7], [0.03, -0.95], [-0.03, -1.22]], 0.035, core, 0.035));
      break;
    case 'fork-raiton':
      grip(0.34);
      g.add(slab([[-0.11, -0.12], [0.11, -0.12], [0.1, -0.8], [0.24, -1.3], [0.04, -1.08], [0, -1.5], [-0.05, -1.08], [-0.23, -1.24], [-0.1, -0.8]], 0.05, blade));
      for (const s of [-1, 1]) g.add(zigzag([[s * 0.13, -0.14], [s * 0.24, -0.42], [s * 0.14, -0.56], [s * 0.27, -0.86]], 0.04, edge));
      g.add(box(0.035, 1.1, 0.065, core, 0, -0.7));
      break;
    case 'surge-brace':
      fist(0.26, hilt);
      g.add(box(0.29, 0.05, 0.29, edge, 0, 0.04), box(0.29, 0.05, 0.29, edge, 0, -0.07));
      for (const x of [-0.08, 0, 0.08]) g.add(box(0.05, 0.07, 0.07, blade, x, -0.16, 0.1));
      break;
    case 'tendril-gauntlet':
      fist(0.3, blade);
      for (let i = 0; i < 4; i++) g.add(torus(0.21 + i * 0.015, 0.026, edge, 0, 0.14 - i * 0.1, 0, Math.PI * 1.35, i * 1.6));
      g.add(zigzag([[0.14, -0.14], [0.3, -0.26], [0.22, -0.4], [0.34, -0.5]], 0.045, flatMat(c.core)));
      break;
    case 'surge-gauntlet':
      fist(0.36, blade);
      g.add(box(0.4, 0.07, 0.4, edge, 0, 0.0));
      for (const s of [-1, 1]) g.add(slab([[s * 0.18, 0.14], [s * 0.42, 0.34], [s * 0.3, 0.1], [s * 0.46, 0.08], [s * 0.18, -0.08]], 0.05, edge));
      for (const x of [-0.11, 0, 0.11]) g.add(cone(0.055, 0.16, core, x, -0.25, 0.08, Math.PI));
      break;
    case 'crystal-edge':
      grip(0.18);
      g.add(slab([[-0.06, -0.12], [0.1, -0.12], [0.16, -0.38], [0.08, -0.46], [0.2, -0.74], [0.08, -0.8], [0.14, -1.06], [-0.02, -1.28], [-0.1, -0.86], [-0.06, -0.5]], 0.05, blade));
      for (const [x, y] of [[0.02, -0.32], [0.04, -0.62], [0.0, -0.92]] as const) g.add(box(0.07, 0.16, 0.07, core, x, y, 0, 0.5));
      break;
    case 'spine-cleaver':
      grip(0.3);
      for (let i = 0; i < 6; i++) {
        const y = -0.22 - i * 0.19;
        g.add(box(0.14, 0.15, 0.08, toonMat('#e7e5e4'), -0.04, y), slab([[0.02, y + 0.09], [0.26 - i * 0.015, y + 0.02], [0.2, y - 0.1], [0.02, y - 0.08]], 0.045, blade));
      }
      g.add(cone(0.08, 0.26, edge, 0, -1.45, 0, Math.PI));
      break;
    case 'notched-slab':
      grip(0.3);
      g.add(slab([[-0.13, -0.12], [0.13, -0.12], [0.15, -0.55], [0.06, -0.63], [0.16, -0.7], [0.17, -1.2], [-0.04, -1.34], [-0.15, -1.1]], 0.06, blade));
      g.add(box(0.035, 1.0, 0.07, edge, -0.11, -0.66));
      break;
    case 'fang-slab':
      grip(0.4);
      g.add(slab([[-0.16, -0.12], [0.16, -0.12], [0.2, -0.4], [0.3, -0.52], [0.19, -0.56], [0.22, -0.8], [0.32, -0.92], [0.2, -0.96], [0.22, -1.24], [0.0, -1.48], [-0.2, -1.2]], 0.065, dark));
      g.add(box(0.05, 1.15, 0.08, edge, -0.15, -0.7), box(0.05, 1.05, 0.08, edge, 0.14, -0.68));
      break;
    case 'twin-fang-slab':
      grip(0.46);
      for (const s of [-1, 1]) {
        g.add(slab([[s * 0.02, -0.12], [s * 0.2, -0.12], [s * 0.3, -0.6], [s * 0.36, -1.1], [s * 0.2, -1.55], [s * 0.14, -1.0], [s * 0.04, -0.7]], 0.065, dark));
        g.add(zigzag([[s * 0.21, -0.18], [s * 0.3, -0.62], [s * 0.35, -1.1], [s * 0.21, -1.5]], 0.04, edge));
      }
      g.add(box(0.09, 0.09, 0.09, core, 0, -0.34, 0, Math.PI / 4));
      break;
    case 'curse-claws':
      g.add(box(0.25, 0.1, 0.25, dark, 0, 0.06));
      for (const x of [-0.09, 0, 0.09]) g.add(cone(0.035, 0.24, edge, x, -0.19, 0.07, Math.PI));
      break;
    case 'cleave-arcs':
      g.add(box(0.26, 0.12, 0.26, dark, 0, 0.06));
      for (const [r, y] of [[0.22, -0.02], [0.32, -0.08]] as const) {
        g.add(torus(r, 0.028, edge, 0, y, 0.06, Math.PI, Math.PI), torus(r - 0.035, 0.012, core, 0, y, 0.07, Math.PI, Math.PI));
      }
      break;
    case 'shrine-flame':
      g.add(box(0.27, 0.14, 0.27, dark, 0, 0.06), torus(0.24, 0.03, guard, 0, -0.06, 0.04));
      g.add(cone(0.14, 0.42, edge, 0, -0.34, 0.02, Math.PI, 5), cone(0.08, 0.3, core, 0, -0.28, 0.09, Math.PI, 5));
      for (const s of [-1, 1]) g.add(cone(0.07, 0.26, edge, s * 0.2, -0.18, 0.02, Math.PI + s * 0.7, 5));
      break;
    case 'short-kunai':
      grip(0.16);
      g.add(slab([[-0.05, -0.12], [0.05, -0.12], [0.11, -0.34], [0, -0.64], [-0.11, -0.34]], 0.045, blade), torus(0.06, 0.018, guard, 0, 0.28));
      break;
    case 'fork-tanto':
      grip(0.14);
      g.add(slab([[-0.04, -0.12], [0.04, -0.12], [0.04, -0.8], [0, -0.95], [-0.04, -0.8]], 0.045, blade));
      for (const s of [-1, 1]) g.add(slab([[s * 0.05, -0.1], [s * 0.2, -0.14], [s * 0.19, -0.54], [s * 0.13, -0.24], [s * 0.05, -0.18]], 0.04, edge));
      break;
    case 'white-chakra-saber':
      grip(0.2);
      g.add(box(0.1, 0.96, 0.045, flatMat('#f8fafc'), 0, -0.62), cone(0.07, 0.24, flatMat('#f8fafc'), 0, -1.22, 0, Math.PI));
      g.add(box(0.035, 0.96, 0.055, core, 0.0, -0.62));
      for (const s of [-1, 1]) g.add(zigzag([[s * 0.07, -0.2], [s * 0.16, -0.46], [s * 0.08, -0.62], [s * 0.17, -0.9], [s * 0.07, -1.1]], 0.028, edge));
      break;
    case 'vortex-glaive':
      grip(0.24);
      g.add(torus(0.17, 0.035, guard, 0, -0.3), torus(0.08, 0.022, edge, 0, -0.3, 0.02, Math.PI * 1.5));
      g.add(slab([[-0.05, -0.47], [0.05, -0.47], [0.2, -0.8], [0.16, -1.15], [-0.04, -1.45], [0.04, -1.1], [-0.06, -0.8]], 0.05, blade));
      g.add(zigzag([[0.05, -0.55], [0.14, -0.85], [0.11, -1.12], [-0.01, -1.36]], 0.03, core, 0.035));
      break;
    case 'disc-yoyo': {
      fist(0.22, hilt);
      g.add(box(0.018, 0.36, 0.018, flatMat('#e2e8f0'), 0, -0.29));
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.09, 12), blade);
      disc.rotation.x = Math.PI / 2;
      disc.position.y = -0.56;
      g.add(disc, torus(0.09, 0.02, edge, 0, -0.56, 0.06), box(0.05, 0.05, 0.03, core, 0, -0.56, 0.07));
      break;
    }
    case 'volt-claws':
      fist(0.25, hilt);
      for (const x of [-0.1, 0, 0.1]) g.add(zigzag([[x, -0.1], [x * 1.3 + 0.04, -0.26], [x * 1.3 - 0.03, -0.36], [x * 1.6, -0.54]], 0.035, edge, 0.09));
      break;
    case 'godspeed-talons':
      fist(0.28, dark);
      for (const s of [-1, 0, 1]) g.add(slab([[s * 0.11 - 0.04, -0.12], [s * 0.11 + 0.04, -0.12], [s * 0.22 + 0.06, -0.44], [s * 0.2 - 0.02, -0.68], [s * 0.18 - 0.01, -0.42]], 0.045, flatMat('#f8fafc'), 0.08));
      for (const s of [-1, 1]) g.add(zigzag([[s * 0.18, 0.12], [s * 0.34, -0.04], [s * 0.25, -0.14], [s * 0.42, -0.32]], 0.035, edge));
      break;
    case 'tongue-katana':
      grip(0.26);
      g.add(slab([[-0.06, -0.12], [0.07, -0.12], [0.08, -0.5], [0.17, -0.44], [0.1, -0.66], [0.09, -0.86], [0.18, -0.8], [0.09, -1.04], [0.0, -1.3], [-0.07, -1.0]], 0.045, blade));
      g.add(box(0.025, 0.95, 0.055, core, 0, -0.62));
      break;
    case 'wave-katana':
      grip(0.3);
      g.add(slab([[-0.08, -0.12], [0.08, -0.12], [0.16, -0.34], [0.07, -0.54], [0.17, -0.76], [0.07, -0.98], [0.15, -1.16], [0.02, -1.44], [-0.06, -1.14], [-0.14, -0.92], [-0.06, -0.7], [-0.14, -0.46]], 0.05, blade));
      g.add(zigzag([[0, -0.18], [0.04, -0.45], [-0.02, -0.72], [0.04, -0.98], [0.0, -1.3]], 0.035, core, 0.035));
      break;
    case 'tiger-fang-katana':
      grip(0.3);
      for (const s of [-1, 1]) g.add(slab([[s * 0.1, -0.06], [s * 0.3, -0.12], [s * 0.26, -0.42], [s * 0.17, -0.2]], 0.07, toonMat('#f8fafc')));
      g.add(slab([[-0.1, -0.12], [0.1, -0.12], [0.2, -0.4], [0.11, -0.5], [0.24, -0.82], [0.12, -0.9], [0.22, -1.18], [0.0, -1.55], [-0.1, -1.12], [-0.18, -0.86], [-0.1, -0.7], [-0.18, -0.38]], 0.055, blade));
      g.add(box(0.05, 1.1, 0.07, core, 0, -0.72), box(0.1, 0.1, 0.1, core, 0, -0.1, 0.03, Math.PI / 4));
      break;
    case 'nen-wrap':
      fist(0.23, toonMat('#fde047'));
      g.add(torus(0.2, 0.022, flatMat('#fb923c'), 0, -0.02, 0.02));
      break;
    case 'boulder-fist': {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.27, 0), toonMat('#f59e0b', '#fde047', 0.4));
      g.add(rock, torus(0.34, 0.025, flatMat('#fde047'), 0, 0, 0, Math.PI * 1.5, 0.6));
      for (const [x, y] of [[-0.3, -0.18], [0.3, -0.24], [0.04, -0.4]] as const) g.add(box(0.09, 0.09, 0.09, flatMat('#fb923c'), x, y, 0.02, 0.6));
      break;
    }
    case 'three-sign-fist': {
      const core3 = new THREE.Mesh(new THREE.OctahedronGeometry(0.29, 0), toonMat('#fde047', '#ffffff', 0.5));
      g.add(core3, torus(0.4, 0.028, flatMat('#fb923c')));
      // Rock, paper and scissors orbit the fist.
      g.add(new THREE.Mesh(new THREE.DodecahedronGeometry(0.1, 0), flatMat('#fb923c')));
      g.children[g.children.length - 1].position.set(-0.36, -0.22, 0.04);
      g.add(box(0.16, 0.18, 0.04, flatMat('#ffffff'), 0.37, -0.22, 0.04, -0.3));
      for (const s of [-1, 1]) g.add(box(0.035, 0.24, 0.04, flatMat('#4ade80'), s * 0.05, -0.48, 0.04, s * 0.4));
      break;
    }
  }
  const k = SHRINK[id];
  if (!k) return g;
  // Scaled inside a wrapper: the registry overwrites the outer group's scale with the tier's size.
  g.scale.setScalar(k);
  return new THREE.Group().add(g);
}

export function buildSignatureHeadgear(id: SignatureHeadgearId, accent: string): THREE.Group {
  const g = new THREE.Group();
  const a = flatMat(accent);
  const dark = toonMat(DARK);
  const white = toonMat('#f8fafc');
  switch (id) {
    case 'hawkBrow':
      g.add(box(0.9, 0.08, 0.82, dark, 0, 0.29), slab([[-0.08, 0.3], [0, 0.46], [0.08, 0.3], [0, 0.22]], 0.05, a, 0.44));
      for (const s of [-1, 1]) g.add(slab([[s * 0.34, 0.28], [s * 0.72, 0.62], [s * 0.6, 0.38], [s * 0.76, 0.36], [s * 0.52, 0.2]], 0.05, a, 0.3));
      break;
    case 'sparkCrest':
      // Two swept lightning antennae over a low jaw guard.
      for (const s of [-1, 1]) g.add(zigzag([[s * 0.16, 0.36], [s * 0.3, 0.6], [s * 0.22, 0.66], [s * 0.42, 0.96]], 0.075, a, 0.2));
      g.add(box(0.5, 0.09, 0.07, white, 0, -0.34, 0.41), box(0.09, 0.2, 0.07, white, -0.3, -0.28, 0.41, -0.6), box(0.09, 0.2, 0.07, white, 0.3, -0.28, 0.41, 0.6));
      break;
    case 'boneJaw':
      for (const s of [-1, 1]) {
        g.add(box(0.1, 0.4, 0.2, white, s * 0.45, -0.14, 0.24));
        for (let i = 0; i < 3; i++) g.add(cone(0.045, 0.13, white, s * (0.36 - i * 0.09), -0.32, 0.41, i % 2 ? 0 : Math.PI));
      }
      g.add(slab([[-0.3, 0.3], [-0.16, 0.56], [-0.06, 0.34], [0, 0.62], [0.06, 0.34], [0.16, 0.56], [0.3, 0.3]], 0.07, white, 0.36), box(0.06, 0.06, 0.04, a, 0, 0.36, 0.42));
      break;
    case 'devilHorn':
      // One curved horn on the left, a torn band trailing on the right.
      g.add(box(0.9, 0.09, 0.82, dark, 0, 0.28), slab([[-0.42, 0.28], [-0.2, 0.34], [-0.3, 0.7], [-0.62, 1.0], [-0.48, 0.64]], 0.12, dark, 0.2));
      g.add(zigzag([[-0.34, 0.36], [-0.38, 0.66], [-0.58, 0.94]], 0.035, a, 0.28));
      for (const [y, rz] of [[0.22, -1.1], [0.1, -1.4]] as const) g.add(box(0.07, 0.34, 0.03, dark, 0.56, y, -0.1, rz));
      break;
    case 'curseHalfMask':
      g.add(slab([[0.34, 0.34], [0.5, 0.28], [0.5, -0.22], [0.3, -0.36], [0.36, -0.1], [0.3, 0.14]], 0.06, white, 0.4));
      g.add(slab([[0.36, 0.32], [0.62, 0.72], [0.52, 0.28]], 0.05, white, 0.36), box(0.08, 0.03, 0.02, a, 0.41, 0.02, 0.44), box(0.08, 0.03, 0.02, a, 0.41, -0.1, 0.44));
      break;
    case 'houndVisage':
      // Cloth mask over the mouth, a white hound mask pushed to the side of the head.
      g.add(box(0.82, 0.28, 0.8, toonMat('#1e293b'), 0, -0.21, 0.01));
      g.add(slab([[0.22, 0.24], [0.56, 0.24], [0.5, 0.56], [0.56, 0.78], [0.42, 0.62], [0.34, 0.62], [0.22, 0.76], [0.28, 0.54]], 0.07, white, 0.4));
      g.add(box(0.07, 0.035, 0.02, a, 0.32, 0.46, 0.45, 0.3), box(0.07, 0.035, 0.02, a, 0.46, 0.46, 0.45, -0.3), box(0.08, 0.07, 0.06, dark, 0.39, 0.3, 0.45));
      break;
    case 'voltEars':
      for (const s of [-1, 1]) {
        g.add(slab([[s * 0.14, 0.34], [s * 0.46, 0.78], [s * 0.44, 0.34]], 0.07, a, 0.22));
        g.add(slab([[s * 0.24, 0.38], [s * 0.4, 0.62], [s * 0.39, 0.38]], 0.03, toonMat('#0f172a'), 0.27));
        g.add(zigzag([[s * 0.48, 0.66], [s * 0.66, 0.56], [s * 0.58, 0.46], [s * 0.74, 0.34]], 0.035, a, 0.2));
      }
      break;
    case 'flameMane':
      for (let i = -3; i <= 3; i++) {
        const h = 0.34 - Math.abs(i) * 0.035 + (i % 2 ? -0.06 : 0.04);
        g.add(cone(0.085, h, flatMat(i % 2 ? '#dc2626' : accent), i * 0.13, 0.4 + h / 2, 0.14 - Math.abs(i) * 0.03, -i * 0.2));
      }
      for (const s of [-1, 1]) g.add(slab([[s * 0.4, 0.3], [s * 0.66, 0.5], [s * 0.58, 0.14], [s * 0.64, -0.08], [s * 0.44, 0.06]], 0.06, a, 0.12));
      break;
    case 'leafSprig':
      g.add(box(0.9, 0.08, 0.82, toonMat('#78350f'), 0, 0.28));
      for (const [x, y, rz, col] of [[0.3, 0.5, -0.5, '#4ade80'], [0.44, 0.42, -1.1, '#16a34a'], [0.2, 0.56, 0.1, '#86efac']] as const) {
        const leaf = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), toonMat(col));
        leaf.position.set(x, y, 0.36);
        leaf.rotation.z = rz;
        leaf.scale.set(0.55, 1.35, 0.35);
        g.add(leaf);
      }
      g.add(box(0.1, 0.1, 0.05, a, 0.28, 0.32, 0.43, Math.PI / 4));
      break;
  }
  return g;
}

export function buildSignatureBack(id: SignatureBackId, c: string, c2 = '#ffffff'): THREE.Group {
  const g = new THREE.Group();
  const a = flatMat(c);
  const b = flatMat(c2);
  switch (id) {
    case 'hawk-bolts':
      // A raptor's wings drawn in forked lightning.
      for (const s of [-1, 1]) {
        g.add(zigzag([[s * 0.2, 0.25], [s * 0.62, 0.72], [s * 0.66, 0.54], [s * 1.12, 1.02]], 0.09, a, -0.18));
        for (let i = 0; i < 4; i++) g.add(zigzag([[s * (0.44 + i * 0.18), 0.58 + i * 0.1], [s * (0.52 + i * 0.17), 0.3 + i * 0.07], [s * (0.46 + i * 0.19), 0.24 + i * 0.07], [s * (0.6 + i * 0.17), -0.12 + i * 0.12]], 0.055, i % 2 ? b : a, -0.2));
      }
      break;
    case 'surge-rings':
      // Stacked gear-shift dials with lightning spilling out.
      g.add(torus(0.74, 0.045, a, 0, 0.32, -0.22), torus(0.54, 0.025, b, 0, 0.32, -0.2));
      for (let i = 0; i < 10; i++) {
        const t = (i / 10) * Math.PI * 2;
        g.add(box(0.12, 0.14, 0.04, i % 2 ? b : a, Math.cos(t) * 0.82, 0.32 + Math.sin(t) * 0.82, -0.22, t - Math.PI / 2));
      }
      for (const s of [-1, 1]) g.add(zigzag([[s * 0.55, 0.2], [s * 0.86, 0.1], [s * 0.8, -0.04], [s * 1.12, -0.18]], 0.06, b, -0.18));
      break;
    case 'titan-spine': {
      const bone = toonMat('#e7e5e4');
      for (let i = 0; i < 6; i++) g.add(box(0.2 - i * 0.008, 0.13, 0.14, bone, 0, -0.1 + i * 0.22, -0.32));
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
        const y = 0.2 + i * 0.3;
        g.add(zigzag([[s * 0.1, y], [s * (0.66 + i * 0.1), y + 0.14], [s * (0.86 + i * 0.1), y - 0.14]], 0.075, bone, -0.26));
        g.add(cone(0.06, 0.18, a, s * (0.88 + i * 0.1), y - 0.26, -0.26, Math.PI));
      }
      for (const [x, y, r] of [[-0.6, 1.1, 0.16], [0.52, 1.2, 0.13], [0.0, 1.35, 0.18]] as const) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 7, 5), new THREE.MeshBasicMaterial({ color: c2, transparent: true, opacity: 0.55 }));
        puff.position.set(x, y, -0.3);
        g.add(puff);
      }
      break;
    }
    case 'devil-shard-wing': {
      // A single ragged wing of black blades on the hero's right side of the frame.
      const night = flatMat('#111118');
      for (let i = 0; i < 6; i++) {
        const t = 1.25 - i * 0.36;
        const len = 1.15 - i * 0.09;
        const tip: Pt = [0.18 + Math.cos(t) * len, 0.4 + Math.sin(t) * len];
        g.add(slab([[0.16, 0.5], tip, [0.18 + Math.cos(t - 0.3) * len * 0.5, 0.4 + Math.sin(t - 0.3) * len * 0.5]], 0.04, night, -0.2 - i * 0.005));
        g.add(zigzag([[0.18, 0.46], tip], 0.03, a, -0.17));
      }
      g.add(zigzag([[-0.2, 0.45], [-0.62, 0.66], [-0.56, 0.4], [-0.82, 0.34]], 0.06, a, -0.2));
      break;
    }
    case 'curse-gate': {
      // A black shrine gate with upturned roof horns behind the shoulders.
      const night = toonMat('#18181b');
      for (const s of [-1, 1]) {
        g.add(box(0.14, 1.35, 0.1, night, s * 0.72, 0.28, -0.36));
        g.add(slab([[s * 0.7, 1.02], [s * 1.2, 1.3], [s * 1.04, 0.94]], 0.08, night, -0.36));
        g.add(cone(0.06, 0.2, b, s * 0.45, 0.74, -0.3, Math.PI));
      }
      g.add(box(1.9, 0.14, 0.14, night, 0, 1.0, -0.36), box(1.7, 0.07, 0.1, a, 0, 0.84, -0.34), box(0.2, 0.2, 0.06, a, 0, 1.0, -0.27, Math.PI / 4));
      break;
    }
    case 'eye-vortex':
      // Space twisting into one point: broken spiral arms.
      for (let i = 0; i < 5; i++) g.add(torus(0.34 + i * 0.17, 0.045 - i * 0.004, i % 2 ? b : a, 0, 0.34, -0.22 - i * 0.008, Math.PI * 1.25, i * 1.35));
      for (let i = 0; i < 7; i++) {
        const t = i * 0.9;
        g.add(box(0.08, 0.08, 0.03, b, Math.cos(t) * 1.05, 0.34 + Math.sin(t) * 0.85, -0.2, t));
      }
      break;
    case 'bolt-tail':
      g.add(zigzag([[0.1, -0.25], [0.55, -0.2], [0.48, 0.12], [0.92, 0.22], [0.8, 0.56], [1.14, 0.78], [0.96, 1.12]], 0.13, a, -0.24));
      g.add(zigzag([[0.1, -0.25], [0.55, -0.2], [0.48, 0.12], [0.92, 0.22], [0.8, 0.56], [1.14, 0.78], [0.96, 1.12]], 0.045, b, -0.16));
      for (const [x, y] of [[-0.85, 0.75], [-0.65, 0.15], [-0.95, 0.35]] as const) g.add(zigzag([[x, y + 0.18], [x + 0.1, y], [x - 0.02, y - 0.02], [x + 0.08, y - 0.2]], 0.045, a, -0.2));
      break;
    case 'flame-tiger': {
      // A tiger's head made of fire looming over the shoulders.
      g.add(slab([[-0.62, 0.62], [-0.72, 1.3], [-0.34, 1.08], [0, 1.18], [0.34, 1.08], [0.72, 1.3], [0.62, 0.62], [0.9, 0.36], [0.5, 0.3], [0.34, 0.04], [-0.34, 0.04], [-0.5, 0.3], [-0.9, 0.36]], 0.04, a, -0.34));
      for (const s of [-1, 1]) {
        g.add(box(0.2, 0.07, 0.03, b, s * 0.5, 0.92, -0.3, s * 0.45));
        for (let i = 0; i < 3; i++) g.add(box(0.26, 0.055, 0.03, flatMat('#7f1d1d'), s * (0.6 - i * 0.02), 0.72 - i * 0.14, -0.3, s * (0.2 - i * 0.2)));
        g.add(cone(0.11, 0.46, b, s * 1.0, 0.1, -0.3, -s * 0.9), cone(0.13, 0.55, a, s * 0.85, -0.14, -0.3, -s * 0.5));
      }
      break;
    }
    case 'forest-surge':
      // A towering column of aura streaming upward, with leaves caught in it.
      for (let i = -3; i <= 3; i++) {
        const h = 1.45 - Math.abs(i) * 0.22 + (i % 2 ? 0.14 : 0);
        g.add(cone(0.14, h, i % 2 ? b : a, i * 0.2, -0.2 + h / 2, -0.3 - Math.abs(i) * 0.01, -i * 0.1, 5));
      }
      for (const [x, y, rz] of [[-0.9, 0.5, 0.8], [0.86, 0.75, -0.6], [-0.66, 1.12, -0.3], [0.7, 0.2, 1.2]] as const) g.add(box(0.16, 0.07, 0.03, flatMat('#4ade80'), x, y, -0.2, rz));
      break;
  }
  return g;
}
