import assert from 'node:assert/strict';
import test from 'node:test';
import { formForStreak, streakAfterHit, streakAfterMiss } from '../lib/pvp/hero-level.ts';
import { initialPvpState, pvpReducer } from '../lib/pvp/reducer.ts';

const server = (type, data, now = 1000) => ({ type: 'server', msg: { type, data }, now });
const run = (actions, state = initialPvpState) => actions.reduce(pvpReducer, state);

test('combo 3, 6 and 9 raise the form; the top form holds at 12 and beyond', () => {
  assert.deepEqual([0, 2, 3, 5, 6, 8, 9, 12, 20].map(formForStreak), [1, 1, 2, 2, 3, 3, 4, 4, 4]);
});

test('a miss drops exactly one form and the climb restarts from there', () => {
  assert.equal(formForStreak(streakAfterMiss(9)), 3);
  assert.equal(formForStreak(streakAfterMiss(20)), 3);
  assert.equal(formForStreak(streakAfterMiss(6)), 2);
  assert.equal(formForStreak(streakAfterMiss(3)), 1);
  assert.equal(streakAfterMiss(0), 0);
  assert.equal(formForStreak(streakAfterHit(streakAfterMiss(9))), 3);
  assert.equal(formForStreak(streakAfterHit(streakAfterHit(streakAfterHit(streakAfterMiss(9))))), 4);
});

test('race corners drive the streak: hits climb, a miss steps back one form', () => {
  const corner = (judgment, n) => server('race_corner', { corner: n, playerId: 'a', questionId: null, answer: null, results: [{ playerId: 'a', judgment, delta: 1, combo: 0, item: null, position: 1 }] });
  let s = run([server('race_start', { corners: 8, cruiseMs: 1, windowMs: 1, trackLength: 1, mysteryCorners: [] }), ...[0, 1, 2, 3, 4, 5].map((n) => corner('PERFECT', n))]);
  assert.equal(formForStreak(s.race.streaks.a), 3);
  s = run([corner('MISS', 6)], s);
  assert.equal(formForStreak(s.race.streaks.a), 2);
});

test('audition counts right words live and a miss only once, from the round result', () => {
  const hit = server('audition_judgment', { questionId: 'q', playerId: 'a', judgment: 'GOOD', points: 1, combo: 1, total: 1 });
  let s = run([server('audition_start', { rounds: 5, windowMs: 1, leadInMs: 1 }), hit, hit, hit]);
  assert.equal(formForStreak(s.audition.streaks.a), 2);
  s = run([server('audition_round', { questionId: 'q', answer: 'x', results: [{ playerId: 'a', judgment: 'GOOD', points: 1, combo: 3, total: 3 }, { playerId: 'b', judgment: 'MISS', points: 0, combo: 0, total: 0 }] })], s);
  assert.equal(formForStreak(s.audition.streaks.a), 2);
  assert.equal(s.audition.streaks.b, 0);
  s = run([server('audition_round', { questionId: 'q2', answer: 'x', results: [{ playerId: 'a', judgment: 'MISS', points: 0, combo: 0, total: 3 }] })], s);
  assert.equal(formForStreak(s.audition.streaks.a), 1);
});
