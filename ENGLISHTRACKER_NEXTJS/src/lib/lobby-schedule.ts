import { isLessonOwed } from './catchup';
import {
  getAssignments,
  getCatchup,
  findStudent,
  isPersonalStudent,
  getStudentVocabProgress,
  getSubmissions,
  isRepetitionDueForStudent,
  type Assignment,
} from './local-store';
import { isAssignmentVisibleToStudent, PERSONAL_SR_PREFIX } from './quest-map';
import { isWordDue } from './memory-stages';
import { OFFLINE_GUEST_USERNAME } from './offline';
import { parseCustomDate, toLocalDateString } from './utils';

/**
 * Personal SRS mode: ONE mission card for the words this student already learned and that are due today (most
 * overdue first, no limit, as the server picks them): lessons missed on earlier days join today's. Titled by the lesson when they all come from one
 * ("SR lần 1 · V27-28"), else by the count. It opens the student's own due-words review, which is one session whatever
 * lesson the words came from, so a student with many old lessons gets one card, never one per old lesson.
 */
export function personalReviewMissions(studentName: string, today: string = toLocalDateString()): Assignment[] {
  const due = getStudentVocabProgress(studentName)
    .filter((p) => isWordDue(p, today))
    .sort((a, b) => a.nextReviewDate.localeCompare(b.nextReviewDate));
  if (due.length === 0) return [];
  const lessons = getAssignments()
    .filter((a) => a.type === 'vocabulary' && a.vocabCards?.length)
    .sort((a, b) => parseCustomDate(a.createdAt).getTime() - parseCustomDate(b.createdAt).getTime());
  const sources = new Set<string>();
  const cards: NonNullable<Assignment['vocabCards']> = [];
  for (const p of due) {
    const key = (p.word || '').trim().toLowerCase();
    const matches = (c: { id: string; word: string }) => c.id === p.wordId || c.word.trim().toLowerCase() === key;
    const lesson = lessons.find((l) => l.vocabCards!.some(matches));
    sources.add(lesson?.id ?? 'other');
    cards.push(lesson?.vocabCards!.find(matches) ?? { id: p.wordId, word: p.word ?? '', synonyms: [], meaning: '', example: '' });
  }
  const stage = Math.min(...due.map((p) => p.stage));
  const onlyLesson = sources.size === 1 ? lessons.find((l) => l.id === Array.from(sources)[0]) : undefined;
  return [{
    id: `${PERSONAL_SR_PREFIX}${onlyLesson?.id ?? 'today'}`,
    title: onlyLesson ? `SR lần ${stage} · ${onlyLesson.title}` : `SR lần ${stage} · ${cards.length} từ cần ôn`,
    type: 'repetition' as const,
    skill: 'Repetition' as const,
    createdAt: new Date().toISOString(),
    isHidden: false,
    vocabCards: cards,
  }];
}

/**
 * What to do next, first: unfinished work, then the spaced review that is due (a day late and the word starts to fade),
 * then lessons past their due date (longest overdue first), then the rest in the order given (newest first).
 */
export function orderMissions(missions: Assignment[], draftIds: ReadonlySet<string>, today: string = toLocalDateString()): Assignment[] {
  const due = (a: Assignment) => (a.dueDate ? toLocalDateString(parseCustomDate(a.dueDate)) : '');
  const rank = (a: Assignment) => {
    if (draftIds.has(a.id)) return 0;
    if (a.type === 'repetition') return 1;
    return due(a) && due(a) < today ? 2 : 3;
  };
  return [...missions].sort((a, b) => rank(a) - rank(b) || (rank(a) === 2 ? due(a).localeCompare(due(b)) : 0));
}

/** What a student's mission board is made of: lessons they owe, lessons done, and spaced-repetition decks due today. */
export function readLobbySchedule(studentName: string, studentId?: string) {
  // The offline guest has lessons but no submissions, so nothing can be called undone.
  const guest = studentId === OFFLINE_GUEST_USERNAME;
  const visible = getAssignments()
    .filter(isAssignmentVisibleToStudent)
    .sort((a, b) => parseCustomDate(b.createdAt).getTime() - parseCustomDate(a.createdAt).getTime());
  const normName = studentName.trim().toLowerCase();
  // SRS mode is chosen per student: old students keep the class schedule (class daily reviews, every lesson owed).
  const me = findStudent(studentId, studentName);
  const personal = isPersonalStudent(me);
  const owedOpts = {
    personal,
    joinedAt: me?.createdAt,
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
    pending: guest ? [] : visible.filter((a) => a.type !== 'repetition' && !submitted.has(a.id) && owed(a)),
    // SR (repetition) only appears when due (by calendar day); Practice lists original lessons only.
    pendingAll: guest ? [] : [...visible.filter((a) => {
      if (submitted.has(a.id)) return false;
      if (owedOpts.personal && isClassReviewDeck(a)) return false;
      if (a.type !== 'repetition') return owed(a);
      return isRepetitionDueForStudent(a.id, studentName);
    }), ...reviewMissions],
    done: visible.filter((a) => submitted.has(a.id) && a.type !== 'repetition'),
    // Practice > SR: today's due personal review, then the SR decks already handed in, newest first.
    srPractice: guest ? [] : [...reviewMissions, ...visible.filter((a) =>
      a.type === 'repetition' && submitted.has(a.id) && !(owedOpts.personal && isClassReviewDeck(a)))],
  };
}
