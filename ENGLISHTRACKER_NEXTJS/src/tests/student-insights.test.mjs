import assert from 'node:assert/strict';
import test from 'node:test';
import {
  engagement, studentSubmissions, completionRate, scoreByDay, skillAverages, minutesPerWeek,
  vsClass, buildStudentAlerts, studentHref, studentReasons,
} from '../lib/student-insights.ts';

const toDay = (iso) => iso.slice(0, 10);
const who = { id: 's1', name: 'An' };
const at = (day) => `${day}T05:00:00.000Z`;
const sub = (o) => ({ id: 'x', assignmentId: 'a1', assignmentTitle: 'T', studentName: 'An', score: 80, durationMs: 60000, isTeacherSynced: false, submittedAt: at('2026-12-18'), ...o });
const lesson = (id, day, o = {}) => ({ id, title: id, type: 'dictation', createdAt: at(day), ...o });

test('engagement counts 14-day window and streak', () => {
  const e = engagement(['2026-12-01', '2026-12-17', '2026-12-18', '2026-12-19'], '2026-12-19');
  assert.equal(e.activeIn14, 3);
  assert.equal(e.streak, 3);
  assert.equal(e.lastActive, '2026-12-19');
  assert.equal(e.grid.length, 30);
  assert.equal(e.grid.at(-1).day, '2026-12-19');
  assert.equal(e.grid.at(-1).active, true);
});

test('streak may end yesterday', () => {
  assert.equal(engagement(['2026-12-17', '2026-12-18'], '2026-12-19').streak, 2);
});

test('engagement of no days is zeros and null lastActive', () => {
  const e = engagement([], '2026-12-19');
  assert.deepEqual([e.activeIn14, e.streak, e.lastActive], [0, 0, null]);
});

test('studentSubmissions prefers id over name', () => {
  const rows = [{ studentId: 's1', studentName: 'An' }, { studentId: 's2', studentName: 'An' }, { studentName: 'An' }, { studentName: 'Bo' }];
  assert.deepEqual(studentSubmissions(rows, who), [rows[0], rows[2]]);
});

const base = { who, today: '2026-12-19', toDay, joinedAt: '2026-12-10T05:00:00.000Z' };

test('completionRate ignores old lessons never granted', () => {
  const assignments = [lesson('old', '2026-12-01'), lesson('new1', '2026-12-12'), lesson('new2', '2026-12-15')];
  const r = completionRate({ ...base, assignments, submissions: [sub({ assignmentId: 'new1' })], grantedIds: [] });
  assert.deepEqual([r.done, r.given, r.rate], [1, 2, 0.5]);
});

test('completionRate includes granted old lessons', () => {
  const assignments = [lesson('old', '2026-12-01'), lesson('new1', '2026-12-12')];
  const r = completionRate({ ...base, assignments, submissions: [sub({ assignmentId: 'old' })], grantedIds: ['old'] });
  assert.deepEqual([r.done, r.given], [1, 2]);
});

test('completionRate is null with nothing given', () => {
  const r = completionRate({ ...base, assignments: [lesson('h', '2026-12-12', { isHidden: true }), lesson('r', '2026-12-12', { type: 'repetition' })], submissions: [], grantedIds: [] });
  assert.deepEqual([r.given, r.rate], [0, null]);
});

test('scoreByDay skips teacher-synced and zero-duration rows', () => {
  const subs = [sub({ score: 60 }), sub({ score: 100 }), sub({ score: 10, isTeacherSynced: true }), sub({ score: 0, durationMs: 0 })];
  assert.deepEqual(scoreByDay(subs, ['2026-12-17', '2026-12-18'], toDay), [
    { day: '2026-12-17', score: null }, { day: '2026-12-18', score: 80 }]);
});

test('skillAverages folds Repetition into Vocab', () => {
  const assignments = [lesson('v', '2026-12-10', { skill: 'Vocab' }), lesson('r', '2026-12-10', { skill: 'Repetition' }), lesson('g', '2026-12-10', { skill: 'Grammar' })];
  const subs = [sub({ assignmentId: 'v', score: 90 }), sub({ assignmentId: 'r', score: 70 }), sub({ assignmentId: 'g', score: 50 })];
  assert.deepEqual(skillAverages(subs, assignments), [{ skill: 'Vocab', avg: 80, count: 2 }, { skill: 'Grammar', avg: 50, count: 1 }]);
});

