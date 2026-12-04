import assert from 'node:assert/strict';
import test from 'node:test';
import { visibleLibraryCards, summarizeVocabProgress } from '../lib/vocab-library.ts';

const now = new Date('2026-12-04T11:00:00+07:00');
const card = (id, word, createdAt) => ({ id, word, meaning: '', example: '', synonyms: [], createdAt });
const find = (list, c) => list.find((p) => p.wordId === c.id);

test('library total leaves out future words and words only in hidden or unopened assignments', () => {
  const cards = [card('1', 'open'), card('2', 'hidden'), card('3', 'future'), card('4', 'later', '2026-12-09T08:00:00+07:00'), card('5', 'shared')];
  const assignments = [
    { id: 'a', createdAt: '2026-12-01T08:00:00+07:00', vocabCards: [cards[0], cards[4]] },
    { id: 'b', isHidden: true, createdAt: '2026-12-01T08:00:00+07:00', vocabCards: [cards[1], cards[4]] },
    { id: 'c', createdAt: '2026-12-10T08:00:00+07:00', vocabCards: [cards[2]] },
  ];
  assert.deepEqual(visibleLibraryCards(cards, assignments, now).map((c) => c.word), ['open', 'shared']);
});

test('a never-studied word is not due even when the server seeded a review date for it', () => {
  const cards = [card('1', 'a'), card('2', 'b'), card('3', 'c'), card('4', 'd')];
  const progress = [
    { wordId: '1', stage: 0, nextReviewDate: '2026-12-01T00:00:00Z' },
    { wordId: '2', stage: 2, nextReviewDate: '2026-12-01T00:00:00Z', lastReviewed: '2026-11-28T00:00:00Z' },
    { wordId: '3', stage: 5, nextReviewDate: '2026-12-30T00:00:00Z', lastReviewed: '2026-12-02T00:00:00Z' },
  ];
  const s = summarizeVocabProgress(cards, progress, find, now);
  assert.equal(s.learned, 2);
  assert.equal(s.due, 1);
  assert.deepEqual(s.stageCounts, [2, 0, 1, 0, 0, 1]);
  assert.equal(s.lastReviewed, '2026-12-02T00:00:00Z');
});
