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
    students: [{ id: 'S1', name: 'Mới', color: '#fff', avatar: 'M', createdAt: at(joinedDaysAgo), srsMode }],
    assignments,
    submissions: [],
    dailyTracking: [],
    vocabulary: [],
    vocabProgress,
    badges: [],
    ghostPace: { catchupMaxAssignments: 3, catchupMaxWords: 24 },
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
  assert.deepEqual(load({ assignments: lessons, catchupOpen: open, vocabProgress: learned }).all, ['personal-sr:today', 'rep-old', 'today']);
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

test('a lesson without a creation date, or a student without a join date, is never hidden by the join rule', () => {
  const noDate = [{ id: 'nodate', title: 'x', type: 'dictation', isHidden: false, vocabCards: [] }];
  assert.deepEqual(load({ assignments: noDate }).all, ['nodate']);
});

test('a future-dated or hidden lesson never reaches the board', () => {
  const list = [lesson('future', 'dictation', -2), lesson('hid', 'dictation', 0, { isHidden: true }), lesson('ok', 'dictation', 0)];
  assert.deepEqual(load({ assignments: list }).all, ['ok']);
});

test('an old lesson the new student already finished is not "pending" and stays in the done list', () => {
  syncAllFromCloud({
    students: [{ id: 'S1', name: 'Mới', color: '#fff', avatar: 'M', createdAt: at(0), srsMode: 'personal' }],
    assignments: [lesson('old', 'dictation', 9), lesson('today', 'dictation', 0)],
    submissions: [{ id: 'sub1', assignmentId: 'old', assignmentTitle: 'old', assignmentType: 'dictation', studentId: 'S1', studentName: 'Mới', score: 90, durationMs: 60000, submittedAt: at(9) }],
    dailyTracking: [], vocabulary: [], vocabProgress: [], badges: [],
    ghostPace: {}, catchup: { open: [{ assignmentId: 'old', type: 'dictation', grantedOn: '', originalDate: '' }], remaining: 0 },
  });
  const s = readLobbySchedule('Mới', 'S1');
  assert.deepEqual(s.pendingAll.map((a) => a.id), ['today']);
  assert.deepEqual(s.done.map((a) => a.id), ['old']);
});

test('a review deck whose word is only at stage 0 (never learned) stays off the board even when its date is due', () => {
  const stage0 = [{ studentName: 'Mới', wordId: 'c1', word: 'apple', stage: 0, interval: 0, repetitions: 0, lastReviewed: '', nextReviewDate: at(0) }];
  assert.deepEqual(load({ assignments: lessons, vocabProgress: stage0 }).all, ['today']);
});

test('a learned word that is not due until tomorrow keeps its review deck off today\'s board', () => {
  const later = [{ studentName: 'Mới', wordId: 'c1', word: 'apple', stage: 1, interval: 1, repetitions: 1, lastReviewed: at(0), nextReviewDate: at(-1) }];
  assert.deepEqual(load({ assignments: lessons, vocabProgress: later }).all, ['today']);
});

test('personal mode: the class daily-review decks never show, even when the student learned and is due on their words (no 3x the same review)', () => {
  const decks = [
    lesson('daily-review-2026-12-07', 'repetition', 15, { vocabCards: [{ id: 'c1', word: 'apple' }] }),
    lesson('daily-review-2026-12-09', 'repetition', 13, { vocabCards: [{ id: 'c1', word: 'apple' }] }),
    lesson('daily-review-2026-12-16', 'repetition', 6, { vocabCards: [{ id: 'c1', word: 'apple' }] }),
  ];
  const learned = [{ studentName: 'Mới', wordId: 'c1', word: 'apple', stage: 1, interval: 1, repetitions: 1, lastReviewed: at(1), nextReviewDate: at(0) }];
  assert.deepEqual(load({ srsMode: 'personal', assignments: decks, vocabProgress: learned }).all, ['personal-sr:today'], 'only the student\'s own single review, not three class decks');
  assert.equal(load({ srsMode: 'class', assignments: decks, vocabProgress: learned }).all.length, 3);
});

