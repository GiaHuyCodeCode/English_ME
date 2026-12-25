import * as THREE from 'three';
import { flatMat, toonMat } from '../materials';
import { buildShapedBlade, SHAPED_BLADE_KINDS, type BladeShape } from './blade-shapes';
import { buildSignatureWeapon, isSignatureWeapon, type SignatureWeaponId } from './signature-gear';
import { buildHeroineWeapon, isHeroineWeapon, type HeroineWeaponId } from './heroine-gear';

export type Weapon3DId =
  | 'steel-sword'
  | 'elucidator'
  | 'dark-repulser'
  | 'zangetsu'
  | 'tensa-zangetsu'
  | 'flame-fist'
  | 'haki-fist'
  | 'nika-fist'
  | 'broadsword'
  | 'lunar-katana'
  | 'shield'
  | 'dynamic'
  | SignatureWeaponId
  | HeroineWeaponId;

export interface DynamicWeaponSpec {
  kind: string;
  blade: string;
  edge: string;
  core: string;
  hilt: string;
  guard: string;
  glowing?: boolean;
  /** The hero's forge blueprint: lets blades of one family differ in silhouette. */
  shape?: BladeShape;
  core2?: string;
}

/**
 * Only pure martial-arts 'fist' and 'ki' fight completely bare-handed;
 * gloves, wraps, seals, automail, frostfire and claws now render distinct 3D hand gear!
 */
export const UNARMED_WEAPON_KINDS = new Set(['fist', 'ki']);

/** Polearm / long-shaft weapons held upright (do NOT flip upside-down by -2.45 rad in idle). */
export const POLEARM_WEAPON_KINDS = new Set([
  'scythe',
  'spear',
  'staff',
  'wand',
  'battleaxe',
  'chainsaw',
  'brush',
]);

