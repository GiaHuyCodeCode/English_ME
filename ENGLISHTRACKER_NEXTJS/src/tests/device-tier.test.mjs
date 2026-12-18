import test from 'node:test';
import assert from 'node:assert/strict';
import { isTouchFirstDevice, tuneForDevice } from '../components/exercises/vocabulary-blocks/device-tier.ts';
import { bakeGlow } from '../lib/hero-3d/prebake.ts';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1';
test('iPhone, iPadOS and coarse pointers are touch-first; a desktop is not', () => {
  assert.equal(isTouchFirstDevice({ userAgent: IPHONE }), true);
  assert.equal(isTouchFirstDevice({ userAgent: 'Mozilla/5.0 (Macintosh)', platform: 'MacIntel', maxTouchPoints: 5 }), true);
  assert.equal(isTouchFirstDevice({ userAgent: 'Mozilla/5.0 (Windows NT 10.0)', coarsePointer: false }), false);
});
test('a phone gets a smaller effect budget and effects wait for room; a PC is untouched', () => {
  const pc = { budgetMs: 10, staggerMaxMs: 0 };
  assert.equal(tuneForDevice(pc, false), pc);
  const phone = tuneForDevice(pc, true);
  assert.ok(phone.budgetMs < pc.budgetMs && phone.budgetMs >= 3);
  assert.ok(phone.staggerMaxMs > 0);
  assert.equal(tuneForDevice({ budgetMs: 8, staggerMaxMs: 600 }, true).staggerMaxMs, 600);
});
test('only the ultimate start and the finisher bake with glowing eyes', () => {
  assert.equal(bakeGlow('finisher'), true);
  assert.equal(bakeGlow('slashDown'), false);
  assert.equal(bakeGlow(undefined, true), true);
});
