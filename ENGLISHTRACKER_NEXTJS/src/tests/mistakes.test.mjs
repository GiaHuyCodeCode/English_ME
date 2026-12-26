import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { collectMistakes, dueMistakes, recordMistake, wrongToRedo } from '../lib/mistakes.ts';
import { MultipleChoiceExercise } from '../components/exercises/MultipleChoiceExercise.tsx';
import { ComprehensionStage } from '../components/exercises/ComprehensionStage.tsx';

const q = (id, over) => ({ id, question: `Q${id}`, options: ['go', 'goes'], answer: 'B', explanation: 'Vì sao', ...over });
const wrong = (questionId, over) => ({ questionId, studentAnswer: 'A', isCorrect: false, correctAnswer: 'B', explanation: 'Vì sao', knowledgeArea: 'Khác', ...over });
const lesson = (over) => ({ id: 'a1', title: 'G1', type: 'multiple_choice', createdAt: '2026-12-01T00:00:00Z', questions: [q(1), q(2)], ...over });
const sub = (over) => ({ id: 's1', assignmentId: 'a1', studentName: 'Nhi', durationMs: 5000, submittedAt: '2026-12-10T00:00:00Z', quizAnswers: [wrong(1), wrong(2, { studentAnswer: 'B', isCorrect: true })], ...over });
const collect = (subs, lessons, options) => collectMistakes(subs, lessons, options);

test('wrong quiz answers are collected with the passage of their lesson', () => {
  const [item, ...rest] = collect([sub()], [lesson({ passage: 'Tom goes.' })]);
  assert.equal(rest.length, 0);
  assert.deepEqual([item.kind, item.key, item.question.id, item.passage, item.assignmentTitle], ['quiz', 'a1:1', 1, 'Tom goes.', 'G1']);
  const gap = q(1, { kind: 'gap', options: [], answer: "don't like" });
  const typed = wrong(1, { studentAnswer: 'not like', correctAnswer: "don't like" });
  assert.equal(collect([sub({ quizAnswers: [typed] })], [lesson({ questions: [gap] })]).length, 1);
  // The teacher accepted that answer later, so it is no longer a mistake.
  assert.equal(collect([sub({ quizAnswers: [typed] })], [lesson({ questions: [{ ...gap, accept: ['not like'] }] })]).length, 0);
  assert.equal(collect([sub({ quizAnswers: [wrong(1, { studentAnswer: '' })] })], [lesson()]).length, 1);
});

test('lessons a learner cannot see, removed or changed questions and synced work are skipped', () => {
  const none = (subs, lessons) => assert.deepEqual(collect(subs, lessons), []);
  none([sub()], []);
  none([sub()], [lesson({ isHidden: true })]);
  none([sub()], [lesson({ createdAt: '2999-01-01T00:00:00Z' })]);
  none([sub()], [lesson({ questions: [q(2)] })]);
  none([sub()], [lesson({ questions: [q(1, { answer: 'A' })] })]);
  none([sub()], [lesson({ questions: [q(1, { explanation: 'Câu khác' })] })]);
  none([sub({ isTeacherSynced: true })], [lesson()]);
  none([sub({ quizAnswers: undefined, vocabAnswers: [{ word: 'go', studentAnswer: 'x', isCorrect: false, correctAnswer: 'đi' }] })], [lesson({ type: 'vocabulary' })]);
});

test('sentences to write are collected, essays and reworded sentences are not', () => {
  const questions = [
    { id: 1, question: 'Tôi đi học.', options: [], answer: 'I go to school.', explanation: '' },
    { id: 2, question: 'Write about a city.', options: [], answer: '', explanation: '', essay: { minWords: 250 } },
  ];
  const answers = [
    { questionId: 1, question: 'Tôi đi học.', studentAnswer: 'I go school', accuracy: 75, isCorrect: false, correctAnswer: 'I go to school.' },
    { questionId: 2, question: 'Write about a city.', studentAnswer: 'Short', accuracy: 1, isCorrect: false, correctAnswer: '', wordCount: 1 },
  ];
  const writing = lesson({ type: 'rewrite_vocab', questions });
  assert.deepEqual(collect([sub({ quizAnswers: answers })], [writing]).map((i) => [i.kind, i.key]), [['sentence', 'a1:1']]);
  assert.deepEqual(collect([sub({ quizAnswers: answers })], [lesson({ type: 'rewrite_vocab', questions: [{ ...questions[0], question: 'Tôi về nhà.' }] })]), []);
});

test('listening questions need the audio of the whole passage; dictated sentences are left to the listening book', () => {
  const sentences = [{ id: 1, text: 'He goes.', startTime: 0, endTime: 2, audioUrl: '/api/media/x' }];
  const listening = lesson({ type: 'dictation', sentences, questions: [q(1, { answer: 'goes' })] });
  const done = sub({
    quizAnswers: undefined,
    dictationResults: [{ sentenceId: 1, studentText: 'He go', accuracy: 50, errors: [], replayCount: 0 }],
    details: { comprehension: { correct: 0, total: 1, answers: [wrong(1, { studentAnswer: 'go', correctAnswer: 'goes' })] } },
  });
  const [item, ...rest] = collect([done], [listening]);
  assert.deepEqual([item.kind, item.sentences.length, rest.length], ['listening', 1, 0]);
  assert.deepEqual(collect([done], [{ ...listening, sentences: [{ ...sentences[0], audioUrl: undefined }] }]), []);
  assert.deepEqual(collect([{ ...done, details: undefined }], [listening]), []);
});

