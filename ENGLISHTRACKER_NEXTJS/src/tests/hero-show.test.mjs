import test from 'node:test';
import assert from 'node:assert/strict';
import { strikeAt, ultiPhaseAt } from '../lib/gacha/hero-show.ts';

test('the ultimate winds up, strikes, rests, and loops', () => {
  assert.equal(ultiPhaseAt(0.1).pose, 'windup');
  assert.equal(ultiPhaseAt(1.2).pose, 'attack');
  assert.deepEqual(ultiPhaseAt(3.4), { loop: 0, t: 1, pose: 'idle', moveT: 0 });
  assert.equal(ultiPhaseAt(4.1).loop, 1);
  for (let s = 0; s < 7; s += 0.05) { const p = ultiPhaseAt(s); assert.ok(p.moveT >= 0 && p.moveT <= 1); }
});

test('the target is only hit after the wind-up and settles before the loop restarts', () => {
  assert.equal(strikeAt(0.1, [0, 0.5]), 0);
  assert.ok(strikeAt(0.31, [0]) > 0.9);
  assert.equal(strikeAt(1, [0, 0.95]), 0);
});
