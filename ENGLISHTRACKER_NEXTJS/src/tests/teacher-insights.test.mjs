import assert from 'node:assert/strict';
import test from 'node:test';
import { buildAttentionList } from '../lib/teacher-insights.ts';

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
