import assert from 'node:assert/strict';
import test from 'node:test';
import { bossStageSizes, currentBossIndex } from '../components/exercises/vocabulary-blocks/boss-stages.ts';

test('four bosses keep all remainder on the final boss', () => {
  assert.deepEqual(bossStageSizes(10), [2, 2, 2, 4]);
  assert.deepEqual(bossStageSizes(8), [2, 2, 2, 2]);
  assert.deepEqual(bossStageSizes(3), [1, 1, 1]);
  assert.deepEqual(bossStageSizes(0), []);
});

test('boss changes when its final word is handled', () => {
  const sizes = bossStageSizes(10);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 10].map((n) => currentBossIndex(n, sizes)), [0, 0, 1, 1, 2, 2, 3, 3]);
});
