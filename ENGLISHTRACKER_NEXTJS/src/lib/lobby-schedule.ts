import { isLessonOwed } from './catchup';
import {
  getAssignments,
  getCatchup,
  getGhostPaceConfig,
  getStudents,
  getStudentVocabProgress,
  getSubmissions,
  isRepetitionDueForStudent,
  type Assignment,
} from './local-store';
import { isAssignmentVisibleToStudent, PERSONAL_SR_PREFIX } from './quest-map';
import { parseCustomDate, toLocalDateString } from './utils';

/**
 * Personal SRS mode: the words this student already learned and that are due today, grouped by the lesson they came
 * from, as one mission card per lesson ("SR lần 1 · V27-28"). The card opens the student's own due-words review.
 */
export function personalReviewMissions(studentName: string, today: string = toLocalDateString()): Assignment[] {
  const due = getStudentVocabProgress(studentName).filter(
    (p) => p.stage >= 1 && p.lastReviewed && p.nextReviewDate && toLocalDateString(p.nextReviewDate) <= today,
  );
  if (due.length === 0) return [];
  const lessons = getAssignments()
    .filter((a) => a.type === 'vocabulary' && a.vocabCards?.length)
    .sort((a, b) => parseCustomDate(a.createdAt).getTime() - parseCustomDate(b.createdAt).getTime());
  const groups = new Map<string, { lesson?: Assignment; stage: number; cards: NonNullable<Assignment['vocabCards']> }>();
  for (const p of due) {
    const key = (p.word || '').trim().toLowerCase();
    const lesson = lessons.find((l) => l.vocabCards!.some((c) => c.id === p.wordId || c.word.trim().toLowerCase() === key));
    const card = lesson?.vocabCards!.find((c) => c.id === p.wordId || c.word.trim().toLowerCase() === key);
    const groupId = lesson?.id ?? 'other';
    const group = groups.get(groupId) ?? { lesson, stage: p.stage, cards: [] };
    group.stage = Math.min(group.stage, p.stage);
    group.cards.push(card ?? { id: p.wordId, word: p.word ?? '', synonyms: [], meaning: '', example: '' });
    groups.set(groupId, group);
  }
  const now = new Date().toISOString();
  return Array.from(groups.entries()).map(([groupId, g]) => ({
    id: `${PERSONAL_SR_PREFIX}${groupId}`,
    title: `SR lần ${g.stage} · ${g.lesson?.title ?? 'Từ cần ôn'}`,
    type: 'repetition' as const,
    skill: 'Repetition' as const,
    createdAt: now,
    isHidden: false,
    vocabCards: g.cards,
  }));
}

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
  const reviewMissions = owedOpts.personal ? personalReviewMissions(studentName) : [];
  return {
    visible,
    submittedIds: submitted,
    bestScoreById,
    pending: visible.filter((a) => a.type !== 'repetition' && !submitted.has(a.id) && owed(a)),
    // SR (repetition) only appears when due (by calendar day); Practice lists original lessons only.
    pendingAll: [...visible.filter((a) => {
      if (submitted.has(a.id)) return false;
      if (owedOpts.personal && isClassReviewDeck(a)) return false;
      if (a.type !== 'repetition') return owed(a);
      return isRepetitionDueForStudent(a.id, studentName);
    }), ...reviewMissions],
    done: visible.filter((a) => submitted.has(a.id) && a.type !== 'repetition'),
  };
}
