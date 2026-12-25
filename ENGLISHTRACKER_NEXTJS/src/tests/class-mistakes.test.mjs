import assert from 'node:assert/strict';
import test from 'node:test';
import { answerText, collectClassMistakes, reviewQuiz } from '../lib/class-mistakes.ts';
import { parseQuizJson } from '../lib/quiz-json.ts';

const q = (id, over) => ({ id, question: `Q${id}`, options: ['go', 'goes', 'going'], answer: 'B', explanation: '', ...over });
const lesson = (over) => ({ id: 'a1', title: 'G1', type: 'multiple_choice', createdAt: '2026-12-01T00:00:00Z', questions: [q(1), q(2)], ...over });
const ans = (questionId, studentAnswer, over) => ({ questionId, studentAnswer, isCorrect: studentAnswer === 'B', correctAnswer: 'B', explanation: '', ...over });
const sub = (studentName, quizAnswers, over) => ({ id: `${studentName}-${over?.id ?? 1}`, assignmentId: 'a1', studentName, durationMs: 5000, submittedAt: '2026-12-10T00:00:00Z', quizAnswers, ...over });

test('counts learners per question, worst first, with the most common wrong answer', () => {
  const rows = collectClassMistakes([
    sub('An', [ans(1, 'A'), ans(2, 'C')]),
    sub('Bình', [ans(1, 'B'), ans(2, 'C')]),
    sub('Chi', [ans(1, 'A'), ans(2, 'A')]),
    // An older attempt of the same learner does not count again.
    sub('Chi', [ans(1, 'C'), ans(2, 'C')], { id: 2, submittedAt: '2026-12-09T00:00:00Z' }),
  ], [lesson()]);
  assert.deepEqual(rows.map((r) => [r.key, r.answered, r.wrong, r.common]), [
    ['a1:2', 3, ['An', 'Bình', 'Chi'], { text: 'C. going', count: 2 }],
    ['a1:1', 3, ['An', 'Chi'], { text: 'A. go', count: 2 }],
  ]);
  assert.equal(answerText(rows[0].assignment, rows[0].question, 'B'), 'B. goes');
  assert.equal(collectClassMistakes([sub('An', [ans(1, 'A')]), sub('Bình', [ans(1, 'B')])], [lesson()]).length, 0);
});

test('edited questions, hidden lessons, synced work, empty imports and old work are left out', () => {
  const two = (over) => [sub('An', [ans(1, 'A')], over), sub('Bình', [ans(1, 'A')], over)];
  const count = (subs, lessons, options) => collectClassMistakes(subs, lessons, options).length;
  assert.equal(count(two(), [lesson()]), 1);
  assert.equal(count(two(), []), 0);
  assert.equal(count(two(), [lesson({ isHidden: true })]), 0);
  assert.equal(count(two(), [lesson({ questions: [q(2)] })]), 0);
  assert.equal(count(two(), [lesson({ questions: [q(1, { answer: 'C' })] })]), 0);
  assert.equal(count(two({ isTeacherSynced: true }), [lesson()]), 0);
  assert.equal(count(two({ details: { auto_submit: true } }), [lesson()]), 0);
  assert.equal(count(two({ durationMs: 0 }), [lesson()]), 0);
  assert.equal(count(two({ quizAnswers: undefined }), [lesson()]), 0);
  assert.equal(count(two(), [lesson()], { sinceMs: Date.parse('2026-12-11T00:00:00Z') }), 0);
});

test('listening questions and sentences to write are counted, essays are not', () => {
  const listening = lesson({ id: 'd1', type: 'dictation', questions: [q(1, { answer: 'goes' })] });
  const heard = (name) => sub(name, undefined, { assignmentId: 'd1', details: { comprehension: { answers: [ans(1, 'go', { correctAnswer: 'goes' })] } } });
  const writing = lesson({ id: 'w1', type: 'rewrite_vocab', questions: [q(1, { question: 'Tôi đi học.', options: [], answer: 'I go to school.' }), q(2, { answer: '', essay: { minWords: 50 } })] });
  const wrote = (name, text) => sub(name, [{ questionId: 1, question: 'Tôi đi học.', studentAnswer: text, isCorrect: false, correctAnswer: 'I go to school.' }, { questionId: 2, question: 'Q2', studentAnswer: 'x', isCorrect: false }], { assignmentId: 'w1' });
  const rows = collectClassMistakes([heard('An'), heard('Bình'), wrote('An', 'I go school.'), wrote('Bình', 'i go  school')], [listening, writing]);
  assert.deepEqual(rows.map((r) => [r.key, r.common]), [['d1:1', { text: 'go', count: 2 }], ['w1:1', { text: 'I go school.', count: 2 }]]);
  assert.deepEqual(reviewQuiz(rows), { json: '', count: 0, skipped: 2 });
});

test('the copied quiz opens in the form without questions that need their lesson', () => {
  const row = (question, over) => ({ key: '', assignment: lesson(over), question, answered: 2, wrong: ['An', 'Bình'], common: { text: '', count: 2 } });
  const { json, count, skipped } = reviewQuiz([
    row(q(7)),
    row(q(7, { options: ['True', 'False', 'Not Given'], answer: 'C', evidence: 'He goes.' })),
    row(q(3, { kind: 'gap', options: [], answer: "don't go", accept: ['do not go'] })),
    row(q(1), { passage: 'Tom goes.' }),
    row(q(1), { type: 'dictation' }),
    row(q(1, { kind: 'order' })),
    row(q(1, { options: ['go', '', 'goes'] })),
  ]);
  assert.deepEqual([count, skipped], [3, 4]);
  const quiz = parseQuizJson(json);
  assert.deepEqual(quiz.warnings, []);
  assert.deepEqual(quiz.questions.map((x) => [x.id, x.kind, x.answer]), [[1, undefined, 'B'], [2, undefined, 'C'], [3, 'gap', "don't go"]]);
});
