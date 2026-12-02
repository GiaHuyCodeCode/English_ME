import assert from 'node:assert/strict';
import test from 'node:test';
import { bossStageSizes } from '../components/exercises/vocabulary-blocks/boss-stages.ts';
import { findChokePoint, chokePointMessage } from '../components/exercises/vocabulary-blocks/choke-point.ts';

const ghost = [1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000];

test('finds the word with the largest time loss and counts lead', () => {
  const own = [900, 1800, 2700, 3600, 4500, 5400, 7000, 8100];
  const point = findChokePoint(own, ghost, 8, bossStageSizes(8));
  assert.equal(point.wordIndex, 6);
  assert.equal(point.bossIndex, 2);
  assert.equal(point.leadWords, 6);
  assert.equal(point.finalDiffMs, -100);
  assert.match(chokePointMessage(point, 'Linh', 'exacerbate'), /dẫn Linh suốt 6 từ.*thua 0,1 giây.*"exacerbate".*Boss 3/);
});

test('returns null for missing, mismatched or lossless data', () => {
  assert.equal(findChokePoint(undefined, ghost, 8), null);
  assert.equal(findChokePoint([1, 2], ghost, 8), null);
  assert.equal(findChokePoint(ghost.map((v) => v - 50), ghost, 8), null);
  assert.equal(chokePointMessage(null, 'Linh', 'x'), null);
});

test('winning run still names the slowest word', () => {
  const own = [500, 1000, 2500, 3000, 3500, 4000, 4500, 5000];
  const point = findChokePoint(own, ghost, 8, bossStageSizes(8));
  assert.equal(point.wordIndex, 2);
  assert.match(chokePointMessage(point, 'Linh', 'abc'), /Từ chậm nhất/);
});