test('22/12 scenario: the student did V27-28 yesterday; today the board has one new vocabulary catch-up and one "SR lần 1 · V27-28"', () => {
  const v2728 = lesson('v27-28', 'vocabulary', 15, { title: 'V27-28', vocabCards: [{ id: 'c27', word: 'alpha' }, { id: 'c28', word: 'beta' }] });
  const decks = ['07', '09', '16'].map((d) => lesson(`daily-review-2026-12-${d}`, 'repetition', 6, { vocabCards: [{ id: 'c27', word: 'alpha' }] }));
  const progress = ['c27:alpha', 'c28:beta'].map((x) => {
    const [wordId, word] = x.split(':');
    return { studentName: 'Mới', wordId, word, stage: 1, interval: 1, repetitions: 1, lastReviewed: at(1), nextReviewDate: at(0) };
  });
  const open = [{ assignmentId: 'v-next', type: 'vocabulary', grantedOn: '', originalDate: '' }];
  const got = load({
    srsMode: 'personal', joinedDaysAgo: 3, catchupOpen: open, vocabProgress: progress,
    assignments: [v2728, lesson('v-next', 'vocabulary', 14, { title: 'V29-30' }), ...decks],
  });
  assert.deepEqual(got.all, ['personal-sr:v27-28', 'v-next']);
});

test('the personal review card opens the student\'s own due-words review and is titled by stage', async () => {
  const { personalReviewMissions } = await import('../lib/lobby-schedule.ts');
  const { getQuestHref } = await import('../lib/quest-map.ts');
  const [card] = personalReviewMissions('Mới');
  assert.equal(card.title, 'SR lần 1 · V27-28');
  assert.equal(getQuestHref(card), '/student/vocabulary');
  assert.equal(card.vocabCards.length, 2);
});

test('OLD student, personal mode: ten lessons all finished long ago must not come back as ten review cards', () => {
  const vocabLessons = Array.from({ length: 10 }, (_, i) =>
    lesson(`V${i}`, 'vocabulary', 60 - i * 5, { title: `V${i}`, vocabCards: [{ id: `c${i}`, word: `w${i}` }] }));
  const progress = vocabLessons.map((l, i) => ({
    studentName: 'Mới', wordId: `c${i}`, word: `w${i}`, stage: 3, interval: 7, repetitions: 3, lastReviewed: at(20), nextReviewDate: at(10 - i),
  }));
  syncAllFromCloud({
    students: [{ id: 'S1', name: 'Mới', color: '#fff', avatar: 'M', createdAt: at(90), srsMode: 'personal' }],
    assignments: vocabLessons,
    submissions: vocabLessons.map((l, i) => ({ id: `s${i}`, assignmentId: l.id, assignmentTitle: l.title, assignmentType: 'vocabulary', studentId: 'S1', studentName: 'Mới', score: 90, durationMs: 60000, submittedAt: l.createdAt })),
    dailyTracking: [], vocabulary: [], vocabProgress: progress, badges: [],
    ghostPace: {}, catchup: { open: [], remaining: 0 },
  });
  const s = readLobbySchedule('Mới', 'S1');
  assert.equal(s.pendingAll.length, 1);
  assert.match(s.pendingAll[0].title, /10 từ cần ôn/);
});

test('personal mode: A and B missed yesterday join C and D today in ONE full review (4 lessons of 24 words = 96)', () => {
  const due = { A: 1, B: 1, C: 0, D: 0 };
  const words = (l) => Array.from({ length: 24 }, (_, i) => ({ id: `${l}${i}`, word: `${l}w${i}` }));
  load({
    joinedDaysAgo: 0,
    assignments: Object.keys(due).map((l) => lesson(l, 'vocabulary', due[l] + 1, { vocabCards: words(l) })),
    vocabProgress: Object.keys(due).flatMap((l) => words(l).map((w) => ({
      studentName: 'Mới', wordId: w.id, word: w.word, stage: 1, interval: 1, repetitions: 1, lastReviewed: at(due[l] + 1), nextReviewDate: at(due[l]),
    }))),
  });
  const reviews = readLobbySchedule('Mới', 'S1').pendingAll.filter((a) => a.type === 'repetition');
  assert.equal(reviews.length, 1);
  assert.equal(reviews[0].vocabCards.length, 96);
  assert.deepEqual([...new Set(reviews[0].vocabCards.map((c) => c.word[0]))].sort(), ['A', 'B', 'C', 'D']);
});

