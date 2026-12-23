import { toLocalDateString } from './utils';

export interface DailyScoreInput {
  studentName?: string | null;
  score?: number | null;
  submittedAt?: string | null;
}

export type DailyScoreRow = { date: string; fullDate: string } & Record<string, string | number | null>;

/**
 * One row per day, holding each student's AVERAGE score that day. A day without work is null, never 0: no work is not
 * a bad score, and a day that has not come yet has no score at all.
 */
export function buildDailyScores(days: Date[], students: string[], submissions: readonly DailyScoreInput[]): DailyScoreRow[] {
  const nameByKey = new Map(students.map((name) => [name.trim().toLowerCase(), name]));
  const totals = new Map<string, { sum: number; count: number }>();
  for (const sub of submissions) {
    if (!sub.submittedAt) continue;
    const name = nameByKey.get(String(sub.studentName || '').trim().toLowerCase());
    const score = Number(sub.score);
    if (!name || sub.score == null || !Number.isFinite(score)) continue;
    const key = `${toLocalDateString(sub.submittedAt)}|${name}`;
    const entry = totals.get(key) ?? { sum: 0, count: 0 };
    entry.sum += score;
    entry.count++;
    totals.set(key, entry);
  }
  return days.map((day) => {
    const shortDate = `${day.getDate()}/${day.getMonth() + 1}`;
    const row: DailyScoreRow = {
      date: shortDate,
      fullDate: `${day.toLocaleDateString('vi-VN', { weekday: 'short' })} (${shortDate})`,
    };
    for (const name of students) {
      const entry = totals.get(`${toLocalDateString(day)}|${name}`);
      row[name] = entry ? Math.round(entry.sum / entry.count) : null;
    }
    return row;
  });
}

export function hasDailyScores(rows: DailyScoreRow[], students: string[]): boolean {
  return rows.some((row) => students.some((name) => row[name] !== null));
}
