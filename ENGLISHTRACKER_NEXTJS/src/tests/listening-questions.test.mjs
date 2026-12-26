import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { answerMatches, gradeComprehension, lessonPlays, normalizeAnswer, savedComprehension, usableQuestions } from '../lib/listening-questions.ts';

const choice = { id: 1, question: 'Where?', options: ['A', 'B', 'C'], answer: 'B', explanation: 'x' };
const gap = { id: 2, kind: 'gap', question: 'Price', options: [], answer: 'fifteen', accept: ['15', '£15'], explanation: '' };

test('answers are compared without case, punctuation or extra spaces', () => {
  assert.equal(normalizeAnswer('  Whit-field.  '), 'whitfield');
  assert.equal(answerMatches(choice, ' b '), true);
  assert.equal(answerMatches(choice, 'C'), false);
  assert.equal(answerMatches(gap, 'Fifteen'), true);
  assert.equal(answerMatches(gap, '15'), true);
  assert.equal(answerMatches(gap, '£15'), true);
  assert.equal(answerMatches(gap, 'fifty'), false);
  assert.equal(answerMatches(gap, ''), false);
  assert.equal(answerMatches({ ...choice, accept: ['C'] }, 'C'), false, 'accept only counts for gap questions');
});

test('grading counts correct answers and keeps blanks wrong', () => {
  const r = gradeComprehension([choice, gap], { 1: 'B' });
  assert.deepEqual([r.correct, r.total], [1, 2]);
  assert.equal(r.answers[1].isCorrect, false);
});

test('unfinished questions are not offered to learners', () => {
  assert.deepEqual(usableQuestions([choice, gap, { ...choice, id: 3, options: ['A'] }, { ...gap, id: 4, answer: ' ' }, { ...choice, id: 5, question: '' }]).map((q) => q.id), [1, 2]);
  assert.deepEqual(usableQuestions(undefined), []);
});

test('plays default to two, zero means no limit, bad values fall back', () => {
  assert.equal(lessonPlays(undefined), 2);
  assert.equal(lessonPlays([choice]), 2);
  assert.equal(lessonPlays([{ ...choice, plays: 1 }]), 1);
  assert.equal(lessonPlays([{ ...choice, plays: 0 }]), 0);
  assert.equal(lessonPlays([{ ...choice, plays: -3 }]), 2);
});

test('the saved result is read only when it is well formed', () => {
  assert.deepEqual(savedComprehension({ scoringVersion: 2, comprehension: { correct: 2, total: 3 } }), { correct: 2, total: 3 });
  assert.equal(savedComprehension({ comprehension: { correct: 'x', total: 3 } }), null);
  assert.equal(savedComprehension({ comprehension: { correct: 0, total: 0 } }), null);
  assert.equal(savedComprehension(null), null);
});

/** SubmissionServiceTest runs the same file against the server. */
test('gap answers are graded like dictation', () => {
  const cases = JSON.parse(readFileSync(new URL('../../../ENGLISHTRACKER_BACKEND/src/test/resources/listening-gap-cases.json', import.meta.url), 'utf8'));
  for (const c of cases) assert.equal(answerMatches({ ...gap, answer: c.answer, accept: c.accept }, c.typed), c.ok, JSON.stringify(c));
});