test('newest first, inside the period, at most the limit', () => {
  const lessons = ['a1', 'a2', 'a3'].map((id) => lesson({ id }));
  const subs = [
    sub({ id: 's1', submittedAt: '2026-12-10T00:00:00Z' }),
    sub({ id: 's2', assignmentId: 'a2', submittedAt: '2026-11-01T00:00:00Z' }),
    sub({ id: 's3', assignmentId: 'a3', submittedAt: '2026-12-09T00:00:00Z', completedAt: '2026-12-12T00:00:00Z' }),
  ];
  assert.deepEqual(collect(subs, lessons).map((i) => i.key), ['a3:1', 'a1:1', 'a2:1']);
  assert.equal(collect([sub({ quizAnswers: Array.from({ length: 30 }, (_, i) => wrong(i)) })], [lesson({ questions: Array.from({ length: 30 }, (_, i) => q(i)) })]).length, 20);
});

test('an item redone here stays away until a newer attempt gets it wrong again', () => {
  const [item] = collect([sub()], [lesson()]);
  const done = { [item.key]: item.attempt };
  assert.deepEqual(collect([sub()], [lesson()], { done }), []);
  // A replay that did not beat the saved attempt changes the count, not the saved answers.
  assert.deepEqual(collect([sub({ attemptCount: 3 })], [lesson()], { done }), []);
  assert.equal(collect([sub({ durationMs: 4000 })], [lesson()], { done }).length, 1);
});

test('the lesson components show one question without any way to hand in', () => {
  const quiz = (props) => renderToStaticMarkup(h(MultipleChoiceExercise, { questions: [q(1)], hideSidebar: true, ...props }));
  assert.match(quiz({ onSubmit() {} }), /Nộp bài/);
  const single = quiz({ onAnswer() {} });
  assert.ok(!/Nộp bài|Câu 1 ·|Tủ chìa khóa/.test(single) && single.match(/aria-pressed/g).length === 2);

  const stage = (props) => renderToStaticMarkup(h(ComprehensionStage, { sentences: [], questions: [q(1)], plays: 0, ...props }));
  assert.match(stage({ onFinish() {} }), /Phần 1.*1\. Q1/s);
  assert.ok(!/Phần 1|1\. Q1/.test(stage({ onAnswer() {} })));
});

test('a mistake leaves only after right first answers on two different days', () => {
  const [item] = collect([sub()], [lesson()]);
  let done = recordMistake({}, item, true, '2026-12-20');
  done = recordMistake(done, item, true, '2026-12-20');
  assert.deepEqual(collect([sub()], [lesson()], { done }).map((i) => i.days), [['2026-12-20']]);
  done = recordMistake(done, item, true, '2026-12-21');
  assert.deepEqual(collect([sub()], [lesson()], { done }), []);
});

test('a wrong answer clears the recorded days, and a newer attempt starts again', () => {
  const [item] = collect([sub()], [lesson()]);
  let done = recordMistake({}, item, true, '2026-12-20');
  done = recordMistake(done, item, false, '2026-12-21');
  done = recordMistake(done, item, true, '2026-12-22');
  assert.deepEqual(collect([sub()], [lesson()], { done })[0].days, ['2026-12-22']);
  done = recordMistake(done, item, true, '2026-12-23');
  assert.deepEqual(collect([sub({ durationMs: 4000 })], [lesson()], { done })[0].days, []);
});

test('a result screen counts what this piece of work still has to redo', () => {
  assert.deepEqual(wrongToRedo(sub(), lesson()), { questions: 1, sentences: 0 });
  const [item] = collect([sub()], [lesson()]);
  assert.equal(wrongToRedo(sub(), lesson(), { done: recordMistake({}, item, true, '2026-12-20'), day: '2026-12-20' }).questions, 0);
  const typed = (studentText, accuracy) => ({ sentenceId: 1, studentText, accuracy, errors: [], replayCount: 0 });
  const dictation = lesson({ type: 'dictation', questions: [] });
  assert.equal(wrongToRedo(sub({ dictationResults: [typed('He go', 50), typed('ok', 100), typed('', 0)] }), dictation).sentences, 1);
});

test('mistakes beyond the first round stay reachable once the first ones are done today', () => {
  const questions = Array.from({ length: 25 }, (_, i) => q(i + 1));
  const work = sub({ quizAnswers: questions.map((x) => wrong(x.id)) });
  const lessons = [lesson({ questions })];
  const first = dueMistakes([work], lessons, { day: '2026-12-20' });
  assert.equal(first.length, 20);
  const done = first.reduce((log, item) => recordMistake(log, item, true, '2026-12-20'), {});
  assert.deepEqual(dueMistakes([work], lessons, { done, day: '2026-12-20' }).map((m) => m.question.id), [21, 22, 23, 24, 25]);
});