test('minutesPerWeek sums real minutes per week', () => {
  const subs = [sub({ durationMs: 120000 }), sub({ durationMs: 60000, submittedAt: at('2026-12-10') })];
  assert.deepEqual(minutesPerWeek(subs, ['2026-12-07', '2026-12-14'], toDay), [
    { week: '2026-12-07', minutes: 1 }, { week: '2026-12-14', minutes: 2 }]);
});

test('vsClass is null without other students', () => {
  const mine = [sub({})];
  assert.deepEqual(vsClass(mine, mine, who), { scoreDelta: null, timeDeltaPct: null });
});

test('vsClass compares with the other students', () => {
  const mine = [sub({ score: 90, durationMs: 120000, studentId: 's1' })];
  const others = [sub({ score: 70, durationMs: 60000, studentId: 's2', studentName: 'Bo' })];
  assert.deepEqual(vsClass(mine, [...mine, ...others], who), { scoreDelta: 20, timeDeltaPct: 100 });
});

test('buildStudentAlerts adds overdue only at threshold', () => {
  assert.deepEqual(buildStudentAlerts({ reasons: ['Vắng 3 ngày'], overdue: 9 }), ['Vắng 3 ngày']);
  assert.deepEqual(buildStudentAlerts({ reasons: [], overdue: 10 }), ['Quá hạn ôn 10 thẻ']);
});

test('studentHref is null for unknown names', () => {
  assert.equal(studentHref('An', [who]), '/teacher/students/s1');
  assert.equal(studentHref('Zed', [who]), null);
});

const reasonsBase = { who, today: '2026-12-19', toDay, submissions: [], grantedIds: [] };

test('a catch-up student who finished old lessons today is not flagged absent or in debt', () => {
  const assignments = [lesson('old1', '2026-12-09'), lesson('old2', '2026-12-09')];
  const r = studentReasons({ ...reasonsBase, assignments, joinedAt: at('2026-12-16'), activeDays: ['2026-12-19'], grantedIds: ['old1', 'old2'] });
  assert.deepEqual(r, []);
});

test('studentReasons flags absence from the real active days', () => {
  const r = studentReasons({ ...reasonsBase, assignments: [], joinedAt: at('2026-12-01'), activeDays: ['2026-12-16'] });
  assert.deepEqual(r, ['Vắng 3 ngày']);
});

test('studentReasons counts only own unfinished lessons since the join day as debt', () => {
  const assignments = [lesson('before', '2026-12-05'), lesson('a', '2026-12-12'), lesson('b', '2026-12-13'), lesson('c', '2026-12-14')];
  const r = studentReasons({ ...reasonsBase, assignments, joinedAt: at('2026-12-10'), activeDays: ['2026-12-19'],
    submissions: [sub({ assignmentId: 'c' })] });
  assert.deepEqual(r, ['Nợ 2 bài']);
});

test('studentReasons flags a student with no activity in the window, but not one who just joined', () => {
  const assignments = [lesson('a', '2026-12-12')];
  assert.deepEqual(studentReasons({ ...reasonsBase, assignments, joinedAt: at('2026-12-01'), activeDays: [] }),
    ['Chưa học trong 30 ngày qua']);
  assert.deepEqual(studentReasons({ ...reasonsBase, assignments, joinedAt: at('2026-12-19'), activeDays: [] }), []);
});

test('scoreByDay and minutesPerWeek follow the day the student really did the work (completedAt), not the lesson day', async () => {
  const { scoreByDay, minutesPerWeek } = await import('../lib/student-insights.ts');
  const toDay = (iso) => iso.slice(0, 10);
  const sub = { score: 80, durationMs: 120000, isTeacherSynced: false, submittedAt: '2026-12-10T16:59:00Z', completedAt: '2026-12-21T03:00:00Z' };
  const byDay = scoreByDay([sub], ['2026-12-10', '2026-12-21'], toDay);
  assert.deepEqual(byDay.map((d) => d.score), [null, 80]);
  assert.equal(minutesPerWeek([sub], ['2026-12-21'], toDay)[0].minutes, 2);
  assert.equal(minutesPerWeek([sub], ['2026-12-07'], toDay)[0].minutes, 0);
});
