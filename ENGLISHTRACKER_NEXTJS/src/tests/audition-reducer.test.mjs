import assert from 'node:assert/strict';
import test from 'node:test';
import { initialPvpState, pvpReducer } from '../lib/pvp/reducer.ts';
import { songTimeSec, judgmentText } from '../lib/pvp/audition.ts';

const server = (type, data, now = 1000) => ({ type: 'server', msg: { type, data }, now });
const run = (actions, state = initialPvpState) => actions.reduce(pvpReducer, state);

const start = server('audition_start', { rounds: 7, windowMs: 12000, leadInMs: 2000 }, 5000);
const judgment = (playerId, judgmentName, points, combo, total, questionId = 'q1') =>
  server('audition_judgment', { questionId, playerId, judgment: judgmentName, points, combo, total }, 6000);

test('audition_start records the song clock and starts with empty scores', () => {
  const s = run([start]);
  assert.equal(s.audition.songStartedAt, 5000);
  assert.equal(s.audition.rounds, 7);
  assert.equal(s.audition.windowMs, 12000);
  assert.deepEqual(s.audition.scores, {});
});

test('a judgment updates the score, combo and the live feed', () => {
  const s = run([start, judgment('a', 'PERFECT', 100, 1, 100), judgment('b', 'GOOD', 60, 1, 60)]);
  assert.deepEqual(s.audition.scores, { a: 100, b: 60 });
  assert.equal(s.audition.combos.a, 1);
  assert.deepEqual(s.audition.feed.map((f) => f.playerId), ['b', 'a']);
});

test('the feed keeps only the latest few judgments', () => {
  const many = Array.from({ length: 12 }, (_, i) => judgment('a', 'GOOD', 60, i + 1, 60 * (i + 1)));
  const s = run([start, ...many]);
  assert.equal(s.audition.feed.length, 5);
  assert.equal(s.audition.scores.a, 720);
});

test('a round result syncs totals, shows the answer and resets nobody who answered', () => {
  const s = run([
    start,
    server('question_start', { questionId: 'q1', index: 1, timeoutMs: 12000 }),
    server('audition_round', { questionId: 'q1', answer: 'cat', results: [
      { playerId: 'a', judgment: 'PERFECT', points: 100, combo: 1, total: 100 },
      { playerId: 'b', judgment: 'MISS', points: 0, combo: 0, total: 0 },
    ] }),
  ]);
  assert.equal(s.question, null);
  assert.equal(s.audition.lastRound.answer, 'cat');
  assert.deepEqual(s.audition.scores, { a: 100, b: 0 });
  assert.deepEqual(s.audition.combos, { a: 1, b: 0 });
});

test('audition_end stores the ranking and ends the match', () => {
  const ranking = [{ playerId: 'a', name: 'Anna', score: 300, place: 1, perfects: 3, goods: 0, misses: 0 }];
  const s = run([start, server('audition_end', { ranking })]);
  assert.equal(s.phase, 'ended');
  assert.deepEqual(s.audition.ranking, ranking);
});

test('song time counts seconds since the song started and never goes negative', () => {
  assert.equal(songTimeSec(5000, 7500), 2.5);
  assert.equal(songTimeSec(5000, 4000), 0);
  assert.equal(songTimeSec(null, 4000), 0);
});

test('judgments have Vietnamese labels', () => {
  assert.equal(judgmentText('PERFECT'), 'Perfect');
  assert.equal(judgmentText('GOOD'), 'Good');
  assert.equal(judgmentText('MISS'), 'Miss');
});

test('a wrong answer marks that hero until they get it right or the next word comes', () => {
  const wrong = server('audition_wrong', { questionId: 'q1', playerId: 'b' });
  let s = run([start, server('question_start', { questionId: 'q1', index: 1, timeoutMs: 12000 }), wrong]);
  assert.deepEqual(s.audition.wrong, { b: true });
  s = run([judgment('b', 'GOOD', 60, 1, 60)], s);
  assert.deepEqual(s.audition.wrong, {});
  s = run([wrong, server('question_start', { questionId: 'q2', index: 2, timeoutMs: 12000 })], s);
  assert.deepEqual(s.audition.wrong, {});
});

test('a wrong mark for an old word is ignored', () => {
  const s = run([start, server('question_start', { questionId: 'q2', index: 2, timeoutMs: 12000 }),
    server('audition_wrong', { questionId: 'q1', playerId: 'b' })]);
  assert.deepEqual(s.audition.wrong, {});
});

test('a Miss sends the hero into the head-shaking sulk and a later result ends it', () => {
  const miss = server('audition_judgment', { questionId: 'q1', playerId: 'me', judgment: 'MISS', points: 0, combo: 0, total: 0 }, 6000);
  assert.equal(run([start, miss]).audition.wrong.me, true);
  const good = server('audition_judgment', { questionId: 'q1', playerId: 'me', judgment: 'GOOD', points: 60, combo: 1, total: 60 }, 6000);
  assert.equal(run([start, miss, good]).audition.wrong.me, undefined);
});

test('the same word re-sent after a reconnect keeps its original clock', () => {
  const q = (now) => server('question_start', { questionId: 'q1', index: 1, timeoutMs: 8000 }, now);
  const s = run([start, q(6000), server('hint', { questionId: 'q1', tier: 0, kind: 'MEANING', text: 'x' }, 6100), q(9000)]);
  assert.equal(s.question.startedAt, 6000);
  assert.equal(s.question.hints.length, 1);
});

test('a finished room moves a phone that missed the closing message off the stage, and the re-sent result shows', () => {
  const room = { code: 'ABCD', mode: 'AUDITION', status: 'FINISHED', players: [] };
  const left = run([start, server('question_start', { questionId: 'q1', index: 1, timeoutMs: 8000 }), server('room', room)]);
  assert.equal(left.phase, 'ended');
  const rejoined = run([server('room', room), server('audition_end', { ranking: [{ playerId: 'a', name: 'A', score: 1, place: 1, perfects: 0, goods: 0, misses: 0 }] })]);
  assert.equal(rejoined.phase, 'ended');
  assert.equal(rejoined.audition.ranking[0].playerId, 'a');
});

test('a hero who missed the word keeps shaking their head after the round closes, the others stop', () => {
  const s = run([start, server('question_start', { questionId: 'q1', index: 1, timeoutMs: 12000 }),
    server('audition_round', { questionId: 'q1', answer: 'cat', results: [
      { playerId: 'a', judgment: 'PERFECT', points: 100, combo: 1, total: 100 },
      { playerId: 'b', judgment: 'MISS', points: 0, combo: 0, total: 0 },
    ] })]);
  assert.deepEqual(s.audition.wrong, { b: true });
  const next = run([server('question_start', { questionId: 'q2', index: 2, timeoutMs: 12000 })], s);
  assert.deepEqual(next.audition.wrong, {}, 'the next word ends the sulk');
});
