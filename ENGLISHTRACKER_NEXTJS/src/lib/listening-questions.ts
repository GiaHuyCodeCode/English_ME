import { isTyped } from './quiz-json';
import type { QuizQuestion } from './types';

export const DEFAULT_PLAYS = 2;

/** Same rule as `normalizeAnswer` in SubmissionService.java: lower case, letters and digits only, single spaces. */
export function normalizeAnswer(s: string | null | undefined): string {
  return (s ?? '').toLowerCase().replace(/[^a-z0-9\s\u00c0-\u024f\u1e00-\u1eff]/g, '').replace(/\s+/g, ' ').trim();
}

export function answerMatches(q: QuizQuestion, typed: string): boolean {
  const t = normalizeAnswer(typed);
  if (!t) return false;
  if (t === normalizeAnswer(q.answer)) return true;
  return q.kind === 'gap' && (q.accept ?? []).some((a) => t === normalizeAnswer(a));
}

export type ComprehensionResult = {
  correct: number;
  total: number;
  answers: { questionId: number; studentAnswer: string; isCorrect: boolean; correctAnswer: string; explanation: string }[];
};

export function gradeComprehension(questions: QuizQuestion[], answers: Record<number, string>): ComprehensionResult {
  const graded = questions.map((q) => ({
    questionId: q.id,
    studentAnswer: answers[q.id] ?? '',
    isCorrect: answerMatches(q, answers[q.id] ?? ''),
    correctAnswer: q.answer,
    explanation: q.explanation ?? '',
  }));
  return { correct: graded.filter((g) => g.isCorrect).length, total: questions.length, answers: graded };
}

/** Questions a learner can answer: a choice needs options, the others only an answer. */
export function usableQuestions(questions: QuizQuestion[] | undefined): QuizQuestion[] {
  return (questions ?? []).filter((q) => q.question?.trim() && q.answer?.trim() && (isTyped(q) || (q.options ?? []).filter((o) => o.trim()).length >= 2));
}

/** 0 means no limit. */
export function lessonPlays(questions: QuizQuestion[] | undefined): number {
  const first = (questions ?? []).find((q) => typeof q.plays === 'number');
  return first && Number.isInteger(first.plays) && first.plays! >= 0 ? first.plays! : DEFAULT_PLAYS;
}

/** The comprehension result the server saved with a submission. */
export function savedComprehension(details: unknown): { correct: number; total: number } | null {
  const c = (details as { comprehension?: { correct?: unknown; total?: unknown } } | null | undefined)?.comprehension;
  return c && Number.isFinite(c.correct) && Number.isFinite(c.total) && Number(c.total) > 0 ? { correct: Number(c.correct), total: Number(c.total) } : null;
}
