import test from 'node:test';
import assert from 'node:assert/strict';

const { stanceOpen, STANCE_TURN, FIGHT } = await import('@/lib/hero-3d/body-motion-3d');

test('a fighter on guard is turned back to three quarters, not side-on', () => {
  const stands = FIGHT.yaw - STANCE_TURN * stanceOpen(FIGHT.yaw);
  assert.ok(stands > 0.3 && stands < 0.65, `guard stands at ${stands}`);
});

test('facing the camera or away from it is left alone, and a spin has no jump', () => {
  assert.equal(stanceOpen(0), 0);
  assert.ok(Math.abs(stanceOpen(Math.PI)) < 1e-9);
  let last = stanceOpen(-7);
  for (let yaw = -7; yaw <= 7; yaw += 0.01) {
    const now = stanceOpen(yaw);
    assert.ok(Math.abs(now - last) < 0.03, `jump at ${yaw}`);
    last = now;
  }
});

test('a weapon that is only carried never hangs towards the floor', async () => {
  const THREE = await import('three');
  const { assembleHero3D } = await import('@/lib/hero-3d/registry');
  const { weaponShapeOf } = await import('@/lib/hero-3d/weapon-ik');
  const { carryUp } = await import('@/lib/hero-3d/registry');
  for (const id of ['chainsaw_heart', 'moon_sailor', 'solar_flux', 'ink_painter']) {
    const rig = assembleHero3D(id, 3);
    const socket = rig.weaponSocketR;
    socket.rotation.set(0, 0, 0); // as built, a weapon points down from the hand
    carryUp(rig, socket, false, true);
    rig.root.updateMatrixWorld(true);
    const way = weaponShapeOf(socket, false).tip.clone().normalize().applyQuaternion(socket.getWorldQuaternion(new THREE.Quaternion()));
    assert.ok(way.y > 0.5, `${id} points ${way.y}`);
  }
});

test('an axe or scythe head points down off its shaft', async () => {
  const THREE = await import('three');
  const { assembleHero3D, showFlat, setViewCamera } = await import('@/lib/hero-3d/registry');
  const camera = new THREE.PerspectiveCamera();
  camera.position.set(0, 1.25, 4.65);
  setViewCamera(camera);
  for (const id of ['void_reaper', 'solar_flux']) {
    const rig = assembleHero3D(id, 3);
    const socket = rig.weaponSocketR;
    socket.rotation.set(0, 0, -1.0); // shaft raised out to one side
    rig.root.updateMatrixWorld(true);
    showFlat(socket);
    rig.root.updateMatrixWorld(true);
    const head = new THREE.Vector3(1, 0, 0).applyQuaternion(socket.children[0].getWorldQuaternion(new THREE.Quaternion()));
    assert.ok(head.y < -0.3, `${id} head points ${head.y}`);
  }
});
