import { getAssignments, getCurrentUser, getSubmissionsByStudent, safeLocalStorageGet, safeLocalStorageSet } from './local-store';
import { vnDay } from './listening-errors';
import { collectMistakes, dueMistakes, recordMistake, type Mistake, type MistakeLog } from './mistakes';

/** How far back the listening book looks. */
export const PRACTICE_DAYS = 30;
export const practiceSince = () => Date.now() - PRACTICE_DAYS * 86_400_000;

export function currentStudentName(): string {
  const session = getCurrentUser();
  return session?.role === 'student' ? session.displayName || session.username : safeLocalStorageGet('et_current_student') || '';
}

/** What a learner has practised is kept on the device, one record per learner. */
export function readPracticeLog<T extends Record<string, unknown>>(book: string, name: string): T {
  try {
    const parsed = JSON.parse(safeLocalStorageGet(`${book}:${name}`) || '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : ({} as T);
  } catch {
    return {} as T;
  }
}

export function savePracticeLog(book: string, name: string, log: Record<string, unknown>): void {
  safeLocalStorageSet(`${book}:${name}`, JSON.stringify(log));
}

export const MISTAKE_BOOK = 'et_mistakes_done';

const work = (name: string, assignmentId?: string) =>
  getSubmissionsByStudent(name).filter((s) => !assignmentId || s.assignmentId === assignmentId);

/** Everything the learner on this device still has to redo, in every lesson or in one. */
export function getMistakes(name = currentStudentName(), assignmentId?: string): Mistake[] {
  if (!name) return [];
  return collectMistakes(work(name, assignmentId), getAssignments(), { done: readPracticeLog<MistakeLog>(MISTAKE_BOOK, name), limit: Infinity });
}

/** The next round: only mistakes not yet answered right today can still make progress. */
export function getDueMistakes(name = currentStudentName(), assignmentId?: string): Mistake[] {
  if (!name) return [];
  return dueMistakes(work(name, assignmentId), getAssignments(), { done: readPracticeLog<MistakeLog>(MISTAKE_BOOK, name), day: vnDay() });
}

export function rememberAnswer(name: string, item: Pick<Mistake, 'key' | 'attempt'>, correct: boolean): void {
  savePracticeLog(MISTAKE_BOOK, name, recordMistake(readPracticeLog<MistakeLog>(MISTAKE_BOOK, name), item, correct, vnDay()));
}
