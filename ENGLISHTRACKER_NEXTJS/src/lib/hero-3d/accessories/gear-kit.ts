import * as THREE from 'three';
import { flatMat, toonMat } from '../materials';
import type { Hero3DSkeleton } from '../skeleton';

/**
 * A parametric outfit layer added on top of the base outfit. One hero's four tiers each get their own kit, so the
 * costume visibly changes at every level (haori → armour → mantle …) without hand-modelling 400 meshes.
 * Torso box: 0.62 wide, 0.64 tall, 0.38 deep (front face z = +0.19).
 */
export type KitPattern = 'checker' | 'stripes' | 'flames' | 'waves' | 'triangles' | 'dots' | 'scales' | 'clouds';
export type KitEmblem =
  | 'circle' | 'diamond' | 'cross' | 'star' | 'spiral' | 'flame' | 'wave' | 'x' | 'eye' | 'bolt' | 'moon' | 'crest' | 'heart';
export type KitShoulder = 'pad' | 'spike' | 'fur' | 'plate' | 'flower' | 'gear' | 'epaulette' | 'flame';
export type KitCapeStyle = 'cloak' | 'haori' | 'tattered' | 'twin' | 'mantle' | 'none';

export interface OutfitKit {
  /** Front tunic panel + its trim. */
  tabard?: [string, string];
  /** Collar shape + colour. */
  collar?: { style: 'high' | 'fur' | 'ruff' | 'scarf' | 'open'; color: string };
  shoulders?: { style: KitShoulder; color: string; trim?: string };
  cape?: { style: KitCapeStyle; color: string; trim?: string; len?: number };
  pattern?: { kind: KitPattern; a: string; b: string; on?: 'chest' | 'cape' | 'both' };
  belt?: string;
  sash?: string;
  emblem?: { shape: KitEmblem; color: string };
  armor?: { kind: 'light' | 'plate' | 'full'; color: string; trim?: string };
  bracers?: string;
  gauntlets?: string;
  legguards?: string;
  skirt?: string;
  /** Long scarf that trails behind the hero. */
  scarf?: string;
  /** Glow strength on armour / trims, 0..1. */
  glow?: number;
}

const box = (w: number, h: number, d: number, color: string, x = 0, y = 0, z = 0, glow = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), glow ? toonMat(color, color, glow) : toonMat(color));
  m.position.set(x, y, z);
  return m;
};
const flat = (w: number, h: number, d: number, color: string, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), flatMat(color));
  m.position.set(x, y, z);
  return m;
};

function emblemMesh(shape: KitEmblem, color: string): THREE.Object3D {
  const g = new THREE.Group();
  const z = 0.205;
  const f = (geo: THREE.BufferGeometry, x = 0, y = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, flatMat(color));
    m.position.set(x, y, z);
    m.rotation.z = rz;
    g.add(m);
    return m;
  };
  switch (shape) {
    case 'circle': f(new THREE.CylinderGeometry(0.1, 0.1, 0.02, 12)).rotation.x = Math.PI / 2; break;
    case 'diamond': f(new THREE.BoxGeometry(0.15, 0.15, 0.02), 0, 0, Math.PI / 4); break;
    case 'cross': f(new THREE.BoxGeometry(0.2, 0.06, 0.02)); f(new THREE.BoxGeometry(0.06, 0.2, 0.02)); break;
    case 'star': f(new THREE.OctahedronGeometry(0.12, 0)).scale.z = 0.15; break;
    case 'spiral': f(new THREE.TorusGeometry(0.09, 0.025, 4, 12)); f(new THREE.TorusGeometry(0.04, 0.02, 4, 10)); break;
    case 'flame': f(new THREE.ConeGeometry(0.1, 0.22, 4), 0, 0.02).scale.z = 0.2; break;
    case 'wave': f(new THREE.TorusGeometry(0.08, 0.025, 4, 8, Math.PI), -0.08, 0); f(new THREE.TorusGeometry(0.08, 0.025, 4, 8, Math.PI), 0.08, 0, Math.PI); break;
    case 'x': f(new THREE.BoxGeometry(0.22, 0.05, 0.02), 0, 0, 0.7); f(new THREE.BoxGeometry(0.22, 0.05, 0.02), 0, 0, -0.7); break;
    case 'eye': f(new THREE.BoxGeometry(0.22, 0.09, 0.02)); f(new THREE.BoxGeometry(0.06, 0.06, 0.03)); break;
    case 'bolt': f(new THREE.BoxGeometry(0.06, 0.18, 0.02), 0.02, 0.05, 0.4); f(new THREE.BoxGeometry(0.06, 0.18, 0.02), -0.02, -0.06, 0.4); break;
    case 'moon': f(new THREE.TorusGeometry(0.09, 0.03, 4, 10, Math.PI * 1.5)); break;
    case 'crest': f(new THREE.BoxGeometry(0.2, 0.2, 0.02)); f(new THREE.ConeGeometry(0.1, 0.1, 3), 0, -0.14, Math.PI); break;
    case 'heart': f(new THREE.BoxGeometry(0.14, 0.14, 0.02), 0, 0, Math.PI / 4); f(new THREE.SphereGeometry(0.06, 6, 4), -0.07, 0.07).scale.z = 0.2; f(new THREE.SphereGeometry(0.06, 6, 4), 0.07, 0.07).scale.z = 0.2; break;
  }
  return g;
}

