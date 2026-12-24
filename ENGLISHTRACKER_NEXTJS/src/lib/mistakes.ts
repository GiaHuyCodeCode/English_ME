import { resolveSubmissionAnswers } from './domain-utils';
import { wholeClip } from './lesson-audio';
import { jsonList, lessonSentences } from './listening-errors';
import { answerMatches, usableQuestions } from './listening-questions';
import { isAssignmentVisibleToStudent } from './quest-map';
import { quizAnswerMatches } from './quiz-json';
import { bestAnswer } from './sentence-scoring';
import type { Assignment, DictationSentence, QuizAnswerResult, QuizQuestion, Submission } from './types';

export const MAX_MISTAKES = 20;

/** Items answered right in practice: the item's key, and the saved attempt that had it wrong. */
export type MistakeLog = Record<string, string>;

export type Mistake = {
  key: string;
  attempt: string;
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

function savedAnswers(sub: Submission, assignment: Assignment): QuizAnswerResult[] {
  if (assignment.type !== 'dictation') return jsonList<QuizAnswerResult>(resolveSubmissionAnswers(sub).quizAnswers);
  const details = sub.details as { comprehension?: { answers?: unknown } } | null | undefined;
  return jsonList<QuizAnswerResult>(details?.comprehension?.answers);
}

/** A submission keeps no text of a quiz question, only its answer and explanation. */
const unchanged = (saved: QuizAnswerResult, q: QuizQuestion) =>
  same(saved.correctAnswer, q.answer) && (!saved.explanation || same(saved.explanation, q.explanation));

/**
 * What a learner got wrong in the submissions given (their own), newest first. Words are left to spaced repetition
 * and dictated sentences to the listening book. An answer the lesson accepts today is no longer a mistake.
 */
export function collectMistakes(
  submissions: Submission[],
  assignments: Assignment[],
  { sinceMs = -Infinity, done = {}, limit = MAX_MISTAKES }: { sinceMs?: number; done?: MistakeLog; limit?: number } = {},
): Mistake[] {
  const lessons = new Map(assignments.filter((a) => isAssignmentVisibleToStudent(a)).map((a) => [a.id, a]));
  const at = (s: Submission) => new Date(s.completedAt || s.submittedAt).getTime() || 0;
  const items: Mistake[] = [];
  for (const sub of submissions.filter((s) => !s.isTeacherSynced && at(s) >= sinceMs).sort((a, b) => at(b) - at(a))) {
    const assignment = lessons.get(sub.assignmentId);
    if (!assignment) continue;
    const { type } = assignment;
    if (type !== 'multiple_choice' && type !== 'dictation' && type !== 'rewrite_vocab') continue;
    const wrong = savedAnswers(sub, assignment).filter((a) => a && !a.isCorrect);
    if (!wrong.length) continue;

    const all = jsonList<QuizQuestion>(assignment.questions);
    const questions = type === 'rewrite_vocab' ? all.filter((q) => !q.essay && q.question?.trim() && q.answer?.trim()) : usableQuestions(all);
    const sentences = type === 'dictation' ? lessonSentences(assignment) : undefined;
    if (sentences && !wholeClip(sentences)) continue;

    // The server replaces the saved answers only for a better attempt, which always has another score or time; `attemptCount` also counts the others.
    const attempt = `${sub.id}:${sub.durationMs ?? 0}`;
    for (const saved of wrong) {
      const question = questions.find((q) => String(q.id) === String(saved.questionId));
      if (!question) continue;
      const typed = String(saved.studentAnswer ?? '');
      const stands = type === 'rewrite_vocab'
        ? same(saved.question, question.question) && bestAnswer(typed, question.answer, question.accept).accuracy < 100
        : unchanged(saved, question) && !(type === 'dictation' ? answerMatches(question, typed) : quizAnswerMatches(question, typed));
      const key = `${assignment.id}:${question.id}`;
      if (!stands || done[key] === attempt) continue;
      items.push({
        key,
        attempt,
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
