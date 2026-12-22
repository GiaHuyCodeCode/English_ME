import assert from 'node:assert/strict';
import test from 'node:test';
import { initialPvpState, pvpReducer } from '../lib/pvp/reducer.ts';

const song = { id: 's1', bpm: 120, durationSec: 90 };
const player = (id, heroId) => ({ studentId: id, name: id, avatar: null, heroId, ready: false, connected: true });
const room = (over = {}) => ({ code: 'K7QX', status: 'IN_MATCH', hostId: 'a', visibility: 'PUBLIC', themeId: 'dojo', mode: 'AUDITION', song, source: { all: true, assignmentIds: [] }, players: [player('a', 'zoro'), player('b', 'luffy')], ...over });
const go = (s, type, data) => pvpReducer(s, { type: 'server', msg: { type, data }, now: 1000 });
const ranking = [{ playerId: 'a', name: 'a', score: 1, place: 1, perfects: 1, goods: 0, misses: 0 }];
const played = () => {
  let s = go(initialPvpState, 'room', room());
  s = go(s, 'audition_start', { rounds: 5, windowMs: 1, leadInMs: 1 });
  return go(s, 'audition_end', { ranking });
};

test('a host who sets up the next game does not disturb the ranking others are still reading', () => {
  const s = go(played(), 'room', room({ status: 'WAITING', mode: 'RACING', song: undefined, players: [player('a', 'naruto')] }));
  assert.equal(s.phase, 'ended');
  assert.deepEqual(s.audition.ranking, ranking);
  assert.equal(s.closing.mode, 'AUDITION');
  assert.deepEqual(s.closing.song, song);
  assert.deepEqual(s.closing.heroes, { a: 'zoro', b: 'luffy' });
});

test('going back to the waiting room clears the finished game and keeps the connection', () => {
  const before = { ...go(played(), 'room', room({ status: 'FINISHED' })), connection: 'open' };
  const s = pvpReducer(before, { type: 'return', room: room({ status: 'LOBBY' }) });
  assert.equal(s.phase, 'lobby');
  assert.equal(s.connection, 'open');
  assert.equal(s.room.status, 'LOBBY');
  for (const k of ['audition', 'race', 'closing', 'question', 'ended']) assert.equal(s[k], null);
});

test('a newer room from the socket wins over the answer to the request', () => {
  const before = go(played(), 'room', room({ status: 'LOBBY', mode: 'RACING' }));
  assert.equal(pvpReducer(before, { type: 'return', room: room({ status: 'LOBBY' }) }).room.mode, 'RACING');
});

test('the same room can go straight into a race after a song', () => {
  let s = pvpReducer(played(), { type: 'return', room: room({ status: 'LOBBY', mode: 'RACING' }) });
  s = go(s, 'countdown', { startsInMs: 3000 });
  s = go(s, 'race_start', { corners: 5, cruiseMs: 1, windowMs: 1, trackLength: 100, mysteryCorners: [] });
  s = go(s, 'race_end', { ranking });
  assert.equal(s.audition, null);
  assert.equal(s.closing.mode, 'RACING');
});
