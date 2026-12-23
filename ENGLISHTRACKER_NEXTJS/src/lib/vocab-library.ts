import type { Assignment, VocabCard, VocabProgress } from './types';
import { isWordDue } from './memory-stages';
import { isAssignmentVisibleToStudent } from './quest-map';
import { parseCustomDate, toLocalDateString } from './utils';

/** The words a student sees in /library: nothing dated ahead, nothing that only sits in a hidden or unopened assignment. */
export function visibleLibraryCards(cards: VocabCard[], assignments: Assignment[], now: Date = new Date()): VocabCard[] {
  const todayStr = toLocalDateString(now);
  const visibleKeys = new Set<string>();
  const hiddenKeys = new Set<string>();
  assignments.forEach((a) => {
    const target = isAssignmentVisibleToStudent(a, now) ? visibleKeys : hiddenKeys;
    (a.vocabCards || []).forEach((c) => {
      if (c.id) target.add(c.id);
      if (c.word) target.add(c.word.trim().toLowerCase());
    });
  });
  return cards.filter((card) => {
    if (card.createdAt && toLocalDateString(parseCustomDate(card.createdAt)) > todayStr) return false;
    const key = card.word?.trim().toLowerCase();
    const has = (set: Set<string>) => set.has(card.id) || (key ? set.has(key) : false);
    return !has(hiddenKeys) || has(visibleKeys);
  });
}

/** One student's memory state over the library. Stage 0 means never studied, so it is never "due". */
export function summarizeVocabProgress(
  cards: VocabCard[],
  progress: VocabProgress[],
  find: (list: VocabProgress[], card: VocabCard) => VocabProgress | undefined,
  now: Date = new Date(),
) {
  const stageCounts = [0, 0, 0, 0, 0, 0];
  let due = 0;
  let lastReviewed = '';
  cards.forEach((card) => {
    const item = find(progress, card);
    const stage = Math.max(0, Math.min(5, Math.trunc(item?.stage ?? 0)));
    stageCounts[stage]++;
    if (isWordDue(item, toLocalDateString(now))) due++;
    if (item?.lastReviewed && (!lastReviewed || new Date(item.lastReviewed) > new Date(lastReviewed))) {
      lastReviewed = item.lastReviewed;
    }
  });
  return { stageCounts, learned: cards.length - stageCounts[0], mastered: stageCounts[5], due, lastReviewed };
}
