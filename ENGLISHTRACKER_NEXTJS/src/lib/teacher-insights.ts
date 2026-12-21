import type { Assignment, Submission } from './types';
import { isLessonOwed } from './catchup';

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
  submissions: Pick<Submission, 'studentName' | 'assignmentId' | 'assignmentTitle' | 'submittedAt' | 'durationMs' | 'isTeacherSynced'>[];
  /** Viewed day, YYYY-MM-DD. */
  day: string;
  toDay: (iso: string) => string;
  /** Lessons given before a student joined are not owed by them when true. */
  personalMode?: boolean;
  /** Student name -> join time (ISO). */
  joinedAt?: Record<string, string | undefined>;
}

function dayNumber(ymd: string): number {
  const [y, m, d] = ymd.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
}

/**
 * Students who need the teacher's attention on a given day: absent for 2+ days or owing 2+ assignments.
 * Absence counts only real work (not teacher-synced rows, duration > 0); debt uses the student's own "done" rule.
 */
export function buildAttentionList({ studentNames, assignments, submissions, day, toDay, personalMode = false, joinedAt = {} }: Input): AttentionRow[] {
  const today = dayNumber(day);
  const real = submissions.filter(
    (s) => !s.isTeacherSynced && Number(s.durationMs) > 0 && dayNumber(toDay(s.submittedAt)) <= today
  );
  const given = assignments.filter(
    (a) => !a.isHidden && !a.isScheduled && a.type !== 'repetition' && a.createdAt && dayNumber(toDay(a.createdAt)) <= today
  );

  const rows: AttentionRow[] = [];
  for (const name of studentNames) {
    const owedOpts = { personal: personalMode, joinedAt: joinedAt[name] };
    const owed = given.filter((a) => isLessonOwed(a, owedOpts, toDay));
    const mine = real.filter((s) => s.studentName === name);
    const last = mine.reduce((max, s) => Math.max(max, dayNumber(toDay(s.submittedAt))), -Infinity);
    const daysAbsent = Number.isFinite(last) ? today - last : null;
    // "Done" follows the student's own page: any submission of that student counts, matched by id or title,
    // including teacher-synced rows and lessons recorded without a duration.
    const marked = submissions.filter((s) => s.studentName === name);
    const doneIds = new Set(marked.map((s) => String(s.assignmentId || '').trim()));
    const doneTitles = new Set(marked.map((s) => String(s.assignmentTitle || '').trim().toLowerCase()).filter(Boolean));
    const isDone = (a: { id: string; title: string }) =>
      doneIds.has(String(a.id).trim()) || doneTitles.has(String(a.title || '').trim().toLowerCase());

    const debts = owed.filter((a) => {
      if (isDone(a)) return false;
      const created = dayNumber(toDay(a.createdAt));
      if (today - created > DEBT_WINDOW_DAYS) return false;
      const due = a.dueDate ? dayNumber(toDay(a.dueDate)) : created;
      return due < today;
    });

    const reasons: string[] = [];
    // A student who just joined has had no time to be absent (same grace as the student's own page).
    const joined = joinedAt[name];
    const longEnoughHere = !joined || today - dayNumber(toDay(joined)) >= ABSENT_DAYS_THRESHOLD;
    if (longEnoughHere && daysAbsent === null && marked.length === 0 && owed.length > 0) reasons.push('Chưa nộp bài nào');
    else if (longEnoughHere && daysAbsent !== null && daysAbsent >= ABSENT_DAYS_THRESHOLD) reasons.push(`Vắng ${daysAbsent} ngày`);
    if (debts.length >= DEBT_THRESHOLD) reasons.push(`Nợ ${debts.length} bài`);
    if (reasons.length === 0) continue;

    rows.push({ name, daysAbsent, debtCount: debts.length, debtTitles: debts.map((a) => a.title), reasons });
  }
  return rows.sort((a, b) => b.reasons.length - a.reasons.length || b.debtCount - a.debtCount || a.name.localeCompare(b.name));
}
