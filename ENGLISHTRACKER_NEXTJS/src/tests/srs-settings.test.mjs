import assert from 'node:assert/strict';
import test from 'node:test';
import { validateCatchupLimits } from '../lib/srs-settings.ts';

test('the defaults (3 lessons, 24 words) are valid', () => {
  assert.equal(validateCatchupLimits(3, 24).ok, true);
});

test('the edges 1..10 lessons and 1..200 words are valid', () => {
  assert.equal(validateCatchupLimits(1, 1).ok, true);
  assert.equal(validateCatchupLimits(10, 200).ok, true);
});

test('out-of-range or fractional values are rejected with a Vietnamese message', () => {
  for (const [a, w] of [[0, 24], [11, 24], [3, 0], [3, 201], [2.5, 24], [3, 24.5], [Number.NaN, 24]]) {
    const r = validateCatchupLimits(a, w);
    assert.equal(r.ok, false, `${a}/${w}`);
    assert.match(r.error, /từ 1 đến/);
  }
});
