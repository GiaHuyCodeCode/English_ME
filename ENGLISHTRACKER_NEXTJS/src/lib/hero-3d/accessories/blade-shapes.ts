// One blade builder that reads each hero's forge blueprint (length, width, guard, tip, seed), so two swords of the
// same family differ in silhouette (profile, curve, tip, guard, pommel, fuller), not only in colour.
import * as THREE from 'three';
import { flatMat, toonMat } from '../materials';

export interface BladeShape {
  /** Blueprint length, 6..26. */
  length: number;
  /** Blueprint width, 1..5. */
  width: number;
  guardStyle: string;
  tipStyle: string;
  seed: number;
}

export interface BladeColours {
  blade: string;
  edge: string;
  core: string;
  hilt: string;
  guard: string;
  glow: number;
}

/** Weapon kinds drawn by this builder. Named signature weapons (zsaber, odm, triple...) keep their own models. */
export const SHAPED_BLADE_KINDS = new Set([
  'sword', 'greatsword', 'katana', 'nichirin', 'nodachi', 'chokuto', 'jian', 'rapier', 'dagger', 'kunai',
  'cleaver', 'demonblade', 'dragonblade',
]);

const KIND_LEN: Record<string, number> = { dagger: 0.55, kunai: 0.5, greatsword: 1.22, nodachi: 1.2, rapier: 1.05, cleaver: 1.0, demonblade: 1.05 };
const KIND_BEND: Record<string, number> = { katana: 0.42, nichirin: 0.36, nodachi: 0.38, dagger: 0.2, demonblade: 0.12, dragonblade: 0.2 };
const KIND_WIDE: Record<string, number> = { greatsword: 1.25, cleaver: 1.35, demonblade: 1.2, rapier: 0.55, jian: 0.9, kunai: 1.1 };

const SAMPLES = 16;

/** Half width of the blade at t (0 hilt .. 1 tip) for the family, taper mode and tip style. */
function halfWidth(t: number, hw: number, taperMode: number, tip: string): number {
  let k: number;
  if (tip === 'needle') k = 1 - t * 0.35;
  else if (tip === 'cleaver' || tip === 'blunt') k = taperMode === 1 ? 0.8 + t * 0.35 : 1 + t * 0.15;
  else if (taperMode === 0) k = 1;
  else if (taperMode === 1) k = 1 - t * 0.45;
  else k = 0.72 + t * 0.4; // falchion belly
  // every blade closes to a point (or flat) over the last stretch
  const close = tip === 'cleaver' || tip === 'blunt' ? 0.97 : tip === 'spear' ? 0.78 : 0.86;
  if (t > close) k *= Math.max(0, (1 - t) / (1 - close));
  if (tip === 'spear') k *= 1 + 0.55 * Math.max(0, Math.sin(Math.min(1, Math.max(0, (t - 0.55) / 0.3)) * Math.PI));
  return hw * k;
}

/** A closed polygon strip, extruded along z, between two sampled lines. */
function strip(
  lower: (t: number) => [number, number],
  upper: (t: number) => [number, number],
  t0: number,
  t1: number,
  depth: number,
  mat: THREE.Material,
): THREE.Mesh {
  const s = new THREE.Shape();
  const n = SAMPLES;
  const a = (i: number) => t0 + ((t1 - t0) * i) / n;
  let p = lower(a(0));
  s.moveTo(p[0], p[1]);
  for (let i = 1; i <= n; i++) { p = lower(a(i)); s.lineTo(p[0], p[1]); }
  for (let i = n; i >= 0; i--) { p = upper(a(i)); s.lineTo(p[0], p[1]); }
  const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
  geo.translate(0, 0, -depth / 2);
  return new THREE.Mesh(geo, mat);
}

