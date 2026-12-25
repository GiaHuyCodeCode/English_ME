import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MultipleChoiceExercise } from '../components/exercises/MultipleChoiceExercise.tsx';
import { GRAMMAR_JSON_SAMPLE, grammarToJson, parseGrammarJson, readRules } from '../lib/grammar-json.ts';
import { collectMistakes } from '../lib/mistakes.ts';
import { orderWords, parseQuizJson, quizAnswerMatches, TOEIC_JSON_SAMPLE } from '../lib/quiz-json.ts';
import { lessonKind } from '../lib/writing-grade.ts';

const rule = { title: 'A', text: 'B' };
const question = { question: 'Q ____', options: ['a', 'b'], answer: 'a' };
const parse = (over) => parseGrammarJson(JSON.stringify({ title: 'G1', rules: [rule], questions: [question], ...over }));
const refuse = (over, message) => assert.throws(() => parse(over), message);

test('the samples are read without a warning, and editing keeps the question ids', () => {
  assert.deepEqual(parseQuizJson(TOEIC_JSON_SAMPLE).warnings, []);
  const lesson = parseGrammarJson(GRAMMAR_JSON_SAMPLE);
  assert.deepEqual(lesson.warnings, []);
  assert.deepEqual(lesson.questions.map((q) => q.kind), [undefined, 'gap', 'fix', 'order']);
  assert.deepEqual(parseGrammarJson(grammarToJson(lesson)), lesson);

  const json = JSON.parse(grammarToJson(lesson));
  json.questions.splice(0, 1);
  json.questions.unshift({ kind: 'order', answer: 'Is she at home?' });
  const edited = parseGrammarJson(JSON.stringify(json), lesson.questions).questions;
  assert.deepEqual(edited.slice(1).map((q) => q.id), [2, 3, 4]);
  assert.ok(![2, 3, 4].includes(edited[0].id));
  assert.match(edited[0].question, /câu hỏi/);
});

