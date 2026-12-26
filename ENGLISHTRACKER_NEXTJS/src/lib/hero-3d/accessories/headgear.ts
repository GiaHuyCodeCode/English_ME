import * as THREE from 'three';
import { flatMat, toonMat } from '../materials';
import {
  buildExtraBack3D, buildExtraHeadgear3D, EXTRA_HAT_COVERAGE, isExtraBack, isExtraHeadgear,
  type ExtraBackId, type ExtraHeadgearId,
} from './gear-extra';
import {
  buildSignatureBack, buildSignatureHeadgear, isSignatureBack, isSignatureHeadgear,
  type SignatureBackId, type SignatureHeadgearId,
} from './signature-gear';
import {
  buildHeroineBack, buildHeroineHeadgear, isHeroineBack, isHeroineHeadgear,
  type HeroineBackId, type HeroineHeadgearId,
} from './heroine-gear';

export type Headgear3DId =
  | 'none'
  | 'strawHat'
  | 'cowboyHat'
  | 'skullMask'
  | 'vastoMask'
  | 'berserkerHelm'
  | 'kasa'
  | 'hood'
  | 'wingHelm'
  | 'crestHelm'
  | 'zHelm'
  | 'headband'
  | 'plateBand'
  | 'blindfold'
  | 'tiara'
  | 'horns'
  | 'crown'
  | 'topHat'
  | 'chainsawHelm'
  | ExtraHeadgearId
  | SignatureHeadgearId
  | HeroineHeadgearId;

export type BackEffect3DId =
  | 'nika-cloud'
  | 'kirito-wings'
  | 'kirito-wings-awakened'
  | 'vasto-ring'
  | 'nine-tails'
  | 'sun-halo'
  | 'shadow-monarch'
  | 'hollow-purple'
  | 'aura-ring'
  | ExtraBackId
  | SignatureBackId
  | HeroineBackId;

export function hasHatCoverage(id?: Headgear3DId): boolean {
  if (id && EXTRA_HAT_COVERAGE.has(id)) return true;
  return Boolean(
    id &&
      [
        'strawHat',
        'cowboyHat',
        'kasa',
        'hood',
        'wingHelm',
        'crestHelm',
        'zHelm',
        'topHat',
        'crown',
        'berserkerHelm',
        'chainsawHelm',
        'blastHat',
        'atelierBeret',
      ].includes(id)
  );
}

export function buildBackEffect3D(id: BackEffect3DId, auraColor = '#38bdf8', accent2 = '#ffffff'): THREE.Group {
  if (isExtraBack(id)) return buildExtraBack3D(id, auraColor, accent2);
  if (isHeroineBack(id)) return buildHeroineBack(id, auraColor, accent2);
  if (isSignatureBack(id)) return buildSignatureBack(id, auraColor, accent2);
  const g = new THREE.Group();

  if (id === 'nika-cloud') {
    const cloudMat = toonMat('#f8fafc', '#e0f2fe', 0.35);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.14, 8, 18, Math.PI * 1.15), cloudMat);
    arc.position.set(0, 0.3, 0.05);
    arc.rotation.z = -0.15;
    for (const [cx, cy, cz, r] of [
      [-0.58, 0.12, 0.18, 0.16],
      [0.58, 0.12, 0.18, 0.16],
      [-0.36, 0.72, -0.05, 0.15],
      [0.36, 0.72, -0.05, 0.15],
    ]) {
      const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), cloudMat);
      puff.position.set(cx, cy, cz);
      g.add(puff);
    }
    g.add(arc);
  } else if (id === 'kirito-wings' || id === 'kirito-wings-awakened') {
    const isAwakened = id === 'kirito-wings-awakened';
    const wingMat = new THREE.MeshBasicMaterial({
      color: isAwakened ? '#38bdf8' : '#7dd3fc',
      transparent: true,
      opacity: isAwakened ? 0.85 : 0.65,
    });
    const coreMat = flatMat('#ffffff');
    for (const side of [-1, 1]) {
      const upper = new THREE.Mesh(new THREE.BoxGeometry(isAwakened ? 1.05 : 0.82, 0.24, 0.04), wingMat);
      upper.position.set(side * (isAwakened ? 0.72 : 0.58), 0.24, -0.06);
      upper.rotation.z = side * 0.45;
      g.add(upper);
      if (isAwakened) {
        const lower = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.18, 0.04), coreMat);
        lower.position.set(side * 0.6, -0.02, -0.08);
        lower.rotation.z = side * -0.2;
        g.add(lower);
      }
    }
  } else if (id === 'nine-tails') {
    const tailMat = toonMat('#facc15', '#fb923c', 0.45);
    for (let i = -3; i <= 3; i++) {
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.95, 5), tailMat);
      tail.position.set(i * 0.18, 0.15 + Math.abs(i) * 0.08, -0.22);
      tail.rotation.z = -i * 0.24;
      tail.rotation.x = -0.3;
      g.add(tail);
    }
  } else if (id === 'shadow-monarch') {
    const shadowMat = new THREE.MeshBasicMaterial({ color: '#7e22ce', transparent: true, opacity: 0.75 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.07, 6, 20), shadowMat);
    ring.position.set(0, 0.35, -0.18);
    for (const sx of [-0.65, 0.65]) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.95, 4), flatMat('#1e1b4b'));
      spike.position.set(sx, 0.45, -0.15);
      spike.rotation.z = sx < 0 ? 0.35 : -0.35;
      g.add(spike);
    }
    g.add(ring);
  } else if (id === 'sun-halo' || id === 'vasto-ring' || id === 'hollow-purple' || id === 'aura-ring') {
    const col =
      id === 'sun-halo' ? '#f97316' : id === 'vasto-ring' ? '#ef4444' : id === 'hollow-purple' ? '#a855f7' : auraColor;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.88, 0.055, 8, 24),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85 })
    );
    ring.position.set(0, 0.35, -0.15);
    g.add(ring);
  }

  return g;
}

