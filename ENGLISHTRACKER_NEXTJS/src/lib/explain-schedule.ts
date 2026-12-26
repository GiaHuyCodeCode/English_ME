/** When to teach a topic again (Feynman with spaced repetition): the gaps of the review ladder, in days. */
export const EXPLAIN_GAPS = [1, 3, 7, 14, 30];

export type Topic = { stage: number; day: string; due: string };
export type TopicLog = Record<string, Topic>;

const addDays = (day: string, n: number) => {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + n);
  return date.toISOString().slice(0, 10);
};

/** A clean explanation on or after the due day moves up a step; one with gaps starts again tomorrow. */
export function recordExplanation(log: TopicLog, topic: string, clean: boolean, day: string): TopicLog {
  const name = topic.trim();
  const before = log[name];
  if (clean && before && day < before.due) return log;
  const stage = clean ? Math.min(EXPLAIN_GAPS.length, (before?.stage ?? 0) + 1) : 0;
  return { ...log, [name]: { stage, day, due: addDays(day, EXPLAIN_GAPS[Math.max(0, stage - 1)]) } };
}

/** Topics to teach again today, the longest waiting first. */
export function dueTopics(log: TopicLog, day: string): string[] {
  return Object.keys(log).filter((name) => log[name].due <= day).sort((a, b) => log[a].due.localeCompare(log[b].due));
}