function guardMeshes(style: string, r: number, col: string, edge: string): THREE.Object3D[] {
  const out: THREE.Object3D[] = [];
  const m = col;
  switch (style) {
    case 'hex': {
      const g = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.045, 6), toonMat(m));
      out.push(g);
      break;
    }
    case 'flame': {
      for (const [x, rot, h] of [[-r * 0.8, 0.55, 0.22], [0, 0, 0.3], [r * 0.8, -0.55, 0.22]] as const) {
        const c = new THREE.Mesh(new THREE.ConeGeometry(0.055, h, 4), flatMat(edge));
        c.position.set(x, h / 2 - 0.01, 0);
        c.rotation.z = rot;
        out.push(c);
      }
      out.push(new THREE.Mesh(new THREE.BoxGeometry(r * 1.8, 0.04, 0.1), toonMat(m)));
      break;
    }
    case 'butterfly': {
      for (const dir of [-1, 1]) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(r * 1.2, 0.035, 0.13), flatMat(edge));
        w.position.set(dir * r * 0.65, 0.03, 0);
        w.rotation.z = dir * 0.45;
        const w2 = new THREE.Mesh(new THREE.BoxGeometry(r * 0.8, 0.03, 0.1), flatMat(m));
        w2.position.set(dir * r * 0.5, -0.05, 0);
        w2.rotation.z = -dir * 0.4;
        out.push(w, w2);
      }
      break;
    }
    case 'cross': {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(r * 2.5, 0.05, 0.09), toonMat(m));
      out.push(bar);
      for (const dir of [-1, 1]) {
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), flatMat(edge));
        knob.position.x = dir * r * 1.25;
        out.push(knob);
      }
      break;
    }
    case 'basket': {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.05, 0.022, 6, 12, Math.PI), toonMat(m));
      ring.position.y = 0.02;
      ring.rotation.z = Math.PI;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(r * 2.1, 0.035, 0.07), toonMat(m));
      out.push(ring, bar);
      break;
    }
    case 'ring': {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.026, 6, 14), toonMat(m));
      ring.rotation.x = Math.PI / 2;
      out.push(ring);
      break;
    }
    case 'crest': {
      out.push(new THREE.Mesh(new THREE.BoxGeometry(r * 2.4, 0.05, 0.1), toonMat(m)));
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), flatMat(edge));
      gem.position.set(0, 0.02, 0.06);
      out.push(gem);
      for (const dir of [-1, 1]) {
        const wing = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 4), flatMat(m));
        wing.position.set(dir * r * 1.25, 0.04, 0);
        wing.rotation.z = -dir * 1.2;
        out.push(wing);
      }
      break;
    }
    case 'chain': {
      out.push(new THREE.Mesh(new THREE.BoxGeometry(r * 1.9, 0.04, 0.08), toonMat(m)));
      for (let i = 0; i < 3; i++) {
        const link = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 5, 8), flatMat(edge));
        link.position.set(r * 0.9 + 0.01 * i, 0.05 + i * 0.065, 0);
        link.rotation.y = i % 2 ? Math.PI / 2 : 0;
        out.push(link);
      }
      break;
    }
    case 'none':
      break;
    default: {
      // tsuba: a round plate
      out.push(new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.035, 14), toonMat(m)));
    }
  }
  return out;
}

