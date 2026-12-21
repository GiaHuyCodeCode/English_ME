/** One lesson handed to a late-joining student (personal SRS mode). Dates are YYYY-MM-DD. */
export interface OpenCatchup {
  assignmentId: string;
  type: string;
  grantedOn: string;
  originalDate: string;
}

export interface CatchupState {
  open: OpenCatchup[];
  /** Lessons still to do to be level with the class, open ones included. */
  remaining: number;
}

export const EMPTY_CATCHUP: CatchupState = { open: [], remaining: 0 };

/** Today's lessons first, then catch-up lessons (oldest first), then everything else in its incoming order. */
export function orderTodo<T extends { id: string; createdAt?: string }>(
  todo: T[],
  catchupIds: Set<string>,
  todayLocal: string,
  toLocalDate: (iso: string) => string,
): T[] {
  const isToday = (a: T) => !catchupIds.has(a.id) && Boolean(a.createdAt) && toLocalDate(a.createdAt as string) === todayLocal;
  const today = todo.filter(isToday);
  const catchup = todo.filter((a) => catchupIds.has(a.id))
    .sort((a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime());
  const rest = todo.filter((a) => !isToday(a) && !catchupIds.has(a.id));
  return [...today, ...catchup, ...rest];
}

export function catchupHeadline(remaining: number): string | null {
  return remaining > 0 ? `Còn ${remaining} bài nữa là em theo kịp lớp` : null;
}

/** Badge text for a catch-up lesson: "Bài bù · bài ngày DD/MM" from its YYYY-MM-DD creation day. */
export function catchupLabel(originalDate: string): string {
  const [, month, day] = originalDate.split('-');
  return `Bài bù · bài ngày ${day}/${month}`;
}

/**
 * Personal SRS mode: a lesson created before the student joined is not owed (no "chưa làm", no debt) unless it was
 * handed to them as an open catch-up lesson. Class mode: every given lesson is owed, as before.
 */
export function isLessonOwed(
  lesson: { id: string; createdAt?: string },
  opts: { personal: boolean; joinedAt?: string; catchupIds?: ReadonlySet<string> },
  toLocalDate: (iso: string) => string,
): boolean {
  if (!opts.personal || !opts.joinedAt || !lesson.createdAt) return true;
  if (opts.catchupIds?.has(lesson.id)) return true;
  return toLocalDate(lesson.createdAt) >= toLocalDate(opts.joinedAt);
}