export function buildHeadgear3D(id: Headgear3DId, accent = '#facc15'): THREE.Group {
  const g = new THREE.Group();
  if (id === 'none') return g;
  if (isExtraHeadgear(id)) return buildExtraHeadgear3D(id, accent);
  if (isHeroineHeadgear(id)) return buildHeroineHeadgear(id, accent);
  if (isSignatureHeadgear(id)) return buildSignatureHeadgear(id, accent);

  if (id === 'strawHat' || id === 'cowboyHat') {
    const isCowboy = id === 'cowboyHat';
    const hat = new THREE.Group();
    hat.position.set(0, 0.42, -0.02);
    hat.rotation.x = -0.14;
    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.76, 0.8, 0.07, 18),
      toonMat(isCowboy ? '#ea580c' : '#eab308')
    );
    const crown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.48, 0.32, 16),
      toonMat(isCowboy ? '#f97316' : '#facc15')
    );
    crown.position.y = 0.17;
    const ribbon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.485, 0.495, 0.1, 16),
      toonMat(isCowboy ? '#7f1d1d' : '#dc2626')
    );
    ribbon.position.y = 0.07;
    hat.add(brim, crown, ribbon);
    if (isCowboy) {
      for (const sx of [-0.15, 0.15]) {
        const badge = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), flatMat('#38bdf8'));
        badge.position.set(sx, 0.18, 0.45);
        hat.add(badge);
      }
    }
    g.add(hat);
  } else if (id === 'skullMask') {
    const mask = new THREE.Group();
    mask.position.set(-0.21, 0.0, 0.395);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.62, 0.08), toonMat('#f8fafc'));
    const stripe1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.09), flatMat('#dc2626'));
    stripe1.position.set(-0.08, 0.14, 0.01);
    stripe1.rotation.z = 0.2;
    const socket = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.095), flatMat('#090b12'));
    socket.position.set(0.02, -0.01, 0.01);
    const yellowEye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.1), flatMat('#facc15'));
    yellowEye.position.set(0.02, -0.01, 0.015);
    const teeth = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.09), flatMat('#cbd5e1'));
    teeth.position.set(0.01, -0.22, 0.01);
    mask.add(plate, stripe1, socket, yellowEye, teeth);
    g.add(mask);
  } else if (id === 'vastoMask' || id === 'berserkerHelm') {
    const isBerserk = id === 'berserkerHelm';
    const mask = new THREE.Group();
    mask.position.set(0, 0.04, 0.39);
    const skull = new THREE.Mesh(
      new THREE.BoxGeometry(0.86, 0.74, 0.1),
      toonMat(isBerserk ? '#1e293b' : '#f8fafc')
    );
    for (const sx of [-0.22, 0.22]) {
      const sock = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.15, 0.115), flatMat('#090b12'));
      sock.position.set(sx, -0.01, 0.01);
      const eye = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.07, 0.12),
        flatMat(isBerserk ? '#ef4444' : '#facc15')
      );
      eye.position.set(sx, -0.01, 0.015);
      const horn = new THREE.Mesh(
        new THREE.ConeGeometry(0.12, 0.65, 5),
        toonMat(isBerserk ? '#334155' : '#f8fafc')
      );
      horn.position.set(sx * 2.0, 0.46, -0.15);
      horn.rotation.set(0.45, 0, sx < 0 ? 0.55 : -0.55);
      mask.add(sock, eye, horn);
    }
    mask.add(skull);
    g.add(mask);
  } else if (id === 'headband' || id === 'plateBand') {
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.15, 0.8), toonMat('#1e293b'));
    band.position.set(0, 0.26, 0);
    g.add(band);
    for (const sx of [-0.14, 0.14]) {
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.04), toonMat('#1e293b'));
      tail.position.set(sx, 0.14, -0.44);
      tail.rotation.z = sx < 0 ? 0.22 : -0.22;
      tail.rotation.x = 0.25;
      g.add(tail);
    }
    if (id === 'plateBand') {
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.13, 0.05), toonMat('#cbd5e1'));
      plate.position.set(0, 0.26, 0.41);
      const groove = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.06), flatMat('#475569'));
      groove.position.set(0, 0.26, 0.415);
      g.add(plate, groove);
    }
  } else if (id === 'blindfold') {
    const fold = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.26, 0.82), flatMat('#090b12'));
    fold.position.set(0, 0.02, 0.01);
    const crease = new THREE.Mesh(new THREE.BoxGeometry(0.89, 0.03, 0.83), flatMat('#1e293b'));
    crease.position.set(0, 0.04, 0.015);
    g.add(fold, crease);
  } else if (id === 'kasa') {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.88, 0.34, 16), toonMat('#d97706'));
    cone.position.set(0, 0.48, 0);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.025, 6, 20), toonMat('#78350f'));
    rim.position.set(0, 0.32, 0);
    rim.rotation.x = Math.PI / 2;
    g.add(cone, rim);
  } else if (id === 'tiara') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.03, 6, 16, Math.PI), toonMat('#facc15'));
    band.position.set(0, 0.25, 0.36);
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), flatMat('#ef4444'));
    gem.position.set(0, 0.28, 0.42);
    g.add(band, gem);
  } else if (id === 'horns') {
    for (const sx of [-0.28, 0.28]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.45, 5), toonMat(accent));
      horn.position.set(sx, 0.52, 0.1);
      horn.rotation.z = sx < 0 ? 0.35 : -0.35;
      g.add(horn);
    }
  } else if (id === 'wingHelm') {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.18, 12), toonMat('#e2e8f0'));
    band.position.set(0, 0.38, 0);
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), flatMat('#38bdf8'));
    gem.position.set(0, 0.4, 0.45);
    g.add(band, gem);
    for (const sx of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.38, 0.22), toonMat('#ffffff'));
      wing.position.set(sx * 0.49, 0.46, 0.02);
      wing.rotation.z = sx * -0.32;
      g.add(wing);
    }
  } else if (id === 'crestHelm' || id === 'zHelm') {
    const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.46, 0.24, 10), toonMat(accent));
    dome.position.set(0, 0.44, 0);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.36, 4), flatMat('#fde047'));
    fin.position.set(0, 0.64, 0.15);
    fin.rotation.x = 0.2;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.07, 0.08), flatMat('#22d3ee'));
    visor.position.set(0, 0.35, 0.43);
    g.add(dome, fin, visor);
  } else if (id === 'crown') {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.41, 0.16, 10), toonMat(accent));
    ring.position.set(0, 0.46, 0);
    g.add(ring);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.2, 4), toonMat(accent));
      spike.position.set(Math.sin(a) * 0.38, 0.6, Math.cos(a) * 0.38);
      g.add(spike);
    }
    const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.07, 0), flatMat('#ef4444'));
    jewel.position.set(0, 0.47, 0.43);
    g.add(jewel);
  } else if (id === 'topHat') {
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.06, 16), toonMat('#18181b'));
    brim.position.set(0, 0.42, 0);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.42, 0.48, 16), toonMat('#27272a'));
    body.position.set(0, 0.66, 0);
    g.add(brim, body);
  } else if (id === 'hood') {
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.86, 0.84), toonMat('#1e293b'));
    hood.position.set(0, 0.1, -0.06);
    g.add(hood);
  } else if (id === 'chainsawHelm') {
    // Chainsaw Man helmet: orange armored head, metallic jaw with sharp teeth, and protruding forehead chainsaw!
    const helm = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.78, 0.82), toonMat('#ea580c'));
    helm.position.set(0, 0.04, 0.02);
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.24, 0.86), toonMat('#334155'));
    jaw.position.set(0, -0.24, 0.05);
    const teeth = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.09, 0.88), flatMat('#f8fafc'));
    teeth.position.set(0, -0.18, 0.06);
    // Glowing yellow eyes
    for (const sx of [-0.22, 0.22]) {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.05), flatMat('#fde047'));
      eye.position.set(sx, 0.05, 0.43);
      g.add(eye);
    }
    // Protruding forehead chainsaw blade
    const sawBar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 0.92), toonMat('#94a3b8'));
    sawBar.position.set(0, 0.24, 0.56);
    const sawTeeth = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.9), flatMat('#e2e8f0'));
    sawTeeth.position.set(0, 0.24, 0.58);
    g.add(helm, jaw, teeth, sawBar, sawTeeth);
  }

  return g;
}