test('OLD student (class mode, chosen per student): keeps the class daily-review decks and every lesson, no personal card, even though the class has a personal student', () => {
  const decks = ['07', '09'].map((d) => lesson(`daily-review-2026-12-${d}`, 'repetition', 6, { vocabCards: [{ id: 'c1', word: 'apple' }] }));
  const learned = [{ studentName: 'Cũ', wordId: 'c1', word: 'apple', stage: 2, interval: 3, repetitions: 2, lastReviewed: at(3), nextReviewDate: at(0) }];
  syncAllFromCloud({
    students: [
      { id: 'OLD', name: 'Cũ', color: '#fff', avatar: 'C', createdAt: at(120), srsMode: 'class' },
      { id: 'NEW', name: 'Mới', color: '#fff', avatar: 'M', createdAt: at(1), srsMode: 'personal' },
    ],
    assignments: [lesson('old-dictation', 'dictation', 40), lesson('today', 'dictation', 0), ...decks],
    submissions: [], dailyTracking: [], vocabulary: [], vocabProgress: learned, badges: [],
    ghostPace: {}, catchup: { open: [], remaining: 0 },
  });
  const old = readLobbySchedule('Cũ', 'OLD');
  assert.deepEqual(old.pendingAll.map((a) => a.id).sort(), ['daily-review-2026-12-07', 'daily-review-2026-12-09', 'old-dictation', 'today']);
  const fresh = readLobbySchedule('Mới', 'NEW');
  assert.ok(!fresh.pendingAll.some((a) => a.id.startsWith('daily-review-') || a.id === 'old-dictation'));
});

test('the offline guest has no submissions, so no lesson is called undone', () => {
  load({ srsMode: 'class', assignments: lessons });
  const s = readLobbySchedule('Học viên offline', 'offline-guest');
  assert.deepEqual([s.pendingAll.length, s.pending.length], [0, 0]);
  assert.ok(s.visible.length > 0, 'the lessons are still there to practise');
});

test('next mission order: draft, then due review, then overdue lessons (oldest due first), then the newest', async () => {
  const { orderMissions } = await import('../lib/lobby-schedule.ts');
  const m = (id, type, extra = {}) => ({ id, title: id, type, createdAt: '2026-12-01', ...extra });
  const pending = [ // as the board lists them: newest first, the personal review last
    m('newest', 'vocabulary'),
    m('due-today', 'grammar', { dueDate: '2026-12-26' }),
    m('late-b', 'dictation', { dueDate: '2026-12-20' }),
    m('late-a', 'vocabulary', { dueDate: '2026-12-10' }),
    m('draft', 'quiz'),
    m('personal-sr:today', 'repetition'),
  ];
  const ids = (drafts) => orderMissions(pending, new Set(drafts), '2026-12-26').map((a) => a.id);
  assert.deepEqual(ids(['draft']), ['draft', 'personal-sr:today', 'late-a', 'late-b', 'newest', 'due-today']);
  assert.deepEqual(ids([]).slice(0, 3), ['personal-sr:today', 'late-a', 'late-b']);
  assert.equal(pending[0].id, 'newest', 'the input list is not reordered');
});

test('practice has its own SR list: the due personal card first, then only SR decks really handed in', () => {
  const deck = (id, daysAgo) => lesson(id, 'repetition', daysAgo, { vocabCards: [{ id: 'c1', word: 'apple' }] });
  const sub = (assignmentId, assignmentType, durationMs) => ({
    id: `s-${assignmentId}`, assignmentId, assignmentType, studentId: 'S1', studentName: 'Mới', score: 80, durationMs, submittedAt: at(0),
  });
  syncAllFromCloud({
    students: [{ id: 'S1', name: 'Mới', color: '#fff', avatar: 'M', createdAt: at(30), srsMode: 'personal' }],
    assignments: [lesson('voc', 'vocabulary', 5), deck('rep-done-old', 4), deck('rep-done-new', 2), deck('rep-untimed', 3),
      deck('rep-never', 1), deck('daily-review-2026-12-01', 6)],
    submissions: [sub('voc', 'vocabulary', 900), sub('rep-done-old', 'repetition', 900), sub('rep-done-new', 'repetition', 900),
      sub('rep-untimed', 'repetition', 0), sub('daily-review-2026-12-01', 'repetition', 900)],
    dailyTracking: [], vocabulary: [], badges: [], ghostPace: {}, catchup: { open: [], remaining: 0 },
    vocabProgress: [{ studentName: 'Mới', wordId: 'c1', word: 'apple', stage: 1, interval: 1, repetitions: 1, lastReviewed: at(1), nextReviewDate: at(0) }],
  });
  const s = readLobbySchedule('Mới', 'S1');
  assert.deepEqual(s.srPractice.map((a) => a.id), ['personal-sr:today', 'rep-done-new', 'rep-done-old']);
  assert.deepEqual(s.done.map((a) => a.id), ['voc']);
});
