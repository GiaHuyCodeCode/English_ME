import * as THREE from 'three';
import type { WarriorLook } from '../../hero-chibi';
import { toonMat } from '../materials';

export type Outfit3DId =
  | 'long-coat'
  | 'shihakusho'
  | 'open-vest'
  | 'haki-chest'
  | 'nika-chest'
  | 'knight-armor'
  | 'samurai-hakama'
  | 'dynamic';

export interface Outfit3DAttachment {
  chestDecor: THREE.Group;
  capeDecor?: THREE.Group;
}

export function buildOutfit3D(
  id: Outfit3DId,
  skinColor: string,
  dyn?: { look: WarriorLook; tier: 1 | 2 | 3 | 4 }
): Outfit3DAttachment {
  const chestDecor = new THREE.Group();
  let capeDecor: THREE.Group | undefined;

  if (id === 'dynamic' && dyn) {
    const { look, tier } = dyn;

    // Level 1+ Signature Details: Lapels/Collar, Belt Buckle, Coat Skirt & Gear
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.11, 0.42), toonMat(look.belt));
    belt.position.y = -0.24;
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.44), toonMat(look.guard));
    buckle.position.y = -0.24;
    chestDecor.add(belt, buckle);

    // Collar / V-Lapels for layered depth even at Level 1
    for (const sx of [-0.18, 0.18]) {
      const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.4), toonMat(look.coatLight));
      lapel.position.set(sx, 0.14, 0.01);
      lapel.rotation.z = sx < 0 ? -0.2 : 0.2;
      chestDecor.add(lapel);
    }

    // Flared coat hem / skirt below belt
    const hemSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 0.4), toonMat(look.coatDark));
    hemSkirt.position.set(0, -0.35, -0.01);
    chestDecor.add(hemSkirt);

    if (look.feminine) {
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.24, 0.46), toonMat(look.coat));
      skirt.position.set(0, -0.5, 0);
      chestDecor.add(skirt);
      const hem = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.06, 0.48), toonMat(look.coatLight));
      hem.position.set(0, -0.64, 0);
      chestDecor.add(hem);
    }

    // Checkerboard Haori (Tanjiro)
    if (look.pattern === 'checker') {
      for (const [cx, cy] of [[-0.16, 0.12], [0.16, 0.12], [-0.16, -0.08], [0.16, -0.08]]) {
        const sq = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.41), toonMat(look.coatDark));
        sq.position.set(cx, cy, 0.01);
        chestDecor.add(sq);
      }
    }

    // Sailor bow / ODM gas canisters
    if (look.gear === 'bow' || look.feminine) {
      const bow = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.43), toonMat('#ef4444'));
      bow.position.set(0, 0.18, 0.02);
      const loops = [-1, 1].map((side) => {
        const loop = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.12, 0.08), toonMat(look.gear === 'bow' ? '#ef4444' : look.coatLight));
        loop.position.set(side * 0.15, 0.2, 0.03);
        loop.rotation.z = side * 0.2;
        return loop;
      });
      chestDecor.add(bow, ...loops);
    } else if (look.gear === 'canisters') {
      const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.44), toonMat('#f8fafc'));
      scarf.position.set(0, 0.28, 0.01);
      chestDecor.add(scarf);
    }

    // Level 2+: Chestplate / Sash accent
    if (tier >= 2) {
      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.28, 0.415),
        toonMat(look.armor, look.armorLight, tier >= 4 ? 0.35 : 0.1)
      );
      trim.position.set(0, 0.06, 0.01);
      chestDecor.add(trim);
    }

    // Cape at Level 1 if character canonically wears one (e.g., Saitama), or Level 3+ for all
    if (tier >= 3 || look.cape) {
      const showCape = tier >= 3 || (look.cape && look.coat === '#eab308'); // Saitama yellow suit + white cape
      if (showCape) {
        capeDecor = new THREE.Group();
        const tail = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.82, 0.08), toonMat(look.cape ?? look.coatDark));
        tail.position.set(0, -0.42, -0.04);
        const hem = new THREE.Mesh(
          new THREE.BoxGeometry(0.76, 0.1, 0.09),
          toonMat(look.capeLight ?? look.aura, look.aura, tier >= 4 ? 0.35 : 0.1)
        );
        hem.position.set(0, -0.78, -0.04);
        capeDecor.add(tail, hem);
      }
    }

    // Level 3+: Pauldrons
    if (tier >= 3) {
      for (const sx of [-0.43, 0.43]) {
        const p = new THREE.Mesh(
          new THREE.BoxGeometry(0.26, 0.18, 0.3),
          toonMat(look.armorLight, look.aura, tier >= 4 ? 0.3 : 0.05)
        );
        p.position.set(sx, 0.27, 0);
        chestDecor.add(p);
      }
    }

    return { chestDecor, capeDecor };
  }

  if (id === 'long-coat') {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 0.4), toonMat('#94a3b8'));
    strap.rotation.z = 0.65;
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.11, 0.41), toonMat('#475569'));
    belt.position.y = -0.25;
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.43), toonMat('#38bdf8', '#38bdf8', 0.3));
    buckle.position.y = -0.25;
    chestDecor.add(strap, belt, buckle);

    capeDecor = new THREE.Group();
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.85, 0.08), toonMat('#0f172a'));
    tail.position.set(0, -0.44, -0.04);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.1, 0.09), toonMat('#38bdf8', '#38bdf8', 0.25));
    trim.position.set(0, -0.82, -0.04);
    capeDecor.add(tail, trim);
  } else if (id === 'shihakusho') {
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.4), toonMat('#f8fafc'));
    collar.position.set(0, 0.22, 0.01);
    const sash = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.14, 0.41), toonMat('#dc2626'));
    sash.position.y = -0.24;
    chestDecor.add(collar, sash);

    capeDecor = new THREE.Group();
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.78, 0.08), toonMat('#09090b'));
    tail.position.set(0, -0.42, -0.04);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.09, 0.09), toonMat('#dc2626'));
    trim.position.set(0, -0.76, -0.04);
    capeDecor.add(tail, trim);
  } else if (id === 'open-vest') {
    const skinChest = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.52, 0.4), toonMat(skinColor));
    skinChest.position.set(0, 0.04, 0.01);
    const sash = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.14, 0.42), toonMat('#facc15'));
    sash.position.y = -0.24;
    chestDecor.add(skinChest, sash);
  } else if (id === 'haki-chest') {
    const hakiPlate = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.42, 0.41), toonMat('#1e1b4b'));
    hakiPlate.position.set(0, 0.08, 0.01);
    const scarX = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.42), toonMat('#ef4444'));
    scarX.position.set(0, 0.06, 0.015);
    scarX.rotation.z = 0.6;
    const sash = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.14, 0.42), toonMat('#facc15'));
    sash.position.y = -0.24;
    chestDecor.add(hakiPlate, scarX, sash);
  } else if (id === 'nika-chest') {
    const skinChest = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.52, 0.4), toonMat(skinColor));
    skinChest.position.set(0, 0.04, 0.01);
    const sash = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.15, 0.42), toonMat('#9333ea'));
    sash.position.y = -0.24;
    chestDecor.add(skinChest, sash);
  } else if (id === 'knight-armor') {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.46, 0.43), toonMat('#cbd5e1'));
    plate.position.set(0, 0.06, 0);
    for (const sx of [-0.44, 0.44]) {
      const pauldron = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.34), toonMat('#94a3b8'));
      pauldron.position.set(sx, 0.28, 0);
      chestDecor.add(pauldron);
    }
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.12, 0.42), toonMat('#facc15'));
    belt.position.y = -0.24;
    chestDecor.add(plate, belt);

    capeDecor = new THREE.Group();
    const cape = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.88, 0.08), toonMat('#7f1d1d'));
    cape.position.set(0, -0.45, -0.05);
    capeDecor.add(cape);
  } else if (id === 'samurai-hakama') {
    const sash = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.14, 0.42), toonMat('#22d3ee', '#22d3ee', 0.2));
    sash.position.y = -0.24;
    for (const sx of [-0.42, 0.42]) {
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.3), toonMat('#cbd5e1'));
      plate.position.set(sx, 0.26, 0);
      chestDecor.add(plate);
    }
    chestDecor.add(sash);

    capeDecor = new THREE.Group();
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.72, 0.08), toonMat('#0f172a'));
    tail.position.set(0, -0.38, -0.04);
    capeDecor.add(tail);
  }

  return { chestDecor, capeDecor };
}
