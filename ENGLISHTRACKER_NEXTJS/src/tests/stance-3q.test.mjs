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