export function buildShapedBlade(kind: string, shape: BladeShape, c: BladeColours): THREE.Group {
  const g = new THREE.Group();
  const seed = Math.abs(Math.trunc(shape.seed));
  const tip = shape.tipStyle;
  const lenBase = 0.62 + ((Math.min(26, Math.max(6, shape.length)) - 6) / 20) * 0.9;
  const len = lenBase * (KIND_LEN[kind] ?? 1);
  const hw = (0.065 + (Math.min(5, Math.max(1, shape.width)) - 1) * 0.036) * (KIND_WIDE[kind] ?? 1);
  const taperMode = seed % 3;
  const baseBend = KIND_BEND[kind] ?? (seed % 5 === 0 ? 0.14 : 0);
  const bend = baseBend ? baseBend * (0.7 + (seed % 4) * 0.22) * (seed % 7 === 0 ? -0.6 : 1) : baseBend;
  const top = -0.12;

  // Centre line bows forward over its length.
  const centre = (t: number): [number, number] => [bend * len * 0.4 * t * t, top - t * len];
  const hook = tip === 'hooked' || tip === 'crescent' ? (tip === 'crescent' ? -0.22 : 0.1) * len : 0;
  const edgeLine = (t: number): [number, number] => {
    const [cx, cy] = centre(t);
    let x = cx + halfWidth(t, hw, taperMode, tip);
    if (tip === 'serrated' && t > 0.25 && t < 0.92) x += (Math.floor(t * 22) % 2 ? 1 : 0) * hw * 0.55;
    if (tip === 'barbed' && t > 0.7 && t < 0.97) x += hw * 0.9 * Math.sin(((t - 0.7) / 0.27) * Math.PI);
    if (tip === 'crescent' && t > 0.8) x -= hook * 0 + hw * 0.3 * ((t - 0.8) / 0.2);
    return [x, cy];
  };
  const doubleEdged = kind === 'jian' || kind === 'greatsword' || kind === 'rapier' || seed % 4 === 1;
  const spineLine = (t: number): [number, number] => {
    const [cx, cy] = centre(t);
    const w = halfWidth(t, hw, taperMode, tip);
    return [cx - (doubleEdged ? w : w * 0.82), cy];
  };

  const bodyMat = toonMat(c.blade, c.edge, c.glow);
  g.add(strip(spineLine, edgeLine, 0, 1, 0.05, bodyMat));
  // Bright cutting edge.
  const edgeInner = (t: number): [number, number] => {
    const e = edgeLine(t);
    return [e[0] - halfWidth(t, hw, taperMode, tip) * 0.34, e[1]];
  };
  g.add(strip(edgeInner, edgeLine, 0.04, 0.99, 0.056, flatMat(c.edge)));
  if (doubleEdged) {
    const spineOuter = (t: number): [number, number] => {
      const s = spineLine(t);
      return [s[0] + halfWidth(t, hw, taperMode, tip) * 0.34, s[1]];
    };
    g.add(strip(spineLine, spineOuter, 0.04, 0.99, 0.056, flatMat(c.edge)));
  }
  // Fuller: a dark groove (or a glowing core line on the odd seeds) down the blade.
  if (seed % 2 === 0 && hw > 0.07) {
    const lo = (t: number): [number, number] => { const p = centre(t); return [p[0] - 0.011, p[1]]; };
    const hi = (t: number): [number, number] => { const p = centre(t); return [p[0] + 0.011, p[1]]; };
    g.add(strip(lo, hi, 0.08, 0.72, 0.06, seed % 4 === 0 ? flatMat(c.core) : toonMat(c.hilt)));
  }
  // Tip cap so the point stays crisp.
  const [tx, ty] = centre(1);
  if (tip === 'crescent' || tip === 'hooked') {
    const claw = new THREE.Mesh(new THREE.ConeGeometry(hw * 0.5, 0.2, 4), flatMat(c.edge));
    claw.position.set(tx + hook * 0.5, ty + 0.03, 0);
    claw.rotation.z = tip === 'crescent' ? 1.1 : -0.9;
    g.add(claw);
  } else if (tip === 'drill') {
    const drill = new THREE.Mesh(new THREE.ConeGeometry(hw * 0.8, 0.3, 5), flatMat(c.edge));
    drill.position.set(tx, ty - 0.1, 0);
    drill.rotation.x = Math.PI;
    g.add(drill);
  }

  // Grip, pommel and guard.
  const gripLen = kind === 'dagger' || kind === 'kunai' ? 0.2 : kind === 'greatsword' || kind === 'nodachi' ? 0.42 : 0.28;
  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, gripLen, 8), toonMat(c.hilt));
  hilt.position.y = 0.04;
  g.add(hilt);
  const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.01, 4, 8), flatMat(c.guard));
  wrap.rotation.x = Math.PI / 2;
  wrap.position.y = 0.04;
  g.add(wrap);
  const pomY = 0.04 + gripLen / 2;
  const pommelKind = (seed >> 1) % 4;
  const pommel =
    pommelKind === 0 ? new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), flatMat(c.guard))
      : pommelKind === 1 ? new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.05, 8), toonMat(c.guard))
        : pommelKind === 2 ? new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 5), flatMat(c.edge))
          : new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.016, 6, 10), flatMat(c.guard));
  pommel.position.y = pomY + (pommelKind === 2 ? 0.05 : 0);
  g.add(pommel);
  const guardR = Math.max(0.1, hw * 1.15 + 0.05);
  for (const m of guardMeshes(shape.guardStyle, guardR, c.guard, c.edge)) {
    m.position.y += -0.1;
    g.add(m);
  }
  return g;
}
