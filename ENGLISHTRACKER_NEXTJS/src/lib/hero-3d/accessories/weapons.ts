import * as THREE from 'three';
import { flatMat, toonMat } from '../materials';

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
  | 'dynamic';

export interface DynamicWeaponSpec {
  kind: string;
  blade: string;
  edge: string;
  core: string;
  hilt: string;
  guard: string;
  glowing?: boolean;
}

/**
 * All unarmed / martial-arts / ki / hand-seal heroes fight bare-handed without holding objects.
 */
export const UNARMED_WEAPON_KINDS = new Set([
  'fist',
  'ki',
  'seal',
  'claw',
  'glove',
  'frostfire',
  'starfist',
  'beastclaw',
  'paw',
  'wraps',
  'automail',
  'pincer',
]);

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

    // 3. Thương / Trượng / Đũa Phép / Rìu Chiến (upright polearms)
    if (k === 'wand' || k === 'staff' || k === 'spear' || k === 'brush') {
      const len = k === 'wand' ? 0.95 : 1.48;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, len, 8), toonMat(dyn.hilt));
      shaft.position.y = len / 2 - 0.35;
      const head =
        k === 'spear'
          ? new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.38, 4), toonMat(dyn.edge, dyn.core, emissiveInt))
          : k === 'wand'
            ? new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 6, 14, Math.PI * 1.4), flatMat(dyn.guard))
            : k === 'brush'
              ? new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 6), flatMat('#090b12'))
              : new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 0), flatMat(dyn.edge));
      head.position.y = len - 0.25;
      g.add(shaft, head);
      return g;
    }

    if (k === 'battleaxe') {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.38, 8), toonMat(dyn.hilt));
      shaft.position.y = 0.28;
      const axeBody = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.44, 0.08), toonMat(dyn.blade));
      axeBody.position.set(0.18, 0.78, 0);
      const axeEdge = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.5, 0.09), flatMat(dyn.edge));
      axeEdge.position.set(0.46, 0.78, 0);
      g.add(shaft, axeBody, axeEdge);
      return g;
    }

    // 4. Đao / Đại Đao / Katana / Nichirin / Demonblade / Nanoblade (extend along -Y, flipped in idle)
    if (['cleaver', 'katana', 'nichirin', 'nodachi', 'flamekatana', 'demonblade', 'nanoblade'].includes(k)) {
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
    Exclude<Weapon3DId, 'flame-fist' | 'haki-fist' | 'nika-fist' | 'shield' | 'dynamic'>,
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

  const cfg = configs[id as Exclude<Weapon3DId, 'flame-fist' | 'haki-fist' | 'nika-fist' | 'shield' | 'dynamic'>];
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
