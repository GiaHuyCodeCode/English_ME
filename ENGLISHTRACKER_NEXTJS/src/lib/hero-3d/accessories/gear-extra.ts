import * as THREE from 'three';
import { flatMat, toonMat } from '../materials';

/**
 * Extra headgear + back effects used by the per-tier gear sheets (tier-gear-*.ts).
 * Every piece is tinted from one `color`, so a hero's ★1 → ★4 pieces can share a silhouette and still read as an upgrade.
 * Head box: 0.84 wide, 0.76 tall, 0.76 deep, centred on the origin (top y = 0.38, face z = 0.38).
 */
export const EXTRA_HEADGEAR_IDS = [
  'goggles', 'bandana', 'beastEars', 'wizardHat', 'cap', 'halo', 'antlers', 'visor', 'eyepatch', 'oniMask',
  'faceMask', 'hairpin', 'flowerCrown', 'ribbon', 'headphones', 'circlet', 'laurel', 'knightHelm', 'hornHelm',
  'turban', 'spikeCrown', 'crescent', 'hanafuda', 'hairband', 'scholarHat', 'masquerade', 'bandage',
  'dragonHorns', 'sunCrown', 'mohawkFin', 'tricorn', 'gasMask', 'eyeVeil', 'cyberEar', 'kitsuneMask',
] as const;
export type ExtraHeadgearId = (typeof EXTRA_HEADGEAR_IDS)[number];
const EXTRA_HEADGEAR = new Set<string>(EXTRA_HEADGEAR_IDS);
export const isExtraHeadgear = (id: string): id is ExtraHeadgearId => EXTRA_HEADGEAR.has(id);

/** Extra headgear that covers the crown of the head, so the hair crown is hidden (mirrors hasHatCoverage). */
export const EXTRA_HAT_COVERAGE = new Set<string>([
  'wizardHat', 'cap', 'knightHelm', 'hornHelm', 'turban', 'scholarHat', 'tricorn', 'sunCrown', 'bandage',
]);

export const EXTRA_BACK_IDS = [
  'wings-feather', 'wings-bat', 'wings-mech', 'tail-single', 'halo-double', 'orbs', 'blades-floating', 'flames',
  'bolts', 'petals', 'shadow-hands', 'gears', 'snow', 'water-ring', 'wind-ring', 'sun-disc', 'moon-disc', 'stars',
  'scrolls', 'chains', 'susanoo', 'dragon-coil', 'jetpack', 'books', 'ribbons', 'rods', 'butterflies', 'wolf-spirit',
] as const;
export type ExtraBackId = (typeof EXTRA_BACK_IDS)[number];
const EXTRA_BACK = new Set<string>(EXTRA_BACK_IDS);
export const isExtraBack = (id: string): id is ExtraBackId => EXTRA_BACK.has(id);

const box = (w: number, h: number, d: number, color: string, x = 0, y = 0, z = 0, flat = false) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), flat ? flatMat(color) : toonMat(color));
  m.position.set(x, y, z);
  return m;
};
const cone = (r: number, h: number, color: string, x: number, y: number, z: number, rz = 0, seg = 5) => {
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), toonMat(color));
  m.position.set(x, y, z);
  m.rotation.z = rz;
  return m;
};
const glass = (color: string, opacity = 0.7) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity });
const dark = '#0b0e16';

