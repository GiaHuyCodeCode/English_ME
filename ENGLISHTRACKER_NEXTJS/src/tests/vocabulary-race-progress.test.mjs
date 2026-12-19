import assert from 'node:assert/strict';
import test from 'node:test';
import { formatRaceDuration, ghostAttackIsUltimate, ghostAttackShouldFire, ghostProgress } from '../components/exercises/vocabulary-blocks/race-progress.ts';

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

const fire = (over = {}) => ghostAttackShouldFire({ seq: 2, prevSeq: 1, ghostCompleted: 3, handled: 2, finished: false, force: false, ...over });

test('ghost attack keeps the single-player rule when not forced', () => {
  assert.equal(fire(), true);
  assert.equal(fire({ seq: 1 }), false);
  assert.equal(fire({ ghostCompleted: 2 }), false);
  assert.equal(fire({ finished: true }), false);
});

test('a forced ghost attack only needs the sequence to advance', () => {
  assert.equal(fire({ force: true, ghostCompleted: 2 }), true);
  assert.equal(fire({ force: true, finished: true }), true);
  assert.equal(fire({ force: true, seq: 1 }), false);
});
