import type { Assignment } from './types';
import { parseCustomDate, toLocalDateString } from './utils';

export type MissionGroupId = 'overdue' | 'today' | 'week' | 'later' | 'open';

export interface MissionGroup {
  id: MissionGroupId;
  title: string;
  items: Assignment[];
}

const TITLES: Record<MissionGroupId, string> = {
  overdue: 'Quá hạn',
  today: 'Hạn hôm nay',
  week: 'Trong 7 ngày tới',
  later: 'Sau đó',
  open: 'Không có hạn nộp',
};

function dueDay(a: Assignment): string | null {
  if (!a.dueDate) return null;
  const date = parseCustomDate(a.dueDate);
  return Number.isNaN(date.getTime()) ? null : toLocalDateString(date);
}

function groupOf(a: Assignment, now: Date): MissionGroupId {
  // A review deck is only listed on the day its words are due.
  if (a.type === 'repetition') return 'today';
  const due = dueDay(a);
  if (!due) return 'open';
  const today = toLocalDateString(now);
  if (due < today) return 'overdue';
  if (due === today) return 'today';
  const week = new Date(now);
  week.setDate(week.getDate() + 7);
  return due <= toLocalDateString(week) ? 'week' : 'later';
}

/** Work to do, grouped by when it is due: nearest deadline first, incoming order kept for equal days. */
export function groupMissions(todo: Assignment[], now: Date = new Date()): MissionGroup[] {
  return (Object.keys(TITLES) as MissionGroupId[])
    .map((id) => ({
      id,
      title: TITLES[id],
      items: todo.filter((a) => groupOf(a, now) === id).sort((a, b) => (dueDay(a) ?? '').localeCompare(dueDay(b) ?? '')),
    }))
    .filter((group) => group.items.length > 0);
}

/** The one lesson to open next: one already started, then a catch-up lesson, then the nearest deadline (late ones first). */
export function nextMission(todo: Assignment[], draftIds: ReadonlySet<string>, catchupIds: ReadonlySet<string>, now: Date = new Date()): Assignment | null {
  return todo.find((a) => draftIds.has(a.id))
    ?? todo.find((a) => catchupIds.has(a.id))
    ?? groupMissions(todo, now)[0]?.items[0]
    ?? null;
}

/** "Trễ 3 ngày", "Hôm nay", "Còn 5 ngày"; null when the lesson has no deadline. */
export function dueText(a: Assignment, now: Date = new Date()): { text: string; late: boolean } | null {
  if (a.type === 'repetition') return { text: 'Hôm nay', late: false };
  const due = dueDay(a);
  if (!due) return null;
  const days = Math.round((Date.parse(due) - Date.parse(toLocalDateString(now))) / 86_400_000);
  if (days < 0) return { text: `Trễ ${-days} ngày`, late: true };
  return { text: days === 0 ? 'Hôm nay' : `Còn ${days} ngày`, late: false };
}