export function buildExtraHeadgear3D(id: ExtraHeadgearId, c: string): THREE.Group {
  const g = new THREE.Group();
  switch (id) {
    case 'goggles': {
      g.add(box(0.9, 0.1, 0.82, '#3f2a1d', 0, 0.26, 0));
      for (const sx of [-0.2, 0.2]) {
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 10), toonMat('#94a3b8'));
        rim.rotation.x = Math.PI / 2;
        rim.position.set(sx, 0.3, 0.41);
        const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.09, 10), glass(c, 0.85));
        lens.rotation.x = Math.PI / 2;
        lens.position.set(sx, 0.3, 0.42);
        g.add(rim, lens);
      }
      break;
    }
    case 'bandana':
      g.add(box(0.9, 0.14, 0.82, c, 0, 0.27, 0), box(0.18, 0.22, 0.1, c, 0.46, 0.2, -0.3), box(0.14, 0.2, 0.08, c, 0.5, 0.06, -0.36));
      break;
    case 'beastEars':
      for (const sx of [-0.28, 0.28]) {
        g.add(cone(0.15, 0.36, c, sx, 0.52, 0.02, sx < 0 ? 0.18 : -0.18, 4));
        g.add(cone(0.08, 0.2, '#fbcfe8', sx, 0.5, 0.07, sx < 0 ? 0.18 : -0.18, 4));
      }
      break;
    case 'wizardHat': {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.8, 0.06, 16), toonMat(c));
      brim.position.set(0, 0.4, 0);
      const peak = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.8, 12), toonMat(c));
      peak.position.set(0, 0.8, -0.02);
      peak.rotation.x = -0.12;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.5, 0.1, 12), toonMat('#facc15'));
      band.position.set(0, 0.5, 0);
      g.add(brim, peak, band);
      break;
    }
    case 'cap': {
      const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.46, 0.26, 12), toonMat(c));
      dome.position.set(0, 0.46, -0.02);
      g.add(dome, box(0.7, 0.05, 0.34, c, 0, 0.38, 0.48));
      break;
    }
    case 'halo': {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.045, 6, 20), new THREE.MeshBasicMaterial({ color: c }));
      ring.rotation.x = Math.PI / 2 - 0.12;
      ring.position.set(0, 0.78, -0.02);
      g.add(ring);
      break;
    }
    case 'antlers':
      for (const sx of [-1, 1]) {
        g.add(box(0.06, 0.5, 0.06, c, sx * 0.3, 0.64, 0));
        g.add(box(0.22, 0.05, 0.05, c, sx * 0.4, 0.74, 0), box(0.2, 0.05, 0.05, c, sx * 0.4, 0.58, 0));
      }
      break;
    case 'visor':
      // A see-through lens over the eyes, framed above and below, so the face stays readable.
      g.add(box(0.9, 0.06, 0.06, dark, 0, 0.14, 0.41), box(0.9, 0.05, 0.06, dark, 0, -0.14, 0.41));
      g.add(new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.22, 0.04), glass(c, 0.4)));
      g.children[g.children.length - 1].position.set(0, 0.0, 0.43);
      g.add(box(0.88, 0.1, 0.8, '#1e293b', 0, 0.3, 0));
      break;
    case 'eyepatch':
      g.add(box(0.2, 0.2, 0.04, dark, -0.19, -0.02, 0.405, true), box(0.9, 0.04, 0.8, dark, 0, 0.1, 0.0, true));
      break;
    case 'oniMask': {
      g.add(box(0.5, 0.42, 0.08, c, 0, -0.18, 0.4));
      for (const sx of [-0.15, 0.15]) g.add(cone(0.04, 0.12, '#f8fafc', sx, -0.34, 0.43, Math.PI, 4));
      g.add(box(0.46, 0.06, 0.09, dark, 0, -0.1, 0.405, true));
      break;
    }
    case 'faceMask':
      g.add(box(0.82, 0.3, 0.8, c, 0, -0.2, 0.01), box(0.86, 0.05, 0.82, '#e2e8f0', 0, -0.05, 0.01));
      break;
    case 'hairpin':
      for (const [x, y, s] of [[0.3, 0.3, 1], [0.42, 0.18, 0.7]] as const) {
        const f = new THREE.Group();
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          const p = new THREE.Mesh(new THREE.SphereGeometry(0.06 * s, 5, 4), toonMat(c));
          p.position.set(Math.cos(a) * 0.08 * s, Math.sin(a) * 0.08 * s, 0);
          f.add(p);
        }
        f.add(new THREE.Mesh(new THREE.SphereGeometry(0.05 * s, 5, 4), flatMat('#fde047')));
        f.position.set(x, y, 0.38);
        g.add(f);
      }
      break;
    case 'flowerCrown':
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI * 0.45 + (i / 6) * Math.PI * 0.9;
        const f = new THREE.Mesh(new THREE.SphereGeometry(0.075, 5, 4), toonMat(i % 2 ? c : '#fde047'));
        f.position.set(Math.sin(a) * 0.44, 0.34 + Math.cos(a) * 0.04, Math.cos(a) * 0.4);
        g.add(f);
      }
      break;
    case 'ribbon':
      g.add(box(0.14, 0.12, 0.1, c, 0, 0.4, 0.2), box(0.2, 0.16, 0.08, c, -0.22, 0.44, 0.2), box(0.2, 0.16, 0.08, c, 0.22, 0.44, 0.2));
      break;
    case 'headphones': {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.04, 6, 16, Math.PI), toonMat('#e2e8f0'));
      g.add(band);
      for (const sx of [-0.46, 0.46]) g.add(box(0.1, 0.3, 0.3, c, sx, 0.0, 0.02), box(0.04, 0.22, 0.22, '#f8fafc', sx * 1.08, 0.0, 0.02, true));
      break;
    }
    case 'circlet':
      g.add(box(0.88, 0.07, 0.8, '#fde047', 0, 0.3, 0), box(0.1, 0.14, 0.06, c, 0, 0.32, 0.42, true));
      break;
    case 'laurel':
      for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) g.add(box(0.1, 0.05, 0.14, '#facc15', sx * (0.2 + i * 0.1), 0.34 - i * 0.04, 0.33 - i * 0.02));
      break;
    case 'knightHelm':
      g.add(box(0.92, 0.84, 0.84, '#94a3b8', 0, 0.06, 0), box(0.8, 0.12, 0.05, dark, 0, 0.06, 0.43, true), box(0.2, 0.34, 0.06, c, 0, 0.5, 0));
      g.add(box(0.06, 0.4, 0.06, '#e2e8f0', 0, 0.0, 0.44));
      break;
    case 'hornHelm':
      g.add(box(0.92, 0.46, 0.84, '#64748b', 0, 0.24, 0), box(0.1, 0.3, 0.1, '#475569', 0, 0.02, 0.4));
      for (const sx of [-1, 1]) {
        g.add(box(0.12, 0.2, 0.12, '#f8fafc', sx * 0.5, 0.42, 0));
        g.add(cone(0.1, 0.36, '#f8fafc', sx * 0.56, 0.68, 0, sx * -0.4, 5));
      }
      break;
    case 'turban':
      g.add(box(0.92, 0.3, 0.84, c, 0, 0.36, 0), box(0.5, 0.2, 0.5, c, 0, 0.58, 0), box(0.12, 0.12, 0.06, '#fde047', 0, 0.38, 0.42, true));
      break;
    case 'spikeCrown':
      g.add(box(0.9, 0.1, 0.82, '#facc15', 0, 0.34, 0));
      for (const x of [-0.32, -0.16, 0, 0.16, 0.32]) g.add(cone(0.07, 0.22 + (x === 0 ? 0.1 : 0), c, x, 0.5, 0.36, 0, 4));
      break;
    case 'crescent': {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.035, 5, 10, Math.PI * 1.5), flatMat(c));
      arc.position.set(0, 0.34, 0.42);
      g.add(arc, box(0.88, 0.05, 0.8, '#e2e8f0', 0, 0.3, 0));
      break;
    }
    case 'hanafuda':
      for (const sx of [-0.44, 0.44]) {
        g.add(box(0.1, 0.24, 0.04, c, sx * 1.05, -0.2, 0.08), box(0.04, 0.12, 0.04, '#fef08a', sx * 1.05, -0.38, 0.08, true));
      }
      break;
    case 'hairband':
      g.add(box(0.9, 0.08, 0.82, c, 0, 0.3, 0));
      break;
    case 'scholarHat':
      g.add(box(0.7, 0.5, 0.7, dark, 0, 0.58, -0.02), box(0.9, 0.05, 0.9, '#1e293b', 0, 0.38, 0), box(0.1, 0.1, 0.06, c, 0, 0.4, 0.46, true));
      break;
    case 'masquerade':
      // Domino mask drawn as a brow band + temple flares, leaving the eyes clear.
      g.add(box(0.8, 0.07, 0.06, c, 0, 0.13, 0.41), box(0.1, 0.22, 0.06, c, -0.4, 0.04, 0.38), box(0.1, 0.22, 0.06, c, 0.4, 0.04, 0.38), box(0.18, 0.05, 0.06, dark, 0, 0.13, 0.44, true));
      break;
    case 'bandage':
      g.add(box(0.9, 0.34, 0.84, '#e2e8f0', 0, 0.32, 0), box(0.1, 0.34, 0.86, '#cbd5e1', -0.2, 0.32, 0), box(0.1, 0.34, 0.86, '#cbd5e1', 0.2, 0.32, 0));
      break;
    case 'dragonHorns':
      for (const sx of [-1, 1]) {
        g.add(cone(0.11, 0.42, c, sx * 0.3, 0.55, 0, sx * -0.35, 5));
        g.add(cone(0.07, 0.3, c, sx * 0.5, 0.78, 0, sx * -0.9, 5));
      }
      break;
    case 'sunCrown':
      g.add(box(0.9, 0.14, 0.84, '#facc15', 0, 0.36, 0));
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI * 0.45 + (i / 6) * Math.PI * 0.9;
        g.add(cone(0.06, 0.24, c, Math.sin(a) * 0.42, 0.55 + Math.cos(a) * 0.12, Math.cos(a) * 0.3, -a, 4));
      }
      break;
    case 'mohawkFin':
      for (let i = 0; i < 5; i++) g.add(cone(0.08, 0.3 - i * 0.03, c, 0, 0.48, 0.28 - i * 0.16, 0, 4));
      break;
    case 'tricorn':
      g.add(box(0.96, 0.08, 0.96, '#1c1917', 0, 0.4, 0), box(0.5, 0.22, 0.5, '#1c1917', 0, 0.54, 0), box(0.5, 0.04, 0.04, c, 0, 0.42, 0.48, true));
      break;
    case 'gasMask':
      g.add(box(0.7, 0.34, 0.12, '#334155', 0, -0.16, 0.42), box(0.26, 0.26, 0.2, c, 0, -0.2, 0.5), box(0.7, 0.1, 0.06, '#0f172a', 0, 0.04, 0.42, true));
      break;
    case 'eyeVeil':
      {
        const lens = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.16, 0.04), glass(c, 0.42));
        lens.position.set(0, 0.0, 0.41);
        g.add(lens, box(0.7, 0.04, 0.05, dark, 0, 0.1, 0.41), box(0.88, 0.05, 0.8, '#1e293b', 0, 0.3, 0));
      }
      break;
    case 'cyberEar':
      g.add(box(0.1, 0.34, 0.2, '#e2e8f0', -0.46, 0.04, 0.02), box(0.06, 0.2, 0.14, c, -0.5, 0.04, 0.02, true), box(0.1, 0.08, 0.5, '#e2e8f0', -0.46, 0.2, -0.12));
      break;
    case 'kitsuneMask':
      g.add(box(0.5, 0.46, 0.06, '#f8fafc', 0.3, 0.38, 0.12), cone(0.1, 0.2, '#f8fafc', 0.18, 0.66, 0.12, 0.1, 4), cone(0.1, 0.2, '#f8fafc', 0.42, 0.66, 0.12, -0.1, 4), box(0.3, 0.05, 0.07, c, 0.3, 0.4, 0.16, true));
      break;
  }
  return g;
}

