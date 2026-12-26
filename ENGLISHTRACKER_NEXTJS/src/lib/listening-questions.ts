import { foldWidth, hasCjk } from './cjk';
import { alignDictation } from './dictation-scoring';
import { isTyped } from './quiz-json';
import type { QuizQuestion } from './types';

export const DEFAULT_PLAYS = 2;

const NOT_IN_CJK = new RegExp('[^\\p{L}\\p{N}\\p{M}]', 'gu');

/**
 * Same rule as `normalizeAnswer` in SubmissionService.java: lower case, letters and digits only, single spaces.
 * Chinese and Japanese keep their characters, and spaces do not count there.
 */
export function normalizeAnswer(s: string | null | undefined): string {
  const text = foldWidth(s ?? '').toLowerCase();
  if (hasCjk(text)) return text.replace(NOT_IN_CJK, '');
  return text.replace(/[^a-z0-9\s\u00c0-\u024f\u1e00-\u1eff]/g, '').replace(/\s+/g, ' ').trim();
}

const currency = (s: string) => /[£$€]/.exec(s)?.[0];
/** "$15" is not "£15", although they compare alike once punctuation is dropped. A missing symbol is fine. */
const otherMoney = (a: string, b: string) => Boolean(currency(a) && currency(b) && currency(a) !== currency(b));

/** A gap is also right when dictation would call it perfect (7 = seven, £15 = 15 pounds). Same in SubmissionService.java. */
export function answerMatches(q: QuizQuestion, typed: string): boolean {
  const t = normalizeAnswer(typed);
  if (!t) return false;
  const answers = q.kind === 'gap' ? [q.answer, ...(q.accept ?? [])] : [q.answer];
  return answers.some((a) => (t === normalizeAnswer(a) && !otherMoney(a, typed)) || (q.kind === 'gap' && alignDictation(a, typed).perfect));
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
