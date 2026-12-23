import assert from 'node:assert/strict';
import test from 'node:test';
import { canCreateRoom, DEFAULT_HINTS, HINT_OPTIONS, isValidRoomCode, normalizeRoomCode, pickSong, pickRandomHero, randomSongPool, RANDOM_SONG, toggleHint, PACE_OPTIONS, paceSeconds, clampSeconds } from '../lib/pvp/room-form.ts';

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
  assert.deepEqual(toggleHint(['MEANING'], 'SYNONYMS'), ['SYNONYMS', 'MEANING']);
  assert.deepEqual(toggleHint(['SYNONYMS', 'MEANING'], 'MEANING'), ['SYNONYMS']);
});
test('the menu offers every selectable hint kind exactly once', () => {
  assert.deepEqual(HINT_OPTIONS.map((o) => o.kind), ['EXAMPLE_BLANK', 'SYNONYMS', 'MEANING', 'PHONETIC', 'AUDIO']);
  assert.deepEqual(DEFAULT_HINTS, HINT_OPTIONS.map((o) => o.kind));
});

const T = (id, url = `/music/${id}.mp3`) => ({ id, title: id, file: '', url, bpm: 100, durationSec: 90, credit: '' });
test('pickSong takes the chosen track, or a random playable one for "random"', () => {
  const tracks = [T('a'), T('b'), T('demo', '')];
  assert.equal(pickSong(tracks, 'b', () => 0).id, 'b');
  assert.equal(pickSong(tracks, RANDOM_SONG, () => 0).id, 'a');
  assert.equal(pickSong(tracks, RANDOM_SONG, () => 0.99).id, 'b');
});
test('pickSong falls back to the silent track when no song has audio, and to nothing when there are no tracks', () => {
  assert.equal(pickSong([T('demo', '')], RANDOM_SONG, () => 0.5).id, 'demo');
  assert.equal(pickSong([], RANDOM_SONG, () => 0.5), undefined);
  assert.equal(pickSong([T('a')], 'gone', () => 0)?.id, 'a');
});

test('pace offers Fast, Normal and Slow with longer words for slower rooms', () => {
  assert.deepEqual(PACE_OPTIONS.map(([k]) => k), ['FAST', 'NORMAL', 'SLOW']);
  for (const mode of ['DUEL', 'AUDITION', 'RACING']) {
    assert.ok(paceSeconds(mode, 'FAST') < paceSeconds(mode, 'NORMAL') && paceSeconds(mode, 'NORMAL') < paceSeconds(mode, 'SLOW'));
  }
  assert.equal(paceSeconds('DUEL', 'NORMAL'), 30);
});

test('typed seconds per word stay inside what the server accepts', () => {
  assert.equal(clampSeconds(2, 9), 5);
  assert.equal(clampSeconds(500, 9), 90);
  assert.equal(clampSeconds(12.4, 9), 12);
  assert.equal(clampSeconds(NaN, 9), 9);
});

test('a random hero is an owned one, and another than the last when there is a choice', () => {
  for (const r of [0, 0.5, 0.99]) assert.notEqual(pickRandomHero(['a', 'b', 'c'], 'b', () => r), 'b');
  assert.equal(pickRandomHero(['a'], 'a', () => 0.5), 'a');
  assert.equal(pickRandomHero([], null, () => 0.5), null);
});

test('random songs are drawn from the tracks that have audio', () => {
  assert.deepEqual(randomSongPool([{ id: 'demo', url: '' }, { id: 'a', url: '/a.mp3' }]).map((t) => t.id), ['a']);
  assert.deepEqual(randomSongPool([{ id: 'demo', url: '' }]).map((t) => t.id), ['demo']);
});