/** Pattern tiles over a rectangle (cx, cy, w, h) at depth z, so a haori / tunic reads as checkered, scaled, flamed … */
function patternTiles(kind: KitPattern, a: string, b: string, cx: number, cy: number, w: number, h: number, z: number, depth = 0.012): THREE.Object3D {
  const g = new THREE.Group();
  const cols = kind === 'stripes' ? 5 : 4;
  const rows = kind === 'stripes' ? 1 : Math.max(3, Math.round(h / 0.15));
  const cw = w / cols;
  const ch = h / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = cx - w / 2 + cw * (c + 0.5) + (kind === 'scales' || kind === 'waves' || kind === 'clouds' ? (r % 2) * cw * 0.5 : 0);
      const y = cy + h / 2 - ch * (r + 0.5);
      let m: THREE.Mesh | undefined;
      if (kind === 'checker' && (r + c) % 2 === 0) m = new THREE.Mesh(new THREE.BoxGeometry(cw * 0.98, ch * 0.98, depth), flatMat(b));
      else if (kind === 'stripes' && c % 2 === 0) m = new THREE.Mesh(new THREE.BoxGeometry(cw * 0.9, h, depth), flatMat(b));
      else if (kind === 'triangles') {
        m = new THREE.Mesh(new THREE.ConeGeometry(cw * 0.45, ch * 0.8, 3), flatMat((r + c) % 2 ? a : b));
        m.rotation.x = Math.PI / 2;
        m.scale.set(1, 0.12, 1);
      } else if (kind === 'flames') {
        if (r >= rows - 2) { m = new THREE.Mesh(new THREE.ConeGeometry(cw * 0.4, ch * 1.3, 4), flatMat(b)); m.scale.z = 0.15; }
      } else if (kind === 'dots' && (r + c) % 2 === 0) {
        m = new THREE.Mesh(new THREE.CylinderGeometry(cw * 0.28, cw * 0.28, depth, 6), flatMat(b));
        m.rotation.x = Math.PI / 2;
      } else if (kind === 'scales' || kind === 'waves' || kind === 'clouds') {
        m = new THREE.Mesh(new THREE.TorusGeometry(cw * 0.36, cw * 0.06, 3, kind === 'clouds' ? 6 : 8, Math.PI), flatMat(b));
        m.scale.z = 0.3;
      }
      if (m) {
        m.position.set(x, y, z);
        g.add(m);
      }
    }
  }
  return g;
}

