import assert from 'node:assert/strict';
import test from 'node:test';
import { podiumSeats, resultMood } from '../lib/pvp/result-show.ts';

const at = (...places) => places.map((place, i) => ({ id: i, place }));

test('places one and two dance, third and below shake their heads', () => {
  assert.deepEqual([1, 2, 3, 4, 8].map(resultMood), ['dance', 'dance', 'shame', 'shame', 'shame']);
});

test('the winner stands in the middle and everyone below third is in the rest', () => {
  const { podium, rest } = podiumSeats(at(4, 2, 1, 3, 5));
  assert.deepEqual(podium.map((r) => r.place), [2, 1, 3]);
  assert.deepEqual(rest.map((r) => r.place), [4, 5]);
});

test('tied players are all shown', () => {
  const { podium, rest } = podiumSeats(at(1, 1, 3, 3));
  assert.deepEqual(podium.map((r) => r.id), [1, 0, 2]);
  assert.deepEqual(rest.map((r) => r.id), [3]);
});

test('a small room leaves empty blocks', () => {
  assert.deepEqual(podiumSeats(at(1)).podium.map((r) => r?.place ?? null), [null, 1, null]);
});