export function buildWeapon3D(id: Weapon3DId, dyn?: DynamicWeaponSpec): THREE.Group | null {
  if (isHeroineWeapon(id)) {
    return buildHeroineWeapon(id, {
      blade: dyn?.blade ?? '#94a3b8', edge: dyn?.edge ?? '#e2e8f0', core: dyn?.core ?? '#ffffff', hilt: dyn?.hilt ?? '#1e293b', guard: dyn?.guard ?? '#64748b',
    });
  }
  if (isSignatureWeapon(id)) {
    return buildSignatureWeapon(id, {
      blade: dyn?.blade ?? '#94a3b8', edge: dyn?.edge ?? '#e2e8f0', core: dyn?.core ?? '#ffffff', hilt: dyn?.hilt ?? '#1e293b', guard: dyn?.guard ?? '#64748b',
    });
  }
  const g = new THREE.Group();

  if (id === 'flame-fist' || id === 'haki-fist' || id === 'nika-fist') {
    const isHaki = id === 'haki-fist';
    const isNika = id === 'nika-fist';
    const outer = new THREE.Mesh(
      new THREE.DodecahedronGeometry(isHaki || isNika ? 0.34 : 0.23, 0),
      new THREE.MeshBasicMaterial({
        color: isHaki ? '#312e81' : isNika ? '#f8fafc' : '#f97316',
        transparent: true,
        opacity: isHaki ? 0.92 : 0.8,
      })
    );
    const core = new THREE.Mesh(
      new THREE.DodecahedronGeometry(isHaki || isNika ? 0.2 : 0.14, 0),
      flatMat(isHaki ? '#ef4444' : isNika ? '#a855f7' : '#fef08a')
    );
    g.add(outer, core);
    return g;
  }

  if (id === 'shield') {
    // Naofumi's Emerald Shield mounted on forearm
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.1), toonMat('#166534'));
    const rim = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.66, 0.06), toonMat('#94a3b8'));
    rim.position.z = -0.02;
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), flatMat('#4ade80'));
    gem.position.z = 0.06;
    g.add(rim, body, gem);
    return g;
  }

  if (id === 'dynamic' && dyn) {
    const k = dyn.kind;
    if (UNARMED_WEAPON_KINDS.has(k)) {
      return null;
    }

    const emissiveInt = dyn.glowing ? 0.5 : 0.18;

    // 1. Lưỡi Hái Tử Thần (Death Scythe): Cán dựng lên, lưỡi liềm cong CÚP HƯỚNG XUỐNG DƯỚI
    if (k === 'scythe') {
      // Shaft runs from bottom (-0.55) to top (+0.95) when held upright
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.52, 8), toonMat(dyn.hilt));
      shaft.position.y = 0.2;
      const collar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.12), toonMat(dyn.guard));
      collar.position.set(0, 0.9, 0);
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), flatMat(dyn.edge));
      gem.position.set(0, 0.9, 0.06);

      // Crescent reaper blade curving outward (+X) and DOWNWARD (-Y)!
      const seg1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.16, 0.05),
        toonMat(dyn.blade, dyn.edge, emissiveInt)
      );
      seg1.position.set(0.22, 0.88, 0);
      seg1.rotation.z = -0.22; // angles downward

      const seg1Edge = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.05, 0.055), flatMat(dyn.edge));
      seg1Edge.position.set(0.22, 0.81, 0);
      seg1Edge.rotation.z = -0.22;

      const seg2 = new THREE.Mesh(
        new THREE.BoxGeometry(0.38, 0.13, 0.045),
        toonMat(dyn.blade, dyn.edge, emissiveInt)
      );
      seg2.position.set(0.54, 0.72, 0);
      seg2.rotation.z = -0.78; // curves steeply downward!

      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.28, 4), flatMat(dyn.edge));
      tip.position.set(0.7, 0.48, 0);
      tip.rotation.z = -2.6; // tip points downward!

      g.add(shaft, collar, gem, seg1, seg1Edge, seg2, tip);
      g.userData.hooked = true; // the head sticks out along +X of the shaft (see showFlat)
      return g;
    }

    // 2. Máy Cưa Chainsaw Man (Denji): Thân cam + Tay cầm U đen + Thanh lam dài có răng cưa nhọn!
    if (k === 'chainsaw') {
      const motor = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.26), toonMat('#ea580c'));
      motor.position.set(0, 0.05, 0);
      const handleTop = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.03, 6, 12, Math.PI), toonMat('#18181b'));
      handleTop.position.set(0, 0.22, 0);
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.16), toonMat('#334155'));
      vent.position.set(0, 0.04, 0);

      // Long metallic chainsaw bar extending upward along +Y (or forward when arm swings)
      const barLen = 0.92;
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, barLen, 0.18),
        toonMat('#64748b', dyn.edge, 0.2)
      );
      bar.position.set(0, 0.22 + barLen / 2, 0);

      // Rounded tip of chainsaw bar
      const tipCap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.1, 10), flatMat('#94a3b8'));
      tipCap.rotation.z = Math.PI / 2;
      tipCap.position.set(0, 0.22 + barLen, 0);
      g.add(motor, handleTop, vent, bar, tipCap);

      // Sharp saw teeth along front & back edges of the bar
      for (let i = 0; i < 6; i++) {
        const ty = 0.28 + i * 0.14;
        const toothF = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.09, 3), flatMat('#f8fafc'));
        toothF.position.set(0, ty, 0.11);
        toothF.rotation.x = Math.PI / 2;
        const toothB = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.09, 3), flatMat('#f8fafc'));
        toothB.position.set(0, ty + 0.06, -0.11);
        toothB.rotation.x = -Math.PI / 2;
        g.add(toothF, toothB);
      }
      return g;
    }

    if (k === 'automail') {
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.24), toonMat('#cbd5e1', '#e2e8f0', 0.25));
      brace.position.set(0, 0.12, 0);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.12), toonMat('#94a3b8', dyn.edge, emissiveInt));
      blade.position.set(0, -0.34, 0.04);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 4), flatMat(dyn.edge));
      tip.position.set(0, -0.78, 0.04);
      tip.rotation.x = Math.PI;
      g.add(brace, blade, tip);
      return g;
    }

    if (k === 'claw' || k === 'beastclaw' || k === 'paw' || k === 'pincer') {
      const knuckle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.22), toonMat(dyn.hilt));
      knuckle.position.set(0, 0.02, 0);
      g.add(knuckle);
      for (const cz of [-0.07, 0, 0.07]) {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.36, 4), flatMat(dyn.edge));
        claw.position.set(0, -0.2, cz);
        claw.rotation.x = Math.PI;
        g.add(claw);
      }
      return g;
    }

    if (k === 'frostfire') {
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), flatMat('#38bdf8'));
      crystal.position.set(-0.06, -0.1, 0.05);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 5), flatMat('#f97316'));
      flame.position.set(0.07, -0.06, 0.05);
      g.add(crystal, flame);
      return g;
    }

    if (k === 'seal') {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.025, 6, 16), flatMat(dyn.edge));
      ring.position.set(0, -0.06, 0.08);
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), flatMat(dyn.core));
      core.position.set(0, -0.06, 0.08);
      g.add(ring, core);
      return g;
    }

    if (k === 'glove' || k === 'wraps' || k === 'starfist') {
      const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), toonMat(dyn.blade, dyn.edge, 0.2));
      cuff.position.set(0, 0.02, 0);
      const emblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), flatMat(dyn.edge));
      emblem.position.set(0, 0.02, 0.13);
      g.add(cuff, emblem);
      return g;
    }

    // 3. Thương / Trượng / Đũa Phép / Rìu Chiến (upright polearms)
    if (k === 'wand' || k === 'staff' || k === 'spear' || k === 'brush') {
      const len = k === 'wand' ? 0.95 : 1.48;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, len, 8), toonMat(dyn.hilt));
      shaft.position.y = len / 2 - 0.35;
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.1, 8), toonMat(dyn.guard));
      collar.position.y = len - 0.42;
      g.add(shaft, collar);
      if (k === 'spear') {
        const head = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.42, 4), toonMat(dyn.edge, dyn.core, emissiveInt));
        head.position.y = len - 0.22;
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.05), flatMat(dyn.guard));
        fin.position.y = len - 0.38;
        g.add(head, fin);
      } else if (k === 'wand') {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 6, 14, Math.PI * 1.4), flatMat(dyn.guard));
        ring.position.y = len - 0.25;
        const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), flatMat(dyn.edge));
        gem.position.y = len - 0.25;
        g.add(ring, gem);
      } else if (k === 'brush') {
        const head = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 6), flatMat('#090b12'));
        head.position.y = len - 0.25;
        g.add(head);
      } else {
        const head = new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 0), flatMat(dyn.edge));
        head.position.y = len - 0.25;
        g.add(head);
      }
      return g;
    }

    if (k === 'battleaxe') {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.38, 8), toonMat(dyn.hilt));
      shaft.position.y = 0.28;
      const axeBody = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.44, 0.08), toonMat(dyn.blade));
      axeBody.position.set(0.18, 0.78, 0);
      const axeEdge = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.52, 0.09), flatMat(dyn.edge));
      axeEdge.position.set(0.46, 0.78, 0);
      const backSpike = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 4), flatMat(dyn.guard));
      backSpike.position.set(-0.16, 0.78, 0);
      backSpike.rotation.z = Math.PI / 2;
      g.add(shaft, axeBody, axeEdge, backSpike);
      g.userData.hooked = true;
      return g;
    }

    // Blades below all extend along -Y from the hand, like the generic sword, but each family has its own silhouette.
    const grip = (len = 0.24, wrap = dyn.hilt) => {
      const hiltMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, len, 8), toonMat(wrap));
      hiltMesh.position.y = 0.04;
      const pom = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), flatMat(dyn.guard));
      pom.position.y = 0.04 + len / 2;
      return [hiltMesh, pom];
    };
    /** A blade bent along its length: `bend` is the total curve in radians (positive bows the edge forward). */
    const curvedBlade = (len: number, w: number, bend: number, col: string, edgeCol: string, glow = emissiveInt) => {
      const segs = 5;
      const out: THREE.Object3D[] = [];
      let y = -0.12;
      let x = 0;
      for (let i = 0; i < segs; i++) {
        const l = len / segs;
        const a = (bend * (i + 0.5)) / segs;
        const taper = 1 - (i / segs) * 0.35;
        const seg = new THREE.Mesh(new THREE.BoxGeometry(w * taper, l * 1.06, 0.05), toonMat(col, edgeCol, glow));
        seg.position.set(x + Math.sin(a) * l * 0.5, y - Math.cos(a) * l * 0.5, 0);
        seg.rotation.z = a;
        const ed = new THREE.Mesh(new THREE.BoxGeometry(w * 0.28 * taper, l * 1.06, 0.056), flatMat(edgeCol));
        ed.position.copy(seg.position);
        ed.position.x += Math.cos(a) * w * 0.36 * taper;
        ed.position.y += Math.sin(a) * w * 0.36 * taper;
        ed.rotation.z = a;
        out.push(seg, ed);
        x += Math.sin(a) * l;
        y -= Math.cos(a) * l;
      }
      const tipMesh = new THREE.Mesh(new THREE.ConeGeometry(w * 0.4, 0.2, 4), flatMat(edgeCol));
      tipMesh.position.set(x + 0.03, y - 0.08, 0);
      tipMesh.rotation.z = Math.PI + bend;
      out.push(tipMesh);
      return out;
    };
    const tsuba = (r: number, col: string, square = false) => {
      const m = new THREE.Mesh(
        square ? new THREE.BoxGeometry(r * 2, 0.035, r * 2) : new THREE.CylinderGeometry(r, r, 0.035, 12),
        toonMat(col)
      );
      m.position.y = -0.1;
      return m;
    };

    // Blade families with a forge blueprint: profile, curve, tip, guard and pommel come from the hero's own blueprint.
    if (dyn.shape && SHAPED_BLADE_KINDS.has(k)) {
      return buildShapedBlade(k, dyn.shape, {
        blade: dyn.blade, edge: dyn.edge, core: dyn.core, hilt: dyn.hilt, guard: dyn.guard, glow: emissiveInt,
      });
    }

    // Zoro's three swords: three blades fan out from one grip.
    if (k === 'triple') {
      const [h, pom] = grip(0.26, dyn.hilt);
      g.add(h, pom, tsuba(0.15, dyn.guard));
      for (const [rz, len, col] of [[0, 1.08, dyn.blade], [0.34, 0.92, dyn.edge], [-0.34, 0.92, dyn.edge]] as const) {
        const pivot = new THREE.Group();
        pivot.rotation.z = rz;
        for (const m of curvedBlade(len, 0.08, 0.1, col, dyn.edge)) pivot.add(m);
        g.add(pivot);
      }
      return g;
    }

    // Twin blades: a short, heavy sabre with a deep belly; the second one rides the other hand.
    if (k === 'twin') {
      const [h, pom] = grip(0.22, dyn.hilt);
      g.add(h, pom, tsuba(0.1, dyn.guard));
      for (const m of curvedBlade(0.82, 0.16, 0.5, dyn.blade, dyn.edge)) g.add(m);
      return g;
    }

    // Straight single-edged chokuto with a square guard.
    if (k === 'chokuto') {
      const [h, pom] = grip(0.3, dyn.hilt);
      g.add(h, pom, tsuba(0.1, dyn.guard, true));
      for (const m of curvedBlade(1.12, 0.1, 0, dyn.blade, dyn.edge)) g.add(m);
      const habaki = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.07), flatMat(dyn.guard));
      habaki.position.y = -0.16;
      g.add(habaki);
      return g;
    }

    // Jian: straight double-edged blade, spine ridge down the middle and a hanging tassel.
    if (k === 'jian') {
      const [h, pom] = grip(0.3, '#7f1d1d');
      g.add(h, pom, tsuba(0.12, dyn.guard));
      const bladeLen = 1.14;
      const bladeMesh = new THREE.Mesh(new THREE.BoxGeometry(0.1, bladeLen, 0.04), toonMat(dyn.blade, dyn.edge, emissiveInt));
      bladeMesh.position.y = -0.12 - bladeLen / 2;
      const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.03, bladeLen, 0.07), flatMat(dyn.edge));
      ridge.position.y = bladeMesh.position.y;
      const tipMesh = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 4), flatMat(dyn.edge));
      tipMesh.position.y = -0.12 - bladeLen - 0.1;
      tipMesh.rotation.x = Math.PI;
      const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3, 6), flatMat('#dc2626'));
      tassel.position.set(0.1, 0.0, 0);
      tassel.rotation.x = Math.PI;
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), flatMat('#fbbf24'));
      knot.position.set(0.1, 0.17, 0);
      g.add(bladeMesh, ridge, tipMesh, tassel, knot);
      return g;
    }

    // ODM gear grip: a short thin blade on a trigger handle with a gas canister on top.
    if (k === 'odm') {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.3, 0.16), toonMat('#3f3f46'));
      handle.position.y = 0.04;
      const canister = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 10), toonMat('#94a3b8'));
      canister.position.set(0, 0.24, -0.1);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), flatMat(dyn.guard));
      cap.position.set(0, 0.4, -0.1);
      const trigger = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 0.05), flatMat('#ef4444'));
      trigger.position.set(0, 0.0, 0.1);
      g.add(handle, canister, cap, trigger);
      for (const m of curvedBlade(0.86, 0.075, 0.12, dyn.blade, dyn.edge, 0.3)) g.add(m);
      return g;
    }

    // Dream blade: a pale crystal blade with a floating star guard.
    if (k === 'dreamblade') {
      const [h, pom] = grip(0.24, dyn.hilt);
      g.add(h, pom);
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), flatMat(dyn.guard));
      star.position.y = -0.1;
      star.scale.set(1.4, 0.6, 0.7);
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), new THREE.MeshBasicMaterial({ color: dyn.edge, transparent: true, opacity: 0.78 }));
      crystal.position.y = -0.62;
      crystal.scale.set(0.5, 3.1, 0.3);
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), flatMat(dyn.core));
      core.position.y = -0.62;
      core.scale.set(0.34, 3.3, 0.2);
      g.add(star, crystal, core);
      for (const [sx, sy] of [[0.22, -0.4], [-0.2, -0.9], [0.18, -1.15]] as const) {
        const spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), flatMat(dyn.edge));
        spark.position.set(sx, sy, 0);
        g.add(spark);
      }
      return g;
    }

    // Chain blade: a jagged blade made of linked plates.
    if (k === 'chainblade') {
      const [h, pom] = grip(0.24, dyn.hilt);
      g.add(h, pom, tsuba(0.11, dyn.guard));
      for (let i = 0; i < 7; i++) {
        const link = new THREE.Mesh(new THREE.BoxGeometry(0.14 - i * 0.008, 0.13, 0.05), toonMat(i % 2 ? dyn.blade : dyn.edge, dyn.edge, emissiveInt));
        link.position.set(((i % 2) - 0.5) * 0.04, -0.2 - i * 0.14, 0);
        link.rotation.z = (i % 2 ? 1 : -1) * 0.08;
        g.add(link);
      }
      const tipMesh = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.24, 4), flatMat(dyn.edge));
      tipMesh.position.y = -1.28;
      tipMesh.rotation.x = Math.PI;
      g.add(tipMesh);
      return g;
    }

    // Z-saber: a hilt that throws a beam of light.
    if (k === 'zsaber') {
      const [h, pom] = grip(0.3, '#1f2937');
      g.add(h, pom, tsuba(0.08, dyn.guard));
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.1, 8), new THREE.MeshBasicMaterial({ color: dyn.edge }));
      beam.position.y = -0.7;
      const beamCore = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.12, 6), flatMat('#ffffff'));
      beamCore.position.y = -0.7;
      const beamTip = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), new THREE.MeshBasicMaterial({ color: dyn.edge }));
      beamTip.position.y = -1.25;
      g.add(beam, beamCore, beamTip);
      return g;
    }

    // Flame katana: a katana whose blade ends in a licking flame.
    if (k === 'flamekatana') {
      const [h, pom] = grip(0.26, dyn.hilt);
      const sun = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.035, 10), toonMat(dyn.guard));
      sun.position.y = -0.1;
      g.add(h, pom, sun);
      for (const m of curvedBlade(1.04, 0.1, 0.16, dyn.blade, dyn.edge, 0.6)) g.add(m);
      for (const [fx, fy, s, rz] of [[0.1, -0.5, 1, -0.3], [-0.1, -0.78, 0.8, 0.3], [0.08, -1.0, 0.7, -0.2]] as const) {
        const flame = new THREE.Mesh(new THREE.ConeGeometry(0.07 * s, 0.26 * s, 4), flatMat(dyn.core));
        flame.position.set(fx, fy, 0);
        flame.rotation.z = rz + Math.PI;
        g.add(flame);
      }
      return g;
    }

    // Katana and Nichirin: a bowed blade with a round guard; the Nichirin is slimmer and bows more.
    if (k === 'katana' || k === 'nichirin') {
      const [h, pom] = grip(0.3, dyn.hilt);
      g.add(h, pom, tsuba(k === 'nichirin' ? 0.13 : 0.12, dyn.guard));
      for (const m of curvedBlade(1.12, k === 'nichirin' ? 0.085 : 0.1, k === 'nichirin' ? 0.3 : 0.2, dyn.blade, dyn.edge)) g.add(m);
      return g;
    }

    // Nodachi: a very long bowed blade.
    if (k === 'nodachi') {
      const [h, pom] = grip(0.4, dyn.hilt);
      g.add(h, pom, tsuba(0.13, dyn.guard));
      for (const m of curvedBlade(1.5, 0.11, 0.22, dyn.blade, dyn.edge)) g.add(m);
      return g;
    }

    // Nano blade: a katana of glowing slats.
    if (k === 'nanoblade') {
      const [h, pom] = grip(0.26, dyn.hilt);
      g.add(h, pom, tsuba(0.1, dyn.guard, true));
      for (let i = 0; i < 6; i++) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.09 - i * 0.006, 0.17, 0.05), toonMat(dyn.blade, dyn.edge, 0.7));
        slat.position.set(Math.sin(i * 0.12) * 0.06, -0.22 - i * 0.18, 0);
        g.add(slat);
      }
      const tipMesh = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.22, 4), flatMat(dyn.edge));
      tipMesh.position.set(0.07, -1.38, 0);
      tipMesh.rotation.x = Math.PI;
      g.add(tipMesh);
      return g;
    }

    // 4. Đao / Đại Đao / Katana / Nichirin / Demonblade / Nanoblade (extend along -Y, flipped in idle)
    if (['cleaver', 'demonblade'].includes(k)) {
      const isCleaver = k === 'cleaver' || k === 'demonblade';
      const len = k === 'nodachi' ? 1.38 : isCleaver ? 1.24 : 1.14;
      const w = isCleaver ? 0.23 : 0.1;
      const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.08), toonMat(dyn.hilt));
      hilt.position.y = 0.04;
      const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), flatMat(dyn.guard));
      pommel.position.y = 0.17;
      const guard = new THREE.Mesh(
        isCleaver ? new THREE.BoxGeometry(0.32, 0.07, 0.14) : new THREE.CylinderGeometry(0.12, 0.12, 0.04, 10),
        toonMat(dyn.guard)
      );
      guard.position.y = -0.09;
      const spine = new THREE.Mesh(new THREE.BoxGeometry(w * 0.55, len, 0.05), toonMat(dyn.blade));
      spine.position.set(-w * 0.22, -0.12 - len / 2, 0);
      const edge = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.55, len, 0.045),
        toonMat(dyn.edge, dyn.edge, emissiveInt)
      );
      edge.position.set(w * 0.24, -0.12 - len / 2, 0);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(w * 0.55, 0.22, 4), flatMat(dyn.edge));
      tip.position.set(0.02, -0.12 - len - 0.1, 0);
      tip.rotation.x = Math.PI;
      g.add(hilt, pommel, guard, spine, edge, tip);
      return g;
    }

    // 5. Thẻ bài / Sách / Bản vẽ / Micro
    if (k === 'cards') {
      for (const [cx, rz, col] of [[-0.08, 0.25, dyn.edge], [0, 0, '#ffffff'], [0.08, -0.25, dyn.guard]] as const) {
        const card = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.02), flatMat(col));
        card.position.set(cx, -0.14, 0);
        card.rotation.z = rz;
        g.add(card);
      }
      return g;
    }
    if (k === 'book' || k === 'blueprint') {
      const item = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.08), toonMat(dyn.blade, dyn.edge, 0.35));
      item.position.y = -0.12;
      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.37, 0.09), flatMat(dyn.guard));
      spine.position.set(-0.12, -0.12, 0);
      g.add(item, spine);
      return g;
    }
    if (k === 'mic') {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.65, 8), toonMat(dyn.hilt));
      shaft.position.y = -0.3;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), flatMat(dyn.edge));
      head.position.y = -0.68;
      g.add(shaft, head);
      return g;
    }

    // 6. Kiếm / Song Kiếm / Kiếm Liễu / Dao Găm / Kunai / ODM / Kiếm Roi / Gauntlet (Bakugo)
    if (k === 'gauntlet') {
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.38, 8), toonMat(dyn.blade, dyn.edge, 0.25));
      body.position.y = -0.05;
      g.add(body);
      return g;
    }

    const isShort = k === 'dagger' || k === 'kunai';
    const isWide = k === 'greatsword';
    const len = isShort ? 0.64 : isWide ? 1.38 : 1.08;
    const w = isWide ? 0.22 : k === 'rapier' || k === 'vine' ? 0.07 : 0.12;
    const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.08), toonMat(dyn.hilt));
    hilt.position.y = 0.04;
    const guard = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, 0.06, 0.12), toonMat(dyn.guard));
    guard.position.y = -0.08;
    const blade = new THREE.Mesh(
      new THREE.BoxGeometry(w, len, 0.05),
      toonMat(dyn.blade, dyn.edge, emissiveInt)
    );
    blade.position.y = -0.11 - len / 2;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(w * 0.65, 0.18, 4), flatMat(dyn.edge));
    tip.position.y = -0.11 - len - 0.09;
    tip.rotation.x = Math.PI;
    g.add(hilt, guard, blade, tip);
    return g;
  }

  const configs: Record<
    Exclude<Weapon3DId, 'flame-fist' | 'haki-fist' | 'nika-fist' | 'shield' | 'dynamic' | SignatureWeaponId | HeroineWeaponId>,
    { blade: string; edge: string; hilt: string; guard: string; w: number; len: number }
  > = {
    'steel-sword': { blade: '#94a3b8', edge: '#e2e8f0', hilt: '#334155', guard: '#64748b', w: 0.1, len: 0.92 },
    elucidator: { blade: '#0284c7', edge: '#7dd3fc', hilt: '#1e293b', guard: '#94a3b8', w: 0.12, len: 1.05 },
    'dark-repulser': { blade: '#ca8a04', edge: '#fde047', hilt: '#1e293b', guard: '#facc15', w: 0.12, len: 1.05 },
    zangetsu: { blade: '#18181b', edge: '#ef4444', hilt: '#7f1d1d', guard: '#991b1b', w: 0.2, len: 1.35 },
    'tensa-zangetsu': { blade: '#09090b', edge: '#dc2626', hilt: '#dc2626', guard: '#facc15', w: 0.11, len: 1.48 },
    broadsword: { blade: '#94a3b8', edge: '#f8fafc', hilt: '#78350f', guard: '#facc15', w: 0.2, len: 1.25 },
    'lunar-katana': { blade: '#cbd5e1', edge: '#22d3ee', hilt: '#1e1b4b', guard: '#facc15', w: 0.09, len: 1.08 },
  };

  const cfg = configs[id as Exclude<Weapon3DId, 'flame-fist' | 'haki-fist' | 'nika-fist' | 'shield' | 'dynamic' | SignatureWeaponId | HeroineWeaponId>];
  const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.08), toonMat(cfg.hilt));
  hilt.position.y = 0.04;
  const guard = new THREE.Mesh(new THREE.BoxGeometry(cfg.w + 0.14, 0.06, 0.14), toonMat(cfg.guard));
  guard.position.y = -0.09;
  const blade = new THREE.Mesh(
    new THREE.BoxGeometry(cfg.w, cfg.len, 0.05),
    toonMat(cfg.blade, cfg.edge, 0.22)
  );
  blade.position.y = -0.12 - cfg.len / 2;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(cfg.w * 0.65, 0.2, 4), flatMat(cfg.edge));
  tip.position.y = -0.12 - cfg.len - 0.1;
  tip.rotation.x = Math.PI;
  g.add(hilt, guard, blade, tip);
  return g;
}