export function buildExtraBack3D(id: ExtraBackId, c: string, c2 = '#ffffff'): THREE.Group {
  const g = new THREE.Group();
  const mat = (o = 0.8) => glass(c, o);
  switch (id) {
    case 'wings-feather':
      for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          const f = box(0.7 - i * 0.07, 0.15, 0.05, i % 2 ? c2 : c, s * (0.55 + i * 0.05), 0.55 - i * 0.2, -0.06 - i * 0.01, true);
          f.rotation.z = s * (0.5 - i * 0.18);
          g.add(f);
        }
      }
      break;
    case 'wings-bat':
      for (const s of [-1, 1]) {
        const arm = box(0.9, 0.06, 0.05, c, s * 0.62, 0.5, -0.08);
        arm.rotation.z = s * 0.5;
        g.add(arm);
        for (let i = 0; i < 3; i++) {
          const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.62 - i * 0.12, 0.03), mat(0.85));
          m.position.set(s * (0.4 + i * 0.28), 0.12 - i * 0.04, -0.09);
          m.rotation.z = s * (0.15 + i * 0.2);
          g.add(m);
        }
      }
      break;
    case 'wings-mech':
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
        const p = box(0.12, 0.62 - i * 0.1, 0.05, i === 1 ? c : '#cbd5e1', s * (0.45 + i * 0.16), 0.45 - i * 0.1, -0.08);
        p.rotation.z = s * (0.5 + i * 0.22);
        g.add(p);
      }
      break;
    case 'tail-single':
      for (let i = 0; i < 6; i++) {
        const seg = new THREE.Mesh(new THREE.SphereGeometry(0.1 - i * 0.012, 6, 5), toonMat(c));
        seg.position.set(0.1 + Math.sin(i * 0.8) * 0.18, -0.35 + i * 0.02, -0.2 - i * 0.14);
        g.add(seg);
      }
      g.add(cone(0.1, 0.22, c2, 0.2, -0.3, -1.05, Math.PI / 2, 4));
      break;
    case 'halo-double':
      for (const r of [0.88, 1.12]) {
        const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.04, 6, 28), mat(0.8));
        t.position.set(0, 0.35, -0.15);
        g.add(t);
      }
      break;
    case 'orbs':
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const o = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), flatMat(i % 2 ? c : c2));
        o.position.set(Math.cos(a) * 0.82, 0.38 + Math.sin(a) * 0.62, -0.2);
        g.add(o);
      }
      break;
    case 'blades-floating':
      for (let i = 0; i < 5; i++) {
        const a = -0.9 + i * 0.45;
        const b = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.62, 4), toonMat(c, c2, 0.5));
        b.position.set(Math.sin(a) * 0.85, 0.52 + Math.cos(a) * 0.3, -0.2);
        b.rotation.z = -a;
        g.add(b);
      }
      break;
    case 'flames':
      for (let i = -3; i <= 3; i++) {
        const f = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.62 + (3 - Math.abs(i)) * 0.12, 5), flatMat(i % 2 ? c : c2));
        f.position.set(i * 0.2, 0.2 + (3 - Math.abs(i)) * 0.07, -0.2);
        f.rotation.z = -i * 0.12;
        g.add(f);
      }
      break;
    case 'bolts':
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
        const z = box(0.07, 0.34, 0.04, i % 2 ? c2 : c, s * (0.5 + i * 0.12), 0.55 - i * 0.2, -0.12, true);
        z.rotation.z = s * (0.5 - i * 0.5);
        g.add(z);
      }
      break;
    case 'petals':
      for (let i = 0; i < 9; i++) {
        const p = box(0.12, 0.08, 0.03, i % 2 ? c : c2, Math.sin(i * 1.9) * 0.8, 0.1 + (i / 9) * 0.9, -0.14 + Math.cos(i) * 0.1, true);
        p.rotation.z = i;
        g.add(p);
      }
      break;
    case 'shadow-hands':
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
        const f = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 0.7 - i * 0.1, 5), mat(0.7));
        f.position.set(s * (0.45 + i * 0.22), 0.5 - i * 0.12, -0.18);
        f.rotation.z = s * (0.6 + i * 0.3);
        const palm = new THREE.Mesh(new THREE.SphereGeometry(0.08, 5, 4), mat(0.8));
        palm.position.set(s * (0.7 + i * 0.3), 0.85 - i * 0.2, -0.18);
        g.add(f, palm);
      }
      break;
    case 'gears':
      for (const [x, y, r] of [[-0.55, 0.5, 0.3], [0.55, 0.3, 0.24], [0.0, 0.75, 0.2]] as const) {
        const ge = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.06, 8), toonMat(c, c2, 0.3));
        ge.rotation.x = Math.PI / 2;
        ge.position.set(x, y, -0.2);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.35, r * 0.35, 0.08, 6), flatMat(c2));
        hub.rotation.x = Math.PI / 2;
        hub.position.copy(ge.position);
        g.add(ge, hub);
      }
      break;
    case 'snow':
      for (let i = 0; i < 10; i++) {
        const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.07 + (i % 3) * 0.02, 0), flatMat(i % 2 ? c : c2));
        s.position.set(Math.sin(i * 2.3) * 0.85, 0.15 + (i / 10) * 0.95, -0.2 + Math.cos(i * 1.3) * 0.15);
        g.add(s);
      }
      break;
    case 'water-ring':
      for (const [r, y, rx] of [[0.9, 0.3, 0.2], [0.7, 0.55, -0.25]] as const) {
        const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.07, 6, 24), mat(0.7));
        t.position.set(0, y, -0.18);
        t.rotation.x = rx;
        g.add(t);
      }
      for (let i = 0; i < 5; i++) {
        const d = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 5), flatMat(c2));
        d.position.set(Math.sin(i * 1.7) * 0.8, 0.2 + i * 0.18, -0.2);
        g.add(d);
      }
      break;
    case 'wind-ring':
      for (let i = 0; i < 3; i++) {
        const t = new THREE.Mesh(new THREE.TorusGeometry(0.62 + i * 0.2, 0.025, 4, 24, Math.PI * 1.4), flatMat(i % 2 ? c2 : c));
        t.position.set(0, 0.3 + i * 0.1, -0.2);
        t.rotation.set(0.5, 0.2, i * 1.2);
        g.add(t);
      }
      break;
    case 'sun-disc': {
      const d = new THREE.Mesh(new THREE.CircleGeometry(0.95, 24), mat(0.35));
      d.position.set(0, 0.4, -0.25);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.06, 6, 28), flatMat(c));
      rim.position.copy(d.position);
      g.add(d, rim);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        g.add(cone(0.07, 0.3, c2, Math.cos(a) * 1.12, 0.4 + Math.sin(a) * 1.12, -0.25, a - Math.PI / 2, 3));
      }
      break;
    }
    case 'moon-disc': {
      const d = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.14, 6, 28, Math.PI * 1.5), flatMat(c));
      d.position.set(0, 0.4, -0.25);
      d.rotation.z = Math.PI * 0.75;
      g.add(d);
      break;
    }
    case 'stars':
      for (let i = 0; i < 7; i++) {
        const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.1 + (i % 3) * 0.03, 0), flatMat(i % 2 ? c : c2));
        s.position.set(Math.cos(i * 0.9) * 0.9, 0.3 + Math.sin(i * 0.9) * 0.75, -0.2);
        s.rotation.z = i;
        g.add(s);
      }
      break;
    case 'scrolls':
      for (let i = 0; i < 4; i++) {
        const r = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.62, 8), toonMat(c2));
        r.position.set(-0.6 + i * 0.4, 0.55 + (i % 2) * 0.12, -0.2);
        r.rotation.z = (i - 1.5) * 0.4;
        g.add(r, box(0.05, 0.4, 0.04, c, r.position.x + 0.05, r.position.y - 0.4, -0.2));
      }
      break;
    case 'chains':
      for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
        const l = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.02, 4, 8), toonMat(i % 2 ? c : '#cbd5e1'));
        l.position.set(s * (0.55 + i * 0.1), 0.3 - i * 0.12 + Math.sin(i) * 0.04, -0.15);
        l.rotation.y = (i % 2) * Math.PI / 2;
        g.add(l);
      }
      break;
    case 'susanoo': {
      const sm = glass(c, 0.4);
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const rib = new THREE.Mesh(new THREE.BoxGeometry(0.62 - i * 0.08, 0.1, 0.1), sm);
          rib.position.set(s * 0.45, 0.65 - i * 0.18, -0.12);
          rib.rotation.z = s * 0.35;
          g.add(rib);
        }
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.9, 0.2), sm);
        arm.position.set(s * 0.95, 0.35, -0.05);
        g.add(arm);
      }
      const skull = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.3), sm);
      skull.position.set(0, 1.18, -0.1);
      g.add(skull);
      break;
    }
    case 'dragon-coil':
      for (let i = 0; i < 12; i++) {
        const a = i * 0.7;
        const s = new THREE.Mesh(new THREE.SphereGeometry(0.15 - i * 0.006, 6, 5), toonMat(c));
        s.position.set(Math.cos(a) * 0.95, -0.1 + i * 0.1, -0.25 + Math.sin(a) * 0.15);
        g.add(s);
      }
      g.add(cone(0.14, 0.3, c2, 0.95, 1.2, -0.25, 0, 4));
      break;
    case 'jetpack':
      g.add(box(0.5, 0.6, 0.22, '#475569', 0, 0.25, -0.2));
      for (const s of [-1, 1]) g.add(box(0.16, 0.5, 0.16, '#94a3b8', s * 0.32, 0.25, -0.22), cone(0.1, 0.34, c, s * 0.32, -0.15, -0.22, Math.PI, 5));
      break;
    case 'books':
      for (let i = 0; i < 4; i++) {
        const bk = box(0.34, 0.44, 0.08, i % 2 ? c : c2, Math.cos(i * 1.6) * 0.85, 0.5 + Math.sin(i * 1.6) * 0.5, -0.2);
        bk.rotation.z = i * 0.5;
        g.add(bk);
      }
      break;
    case 'ribbons':
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
        const r = box(0.9, 0.06, 0.03, i === 1 ? c2 : c, s * 0.6, 0.55 - i * 0.2, -0.12, true);
        r.rotation.z = s * (0.25 - i * 0.35);
        g.add(r);
      }
      break;
    case 'rods':
      for (let i = 0; i < 6; i++) {
        const a = -0.95 + i * 0.38;
        const r = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.72, 5), toonMat(c, c2, 0.5));
        r.position.set(Math.sin(a) * 0.95, 0.5 + Math.cos(a) * 0.12, -0.2);
        r.rotation.z = -a * 0.6;
        g.add(r);
      }
      break;
    case 'butterflies':
      for (const [x, y] of [[-0.7, 0.7], [0.75, 0.5], [-0.55, 0.15], [0.5, 0.95]] as const) {
        for (const s of [-1, 1]) {
          const w = box(0.2, 0.16, 0.02, s > 0 ? c : c2, x + s * 0.1, y, -0.2, true);
          w.rotation.z = s * 0.4;
          g.add(w);
        }
      }
      break;
    case 'wolf-spirit':
      g.add(box(0.5, 0.36, 0.5, c, 0.0, 1.05, -0.3, true), cone(0.12, 0.26, c, -0.16, 1.32, -0.3, 0.1, 4), cone(0.12, 0.26, c, 0.16, 1.32, -0.3, -0.1, 4), box(0.26, 0.2, 0.34, c2, 0.0, 0.98, -0.02, true));
      break;
  }
  return g;
}
