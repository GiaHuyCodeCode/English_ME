import assert from 'node:assert/strict';
import test from 'node:test';
import { canCreateRoom, DEFAULT_HINTS, HINT_OPTIONS, isValidRoomCode, normalizeRoomCode, toggleHint } from '../lib/pvp/room-form.ts';

test('normalizeRoomCode trims, uppercases and strips spaces', () => {
  assert.equal(normalizeRoomCode(' k7 qx '), 'K7QX');
});
test('normalizeRoomCode keeps at most 4 characters', () => {
  assert.equal(normalizeRoomCode('k7qxz'), 'K7QX');
});
test('isValidRoomCode accepts 4 allowed characters', () => {
  assert.equal(isValidRoomCode('K7QX'), true);
});
test('isValidRoomCode rejects look-alike characters and wrong length', () => {
  assert.equal(isValidRoomCode('K0QX'), false);
  assert.equal(isValidRoomCode('KOQX'), false);
  assert.equal(isValidRoomCode('K1QX'), false);
  assert.equal(isValidRoomCode('KIQX'), false);
  assert.equal(isValidRoomCode('KLQX'), false);
  assert.equal(isValidRoomCode('K7Q'), false);
});
test('canCreateRoom needs All or at least one lesson', () => {
  assert.equal(canCreateRoom({ all: false, assignmentIds: [] }), false);
  assert.equal(canCreateRoom({ all: true, assignmentIds: [] }), true);
  assert.equal(canCreateRoom({ all: false, assignmentIds: ['a'] }), true);
});

test('canCreateRoom needs at least one hint type once hints are chosen', () => {
  assert.equal(canCreateRoom({ all: true, assignmentIds: [], hints: [] }), false);
  assert.equal(canCreateRoom({ all: true, assignmentIds: [], hints: ['MEANING'] }), true);
});
test('toggleHint adds and removes a kind while keeping the menu order', () => {
  assert.deepEqual(toggleHint(['MEANING'], 'EXAMPLE_BLANK'), ['EXAMPLE_BLANK', 'MEANING']);
  assert.deepEqual(toggleHint(['EXAMPLE_BLANK', 'MEANING'], 'MEANING'), ['EXAMPLE_BLANK']);
});
test('the menu offers every selectable hint kind exactly once', () => {
  assert.deepEqual(HINT_OPTIONS.map((o) => o.kind), ['EXAMPLE_BLANK', 'SYNONYMS', 'MEANING', 'PHONETIC', 'AUDIO']);
  assert.deepEqual(DEFAULT_HINTS, HINT_OPTIONS.map((o) => o.kind));
});
