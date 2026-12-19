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