/** Applies `kit` to the rig: chest/torso layers, arm bracers, shoulders, cape, leg guards. Returns true if it built its own cape. */
export function applyOutfitKit(rig: Hero3DSkeleton, kit: OutfitKit): boolean {
  const chest = rig.chest;
  const glow = kit.glow ?? 0;
  let builtCape = false;

  if (kit.tabard) {
    const [main, trim] = kit.tabard;
    chest.add(box(0.5, 0.58, 0.395, main, 0, 0.02, 0.005, glow), box(0.08, 0.58, 0.4, trim, 0, 0.02, 0.006), box(0.52, 0.06, 0.4, trim, 0, -0.26, 0.006));
  }

  if (kit.armor) {
    const { kind, color, trim = '#facc15' } = kit.armor;
    chest.add(box(0.52, 0.44, 0.43, color, 0, 0.1, 0.01, glow), box(0.5, 0.06, 0.44, trim, 0, 0.3, 0.01));
    if (kind !== 'light') {
      chest.add(box(0.46, 0.16, 0.42, color, 0, -0.18, 0.01, glow), box(0.1, 0.4, 0.44, trim, 0, 0.1, 0.012));
      for (const sx of [-0.24, 0.24]) chest.add(box(0.1, 0.1, 0.44, trim, sx, 0.24, 0.012));
    }
    if (kind === 'full') {
      for (const sx of [-0.28, 0.28]) rig.hips.add(box(0.2, 0.3, 0.34, color, sx, -0.08, 0.04, glow), box(0.2, 0.06, 0.36, trim, sx, -0.22, 0.04));
      chest.add(box(0.5, 0.14, 0.4, color, 0, 0.42, 0.02, glow));
    }
  }

  if (kit.pattern && kit.pattern.on !== 'cape') {
    chest.add(patternTiles(kit.pattern.kind, kit.pattern.a, kit.pattern.b, 0, 0.0, 0.56, 0.6, 0.2));
  }

  if (kit.sash) {
    const s = box(0.14, 0.78, 0.41, kit.sash, 0, 0.0, 0.002);
    s.rotation.z = 0.62;
    chest.add(s);
  }
  if (kit.belt) chest.add(box(0.66, 0.1, 0.42, kit.belt, 0, -0.27, 0.004), flat(0.12, 0.1, 0.43, '#facc15', 0, -0.27, 0.006));
  if (kit.skirt) {
    rig.hips.add(box(0.7, 0.3, 0.42, kit.skirt, 0, -0.06, 0), box(0.74, 0.05, 0.44, '#e2e8f0', 0, -0.2, 0));
  }
  if (kit.emblem) {
    const e = emblemMesh(kit.emblem.shape, kit.emblem.color);
    e.position.set(0, 0.1, 0);
    chest.add(e);
  }

  if (kit.collar) {
    const { style, color } = kit.collar;
    if (style === 'high') chest.add(box(0.5, 0.22, 0.42, color, 0, 0.36, 0.0), box(0.14, 0.22, 0.43, '#0b0e16', 0, 0.36, 0.0));
    else if (style === 'fur' || style === 'ruff') {
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI * 0.6 + (i / 6) * Math.PI * 1.2;
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 5), toonMat(color));
        p.position.set(Math.sin(a) * 0.34, 0.36, Math.cos(a) * 0.22);
        chest.add(p);
      }
    } else if (style === 'scarf') chest.add(box(0.6, 0.14, 0.44, color, 0, 0.36, 0.0), box(0.14, 0.42, 0.1, color, 0.18, 0.16, 0.2));
    else chest.add(box(0.14, 0.3, 0.42, color, -0.17, 0.26, 0.004).rotateZ(-0.25), box(0.14, 0.3, 0.42, color, 0.17, 0.26, 0.004).rotateZ(0.25));
  }

  if (kit.shoulders) {
    const { style, color, trim = '#facc15' } = kit.shoulders;
    for (const [arm, sx] of [[rig.armL, -1], [rig.armR, 1]] as const) {
      const g = new THREE.Group();
      g.position.set(sx * 0.02, 0.06, 0);
      if (style === 'pad' || style === 'plate' || style === 'epaulette') {
        g.add(box(0.34, 0.14, 0.34, color, 0, 0.05, 0, glow), box(0.36, 0.04, 0.36, trim, 0, 0.12, 0));
        if (style === 'plate') g.add(box(0.3, 0.1, 0.3, color, 0, -0.06, 0, glow));
        if (style === 'epaulette') for (let i = 0; i < 3; i++) g.add(box(0.03, 0.14, 0.03, trim, (i - 1) * 0.1, -0.08, 0.14));
      } else if (style === 'spike') {
        g.add(box(0.32, 0.14, 0.32, color, 0, 0.05, 0, glow));
        for (let i = 0; i < 3; i++) {
          const sp = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.26 - i * 0.04, 4), toonMat(trim));
          sp.position.set(sx * (0.04 + i * 0.07), 0.2 - i * 0.02, 0);
          sp.rotation.z = -sx * (0.2 + i * 0.35);
          g.add(sp);
        }
      } else if (style === 'fur') {
        for (let i = 0; i < 4; i++) {
          const p = new THREE.Mesh(new THREE.SphereGeometry(0.13, 6, 5), toonMat(i % 2 ? trim : color));
          p.position.set((i - 1.5) * 0.08, 0.08 + (i % 2) * 0.03, 0);
          g.add(p);
        }
      } else if (style === 'flower') {
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          const p = new THREE.Mesh(new THREE.SphereGeometry(0.075, 5, 4), toonMat(color));
          p.position.set(Math.cos(a) * 0.1, 0.1 + Math.sin(a) * 0.1, 0.1);
          g.add(p);
        }
        const c = new THREE.Mesh(new THREE.SphereGeometry(0.06, 5, 4), flatMat(trim));
        c.position.set(0, 0.1, 0.12);
        g.add(c);
      } else if (style === 'gear') {
        const ge = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 8), toonMat(color, trim, 0.3));
        ge.rotation.z = Math.PI / 2;
        ge.position.set(sx * 0.14, 0.08, 0);
        g.add(ge);
      } else if (style === 'flame') {
        for (let i = 0; i < 3; i++) {
          const f = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.3 - i * 0.05, 4), flatMat(i % 2 ? trim : color));
          f.position.set(sx * (0.04 + i * 0.06), 0.22, 0);
          f.rotation.z = -sx * i * 0.25;
          g.add(f);
        }
      }
      arm.add(g);
    }
  }

  if (kit.bracers) {
    for (const arm of [rig.armL, rig.armR]) {
      arm.add(box(0.27, 0.14, 0.27, kit.bracers, 0, -0.3, 0, glow), box(0.29, 0.03, 0.29, '#e2e8f0', 0, -0.23, 0));
    }
  }
  if (kit.gauntlets) {
    for (const arm of [rig.armL, rig.armR]) {
      arm.add(box(0.28, 0.24, 0.28, kit.gauntlets, 0, -0.38, 0, glow), box(0.3, 0.04, 0.3, '#e2e8f0', 0, -0.27, 0));
    }
  }
  if (kit.legguards) {
    for (const leg of [rig.legL, rig.legR]) leg.add(box(0.29, 0.16, 0.31, kit.legguards, 0, -0.3, 0.01, glow), box(0.3, 0.04, 0.32, '#e2e8f0', 0, -0.37, 0.01));
  }

  if (kit.cape && kit.cape.style !== 'none') {
    builtCape = true;
    const { style, color, trim = color, len = 1 } = kit.cape;
    const cg = new THREE.Group();
    const L = 0.82 * len;
    if (style === 'cloak' || style === 'tattered') {
      cg.add(box(0.76, L, 0.08, color, 0, -L / 2 + 0.06, -0.04), box(0.78, 0.07, 0.09, trim, 0, -L + 0.06, -0.04));
      if (style === 'tattered') for (let i = -2; i <= 2; i++) {
        const t = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.2, 3), toonMat(color));
        t.position.set(i * 0.15, -L - 0.04, -0.04);
        t.rotation.z = Math.PI;
        cg.add(t);
      }
    } else if (style === 'mantle') {
      cg.add(box(0.84, 0.3, 0.1, color, 0, -0.1, -0.02), box(0.86, 0.05, 0.11, trim, 0, -0.26, -0.02));
    } else if (style === 'twin') {
      for (const sx of [-0.2, 0.2]) cg.add(box(0.3, L, 0.07, color, sx, -L / 2 + 0.06, -0.04), box(0.31, 0.06, 0.08, trim, sx, -L + 0.06, -0.04));
    } else if (style === 'haori') {
      // open coat: back panel + two long front panels hanging to the knees
      cg.add(box(0.74, L, 0.07, color, 0, -L / 2 + 0.06, -0.04), box(0.76, 0.07, 0.08, trim, 0, -L + 0.06, -0.04));
      for (const sx of [-0.37, 0.37]) {
        const side = new THREE.Group();
        side.add(box(0.1, L + 0.1, 0.46, color, sx, -L / 2 + 0.1, 0.19), box(0.11, L + 0.1, 0.03, trim, sx, -L / 2 + 0.1, 0.43));
        cg.add(side);
      }
      if (kit.pattern && kit.pattern.on !== 'chest') {
        cg.add(patternTiles(kit.pattern.kind, kit.pattern.a, kit.pattern.b, 0, -L / 2 + 0.06, 0.72, L, -0.085));
        for (const sx of [-0.37, 0.37]) cg.add(patternTiles(kit.pattern.kind, kit.pattern.a, kit.pattern.b, sx, -L / 2 + 0.1, 0.1, L, 0.425));
      }
    }
    if (kit.pattern && kit.pattern.on !== 'chest' && style !== 'haori' && style !== 'mantle') {
      cg.add(patternTiles(kit.pattern.kind, kit.pattern.a, kit.pattern.b, 0, -L / 2 + 0.06, 0.7, L - 0.1, -0.085));
    }
    rig.capeSocket.add(cg);
  }

  if (kit.scarf) {
    const sg = new THREE.Group();
    sg.add(box(0.5, 0.12, 0.42, kit.scarf, 0, 0.36, 0, 0));
    for (let i = 0; i < 4; i++) {
      const seg = box(0.14, 0.2, 0.06, kit.scarf, 0.12 + i * 0.0, 0.3 - i * 0.2, -0.28 - i * 0.14);
      seg.rotation.x = 0.4;
      sg.add(seg);
    }
    chest.add(sg);
  }

  return builtCape;
}

