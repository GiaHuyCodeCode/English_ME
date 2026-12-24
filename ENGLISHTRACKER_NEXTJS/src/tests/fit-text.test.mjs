import assert from 'node:assert/strict';
import test from 'node:test';
import { pickScale } from '../lib/fit-text.ts';

test('text takes the largest size that fits', () => {
  assert.equal(pickScale([1.3, 1.2, 1.1, 1, 0.9], (k) => k * 100 <= 115), 1.1);
  assert.equal(pickScale([1.3, 1.2, 1], () => true), 1.3);
});

test('content too long for every size gets the smallest one', () => {
  assert.equal(pickScale([1.3, 1, 0.9], () => false), 0.9);
});
