import * as THREE from 'three';
import type { Hero3DSkeleton } from './skeleton';

/** What a seated hero grips: oars in a boat, a wheel in a kart, a yoke in a plane. */
export type Held = 'oars' | 'wheel' | 'yoke';

interface Parts { oarL: THREE.Group; oarR: THREE.Group; wheel: THREE.Group; wheelSpin: THREE.Group; yoke: THREE.Group }

const parts = new WeakMap<Hero3DSkeleton, Parts>();
const mat = (c: string, onTop = false) => new THREE.MeshToonMaterial({ color: c, depthTest: !onTop });

function buildOar(): THREE.Group {
  const g = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 6), mat('#6b431f'));
  shaft.name = 'shaft';
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.46, 0.05), mat('#a9733a'));
  blade.name = 'blade';
  g.add(shaft, blade);
  g.visible = false;
  return g;
}

function partsFor(rig: Hero3DSkeleton): Parts {
  let p = parts.get(rig);
  if (p) return p;
  const wheel = new THREE.Group();
  const spin = new THREE.Group();
  spin.add(new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.06, 6, 20), mat('#f2c94c', true)));
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.06, 0.06), mat('#f2c94c', true));
  spin.add(bar);
  wheel.add(spin);
  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 6), mat('#2b3145', true));
  column.position.set(0, -0.28, -0.1);
  wheel.add(column);
  wheel.visible = false;
  const yoke = new THREE.Group();
  yoke.add(new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.09, 0.09), mat('#f2c94c', true)));
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 6), mat('#2b3145', true));
  stick.position.set(0, -0.3, 0);
  yoke.add(stick);
  yoke.visible = false;
  p = { oarL: buildOar(), oarR: buildOar(), wheel, wheelSpin: spin, yoke };
  rig.chest.add(p.oarL, p.oarR, wheel, yoke);
  parts.set(rig, p);
  return p;
}

const _l = new THREE.Vector3();
const _r = new THREE.Vector3();
const _pivot = new THREE.Vector3();
const _u = new THREE.Vector3();
const _y = new THREE.Vector3(0, 1, 0);

/** Places one oar so the hand is on its shaft and it turns about an oarlock on the side of the boat. */
function poseOar(oar: THREE.Group, hand: THREE.Vector3, side: 1 | -1): void {
  _pivot.set(side * 0.62, hand.y - 0.04, 0.28);
  _u.subVectors(_pivot, hand).normalize();
  const grip = 0.2;
  const outward = 0.78;
  const len = hand.distanceTo(_pivot) + grip + outward;
  oar.position.copy(hand).addScaledVector(_u, -grip);
  oar.quaternion.setFromUnitVectors(_y, _u);
  const shaft = oar.getObjectByName('shaft');
  const blade = oar.getObjectByName('blade');
  if (shaft) { shaft.scale.y = len; shaft.position.set(0, len / 2, 0); }
  if (blade) blade.position.set(0, len - 0.1, 0);
}

/**
 * Seated heroes hold what drives their vehicle in their own hands: the items are fitted to the hands' real position
 * after the pose is applied, so they follow every stroke and turn of the wheel instead of floating next to the hero.
 */
export function poseHeld(rig: Hero3DSkeleton, held: Held | null | undefined, steer = 0): void {
  if (!held && !parts.has(rig)) return;
  const p = partsFor(rig);
  p.oarL.visible = p.oarR.visible = held === 'oars';
  p.wheel.visible = held === 'wheel';
  p.yoke.visible = held === 'yoke';
  if (!held) return;
  rig.root.updateMatrixWorld(true);
  rig.chest.worldToLocal(rig.weaponSocketL.getWorldPosition(_l));
  rig.chest.worldToLocal(rig.weaponSocketR.getWorldPosition(_r));
  if (held === 'oars') {
    poseOar(p.oarL, _l, -1);
    poseOar(p.oarR, _r, 1);
    return;
  }
  const target = held === 'wheel' ? p.wheel : p.yoke;
  // Seen from behind the torso hides whatever sits at the hands, so the wheel and the yoke are lifted and drawn larger:
  // their rims and bar ends stand out past the shoulders and over the arms, which is how a viewer sees them held.
  target.position.set((_l.x + _r.x) / 2, (_l.y + _r.y) / 2 + 0.2, (_l.z + _r.z) / 2);
  target.scale.setScalar(held === 'wheel' ? 1.45 : 1.5);
  if (held === 'wheel') {
    target.rotation.set(-0.25, 0, 0);
    p.wheelSpin.rotation.z = -steer * 1.1;
  }
}
