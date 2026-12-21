import * as THREE from 'three';
import { flatMat, toonMat } from './materials';

export interface Hero3DSkeleton {
  root: THREE.Group;
  hips: THREE.Group;
  spine: THREE.Group;
  chest: THREE.Group;
  head: THREE.Group;
  hairSocket: THREE.Group;
  headgearSocket: THREE.Group;
  capeSocket: THREE.Group;
  backEffectSocket: THREE.Group;
  armL: THREE.Group;
  weaponSocketL: THREE.Group;
  handOrbL: THREE.Mesh;
  armR: THREE.Group;
  weaponSocketR: THREE.Group;
  handOrbR: THREE.Mesh;
  legL: THREE.Group;
  legR: THREE.Group;
  slashArcMesh: THREE.Mesh;
  groundRingMesh: THREE.Mesh;
  ultiDomainMesh: THREE.Mesh;
}

export type FacialExpression = 'normal' | 'fierce' | 'grin' | 'awakened';

export interface BaseBodyColors {
  skin: string;
  eyeColor: string;
  sleeveColor: string;
  pantsColor: string;
  bootColor: string;
  scar?: boolean;
  marks?: string;
  expression?: FacialExpression;
  armScale?: number;
  slashColor: string;
  paletteHot?: string;
  paletteDark?: string;
  feminine?: boolean;
}

/**
 * Creates the shared Chibi 3D Skeleton hierarchy + combat/ulti VFX anchors.
 */
