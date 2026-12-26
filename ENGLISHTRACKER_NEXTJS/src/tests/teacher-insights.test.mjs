import assert from 'node:assert/strict';
import test from 'node:test';
import { buildAttentionList, buildDailyProgress } from '../lib/teacher-insights.ts';

const toDay = (iso) => iso.slice(0, 10);
const a = (id, createdAt, extra = {}) => ({ id, title: `Bài ${id}`, type: 'vocabulary', createdAt, ...extra });
const s = (studentName, assignmentId, submittedAt, extra = {}) => ({
  studentName, assignmentId, submittedAt, durationMs: 30_000, isTeacherSynced: false, ...extra,
});

test('flags students absent 2+ days or owing 2+ assignments, and ignores fake work', () => {
  const rows = buildAttentionList({
    day: '2026-12-14',
    toDay,
    studentNames: ['An', 'Binh', 'Chi', 'Dung'],
    assignments: [
      a('1', '2026-12-10T08:00:00'),
      a('2', '2026-12-11T08:00:00'),
      a('3', '2026-12-13T08:00:00', { dueDate: '2026-12-20T08:00:00' }), // not due yet: no debt
      a('4', '2026-12-14T08:00:00'), // given today: no debt yet
      a('h', '2026-12-10T08:00:00', { isHidden: true }),
    ],
    submissions: [
      s('An', '1', '2026-12-14T09:00:00'), s('An', '2', '2026-12-14T09:10:00'),     // fine
      s('Binh', '1', '2026-12-12T09:00:00'),                                         // 2 days absent, owes 1
      s('Chi', '1', '2026-12-14T09:00:00'),                                         // active, owes 1: not flagged
    ],
  });
  const byName = Object.fromEntries(rows.map((r) => [r.name, r]));
  assert.deepEqual(rows.map((r) => r.name).sort(), ['Binh', 'Dung']);
  assert.deepEqual(byName.Binh.reasons, ['Vắng 2 ngày']);
  assert.equal(byName.Dung.debtCount, 2);
  assert.deepEqual(byName.Dung.reasons, ['Chưa nộp bài nào', 'Nợ 2 bài']);
});

test('assignments marked done (teacher-synced, zero duration, or matched by title) are not debt', () => {
  const rows = buildAttentionList({
    day: '2026-12-14',
    toDay,
    studentNames: ['An', 'Binh'],
    assignments: [a('1', '2026-12-10T08:00:00'), a('2', '2026-12-11T08:00:00'), a('3', '2026-12-12T08:00:00')],
    submissions: [
      s('An', '1', '2026-12-14T09:00:00', { isTeacherSynced: true }),
      s('An', '2', '2026-12-14T09:00:00', { durationMs: 0 }),
      s('An', 'other-id', '2026-12-14T09:00:00', { assignmentTitle: 'Bài 3' }),
      s('Binh', '1', '2026-12-14T09:00:00'), s('Binh', '2', '2026-12-14T09:00:00'), s('Binh', '3', '2026-12-14T09:00:00'),
    ],
  });
  assert.deepEqual(rows, []);
});

test('a student who just joined is not flagged for lessons given before joining or for not having submitted yet', () => {
  const assignments = [a('1', '2026-12-10T08:00:00'), a('2', '2026-12-11T08:00:00'), a('3', '2026-12-14T08:00:00')];
  const run = (day, joinedAt) => buildAttentionList({
    day, toDay, studentNames: ['Moi'], assignments, submissions: [], personalMode: true, joinedAt: { Moi: joinedAt },
  });
  // Joined today: nothing owed from before, no time to be absent.
  assert.deepEqual(run('2026-12-14', '2026-12-14T07:00:00'), []);
  // Joined 3 days ago, never submitted, owes the lesson given after joining (due passed): flagged only for that.
  const rows = run('2026-12-17', '2026-12-14T07:00:00');
  assert.deepEqual(rows.map((r) => [r.name, r.debtCount, r.reasons]), [['Moi', 1, ['Chưa nộp bài nào']]]);
});

const progressInput = {
  day: '2026-12-22',
  toDay,
  studentNames: ['Cu', 'Moi', 'Muon'],
  joinedAt: { Moi: '2026-12-20T08:00:00', Muon: '2026-12-23T08:00:00' },
  assignments: [a('old', '2026-12-05T08:00:00'), a('today', '2026-12-22T08:00:00')],
};

test('a catch-up lesson counts as work on the day the student did it, next to the lesson of the day', () => {
  const rows = buildDailyProgress({
    ...progressInput,
    submissions: [
      s('Cu', 'today', '2026-12-22T09:00:00'),
      s('Moi', 'old', '2026-12-22T09:00:00', { completedAt: '2026-12-22T09:00:00' }),
      s('Muon', 'old', '2026-12-05T23:59:00', { completedAt: '2026-12-22T10:00:00' }), // filed on its creation day
    ],
  });
  assert.deepEqual(Object.fromEntries(rows.map((r) => [r.name, [r.done, r.target, r.catchup]])), {
    Cu: [1, 1, 0],
    Moi: [1, 2, 1], // the catch-up is done, the lesson of the day is still owed
    Muon: [1, 1, 1],
  });
});

