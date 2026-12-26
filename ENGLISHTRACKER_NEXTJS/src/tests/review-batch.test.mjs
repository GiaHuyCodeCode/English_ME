import assert from 'node:assert/strict';
import test from 'node:test';
import { reviewBacklogNote } from '../lib/copy.ts';

test('a capped review says how many words wait for the next batch', () => {
  assert.equal(reviewBacklogNote(25), 'Còn 25 từ nữa, ôn tiếp ở đợt sau.');
  assert.equal(reviewBacklogNote(0), '');
  assert.equal(reviewBacklogNote(undefined), '');
});
