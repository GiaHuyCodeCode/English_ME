import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { alignDictation, buildDictationHint, canonicalWords, describeErrors } from '../lib/dictation-scoring.ts';
import { answerMatches, normalizeAnswer } from '../lib/listening-questions.ts';
import { gapAnswerMatches } from '../lib/quiz-json.ts';
import { parseLessonJson } from '../lib/lesson-json.ts';
import { markPieces, scoreSpeaking } from '../lib/speaking-score.ts';
import { classifyDictationErrors, troubleWords } from '../lib/listening-errors.ts';
import { classifyAnswer } from '../lib/vocab-typing.ts';
import { blankedSentence, toTypingCard } from '../lib/vocab-card.ts';
import { vocabLessonFrom } from '../lib/vocab-from-lesson.ts';

// The server runs the same file (CjkScoringTest.java).
const cases = JSON.parse(readFileSync(new URL('../../../ENGLISHTRACKER_BACKEND/src/test/resources/cjk-word-cases.json', import.meta.url), 'utf8'));

test('each Chinese or Japanese character is one word, punctuation and width aside', () => {
  for (const c of cases.words) assert.deepEqual(canonicalWords(c.text), c.words, c.text);
  for (const c of cases.dictation) assert.equal(alignDictation(c.target, c.typed).perfect, c.perfect, JSON.stringify(c));
});

test('CJK is scored by character and shown without spaces', () => {
  const r = alignDictation('我喜欢喝茶。', '我喜喝茶了');
  assert.deepEqual([r.correct, r.total, r.extra, r.accuracy], [4, 5, 1, 67]);
  assert.deepEqual(r.ops.filter((o) => o.type !== 'correct'), [
    { type: 'missing', target: '欢', targetIndex: 2 },
    { type: 'extra', typed: '了' },
  ]);
  assert.deepEqual(describeErrors(alignDictation('你好吗', '你号码').ops), ['号 → 好', '码 → 吗']);
});

test('the hint never shows a character that was not typed right', () => {
  assert.equal(buildDictationHint('我喜欢喝茶。', 'x', 1), '*****。');
  assert.equal(buildDictationHint('我喜欢喝茶。', '我喜', 1), '我喜***。');
  assert.equal(buildDictationHint('好', '', 2), '*');
  assert.equal(buildDictationHint('コーヒーを飲みます。', 'コーヒー', 1), 'コーヒー*****。');
  assert.equal(buildDictationHint('我喜欢 Python。', '我喜欢', 1), '我喜欢P*****。');
  assert.equal(buildDictationHint('「你好」', '你好吗', 1), 'Em gõ thừa từ "吗" ở cuối câu.');
});

const gaps = JSON.parse(readFileSync(new URL('../../../ENGLISHTRACKER_BACKEND/src/test/resources/cjk-answer-cases.json', import.meta.url), 'utf8'));

test('typed answers keep their Chinese and Japanese characters', () => {
  for (const c of gaps.gap) assert.equal(gapAnswerMatches({ answer: c.answer }, c.typed), c.ok, JSON.stringify(c));
  for (const c of gaps.choice) {
    assert.equal(answerMatches({ kind: 'choice', options: [], answer: c.answer }, c.typed), c.ok, JSON.stringify(c));
  }
  assert.equal(normalizeAnswer(' 我 喜欢。 '), '我喜欢');
  assert.equal(normalizeAnswer('Đi  học!'), 'đi học');
});

const lesson = (question) => JSON.stringify({ title: 't', sentences: [{ text: '我喜欢喝茶。' }], questions: [question] });

test('an answer with nothing to compare never picks an option', () => {
  const right = (q) => parseLessonJson(lesson(q)).questions[0].answer;
  assert.equal(right({ question: '?', options: ['水', '茶'], answer: '茶' }), '茶');
  assert.equal(right({ question: '?', options: ['≤', '≥'], answer: 'B' }), '≥');
  assert.throws(() => right({ question: '?', options: ['≤', '≥'], answer: '=' }), 'a symbol alone must not match the first symbol');
  assert.throws(() => right({ question: '?', options: ['水', '茶'], answer: '？' }));
  assert.throws(() => right({ question: '?', kind: 'tfng', answer: '？' }));
});

test('shadowing in Chinese or Japanese is marked character by character', () => {
  assert.equal(scoreSpeaking('我喜欢喝茶。', '天气很好').accuracy, 0);
  assert.equal(scoreSpeaking('我喜欢喝茶。', '我喜欢喝茶').accuracy, 100);
  const r = scoreSpeaking('我喜欢喝茶。', '我喜欢喝水');
  assert.equal(r.accuracy, 80);
  assert.deepEqual(r.words.map((w) => [w.word, w.ok]), [['我', true], ['喜', true], ['欢', true], ['喝', true], ['茶。', false]]);
  assert.equal(scoreSpeaking('３時です', '3時です').accuracy, 100);

  const tokens = [['我', true], ['喜欢', true], ['喝水', true], ['。', false]].map(([text, isWord]) => ({ text, isWord }));
  assert.deepEqual(markPieces(tokens, scoreSpeaking('我喜欢喝水。', '我喜欢喝茶').words).map((t) => t.ok), [true, true, false, undefined]);
});

test('listening mistakes keep the missed character', () => {
  assert.deepEqual(troubleWords(classifyDictationErrors('我喜欢喝茶', '我喜欢喝水')).map((t) => t.word), ['茶']);
});

test('a different Chinese word is not a spelling slip', () => {
  const card = toTypingCard({ word: '学校', meaning: 'trường học' });
  assert.equal(classifyAnswer('学校。', card, []).kind, 'correct');
  assert.equal(classifyAnswer('学生', card, []).kind, 'unknown');
  assert.equal(classifyAnswer('校', card, []).kind, 'unknown');
  assert.equal(classifyAnswer('ｺｰﾋｰ', toTypingCard({ word: 'コーヒー', meaning: 'cà phê' }), []).kind, 'correct');
});

test('an example that writes the Chinese word out is blanked', () => {
  const card = { word: '喝茶', meaning: 'uống trà', example: '我喜欢喝茶。' };
  assert.deepEqual(toTypingCard(card).sentence, ['我喜欢', '。']);
  assert.equal(blankedSentence(card), '我喜欢___。');
  const lesson = vocabLessonFrom({ title: 't', vocabulary: [{ word: '喜欢', sentenceId: '1' }], sentences: [{ id: 1, text: '我喜欢喝茶。' }] });
  assert.equal(JSON.parse(lesson.json).cards[0].example, '我___喝茶。');
  assert.equal(JSON.parse(lesson.json).cards[0].answer, '喜欢');
});
