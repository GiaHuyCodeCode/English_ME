import type { Assignment, Submission } from './types';

/** Show "quá hạn ôn" as an alert from this many overdue cards. */
export const OVERDUE_ALERT_THRESHOLD = 10;

export interface StudentRef {
  id: string;
  name: string;
}

type Day = string; // YYYY-MM-DD
type ToDay = (iso: string) => string;

const dayNumber = (ymd: Day): number => {
  const [y, m, d] = ymd.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
};
const addDays = (ymd: Day, delta: number): Day => new Date((dayNumber(ymd) + delta) * 86_400_000).toISOString().slice(0, 10);
const mean = (xs: number[]): number | null => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
/** Real work only: not teacher-synced, with a duration. */
const isReal = (s: Pick<Submission, 'isTeacherSynced' | 'durationMs'>) => !s.isTeacherSynced && Number(s.durationMs) > 0;

/** Rows of this student: by studentId when the row has one, by name otherwise. */
export function studentSubmissions<T extends { studentId?: string; studentName: string }>(rows: T[], who: StudentRef): T[] {
  return rows.filter((r) => (r.studentId ? r.studentId === who.id : r.studentName === who.name));
}

export function engagement(activeDays: Day[], today: Day) {
  const active = new Set(activeDays);
  const grid = Array.from({ length: 30 }, (_, i) => {
    const day = addDays(today, i - 29);
    return { day, active: active.has(day) };
  });
  const activeIn14 = grid.slice(-14).filter((g) => g.active).length;
  let cursor = active.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (active.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  const lastActive = activeDays.length ? [...activeDays].sort().at(-1)! : null;
  return { activeIn14, streak, lastActive, grid };
}

export function completionRate(input: {
  assignments: Assignment[];
  submissions: Submission[];
  who: StudentRef;
  joinedAt: string | null;
  grantedIds: string[];
  today: Day;
  toDay: ToDay;
}): { done: number; given: number; rate: number | null } {
  const { assignments, submissions, who, joinedAt, grantedIds, today, toDay } = input;
  const joinDay = joinedAt ? dayNumber(toDay(joinedAt)) : -Infinity;
  const todayN = dayNumber(today);
  const granted = new Set(grantedIds);
  const given = assignments.filter((a) => {
    if (a.isHidden || a.isScheduled || a.type === 'repetition') return false;
    if (granted.has(a.id)) return true;
    if (!a.createdAt) return false;
    const created = dayNumber(toDay(a.createdAt));
    return created >= joinDay && created <= todayN;
  });
  const mine = studentSubmissions(submissions, who);
  const doneIds = new Set(mine.map((s) => String(s.assignmentId || '').trim()));
  const doneTitles = new Set(mine.map((s) => String(s.assignmentTitle || '').trim().toLowerCase()).filter(Boolean));
  const done = given.filter(
    (a) => doneIds.has(String(a.id).trim()) || doneTitles.has(String(a.title || '').trim().toLowerCase())
  ).length;
  return { done, given: given.length, rate: given.length ? done / given.length : null };
}

export function scoreByDay(subs: Submission[], days: Day[], toDay: ToDay): { day: Day; score: number | null }[] {
  const real = subs.filter(isReal);
  return days.map((day) => {
    const avg = mean(real.filter((s) => toDay(s.submittedAt) === day).map((s) => s.score));
    return { day, score: avg === null ? null : Math.round(avg) };
  });
}

export function skillAverages(subs: Submission[], assignments: Assignment[]): { skill: string; avg: number; count: number }[] {
  const skillOf = new Map(assignments.map((a) => [a.id, a.skill === 'Repetition' || !a.skill ? 'Vocab' : a.skill]));
  const groups = new Map<string, number[]>();
  for (const s of subs.filter(isReal)) {
    const skill = skillOf.get(s.assignmentId) ?? 'Vocab';
    groups.set(skill, [...(groups.get(skill) ?? []), s.score]);
  }
  return Array.from(groups, ([skill, scores]) => ({ skill, avg: Math.round(mean(scores)!), count: scores.length }));
}

export function minutesPerWeek(subs: Submission[], weekStarts: Day[], toDay: ToDay): { week: Day; minutes: number }[] {
  const real = subs.filter(isReal);
  return weekStarts.map((week) => {
    const from = dayNumber(week);
    const ms = real
      .filter((s) => {
        const n = dayNumber(toDay(s.submittedAt));
        return n >= from && n < from + 7;
      })
      .reduce((sum, s) => sum + Number(s.durationMs), 0);
    return { week, minutes: Math.round(ms / 60000) };
  });
}

export function vsClass(student: Submission[], all: Submission[], who: StudentRef): { scoreDelta: number | null; timeDeltaPct: number | null } {
  const mineReal = student.filter(isReal);
  const others = all.filter(isReal).filter((s) => !studentSubmissions([s], who).length);
  if (!mineReal.length || !others.length) return { scoreDelta: null, timeDeltaPct: null };
  const scoreDelta = Math.round(mean(mineReal.map((s) => s.score))! - mean(others.map((s) => s.score))!);
  const perStudent = new Map<string, number>();
  for (const s of others) {
    const key = s.studentId || s.studentName;
    perStudent.set(key, (perStudent.get(key) ?? 0) + Number(s.durationMs));
  }
  const classAvg = mean(Array.from(perStudent.values()))!;
  const mineMs = mineReal.reduce((sum, s) => sum + Number(s.durationMs), 0);
  return { scoreDelta, timeDeltaPct: classAvg > 0 ? Math.round(((mineMs - classAvg) / classAvg) * 100) : null };
}

export function buildStudentAlerts(input: { reasons: string[]; overdue: number }): string[] {
  return input.overdue >= OVERDUE_ALERT_THRESHOLD
    ? [...input.reasons, `Quá hạn ôn ${input.overdue} thẻ`]
    : [...input.reasons];
}

/** Link to a student's dashboard, or null when the name is not a known student. */
export function studentHref(name: string, students: StudentRef[]): string | null {
  const found = students.find((s) => s.name === name);
  return found ? `/teacher/students/${found.id}` : null;
}
