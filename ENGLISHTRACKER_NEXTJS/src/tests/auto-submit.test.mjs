import assert from 'node:assert/strict';
import test from 'node:test';
import { shouldEnableAutoSubmit } from '../lib/auto-submit.ts';

const review = { type: 'vocabulary', activeMode: 'dictation', isFinished: true };

test('a finished personal SR review submits by itself, like an assigned lesson', () => {
  assert.equal(shouldEnableAutoSubmit(review), true);
  assert.equal(shouldEnableAutoSubmit({ ...review, isFinished: false }), false);
});

test('a ranked race keeps its own submit path', () => {
  assert.equal(shouldEnableAutoSubmit({ ...review, ordered: true }), false);
});

test('a quiz is only submitted by the learner, so the last explanation can be read', () => {
  assert.equal(shouldEnableAutoSubmit({ type: 'multiple_choice' }), false);
});
