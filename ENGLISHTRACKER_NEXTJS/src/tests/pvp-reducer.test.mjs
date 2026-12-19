import assert from 'node:assert/strict';
import test from 'node:test';
import { initialPvpState, pvpReducer } from '../lib/pvp/reducer.ts';

const A = 'aaaa';
const B = 'bbbb';

function room(status = 'LOBBY') {
  return {
    code: 'K7QX', status, hostId: A, visibility: 'PUBLIC', themeId: 'dojo',
    source: { all: true, assignmentIds: [] },
    players: [
      { studentId: A, name: 'Anna', avatar: 'x', heroId: 'zoro', ready: false, connected: true },
      { studentId: B, name: 'Bao', avatar: 'y', heroId: null, ready: false, connected: true },
    ],
  };
}

const server = (type, data, now = 1000) => ({ type: 'server', msg: { type, data }, now });
const run = (actions, state = initialPvpState) => actions.reduce(pvpReducer, state);

test('a room message stores the room and shows the lobby', () => {
  const s = run([server('room', room('LOBBY'))]);
  assert.equal(s.room.code, 'K7QX');
  assert.equal(s.phase, 'lobby');
});

test('a room already in a match but with no question yet is "between"', () => {
  const s = run([server('room', room('IN_MATCH'))]);
  assert.equal(s.phase, 'between');
});

test('a room update during a question does not leave the question phase', () => {
  const s = run([
    server('question_start', { questionId: 'q1', index: 0, timeoutMs: 30000 }),
    server('room', room('IN_MATCH')),
  ]);
  assert.equal(s.phase, 'question');
});

test('countdown sets the phase and the moment it ends', () => {
  const s = run([server('countdown', { startsInMs: 3000 }, 5000)]);
  assert.equal(s.phase, 'countdown');
  assert.equal(s.countdownEndsAt, 8000);
});

test('a question starts empty and hints are appended in tier order, once each', () => {
  const hint = (tier) => server('hint', { questionId: 'q1', tier, kind: 'MEANING', text: `t${tier}`, audioUrl: null });
  const s = run([
    server('question_start', { questionId: 'q1', index: 0, timeoutMs: 30000 }, 2000),
    hint(1), hint(0), hint(1),
  ]);
  assert.equal(s.phase, 'question');
  assert.equal(s.question.startedAt, 2000);
  assert.deepEqual(s.question.hints.map((h) => h.tier), [0, 1]);
});

test('a hint for another question is ignored', () => {
  const s = run([
    server('question_start', { questionId: 'q2', index: 1, timeoutMs: 30000 }),
    server('hint', { questionId: 'q1', tier: 0, kind: 'MEANING', text: 'old', audioUrl: null }),
  ]);
  assert.equal(s.question.hints.length, 0);
});

test('a rejected answer locks input for the stated time', () => {
  const s = run([server('answer_rejected', { questionId: 'q1', playerId: A, reason: 'WRONG', lockMs: 1000 }, 4000)]);
  assert.equal(s.lockUntil, 5000);
});

test('a result updates health, streak and wins and clears the question', () => {
  const s = run([
    server('question_start', { questionId: 'q1', index: 0, timeoutMs: 30000 }),
    server('question_result', {
      questionId: 'q1', winnerId: A, tier: 0, damage: 30, ulti: false, answer: 'heavy',
      hp: { [A]: 100, [B]: 70 }, streak: { [A]: 1, [B]: 0 },
    }),
  ]);
  assert.equal(s.phase, 'between');
  assert.equal(s.question, null);
  assert.deepEqual(s.hp, { [A]: 100, [B]: 70 });
  assert.deepEqual(s.streak, { [A]: 1, [B]: 0 });
  assert.equal(s.wins[A], 1);
  assert.equal(s.lastResult.answer, 'heavy');
  assert.equal(s.lastResult.seq, 1);
  assert.equal(s.lastResult.at, 1000);
  assert.equal(s.resultSeq, 1);
});

test('a timed-out question counts no win and still advances the sequence', () => {
  const result = (id) => server('question_result', {
    questionId: id, winnerId: null, tier: 0, damage: 0, ulti: false, answer: 'heavy',
    hp: { [A]: 100, [B]: 100 }, streak: { [A]: 0, [B]: 0 },
  });
  const s = run([result('q1'), result('q2')]);
  assert.equal(s.resultSeq, 2);
  assert.equal(s.lastResult.seq, 2);
  assert.equal(s.wins[A] ?? 0, 0);
});

test('a result for a question other than the current one is still applied', () => {
  const s = run([
    server('question_start', { questionId: 'q9', index: 4, timeoutMs: 30000 }),
    server('question_result', {
      questionId: 'q1', winnerId: B, tier: 1, damage: 22, ulti: false, answer: 'x',
      hp: { [A]: 78, [B]: 100 }, streak: { [A]: 0, [B]: 1 },
    }),
  ]);
  assert.equal(s.hp[A], 78);
  assert.equal(s.wins[B], 1);
});

test('a reconnect state message replaces health and streak', () => {
  const s = run([server('state', { hp: { [A]: 40, [B]: 55 }, streak: { [A]: 2, [B]: 0 }, questionIndex: 3 })]);
  assert.deepEqual(s.hp, { [A]: 40, [B]: 55 });
  assert.deepEqual(s.streak, { [A]: 2, [B]: 0 });
});

test('match end stores the outcome and rewards', () => {
  const s = run([server('match_end', {
    winnerId: A, reason: 'HP', rewards: { [A]: { coins: 30, cappedToday: false }, [B]: { coins: 12, cappedToday: false } },
  })]);
  assert.equal(s.phase, 'ended');
  assert.equal(s.ended.winnerId, A);
  assert.equal(s.ended.rewards[B].coins, 12);
});

test('an error is kept, a connection change is recorded and reset starts over', () => {
  let s = run([server('error', { code: 'NOT_ENOUGH_WORDS', message: 'm' })]);
  assert.equal(s.error.code, 'NOT_ENOUGH_WORDS');
  s = pvpReducer(s, { type: 'connection', status: 'open' });
  assert.equal(s.connection, 'open');
  assert.deepEqual(pvpReducer(s, { type: 'reset' }), initialPvpState);
});

test('pong messages change nothing', () => {
  const s = run([server('pong', { t: 5 })]);
  assert.deepEqual(s, initialPvpState);
});

test('multiple-choice answers ride along with the question', () => {
  const s = run([server('question_start', { questionId: 'q1', index: 0, timeoutMs: 30000, choices: ['a', 'b', 'c', 'd'] })]);
  assert.deepEqual(s.question.choices, ['a', 'b', 'c', 'd']);
  const t = run([server('question_start', { questionId: 'q1', index: 0, timeoutMs: 30000 })]);
  assert.deepEqual(t.question.choices, []);
});
