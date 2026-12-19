import test from 'node:test';
import assert from 'node:assert/strict';
import { seatedJoints } from '../lib/hero-3d/seated.ts';

test('every vehicle seats the hero with the legs forward so they can be hidden', () => {
  for (const k of ['kart', 'boat', 'plane']) {
    const j = seatedJoints(k, 0.3);
    assert.ok(j.legL[0] < -1.2 && j.legR[0] < -1.2, k);
  }
});

test('the rower pulls with the arms in turn, the driver does not', () => {
  const a = seatedJoints('boat', 0.2);
  assert.ok(Math.abs(a.armL[0] - a.armR[0]) > 0.3);
  const d = seatedJoints('kart', 0.2);
  assert.ok(Math.abs(d.armL[0] - d.armR[0]) < 0.35);
});

test('a crashed driver shakes the head from side to side and looks down', () => {
  const ys = [0, 0.1, 0.2, 0.3, 0.4].map((t) => seatedJoints('kart', t, true).head[1]);
  assert.ok(Math.max(...ys) > 0.3 && Math.min(...ys) < -0.3);
  assert.ok(seatedJoints('kart', 0, true).head[0] > 0.3);
  assert.equal(seatedJoints('kart', 0.1, false).head[0], 0);
});

test('seen from behind the hero faces along the road, away from the camera, and the side view is unchanged', () => {
  for (const kind of ['kart', 'boat', 'plane']) {
    assert.equal(seatedJoints(kind, 0, false, 'rear').rootYaw, Math.PI);
    assert.equal(seatedJoints(kind, 0).rootYaw, 1.2);
    assert.deepEqual({ ...seatedJoints(kind, 1.3, false, 'rear'), rootYaw: 0 }, { ...seatedJoints(kind, 1.3), rootYaw: 0 });
  }
});

test('steering leans the driver and the rowing pull follows the turn', () => {
  const right = seatedJoints('kart', 0.4, false, 'rear', 1);
  const left = seatedJoints('kart', 0.4, false, 'rear', -1);
  assert.ok(right.spine[2] > 0 && left.spine[2] < 0);
  const strong = (j) => Math.max(...[0, 0.35, 0.7, 1.05, 1.4].map((t) => Math.abs(seatedJoints('boat', t, false, 'rear', j).armL[0] + 0.9)));
  const strongR = (j) => Math.max(...[0, 0.35, 0.7, 1.05, 1.4].map((t) => Math.abs(seatedJoints('boat', t, false, 'rear', j).armR[0] + 0.9)));
  assert.ok(strong(1) > strongR(1), 'a right turn is pulled harder with the left oar');
  assert.ok(strongR(-1) > strong(-1), 'a left turn is pulled harder with the right oar');
  const same = seatedJoints('plane', 0.4, false, 'rear', 0);
  assert.deepEqual(same, seatedJoints('plane', 0.4, false, 'rear'));
});
