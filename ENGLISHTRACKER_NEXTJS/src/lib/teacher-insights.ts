import type { Assignment, Submission } from './types';

export const ABSENT_DAYS_THRESHOLD = 2;
export const DEBT_THRESHOLD = 2;
/** Only assignments given within this many days before the viewed day can count as debt. */
export const DEBT_WINDOW_DAYS = 14;

export interface AttentionRow {
  name: string;
  /** Whole days since the last real submission (null: never submitted). */
  daysAbsent: number | null;
  debtCount: number;
  debtTitles: string[];
  reasons: string[];
}

interface Input {
  studentNames: string[];
  assignments: Pick<Assignment, 'id' | 'title' | 'type' | 'createdAt' | 'dueDate' | 'isHidden' | 'isScheduled'>[];
  submissions: Pick<Submission, 'studentName' | 'assignmentId' | 'submittedAt' | 'durationMs' | 'isTeacherSynced'>[];
  /** Viewed day, YYYY-MM-DD. */
  day: string;
  toDay: (iso: string) => string;
}

function dayNumber(ymd: string): number {
  const [y, m, d] = ymd.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
}

/**
 * Students who need the teacher's attention on a given day: absent for 2+ days or owing 2+ assignments.
 * Only real work counts (not teacher-synced rows, duration > 0), the same rule as the dashboard.
 */
export function buildAttentionList({ studentNames, assignments, submissions, day, toDay }: Input): AttentionRow[] {
  const today = dayNumber(day);
  const real = submissions.filter(
    (s) => !s.isTeacherSynced && Number(s.durationMs) > 0 && dayNumber(toDay(s.submittedAt)) <= today
  );
  const given = assignments.filter(
    (a) => !a.isHidden && !a.isScheduled && a.type !== 'repetition' && a.createdAt && dayNumber(toDay(a.createdAt)) <= today
  );

  const rows: AttentionRow[] = [];
  for (const name of studentNames) {
    const mine = real.filter((s) => s.studentName === name);
    const last = mine.reduce((max, s) => Math.max(max, dayNumber(toDay(s.submittedAt))), -Infinity);
    const daysAbsent = Number.isFinite(last) ? today - last : null;
    const doneIds = new Set(mine.map((s) => s.assignmentId));

    const debts = given.filter((a) => {
      if (doneIds.has(a.id)) return false;
      const created = dayNumber(toDay(a.createdAt));
      if (today - created > DEBT_WINDOW_DAYS) return false;
      const due = a.dueDate ? dayNumber(toDay(a.dueDate)) : created;
      return due < today;
    });

    const reasons: string[] = [];
    if (daysAbsent === null && given.length > 0) reasons.push('Chưa nộp bài nào');
    else if (daysAbsent !== null && daysAbsent >= ABSENT_DAYS_THRESHOLD) reasons.push(`Vắng ${daysAbsent} ngày`);
    if (debts.length >= DEBT_THRESHOLD) reasons.push(`Nợ ${debts.length} bài`);
    if (reasons.length === 0) continue;

    rows.push({ name, daysAbsent, debtCount: debts.length, debtTitles: debts.map((a) => a.title), reasons });
  }
  return rows.sort((a, b) => b.reasons.length - a.reasons.length || b.debtCount - a.debtCount || a.name.localeCompare(b.name));
}
