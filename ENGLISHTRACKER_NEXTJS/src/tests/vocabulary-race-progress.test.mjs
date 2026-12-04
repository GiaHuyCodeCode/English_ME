import assert from 'node:assert/strict';
import test from 'node:test';
import { formatRaceDuration, ghostAttackIsUltimate, ghostProgress } from '../components/exercises/vocabulary-blocks/race-progress.ts';

test('ghost uses five regular attacks before each ultimate', () => {
  assert.deepEqual(Array.from({ length: 12 }, (_, i) => ghostAttackIsUltimate(i + 1)),
    [false, false, false, false, false, true, false, false, false, false, false, true]);
});

test('a ghost reaches halfway and finish only when it crosses each checkpoint', () => {
  const milestones = [300, 800, 1000, 1500, 2000];
  assert.deepEqual(ghostProgress(milestones, 999, 5), { completed: 2, checkpoint: 0 });
  assert.deepEqual(ghostProgress(milestones, 1000, 5), { completed: 3, checkpoint: 3 });
  assert.deepEqual(ghostProgress(milestones, 1500, 5), { completed: 4, checkpoint: 3 });
  assert.deepEqual(ghostProgress(milestones, 2000, 5), { completed: 5, checkpoint: 5 });
});

test('close race targets display distinct tenths', () => {
  assert.equal(formatRaceDuration(80000), '1:20');
  assert.equal(formatRaceDuration(80100), '1:20,1');
  assert.equal(formatRaceDuration(59999), '1:00');
});
