import assert from 'node:assert/strict';
import test from 'node:test';
import { canonicalVocabCard, toTypingCard } from '../lib/vocab-card.ts';
import { vocabLessonFrom } from '../lib/vocab-from-lesson.ts';

const sentences = [
  { id: 's1', text: 'Coffee is two dollars.', startTime: 0 },
  { id: 's2', text: 'She picked up the candle, then we studied.', startTime: 0 },
];
const build = (vocabulary) => vocabLessonFrom({ title: 'D1', topic: 'Drinks', vocabulary, sentences });
const cardOf = (word, sentenceId, extra = {}) => JSON.parse(build([{ word, ipa: '/x/', vi: 'nghĩa', sentenceId, ...extra }]).json).cards[0];

test('the copied lesson parses once the part of speech is filled in', () => {
  const { json, blanks } = build([{ word: 'coffee', ipa: '/ˈkɔfi/', vi: 'cà phê', sentenceId: 's1' }]);
  const lesson = JSON.parse(json);
  assert.deepEqual(blanks, ['pos']);
  assert.equal(lesson.title, 'Từ vựng: D1');
  assert.throws(() => canonicalVocabCard(lesson.cards[0]), /coffee.*"pos"/);
  const card = canonicalVocabCard({ ...lesson.cards[0], pos: 'n' });
  assert.equal(card.phonetic, '/ˈkɔfi/');
  assert.equal(card.meaning, 'cà phê');
  assert.equal(card.detail.topic, 'Drinks');
  assert.deepEqual(toTypingCard(card).sentence, ['', ' is two dollars.']);
});

test('an inflected form is blanked whole and becomes the answer', () => {
  for (const [word, id, answer, example] of [
    ['dollar', 's1', 'dollars', 'Coffee is two ___.'],
    ['pick up', 's2', 'picked up', 'She ___ the candle, then we studied.'],
    ['study', 's2', 'studied', 'She picked up the candle, then we ___.'],
  ]) {
    const card = cardOf(word, id);
    assert.equal(card.answer, answer);
    assert.equal(card.example, example);
  }
});

test('a word is never cut out of a longer one', () => {
  const card = cardOf('can', 's2');
  assert.equal(card.answer, '');
  assert.equal(card.example, sentences[1].text);
});

test('every empty required field is named for the teacher', () => {
  assert.deepEqual(build([{ word: 'tea' }]).blanks, ['pos', 'phonetic', 'core_meaning', 'example', 'answer']);
  assert.deepEqual(build([{ word: 'can', ipa: '/x/', vi: 'x', sentenceId: 's2' }]).blanks, ['pos', 'answer']);
});
