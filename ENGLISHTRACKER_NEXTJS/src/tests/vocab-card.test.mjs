import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { blankedSentence, canonicalVocabCard, filledExample, jsonBoxText, lessonsOf, renameSynonyms, toTypingCard } from '../lib/vocab-card.ts';

const NEW = {
  lesson: 49, topic: 'Hospitals', word: 'designate', phonetic: '/ˈdezɪɡneɪt/', pos: 'v',
  core_meaning: 'Chỉ định ai làm việc gì', secondary_meaning: 'chỉ rõ, đánh dấu',
  example: 'The patient ___ her son as the contact person.', answer: 'designated',
  collocation: ['designate sb as sth'], word_family: [{ word: 'designation', pos: 'n', meaning: 'sự chỉ định' }],
  synonyms: [{ word: 'appoint', note: 'trao chức vụ' }, { word: 'name', note: 'nêu tên' }],
  synonym_contrast: 'giao vai trò', trap: 'Cần một động từ.',
};

test('a new-format card keeps the fields every other screen reads and moves the rest to detail', () => {
  const card = canonicalVocabCard(NEW);
  assert.equal(card.meaning, 'Chỉ định ai làm việc gì');
  assert.deepEqual(card.synonyms, ['appoint', 'name']);
  assert.equal(card.example, NEW.example);
  assert.deepEqual(card.detail, {
    lesson: 49, topic: 'Hospitals', pos: 'v', secondary_meaning: 'chỉ rõ, đánh dấu', answer: 'designated',
    collocation: NEW.collocation, word_family: NEW.word_family,
    synonym_notes: { appoint: 'trao chức vụ', name: 'nêu tên' }, synonym_contrast: 'giao vai trò', trap: 'Cần một động từ.',
  });
});

test('canonicalising twice changes nothing', () => {
  const card = canonicalVocabCard({ ...NEW, id: 'x' });
  assert.deepEqual(canonicalVocabCard(card), card);
});

test('a new card without a required field is refused by name', () => {
  assert.throws(() => canonicalVocabCard({ ...NEW, answer: '' }), /designate.*answer/);
  assert.throws(() => canonicalVocabCard({ ...NEW, core_meaning: ' ' }), /designate.*core_meaning/);
  assert.throws(() => canonicalVocabCard({ word: 'x' }), /thiếu trường "phonetic"/);
  assert.throws(() => canonicalVocabCard({ meaning: 'x' }), /word/);
});

test('a pasted card in the old format is refused with a hint to the new one', () => {
  assert.throws(() => canonicalVocabCard({ word: 'Consume', phonetic: '/x/', meaning: 'Tiêu thụ', synonyms: ['Absorb'], example: 'It ___s.' }), /Consume.*dạng cũ/);
});

test('the typing card of a new card carries its answer, notes and family', () => {
  const card = toTypingCard(canonicalVocabCard(NEW));
  assert.equal(card.word, 'designate');
  assert.equal(card.answer, 'designated');
  assert.deepEqual(card.synonyms[0], { word: 'appoint', note: 'trao chức vụ' });
  assert.deepEqual(card.sentence, ['The patient ', ' her son as the contact person.']);
});

test('an old card: the part of speech leaves the meaning, letters stuck to the blank join the answer', () => {
  const card = toTypingCard({ id: '1', word: 'Designate', meaning: '(v) Chỉ định', synonyms: ['Appoint'], example: 'He was ___d as leader.' });
  assert.equal(card.meaning, 'Chỉ định');
  assert.equal(card.pos, 'v');
  assert.equal(card.answer, 'designated');
  assert.deepEqual(card.sentence, ['He was ', ' as leader.']);
  assert.deepEqual(card.synonyms, [{ word: 'appoint', note: '' }]);
  assert.deepEqual(card.word_family, []);
});

