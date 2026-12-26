import type { Assignment, Submission } from './types';
import { isLessonOwed } from './catchup';

export const ABSENT_DAYS_THRESHOLD = 2;
export const DEBT_THRESHOLD = 2;
/** Only assignments given within this many days before the viewed day can count as debt. */
export const DEBT_WINDOW_DAYS = 14;
/** A student who comes but keeps failing: the average of their latest scores is below this. */
export const LOW_SCORE_THRESHOLD = 50;
/** Fewer scored submissions than this say nothing yet. */
export const LOW_SCORE_MIN_COUNT = 3;
/** How many of the latest submissions (within DEBT_WINDOW_DAYS) the average is taken over. */
export const LOW_SCORE_RECENT_COUNT = 5;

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
  submissions: Pick<Submission, 'studentName' | 'assignmentId' | 'assignmentTitle' | 'submittedAt' | 'durationMs' | 'isTeacherSynced' | 'score'>[];
  /** Finished due-word reviews; a student who did one was there that day. */
  reviewRuns?: ReviewRun[];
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
 * Students who need the teacher's attention on a given day: absent for 2+ days, owing 2+ assignments, or scoring low.
 * Absence and scores count only real work (not teacher-synced rows, duration > 0; reviews count as being there); debt uses the student's own "done" rule.
 */
export function buildAttentionList({ studentNames, assignments, submissions, day, toDay, personalMode = false, joinedAt = {}, reviewRuns = [] }: Input): AttentionRow[] {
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
    const studied = [
      ...mine.map((s) => s.submittedAt),
      ...reviewRuns.filter((r) => r.studentName === name).map((r) => r.completedAt),
    ].map((iso) => dayNumber(toDay(iso))).filter((n) => n <= today);
    const last = studied.reduce((max, n) => Math.max(max, n), -Infinity);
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
    const scores = mine
      .filter((s) => Number.isFinite(s.score) && today - dayNumber(toDay(s.submittedAt)) <= DEBT_WINDOW_DAYS)
      .sort((a, b) => Date.parse(b.submittedAt) - Date.parse(a.submittedAt))
      .slice(0, LOW_SCORE_RECENT_COUNT)
      .map((s) => Number(s.score));
    const average = scores.reduce((sum, x) => sum + x, 0) / scores.length;
    if (scores.length >= LOW_SCORE_MIN_COUNT && average < LOW_SCORE_THRESHOLD) reasons.push(`Điểm thấp (TB ${Math.floor(average)})`);
    if (reasons.length === 0) continue;

    rows.push({ name, daysAbsent, debtCount: debts.length, debtTitles: debts.map((a) => a.title), reasons });
  }
  return rows.sort((a, b) => b.reasons.length - a.reasons.length || b.debtCount - a.debtCount || a.name.localeCompare(b.name));
}

export interface DailyProgressRow {
  name: string;
  done: number;
  target: number;
  /** How many of the done lessons were catch-up lessons. */
  catchup: number;
  /** 1 when the student did their own spaced-repetition review that day (personal SRS mode), else 0. */
  review: number;
}

interface DailyProgressInput {
  studentNames: string[];
  assignments: Pick<Assignment, 'id' | 'type' | 'createdAt'>[];
  submissions: Pick<Submission, 'studentName' | 'assignmentId' | 'submittedAt' | 'completedAt' | 'durationMs' | 'isTeacherSynced'>[];
  /** Viewed day, YYYY-MM-DD. */
  day: string;
  toDay: (iso: string) => string;
  /** Join time (ISO) of the students on their personal path; the others owe every lesson. */
  joinedAt: Record<string, string | undefined>;
  /** Finished due-word reviews; they belong to no assignment, so they are not among the submissions. */
  reviewRuns?: ReviewRun[];
}

export interface ReviewRun {
  studentName: string;
  completedAt: string;
}

/** The class's generated daily-review deck, which personal-path students never see. */
const CLASS_REVIEW_DECK = /^daily-review-\d{4}-\d{2}-\d{2}$/;

/**
 * Lessons each student finished for a day. A lesson the student owes counts on the day it was given, however late it
 * was handed in. A lesson given before they joined is catch-up: it counts on the day they really did it, and adds
 * itself to that day's target, so the lesson of the day still shows as owed.
 * A personal-path student's own SR review is one more lesson on the day they did it, however many rounds they played.
 */
export function buildDailyProgress({ studentNames, assignments, submissions, day, toDay, joinedAt, reviewRuns = [] }: DailyProgressInput): DailyProgressRow[] {
  const byId = new Map(assignments.map((a) => [a.id, a]));
  const real = submissions.filter((s) => !s.isTeacherSynced && Number(s.durationMs) > 0);
  return studentNames
    .map((name) => {
      const personal = name in joinedAt;
      const hidden = (a: Pick<Assignment, 'id'>) => personal && CLASS_REVIEW_DECK.test(a.id);
      const owes = (a: Pick<Assignment, 'id' | 'createdAt'>) => !hidden(a) && isLessonOwed(a, { personal: true, joinedAt: joinedAt[name] }, toDay);
      const target = assignments.filter((a) => a.createdAt && toDay(a.createdAt) === day && owes(a)).length;
      const given = new Set<string>();
      const catchup = new Set<string>();
      for (const s of real) {
        const lesson = s.studentName === name ? byId.get(s.assignmentId) : undefined;
        if (!lesson?.createdAt) continue;
        if (owes(lesson)) {
          if (toDay(lesson.createdAt) === day) given.add(lesson.id);
        } else if (lesson.type !== 'repetition' && toDay(s.completedAt || s.submittedAt) === day) {
          catchup.add(lesson.id);
        }
      }
      const review = personal && reviewRuns.some((r) => r.studentName === name && toDay(r.completedAt) === day) ? 1 : 0;
      const extra = catchup.size + review;
      return { name, done: given.size + extra, target: target + extra, catchup: catchup.size, review };
    })
    .sort((a, b) => b.done - a.done || a.name.localeCompare(b.name));
}
