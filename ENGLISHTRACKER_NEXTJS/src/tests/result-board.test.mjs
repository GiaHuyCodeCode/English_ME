import assert from 'node:assert/strict';
import test from 'node:test';
import { rankGapMessage } from '../lib/result-board.ts';

const e = (rank, name, score, durationMs, isSelf = false) => ({ rank, studentId: name, studentName: name, score, durationMs, isSelf });

test('rank gap: points to the next place', () => {
  const list = [e(1, 'An', 95, 60000), e(2, 'Binh', 80, 70000, true)];
  assert.equal(rankGapMessage(list, list[1]), 'Còn 15 điểm nữa là vượt An.');
});
test('rank gap: same score is decided by time', () => {
  const list = [e(1, 'An', 90, 60000), e(2, 'Binh', 90, 75500, true)];
  assert.match(rankGapMessage(list, list[1]), /nhanh hơn 16 giây/);
});
test('rank gap: leader and lone student', () => {
  const list = [e(1, 'An', 95, 60000, true), e(2, 'Binh', 80, 70000)];
  assert.equal(rankGapMessage(list, list[0]), 'Bạn dẫn đầu, hơn Binh 15 điểm.');
  assert.equal(rankGapMessage([list[0]], list[0]), null);
});

import { summarizeWords } from '../lib/result-board.ts';
test('vocab: first-try right vs words to review', () => {
  const r = summarizeWords({ vocabAnswers: [
    { word: 'bridge', studentAnswer: 'bridge', isCorrect: true, correctAnswer: 'bridge', attempts: 1 },
    { word: 'harbor', studentAnswer: 'harbour', isCorrect: false, correctAnswer: 'harbor', attempts: 1 },
    { word: 'ferry', studentAnswer: 'ferry', isCorrect: true, correctAnswer: 'ferry', attempts: 2 },
  ] });
  assert.deepEqual(r.firstTry, ['bridge']);
  assert.deepEqual(r.missed.map((m) => m.word), ['harbor', 'ferry']);
  assert.equal(r.missed[0].given, 'harbour');
  assert.equal(r.missed[1].given, undefined);
});
test('dictation: unique wrong words and clean sentence count', () => {
  const r = summarizeWords({ dictationResults: [
    { sentenceId: 1, studentText: '', accuracy: 100, errors: [], replayCount: 0 },
    { sentenceId: 2, studentText: '', accuracy: 80, errors: ['their', 'Their'], replayCount: 1 },
  ] });
  assert.equal(r.cleanSentences, 1);
  assert.deepEqual(r.missed.map((m) => m.word), ['their']);
});
test('no answers means no breakdown', () => assert.equal(summarizeWords({}), null));
