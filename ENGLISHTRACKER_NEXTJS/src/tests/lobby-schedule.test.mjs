import assert from 'node:assert/strict';
import test from 'node:test';
import { syncAllFromCloud } from '../lib/local-store.ts';
import { readLobbySchedule } from '../lib/lobby-schedule.ts';

const DAY = 86_400_000;
const at = (daysAgo) => new Date(Date.now() - daysAgo * DAY).toISOString();
const lesson = (id, type, daysAgo, extra = {}) => ({
  id, title: id, type, skill: 'Vocab', createdAt: at(daysAgo), isHidden: false, vocabCards: [], ...extra,
});

function load({ srsMode = 'personal', joinedDaysAgo = 0, assignments, catchupOpen = [], vocabProgress = [] }) {
  syncAllFromCloud({
    students: [{ id: 'S1', name: 'Mới', color: '#fff', avatar: 'M', createdAt: at(joinedDaysAgo) }],
    assignments,
    submissions: [],
    dailyTracking: [],
    vocabulary: [],
    vocabProgress,
    badges: [],
    ghostPace: { srsMode, catchupMaxAssignments: 3, catchupMaxWords: 24 },
    catchup: { open: catchupOpen, remaining: catchupOpen.length },
  });
  const s = readLobbySchedule('Mới', 'S1');
  return { all: s.pendingAll.map((a) => a.id).sort(), pending: s.pending.map((a) => a.id).sort() };
}

const lessons = [
  lesson('v-old1', 'vocabulary', 9), lesson('v-old2', 'vocabulary', 8), lesson('d-old', 'dictation', 7),
  lesson('g-old', 'grammar', 6), lesson('today', 'dictation', 0),
  lesson('rep-old', 'repetition', 1, { vocabCards: [{ id: 'c1', word: 'apple' }] }),
];

test('new student (personal mode): only today\'s lessons plus the open catch-up lessons are on the board', () => {
  const open = [{ assignmentId: 'v-old1', type: 'vocabulary', grantedOn: '', originalDate: '' }];
  const got = load({ assignments: lessons, catchupOpen: open });
  assert.deepEqual(got.all, ['today', 'v-old1']);
  assert.deepEqual(got.pending, ['today', 'v-old1']);
});

test('new student: a review deck of words they never learned stays off the board; a learned, due word brings it back', () => {
  const open = [];
  assert.deepEqual(load({ assignments: lessons, catchupOpen: open }).all, ['today']);
  const learned = [{ studentName: 'Mới', wordId: 'c1', word: 'apple', stage: 1, interval: 1, repetitions: 1, lastReviewed: at(1), nextReviewDate: at(0) }];
  assert.deepEqual(load({ assignments: lessons, catchupOpen: open, vocabProgress: learned }).all, ['rep-old', 'today']);
});

test('teacher moves a vocabulary lesson to yesterday: the new student still sees only today\'s lessons and the one catch-up', () => {
  const moved = lessons.concat(lesson('A', 'vocabulary', 1));
  const open = [{ assignmentId: 'v-old1', type: 'vocabulary', grantedOn: '', originalDate: '' }];
  assert.deepEqual(load({ assignments: moved, catchupOpen: open }).all, ['today', 'v-old1']);
});

test('a student who joined yesterday owes the lessons given since yesterday, not older ones', () => {
  const moved = lessons.concat(lesson('A', 'vocabulary', 1));
  assert.deepEqual(load({ assignments: moved, joinedDaysAgo: 1 }).all, ['A', 'today']);
});

test('class mode keeps every given lesson on the board', () => {
  assert.deepEqual(load({ srsMode: 'class', assignments: lessons }).all,
    ['d-old', 'g-old', 'today', 'v-old1', 'v-old2']);
});
