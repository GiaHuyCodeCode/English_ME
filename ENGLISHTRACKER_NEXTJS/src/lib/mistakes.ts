import { resolveSubmissionAnswers } from './domain-utils';
import { canPlayWhole } from './lesson-audio';
import { isFixed, jsonList, lessonSentences, recordPractice } from './listening-errors';
import { answerMatches, usableQuestions } from './listening-questions';
import { isAssignmentVisibleToStudent } from './quest-map';
import { quizAnswerMatches } from './quiz-json';
import { bestAnswer } from './sentence-scoring';
import type { Assignment, DictationSentence, QuizAnswerResult, QuizQuestion, Submission } from './types';

export const MAX_MISTAKES = 20;

/**
 * Practice results by item key, for the saved attempt that had it wrong. A bare string is an item fixed
 * before two days were asked for; it stays fixed.
 */
export type MistakeLog = Record<string, string | { attempt: string; days: string[] }>;

const daysFor = (entry: MistakeLog[string] | undefined, attempt: string) =>
  typeof entry === 'object' && entry?.attempt === attempt && Array.isArray(entry.days) ? entry.days : [];

/** One first-round answer in practice. */
export function recordMistake(log: MistakeLog, { key, attempt }: { key: string; attempt: string }, correct: boolean, day: string): MistakeLog {
  const { [key]: entry, ...rest } = log;
  if (!correct) return rest;
  return { ...rest, [key]: { attempt, days: recordPractice({ [key]: daysFor(entry, attempt) }, key, true, day)[key] } };
}

export type Mistake = {
  key: string;
  attempt: string;
  /** Days it was answered right since it was last wrong. */
  days: string[];
  kind: 'quiz' | 'listening' | 'sentence';
  assignmentId: string;
  assignmentTitle: string;
  question: QuizQuestion;
  allowHints?: boolean;
  /** Reading lessons. */
  passage?: string;
  /** Listening lessons: the passage to hear. */
  sentences?: DictationSentence[];
};

const same = (saved: unknown, now: unknown) => String(saved ?? '').trim() === String(now ?? '').trim();

export function savedAnswers(sub: Submission, assignment: Assignment): QuizAnswerResult[] {
  if (assignment.type !== 'dictation') return jsonList<QuizAnswerResult>(resolveSubmissionAnswers(sub).quizAnswers);
  const details = sub.details as { comprehension?: { answers?: unknown } } | null | undefined;
  return jsonList<QuizAnswerResult>(details?.comprehension?.answers);
}

/** A submission keeps no text of a quiz question, only its answer and explanation. */
const unchanged = (saved: QuizAnswerResult, q: QuizQuestion) =>
  same(saved.correctAnswer, q.answer) && (!saved.explanation || same(saved.explanation, q.explanation));

export const attemptTime = (s: Submission) => new Date(s.completedAt || s.submittedAt).getTime() || 0;

/** The questions with a right answer, so no essays. Undefined for a lesson of another type. */
export function gradedQuestions({ type, questions }: Assignment): QuizQuestion[] | undefined {
  if (type !== 'multiple_choice' && type !== 'dictation' && type !== 'rewrite_vocab') return undefined;
  const all = jsonList<QuizQuestion>(questions);
  return type === 'rewrite_vocab' ? all.filter((q) => !q.essay && q.question?.trim() && q.answer?.trim()) : usableQuestions(all);
}

/** False when the question was edited after this answer was given. */
export const sameQuestion = (type: Assignment['type'], saved: QuizAnswerResult, q: QuizQuestion) =>
  type === 'rewrite_vocab' ? same(saved.question, q.question) : unchanged(saved, q);

/** Wrong when it was given, and not an answer the lesson accepts today. */
export function stillWrong(type: Assignment['type'], saved: QuizAnswerResult, q: QuizQuestion): boolean {
  if (saved.isCorrect) return false;
  const typed = String(saved.studentAnswer ?? '');
  if (type === 'rewrite_vocab') return bestAnswer(typed, q.answer, q.accept).accuracy < 100;
  return !(type === 'dictation' ? answerMatches(q, typed) : quizAnswerMatches(q, typed));
}

/**
 * What a learner got wrong in the submissions given (their own), newest first. Words are left to spaced repetition
 * and dictated sentences to the listening book. An answer the lesson accepts today is no longer a mistake.
 */
export function collectMistakes(
  submissions: Submission[],
  assignments: Assignment[],
  { done = {}, limit = MAX_MISTAKES }: { done?: MistakeLog; limit?: number } = {},
): Mistake[] {
  const lessons = new Map(assignments.filter((a) => isAssignmentVisibleToStudent(a)).map((a) => [a.id, a]));
  const items: Mistake[] = [];
  for (const sub of submissions.filter((s) => !s.isTeacherSynced).sort((a, b) => attemptTime(b) - attemptTime(a))) {
    const assignment = lessons.get(sub.assignmentId);
    if (!assignment) continue;
    const { type } = assignment;
    const questions = gradedQuestions(assignment);
    if (!questions) continue;
    const wrong = savedAnswers(sub, assignment).filter((a) => a && !a.isCorrect);
    if (!wrong.length) continue;

    const sentences = type === 'dictation' ? lessonSentences(assignment) : undefined;
    if (sentences && !canPlayWhole(sentences)) continue;

    // The server replaces the saved answers only for a better attempt, which always has another score or time; `attemptCount` also counts the others.
    const attempt = `${sub.id}:${sub.durationMs ?? 0}`;
    for (const saved of wrong) {
      const question = questions.find((q) => String(q.id) === String(saved.questionId));
      if (!question) continue;
      const stands = sameQuestion(type, saved, question) && stillWrong(type, saved, question);
      const key = `${assignment.id}:${question.id}`;
      const days = daysFor(done[key], attempt);
      if (!stands || done[key] === attempt || isFixed({ [key]: days }, key)) continue;
      items.push({
        key,
        attempt,
        days,
        kind: type === 'dictation' ? 'listening' : type === 'rewrite_vocab' ? 'sentence' : 'quiz',
        assignmentId: assignment.id,
        assignmentTitle: assignment.title,
        question,
        allowHints: assignment.allowHints,
        passage: (type === 'multiple_choice' && assignment.passage) || undefined,
        sentences,
      });
      if (items.length >= limit) return items;
    }
  }
  return items;
}

/** One practice round: the newest mistakes not yet answered right today. The cap applies after that filter. */
export function dueMistakes(submissions: Submission[], assignments: Assignment[], { done = {}, day }: { done?: MistakeLog; day: string }): Mistake[] {
  return collectMistakes(submissions, assignments, { done, limit: Infinity }).filter((m) => !m.days.includes(day)).slice(0, MAX_MISTAKES);
}

/** What one piece of work sends to the mistake book and the listening book, for the link on its result screen. */
export function wrongToRedo(sub: Submission, assignment: Assignment, { done = {}, day = '' }: { done?: MistakeLog; day?: string } = {}) {
  return {
    questions: collectMistakes([sub], [assignment], { done, limit: Infinity }).filter((m) => !m.days.includes(day)).length,
    sentences: assignment.type === 'dictation' && !sub.isTeacherSynced
      ? jsonList<{ studentText?: string; accuracy?: number }>(sub.dictationResults).filter((r) => r.studentText && (r.accuracy ?? 0) < 100).length
      : 0,
  };
}
