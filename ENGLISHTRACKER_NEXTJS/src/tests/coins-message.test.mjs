import assert from 'node:assert/strict';
import test from 'node:test';
import { coinsMessage } from '../lib/gacha/coins-message.ts';

test('a paid practice shows the coins and which attempt of the day it was', () => {
  const m = coinsMessage({ coins: 12, attemptNo: 1 }, 0);
  assert.equal(m.title, '+12 coin');
  assert.match(m.detail, /1\/3/);
  assert.match(m.detail, /ít coin hơn/);
});
test('the last paid practice says the lesson stopped paying for today', () => {
  assert.match(coinsMessage({ coins: 4, attemptNo: 3 }, 0).detail, /hết lượt/);
});
test('an unpaid practice says +0 and why', () => {
  const m = coinsMessage({ coins: 0, attemptNo: 4, capped: true }, 0);
  assert.equal(m.title, '+0 coin');
  assert.match(m.detail, /không nhận thêm coin/);
});
test('without a server reward the wallet change is shown', () => {
  assert.equal(coinsMessage(null, 37).title, '+37 coin');
  assert.equal(coinsMessage(undefined, 0).title, 'Coin của bài này đã được tính');
});

import { coinsBreakdown, answerRuns } from '../lib/gacha/coins-message.ts';

test('coin breakdown adds up to what the server paid for a quest', () => {
  const answers = [...Array(12).fill({ isCorrect: true }), { isCorrect: false }, ...Array(3).fill({ isCorrect: true })];
  assert.deepEqual(answerRuns(answers), { correct: 15, streak: 12 });
  // 60 + 5 * 15 = 135, streak 12 adds 5 + 10
  const b = coinsBreakdown({ coins: 150, attemptNo: 0 }, answers);
  assert.equal(b.exact, true);
  assert.equal(b.lines.reduce((s, l) => s + l.amount, 0), 150);
});

test('coin breakdown for practice applies the attempt factor and refuses numbers that do not match', () => {
  const answers = Array(10).fill({ isCorrect: true }); // 60 + 50 + 5 + 10 = 125, first practice 80%
  const first = coinsBreakdown({ coins: 100, attemptNo: 1 }, answers);
  assert.equal(first.exact, true);
  assert.equal(first.lines.reduce((s, l) => s + l.amount, 0), 100);
  const rates = { base: 10, perCorrect: 2, practice1: 50, practice2: 30, practice3: 10 }; // 10 + 20 + 15 = 45
  assert.equal(coinsBreakdown({ coins: 23, attemptNo: 1 }, answers, rates).exact, true);
  assert.equal(coinsBreakdown({ coins: 99, attemptNo: 0 }, answers).exact, false);
  assert.equal(coinsBreakdown({ coins: 100, attemptNo: 1 }, undefined).exact, false);
});

test('under half the answers right shrinks the base, as the server pays it', () => {
  const run = (right, total) => [...Array(right).fill({ isCorrect: true }), ...Array(total - right).fill({ isCorrect: false })];
  assert.equal(coinsBreakdown({ coins: 0, attemptNo: 0 }, run(0, 10)).exact, true);
  const low = coinsBreakdown({ coins: 17, attemptNo: 0 }, run(1, 10));
  assert.deepEqual([low.exact, low.lines[0].amount], [true, 12]);
  assert.equal(coinsBreakdown({ coins: 90, attemptNo: 0 }, run(5, 10)).lines[0].amount, 60);
  assert.match(coinsMessage({ coins: 0, attemptNo: 0 }, 0).detail, /Chưa đúng câu nào/);
});