// ---------------------------------------------------------------------------------------------------------------------
// Weapon enchant: a small layer of elemental pieces hugging the weapon (or the fist, if the hero is unarmed).
// ---------------------------------------------------------------------------------------------------------------------
export type EnchantId =
  | 'flame' | 'bolt' | 'water' | 'wind' | 'frost' | 'shadow' | 'holy' | 'blood' | 'leaf' | 'orbit' | 'gear' | 'petal'
  | 'poison' | 'sun' | 'void' | 'ink' | 'sound' | 'chain';

export interface WeaponGear {
  /** [hilt, blade, edge, core] — replaces the forge palette for this tier. */
  palette?: readonly [string, string, string, string];
  guard?: string;
  /** Length / width multipliers for the whole weapon. */
  len?: number;
  wid?: number;
  glowing?: boolean;
  /** Blade silhouette overrides (guard, tip, length 6..26, width 1..5). */
  shape?: { length?: number; width?: number; guardStyle?: string; tipStyle?: string; seed?: number };
  enchant?: EnchantId;
  enchantColor?: string;
  enchantColor2?: string;
}

export function buildWeaponEnchant(id: EnchantId, c1: string, c2: string, tier: 1 | 2 | 3 | 4, y0: number, y1: number): THREE.Group {
  const g = new THREE.Group();
  const span = Math.max(0.4, y1 - y0);
  const n = 2 + tier * 2;
  const at = (i: number) => y0 + span * (0.15 + (0.8 * i) / Math.max(1, n - 1));
  const mat = (c: string, o = 0.85) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o });
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1;
    const y = at(i);
    const col = i % 2 ? c2 : c1;
    let m: THREE.Mesh | undefined;
    switch (id) {
      case 'flame': case 'sun':
        m = new THREE.Mesh(new THREE.ConeGeometry(0.06 + tier * 0.012, 0.16 + tier * 0.04, 4), mat(col));
        m.position.set(side * 0.09, y, 0);
        m.rotation.z = Math.PI + side * 0.2;
        break;
      case 'bolt':
        m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.03), mat(col));
        m.position.set(side * 0.08, y, 0);
        m.rotation.z = side * 0.6;
        break;
      case 'water':
        m = new THREE.Mesh(new THREE.TorusGeometry(0.1 + (i % 3) * 0.015, 0.018, 4, 10), mat(col, 0.7));
        m.position.set(0, y, 0);
        m.rotation.x = Math.PI / 2 + side * 0.25;
        break;
      case 'wind':
        m = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.012, 3, 10, Math.PI * 1.3), mat(col, 0.7));
        m.position.set(0, y, 0);
        m.rotation.set(Math.PI / 2, side * 0.3, i);
        break;
      case 'frost':
        m = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), mat(col));
        m.position.set(side * 0.08, y, 0);
        m.scale.y = 1.8;
        break;
      case 'shadow': case 'void': case 'ink':
        m = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 3), mat(col, 0.75));
        m.position.set(side * 0.09, y, 0);
        m.rotation.z = side * 0.9;
        break;
      case 'holy': case 'orbit': case 'sound':
        m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), mat(col));
        m.position.set(Math.cos(i * 1.4) * 0.12, y, Math.sin(i * 1.4) * 0.12);
        break;
      case 'blood': case 'poison':
        m = new THREE.Mesh(new THREE.SphereGeometry(0.03, 5, 4), mat(col));
        m.scale.y = 1.6;
        m.position.set(side * 0.05, y, 0.04);
        break;
      case 'leaf': case 'petal':
        m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.015), mat(col));
        m.position.set(Math.cos(i * 1.7) * 0.11, y, Math.sin(i * 1.7) * 0.11);
        m.rotation.z = i;
        break;
      case 'gear':
        m = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 6), mat(col, 0.9));
        m.rotation.x = Math.PI / 2;
        m.position.set(side * 0.09, y, 0);
        break;
      case 'chain':
        m = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 4, 6), mat(col, 0.9));
        m.position.set(Math.sin(i) * 0.09, y, Math.cos(i) * 0.09);
        m.rotation.y = i;
        break;
    }
    if (m) g.add(m);
  }
  if (tier >= 3 && (id === 'flame' || id === 'sun' || id === 'holy' || id === 'bolt' || id === 'void' || id === 'shadow')) {
    const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), mat(c2, 0.95));
    tip.position.set(0, y0 - 0.02, 0);
    g.add(tip);
  }
  return g;
}
