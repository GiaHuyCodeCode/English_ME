import assert from 'node:assert/strict';
import test from 'node:test';
import { TYPING_ADVANCE_OPTIONS, clampTypingAdvanceMs, holdAfterExchange, normalizeTypingAdvance } from '../lib/typing-advance.ts';

test('a missing or unknown level is the behaviour students already have', () => {
  for (const raw of [undefined, null, '', 'turbo', 3]) assert.equal(normalizeTypingAdvance(raw), 'normal');
  for (const { value } of TYPING_ADVANCE_OPTIONS) assert.equal(normalizeTypingAdvance(value), value);
});

test('each level waits its own time once the battle is over; manual waits for the student', () => {
  assert.equal(holdAfterExchange('manual', false), null);
  assert.equal(holdAfterExchange('slow', false), 2500);
  assert.equal(holdAfterExchange('normal', false), 0);
  assert.equal(holdAfterExchange('fast', false), 0);
});

test('a student who pressed Enter moves on at every level', () => {
  for (const { value } of TYPING_ADVANCE_OPTIONS) assert.equal(holdAfterExchange(value, true), 0);
});

test('the teacher\'s own time counts from the right answer, battle included', () => {
  assert.equal(holdAfterExchange('custom', false, 2500, 6000), 3500);
  assert.equal(holdAfterExchange('custom', false, 7000, 6000), 0);
});

test('the time stays between 1 and 15 seconds', () => {
  assert.deepEqual([10, 3500, 99000, undefined, NaN].map(clampTypingAdvanceMs), [1000, 3500, 15000, 4000, 4000]);
});
