import type { VocabProgress } from './types';
import { toLocalDateString } from './utils';

/** The five memory steps a word goes through, in the words students read. Index 0 = never studied. */
export const MEMORY_STAGES = [
  { label: 'Chưa học', interval: '' },
  { label: 'Chặng 1', interval: '1 ngày' },
  { label: 'Chặng 2', interval: '3 ngày' },
  { label: 'Chặng 3', interval: '7 ngày' },
  { label: 'Chặng 4', interval: '14 ngày' },
  { label: 'Đã thuộc', interval: '30 ngày' },
] as const;

/** Same rule as the server's personal due list: learned (stage 1+), reviewed before, and its day has come. */
export function isWordDue(progress: VocabProgress | undefined, today: string = toLocalDateString()): boolean {
  return Boolean(
    progress && progress.stage >= 1 && progress.lastReviewed && progress.nextReviewDate
    && toLocalDateString(progress.nextReviewDate) <= today,
  );
}

/** About 20 seconds to hear, type and check one word. */
export function reviewMinutes(words: number): number {
  return Math.max(1, Math.ceil((words * 20) / 60));
}