test('the message names the line, the rule or the question', () => {
  assert.throws(() => parseGrammarJson('{\n "title": "G1"\n "rules": []\n}'), /dòng 3/);
  assert.throws(() => parseGrammarJson('{\n "title": "G1",\n "rules": [],,\n "questions": []\n}'), /dòng 3/);
  assert.throws(() => parseGrammarJson('{\n "title": "G1",\n "a": tru\n}'), /cú pháp ở dòng [34]/);
  refuse({ title: '' }, /"title"/);
  refuse({ rules: undefined }, /"rules"/);
  refuse({ rules: [rule, { title: 'B' }] }, /Quy tắc 2 chưa có nội dung/);
  refuse({ rules: [{ ...rule, mistake: { wrong: 'x' } }] }, /Quy tắc 1: "mistake"/);
  refuse({ rules: [{ ...rule, examples: [{ vi: 'x' }] }] }, /Quy tắc 1: ví dụ 1/);
  refuse({ questions: [question, null] }, /Câu 2/);
  refuse({ questions: [question, { kind: 'fix', question: 'she has it', answer: 'She has it.' }] }, /Câu 2.*đã được tính là đúng/);
  refuse({ questions: [{ kind: 'order', answer: 'Go home.' }] }, /Câu 1.*3 từ/);
  refuse({ questions: [{ kind: 'order', answer: 'go go go' }] }, /Câu 1.*3 từ/);
  refuse({ questions: [{ kind: 'order', answer: 'I am here.', accept: ['I was here.'] }] }, /Câu 1.*I was here/);
  assert.match(parse({ questions: [{ kind: 'fix', question: 'She have seen it.', answer: "She's seen it." }] }).warnings[0], /She's/);
  assert.throws(() => parseQuizJson(JSON.stringify({ rules: [rule], questions: [question] })), /ô "Ngữ pháp"/);
});

test('shuffled words are stable, complete and never the answer', () => {
  const answers = ['Have you ever been there?', 'I am here.', 'Mai is my best friend.', 'The more you read, the more you know.'];
  for (const answer of answers) for (let id = 1; id <= 200; id++) {
    const q = { id, kind: 'order', answer };
    const words = orderWords(q);
    assert.deepEqual(orderWords(q), words);
    assert.ok(!quizAnswerMatches(q, words.join(' ')), words.join(' '));
    assert.deepEqual(words.map((w) => w.toLowerCase()).sort(), answer.toLowerCase().replace(/[.?,]/g, '').split(' ').sort());
  }
  assert.ok(orderWords({ id: 1, kind: 'order', answer: answers[0] }).includes('have'));
  assert.ok(orderWords({ id: 1, kind: 'order', answer: answers[2] }).includes('Mai'));
});

test('learners read the rules first; the review shows the answers and never the raw JSON', () => {
  const lesson = parseGrammarJson(GRAMMAR_JSON_SAMPLE);
  const show = (props) => renderToStaticMarkup(h(MultipleChoiceExercise, { questions: lesson.questions, passage: lesson.passage, onSubmit() {}, ...props }));
  const first = show();
  assert.match(first, /Cách dùng.*Làm bài tập \(4 câu\)/s);
  assert.ok(!/Câu 1|schemaVersion|has worked/.test(first));

  const result = lesson.questions.map((q) => ({ questionId: q.id, studentAnswer: 'x y', isCorrect: false }));
  const review = show({ result, hideSidebar: true });
  assert.match(review, /Quy tắc<\/button>.*Bạn trả lời:.*x y.*Đáp án đúng:.*She has seen it\./s);
  assert.ok(!/schemaVersion|Bài đọc|Làm bài tập/.test(review));

  const order = show({ questions: [lesson.questions[3]], onSubmit: undefined, onAnswer() {}, hideSidebar: true });
  assert.equal(order.match(/aria-pressed="false"/g).length, 5);
  assert.ok(!order.includes('I have never been there'));
  // A reading text is still a reading text.
  assert.equal(readRules('Tom has a shop.'), null);
  assert.match(show({ passage: 'Tom has a shop.' }), /Bài đọc.*Tom has a shop/s);
});

test('grammar lessons have their own name, and their mistakes reach the book', () => {
  const lesson = parseGrammarJson(GRAMMAR_JSON_SAMPLE);
  const assignment = { id: 'a1', type: 'multiple_choice', createdAt: '2026-12-01T00:00:00Z', ...lesson };
  assert.equal(lessonKind(assignment), 'grammar_lesson');
  assert.equal(lessonKind({ ...assignment, passage: 'Tom has a shop.' }), 'multiple_choice');
  const quizAnswers = lesson.questions.map((q) => ({ questionId: q.id, studentAnswer: q.kind === 'fix' ? "She's seen it" : 'x', isCorrect: false, correctAnswer: q.answer, explanation: q.explanation }));
  const items = collectMistakes([{ id: 's1', assignmentId: 'a1', durationMs: 5, submittedAt: '2026-12-10T00:00:00Z', quizAnswers }], [assignment]);
  assert.deepEqual(items.map((i) => i.question.kind), [undefined, 'gap', 'order']);
});

test('editing keeps both examples of the same sentence and the blank line between paragraphs', () => {
  const rules = [{ title: 'Cách dùng', text: 'Một.\n\nHai.', examples: [{ en: 'I can.', vi: 'Tôi có thể.' }, { en: 'I can.', vi: 'Tôi làm được.' }] }];
  const passage = JSON.stringify({ schemaVersion: 1, rules });
  const again = parseGrammarJson(grammarToJson({ title: 'G', passage, questions: parseGrammarJson(GRAMMAR_JSON_SAMPLE).questions }));
  assert.deepEqual(JSON.parse(again.passage).rules, rules);
});

test('shuffled words do not give away where the sentence starts', () => {
  const words = orderWords({ id: 1, kind: 'order', answer: 'Yesterday, I went home.' });
  assert.deepEqual([...words].sort(), ['I', 'home', 'went', 'yesterday']);
});