test('an ordinary bracket in an old meaning is not taken for a part of speech', () => {
  const card = toTypingCard({ id: '1', word: 'bank', meaning: 'Ngân hàng (nơi gửi tiền)', synonyms: [], example: '' });
  assert.equal(card.meaning, 'Ngân hàng (nơi gửi tiền)');
  assert.equal(card.pos, '');
});

test('an old sentence that spells the word out is blanked, so it does not give the answer away', () => {
  const card = toTypingCard({ id: '1', word: 'consume', meaning: 'x', synonyms: [], example: 'It consumes power.' });
  assert.deepEqual(card.sentence, ['It ', ' power.']);
  assert.equal(card.answer, 'consumes');
});

test('lessons are listed once each, in order, for the lesson filter', () => {
  const cards = [{ ...NEW }, { ...NEW, word: 'b' }, { ...NEW, word: 'c', lesson: 25, topic: 'Financial Statements' }].map(canonicalVocabCard);
  assert.deepEqual(lessonsOf(cards), [
    { lesson: 25, topic: 'Financial Statements', count: 1 }, { lesson: 49, topic: 'Hospitals', count: 2 },
  ]);
  assert.deepEqual(lessonsOf([{ word: 'x' }]), []);
});

test('the test shows a sentence that already carries its blank, and still blanks an old one', () => {
  assert.equal(blankedSentence(canonicalVocabCard(NEW)), NEW.example);
  assert.equal(blankedSentence({ word: 'consume', meaning: 'x', example: 'It consumes power.' }), 'It ___s power.');
  assert.equal(blankedSentence({ word: 'go', meaning: 'x', example: 'She went home.' }), '');
  assert.equal(blankedSentence({ word: 'go', meaning: 'x', example: '' }), '');
});

test('the learner reads the example with its blank filled in', () => {
  assert.deepEqual(filledExample(canonicalVocabCard(NEW)), ['The patient ', 'designated', ' her son as the contact person.']);
  assert.deepEqual(filledExample({ word: 'go', meaning: 'x', example: 'She went home.' }), ['She went home.', '', '']);
});

test('synonym notes follow a renamed synonym and leave with a removed one', () => {
  const card = canonicalVocabCard(NEW);
  const renamed = renameSynonyms(card, ['assign', 'name']);
  assert.deepEqual(renamed.synonyms, ['assign', 'name']);
  assert.deepEqual(renamed.detail.synonym_notes, { assign: 'trao chức vụ', name: 'nêu tên' });
  assert.equal(renamed.detail.trap, card.detail.trap);
  assert.deepEqual(renameSynonyms(card, ['name']).detail.synonym_notes, { name: 'nêu tên' });
  assert.deepEqual(renameSynonyms(card, ['pick', 'appoint', 'name']).detail.synonym_notes, card.detail.synonym_notes);
  assert.equal(renameSynonyms(card, []).detail.synonym_notes, undefined);
  assert.deepEqual(renameSynonyms({ synonyms: ['a'] }, ['b']), { synonyms: ['b'] });
});

test('the JSON box holds the cards as edited, and stays empty for an old lesson it could not take back', () => {
  const edited = { ...canonicalVocabCard({ ...NEW, id: 'x' }), meaning: 'nghĩa mới' };
  assert.deepEqual(JSON.parse(jsonBoxText([edited])).map(canonicalVocabCard), [edited]);
  assert.equal(jsonBoxText([edited, { word: 'old', meaning: 'x', synonyms: [], example: '' }]), '');
  assert.equal(jsonBoxText([]), '');
});

// The server grades with the same rule: both sides read the same cases.
const FORM_CASES = JSON.parse(readFileSync(
  new URL('../../../ENGLISHTRACKER_BACKEND/src/test/resources/accepted-form-cases.json', import.meta.url), 'utf8'));
test('the form accepted for a card matches the shared cases', () => {
  for (const { name, word, example, answer, accepted } of FORM_CASES) {
    const card = toTypingCard({ word, meaning: '', example, ...(answer ? { detail: { answer } } : {}) });
    assert.equal(card.answer.toLowerCase(), accepted, name);
  }
});
