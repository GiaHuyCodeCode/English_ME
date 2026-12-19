import assert from 'node:assert/strict';
import test from 'node:test';
import { initialPvpState, pvpReducer } from '../lib/pvp/reducer.ts';
import { terrainAt, vehicleFor, trackProgress } from '../lib/pvp/race.ts';

const server = (type, data, now = 1000) => ({ type: 'server', msg: { type, data }, now });
const run = (actions, state = initialPvpState) => actions.reduce(pvpReducer, state);

const start = server('race_start', { corners: 8, cruiseMs: 4000, windowMs: 9000, trackLength: 1000, mysteryCorners: [1, 3, 5] }, 5000);
const cruise = (corner, positions, now = 6000) => server('race_cruise', { corner, cruiseMs: 4000, positions }, now);

test('race_start stores the track settings and starts everyone at the line', () => {
  const s = run([start]);
  assert.equal(s.race.corners, 8);
  assert.equal(s.race.trackLength, 1000);
  assert.deepEqual(s.race.positions, {});
  assert.deepEqual(s.race.mystery, [1, 3, 5]);
});

test('a cruise message moves everyone to the corner and remembers when it began', () => {
  const s = run([start, cruise(0, { a: 125, b: 105 })]);
  assert.deepEqual(s.race.positions, { a: 125, b: 105 });
  assert.equal(s.race.corner, 0);
  assert.equal(s.race.cruiseStartedAt, 6000);
  assert.equal(s.race.cruiseMs, 4000);
});

test('a judgment shows a badge; a wrong try marks the racer until they answer or the word changes', () => {
  let s = run([start, cruise(0, { a: 125, b: 105 }), server('question_start', { questionId: 'q1', index: 1, timeoutMs: 9000 })]);
  s = run([server('race_wrong', { questionId: 'q1', playerId: 'b' })], s);
  assert.deepEqual(s.race.wrong, { b: true });
  s = run([server('race_judgment', { questionId: 'q1', playerId: 'b', judgment: 'GOOD' })], s);
  assert.deepEqual(s.race.wrong, {});
  assert.equal(s.race.badges.b.judgment, 'GOOD');
});

test('a corner result jumps the racers and reports prizes', () => {
  const s = run([
    start, cruise(0, { a: 125, b: 125 }),
    server('race_corner', { corner: 1, questionId: 'q1', answer: 'cat', results: [
      { playerId: 'a', judgment: 'PERFECT', delta: 40, combo: 1, item: 'BOOST', position: 295 },
      { playerId: 'b', judgment: 'MISS', delta: -20, combo: 0, item: null, position: 230 },
    ] }),
  ]);
  assert.deepEqual(s.race.positions, { a: 295, b: 230 });
  assert.equal(s.race.items.a.item, 'BOOST');
  assert.equal(s.race.items.b, undefined);
  assert.equal(s.race.lastCorner.answer, 'cat');
  assert.equal(s.question, null);
});

test('race_end stores the ranking and ends the match', () => {
  const ranking = [{ playerId: 'a', name: 'Anna', score: 1040, place: 1, perfects: 8, goods: 0, misses: 0 }];
  const s = run([start, server('race_end', { ranking })]);
  assert.equal(s.phase, 'ended');
  assert.deepEqual(s.race.ranking, ranking);
});

test('terrain follows the thirds of the track and each terrain has its own vehicle', () => {
  assert.equal(terrainAt(0, 1000), 0);
  assert.equal(terrainAt(400, 1000), 1);
  assert.equal(terrainAt(900, 1000), 2);
  assert.equal(terrainAt(5000, 1000), 2);
  assert.equal(vehicleFor(0), 'kart');
  assert.equal(vehicleFor(1), 'boat');
  assert.equal(vehicleFor(2), 'plane');
});

test('track progress is a 0..1 share that never leaves the track', () => {
  assert.equal(trackProgress(0, 1000), 0);
  assert.equal(trackProgress(500, 1000), 0.5);
  assert.equal(trackProgress(1200, 1000), 1);
  assert.equal(trackProgress(-40, 1000), 0);
});

test('a room still WAITING for a second player is a lobby in the shared modes, so one person can start alone', () => {
  const room = (mode, status) => server('room', { code: 'ABCD', status, mode, players: [], hostId: 'a' });
  assert.equal(run([room('RACING', 'WAITING')]).phase, 'lobby');
  assert.equal(run([room('AUDITION', 'WAITING')]).phase, 'lobby');
  assert.equal(run([room('DUEL', 'WAITING')]).phase, 'between');
});

test('the race music clock is set once at race_start and survives every cruise', () => {
  const s = run([start, cruise(0, { a: 125 }, 6000), cruise(1, { a: 250 }, 19000)]);
  assert.equal(s.race.startedAt, 5000);
  assert.equal(s.race.cruiseStartedAt, 19000);
});

test('the window opening is remembered and cleared when the corner closes', () => {
  let s = run([start, cruise(0, { a: 125 }), server('question_start', { questionId: 'q1', index: 1, timeoutMs: 9000 }, 7000)]);
  assert.equal(s.race.windowOpenedAt, 7000);
  s = run([server('race_corner', { corner: 0, questionId: 'q1', answer: 'cat', results: [] })], s);
  assert.equal(s.race.windowOpenedAt, null);
});

test('a judgment keeps how long the player took', () => {
  const s = run([start, cruise(0, { a: 125 }), server('question_start', { questionId: 'q1', index: 1, timeoutMs: 9000 }),
    server('race_judgment', { questionId: 'q1', playerId: 'a', judgment: 'PERFECT', elapsedMs: 2300 })]);
  assert.equal(s.race.badges.a.elapsedMs, 2300);
  assert.equal(s.race.badges.a.corner, 0);
});
