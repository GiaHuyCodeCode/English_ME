import { isLessonOwed } from './catchup';
import {
  getAssignments,
  getCatchup,
  getGhostPaceConfig,
  getStudents,
  getSubmissions,
  isRepetitionDueForStudent,
  type Assignment,
} from './local-store';
import { isAssignmentVisibleToStudent } from './quest-map';
import { parseCustomDate, toLocalDateString } from './utils';

/** What a student's mission board is made of: lessons they owe, lessons done, and spaced-repetition decks due today. */
export function readLobbySchedule(studentName: string, studentId?: string) {
  const visible = getAssignments()
    .filter(isAssignmentVisibleToStudent)
    .sort((a, b) => parseCustomDate(b.createdAt).getTime() - parseCustomDate(a.createdAt).getTime());
  const normName = studentName.trim().toLowerCase();
  const owedOpts = {
    personal: getGhostPaceConfig().srsMode === 'personal',
    joinedAt: studentId ? getStudents().find((s) => s.id === studentId)?.createdAt : undefined,
    catchupIds: new Set(getCatchup().open.map((c) => c.assignmentId)),
  };
  // Personal mode: every student reviews on their own schedule, so the class's generated daily-review decks never
  // show (the server hides them too; this keeps an old cached list or an older server from showing them as "not done").
  const isClassReviewDeck = (a: Assignment) => a.type === 'repetition' && /^daily-review-\d{4}-\d{2}-\d{2}$/.test(a.id);
  const owed = (a: Assignment) => isLessonOwed(a, owedOpts, toLocalDateString);
  const submitted = new Set<string>();
  const bestScoreById: Record<string, number> = {};
  getSubmissions().forEach((submission) => {
    const matchesStudent =
      submission.studentId && studentId
        ? submission.studentId === studentId
        : (submission.studentName || '').trim().toLowerCase() === normName;
    if (!matchesStudent) return;
    if (
      submission.assignmentType === 'repetition' &&
      !submission.isTeacherSynced &&
      Number(submission.durationMs || 0) === 0
    ) {
      return;
    }
    submitted.add(submission.assignmentId);
    const sc = Number(submission.score);
    if (Number.isFinite(sc)) {
      const prev = bestScoreById[submission.assignmentId];
      if (prev === undefined || sc > prev) bestScoreById[submission.assignmentId] = Math.round(sc);
    }
  });
  return {
    visible,
    submittedIds: submitted,
    bestScoreById,
    pending: visible.filter((a) => a.type !== 'repetition' && !submitted.has(a.id) && owed(a)),
    // SR (repetition) only appears when due (by calendar day); Practice lists original lessons only.
    pendingAll: visible.filter((a) => {
      if (submitted.has(a.id)) return false;
      if (owedOpts.personal && isClassReviewDeck(a)) return false;
      if (a.type !== 'repetition') return owed(a);
      return isRepetitionDueForStudent(a.id, studentName);
    }),
    done: visible.filter((a) => submitted.has(a.id) && a.type !== 'repetition'),
  };
}