test('a catch-up lesson is counted once: not on its creation day, not on other days', () => {
  const submissions = [s('Moi', 'old', '2026-12-22T09:00:00', { completedAt: '2026-12-22T09:00:00' })];
  for (const day of ['2026-12-05', '2026-12-21', '2026-12-23']) {
    const row = buildDailyProgress({ ...progressInput, day, submissions }).find((r) => r.name === 'Moi');
    assert.deepEqual([row.done, row.catchup], [0, 0], day);
  }
});

test('daily progress: a late class lesson counts on the day it was given; synced and zero-time rows never count', () => {
  const rows = buildDailyProgress({
    ...progressInput,
    submissions: [
      s('Moi', 'today', '2026-12-22T23:59:00', { completedAt: '2026-12-24T09:00:00' }),
      s('Cu', 'today', '2026-12-22T09:00:00', { isTeacherSynced: true }),
      s('Muon', 'old', '2026-12-22T09:00:00', { durationMs: 0 }),
    ],
  });
  assert.deepEqual(Object.fromEntries(rows.map((r) => [r.name, r.done])), { Cu: 0, Moi: 1, Muon: 0 });
});

test('daily progress: a personal-path SR review counts once on the day it was done', () => {
  const rows = buildDailyProgress({
    ...progressInput,
    submissions: [s('Moi', 'today', '2026-12-22T09:00:00')],
    reviewRuns: [
      { studentName: 'Moi', completedAt: '2026-12-22T10:00:00' },
      { studentName: 'Moi', completedAt: '2026-12-22T11:00:00' }, // same day: one SR lesson
      { studentName: 'Muon', completedAt: '2026-12-21T10:00:00' }, // another day
      { studentName: 'Cu', completedAt: '2026-12-22T10:00:00' }, // class schedule: free review is not a lesson
    ],
  });
  assert.deepEqual(Object.fromEntries(rows.map((r) => [r.name, [r.done, r.target, r.review]])), {
    Cu: [0, 1, 0],
    Moi: [2, 2, 1],
    Muon: [0, 0, 0],
  });
});

test('daily progress: the class daily review deck is not in the target of a personal-path student', () => {
  const rows = buildDailyProgress({
    ...progressInput,
    assignments: [...progressInput.assignments, a('daily-review-2026-12-22', '2026-12-22T00:00:00', { type: 'repetition' })],
    submissions: [],
  });
  assert.deepEqual(Object.fromEntries(rows.map((r) => [r.name, r.target])), { Cu: 2, Moi: 1, Muon: 0 });
});

test('a student who only does their daily review is not absent', () => {
  const input = {
    day: '2026-12-14', toDay, studentNames: ['An'], assignments: [],
    submissions: [s('An', '1', '2026-12-09T09:00:00')],
  };
  assert.deepEqual(buildAttentionList(input).map((r) => r.reasons), [['Vắng 5 ngày']]);
  assert.deepEqual(buildAttentionList({ ...input, reviewRuns: [{ studentName: 'An', completedAt: '2026-12-13T09:00:00' }] }), []);
  // A review after the viewed day does not count for that day.
  assert.equal(buildAttentionList({ ...input, reviewRuns: [{ studentName: 'An', completedAt: '2026-12-15T09:00:00' }] }).length, 1);
  // A student with reviews only has studied, so is never "has not submitted anything".
  assert.deepEqual(buildAttentionList({
    ...input, submissions: [], assignments: [a('1', '2026-12-13T08:00:00')],
    reviewRuns: [{ studentName: 'An', completedAt: '2026-12-14T09:00:00' }],
  }), []);
});

test('a student who attends but averages below 50 over recent work is flagged', () => {
  const at = (d, score, extra) => s('An', `x${d}`, `2026-12-${d}T09:00:00`, { score, ...extra });
  const run = (submissions) => buildAttentionList({ day: '2026-12-14', toDay, studentNames: ['An'], assignments: [], submissions })
    .flatMap((r) => r.reasons);
  assert.deepEqual(run([at(12, 40), at(13, 45), at(14, 50)]), ['Điểm thấp (TB 45)']);
  assert.deepEqual(run([at(12, 50), at(13, 50), at(14, 50)]), [], '50 is not below 50');
  assert.deepEqual(run([at(13, 10), at(14, 10)]), [], 'fewer than 3 scored submissions');
  assert.deepEqual(run([at(13, 10), at(14, 10), at(12, 0, { durationMs: 0 }), at(11, 0, { isTeacherSynced: true })]), [], 'fake rows are not scores');
  // Only the 5 latest count: old bad scores do not outlive a recovery.
  assert.deepEqual(run([at('05', 0), at('06', 0), at(10, 60), at(11, 60), at(12, 60), at(13, 60), at(14, 60)]), []);
  assert.deepEqual(buildAttentionList({
    day: '2026-12-31', toDay, studentNames: ['An'], assignments: [], submissions: [at('01', 0), at('02', 0), at('03', 0)],
  }).flatMap((r) => r.reasons), ['Vắng 28 ngày'], 'scores older than the debt window are not recent');
});