export function createSharedHero3DSkeleton(colors: BaseBodyColors): Hero3DSkeleton {
  const root = new THREE.Group();
  const skinMat = toonMat(colors.skin);
  const sleeveMat = toonMat(colors.sleeveColor);
  const pantsMat = toonMat(colors.pantsColor);
  const bootMat = toonMat(colors.bootColor);
  const hotCol = colors.paletteHot ?? colors.slashColor;

  const hips = new THREE.Group();
  hips.position.set(0, 0.68, 0);
  root.add(hips);

  const spine = new THREE.Group();
  hips.add(spine);

  const chest = new THREE.Group();
  chest.position.set(0, 0.32, 0);
  spine.add(chest);

  const torsoMesh = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.64, 0.38), sleeveMat);
  chest.add(torsoMesh);

  const capeSocket = new THREE.Group();
  capeSocket.position.set(0, 0.24, -0.2);
  chest.add(capeSocket);

  const backEffectSocket = new THREE.Group();
  backEffectSocket.position.set(0, 0.16, -0.22);
  chest.add(backEffectSocket);

  const head = new THREE.Group();
  head.position.set(0, 0.72, 0);
  chest.add(head);

  const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.76, 0.76), skinMat);
  head.add(headMesh);

  const expr = colors.expression ?? 'normal';
  const buildEye = (x: number, isLeft: boolean) => {
    const eye = new THREE.Group();
    eye.position.set(x, -0.02, 0.385);
    const scleraColor = expr === 'awakened' ? colors.eyeColor : '#ffffff';
    const sclera = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.02), flatMat(scleraColor));
    const iris = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.165, 0.025), flatMat(colors.eyeColor));
    iris.position.set(0, -0.01, 0.005);
    const pupil = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.095, 0.03), flatMat('#090b12'));
    pupil.position.set(0, -0.015, 0.01);
    const shine = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.052, 0.035), flatMat('#ffffff'));
    shine.position.set(-0.034, 0.042, 0.015);
    const shine2 = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.026, 0.035), flatMat('#ffffff'));
    shine2.position.set(0.032, -0.045, 0.015);
    eye.add(sclera, iris, pupil, shine, shine2);

    // Upper eyelid frame gives every hero sharp, soulful anime/manhwa eyes even in 'normal' pose.
    const upperLid = new THREE.Mesh(
      new THREE.BoxGeometry(0.205, colors.feminine ? 0.032 : 0.036, 0.034),
      flatMat('#090b12')
    );
    upperLid.position.set(0, 0.095, 0.02);
    upperLid.rotation.z = isLeft ? (colors.feminine ? -0.09 : -0.05) : (colors.feminine ? 0.09 : 0.05);
    eye.add(upperLid);

    if (colors.feminine) {
      const flick = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.028, 0.035), flatMat('#090b12'));
      flick.position.set(isLeft ? -0.11 : 0.11, 0.12, 0.02);
      flick.rotation.z = isLeft ? 0.5 : -0.5;
      eye.add(flick);
    }

    // Eyebrows are always drawn (calm/confident in normal, angled sharply in fierce/awakened).
    const isFierce = expr === 'fierce' || expr === 'awakened';
    const brow = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, colors.feminine ? 0.026 : 0.038, 0.03),
      flatMat('#090b12')
    );
    brow.position.set(0, colors.feminine ? (isFierce ? 0.18 : 0.195) : (isFierce ? 0.135 : 0.155), 0.012);
    brow.rotation.z = (isLeft ? -1 : 1) * (isFierce ? (colors.feminine ? 0.15 : 0.27) : (colors.feminine ? 0.04 : 0.08));
    eye.add(brow);
    return eye;
  };
  head.add(buildEye(-0.19, true), buildEye(0.19, false));

  if (colors.scar || colors.marks === 'eyeScar') {
    const scarMat = flatMat('#991b1b');
    const scarH = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.02), scarMat);
    scarH.position.set(-0.19, -0.16, 0.39);
    const scarV = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.18, 0.02), scarMat);
    scarV.position.set(-0.19, -0.04, 0.39);
    head.add(scarH, scarV);
  } else if (colors.marks === 'foreheadScar') {
    const scar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.11, 0.02), flatMat('#9f1239'));
    scar.position.set(-0.22, 0.2, 0.388);
    scar.rotation.z = 0.2;
    head.add(scar);
  } else if (colors.marks === 'whiskers') {
    const wMat = flatMat('#7c2d12');
    for (const sx of [-0.3, 0.3]) {
      for (const dy of [-0.14, -0.09, -0.04]) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.018, 0.02), wMat);
        w.position.set(sx, dy, 0.388);
        head.add(w);
      }
    }
  } else if (colors.marks === 'burnScar') {
    const burn = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.02), flatMat('#b91c1c'));
    burn.position.set(0.22, 0.02, 0.383);
    head.add(burn);
  }

  const hairSocket = new THREE.Group();
  head.add(hairSocket);

  const headgearSocket = new THREE.Group();
  head.add(headgearSocket);

  const buildArm = (x: number) => {
    const arm = new THREE.Group();
    arm.position.set(x, 0.22, 0);
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.38, 0.22), sleeveMat);
    upper.position.set(0, -0.16, 0);
    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), skinMat);
    hand.position.set(0, -0.4, 0);
    const weaponSocket = new THREE.Group();
    weaponSocket.position.set(0, -0.42, 0.06);
    const handOrb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22, 1),
      new THREE.MeshBasicMaterial({ color: hotCol, transparent: true, opacity: 0.85 })
    );
    handOrb.position.set(0, -0.45, 0.08);
    handOrb.visible = false;
    arm.add(upper, hand, weaponSocket, handOrb);
    if (colors.armScale && colors.armScale !== 1) {
      arm.scale.setScalar(colors.armScale);
    }
    return { arm, weaponSocket, handOrb };
  };
  const left = buildArm(-0.44);
  const right = buildArm(0.44);
  chest.add(left.arm, right.arm);

  const buildLeg = (x: number) => {
    const leg = new THREE.Group();
    leg.position.set(x, -0.02, 0);
    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.36, 0.26), pantsMat);
    thigh.position.set(0, -0.18, 0);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.24, 0.32), bootMat);
    boot.position.set(0, -0.44, 0.03);
    leg.add(thigh, boot);
    return leg;
  };
  const legL = buildLeg(-0.17);
  const legR = buildLeg(0.17);
  hips.add(legL, legR);

  // 1. Slash Arc FX
  const slashGeo = new THREE.TorusGeometry(0.88, 0.055, 6, 22, Math.PI * 0.85);
  const slashMat = new THREE.MeshBasicMaterial({
    color: colors.slashColor,
    transparent: true,
    opacity: 0.88,
  });
  const slashArcMesh = new THREE.Mesh(slashGeo, slashMat);
  slashArcMesh.position.set(0.1, 0.92, 0.55);
  slashArcMesh.rotation.set(Math.PI / 2 - 0.28, 0.12, -0.35);
  slashArcMesh.visible = false;
  root.add(slashArcMesh);

  // 2. Ground Energy Ring (scales with level & move)
  const groundRingMesh = new THREE.Mesh(
    new THREE.RingGeometry(0.65, 0.92, 24),
    new THREE.MeshBasicMaterial({ color: colors.slashColor, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
  );
  groundRingMesh.rotation.x = -Math.PI / 2;
  groundRingMesh.position.set(0, 0.14, 0);
  groundRingMesh.visible = false;
  root.add(groundRingMesh);

  // 3. Ulti Domain / Burst Ring behind hero during Ultimate
  const ultiDomainMesh = new THREE.Mesh(
    new THREE.TorusGeometry(1.18, 0.06, 8, 28),
    new THREE.MeshBasicMaterial({ color: hotCol, transparent: true, opacity: 0.85 })
  );
  ultiDomainMesh.position.set(0, 1.05, -0.35);
  ultiDomainMesh.visible = false;
  root.add(ultiDomainMesh);

  return {
    root,
    hips,
    spine,
    chest,
    head,
    hairSocket,
    headgearSocket,
    capeSocket,
    backEffectSocket,
    armL: left.arm,
    weaponSocketL: left.weaponSocket,
    handOrbL: left.handOrb,
    armR: right.arm,
    weaponSocketR: right.weaponSocket,
    handOrbR: right.handOrb,
    legL,
    legR,
    slashArcMesh,
    groundRingMesh,
    ultiDomainMesh,
  };
}
