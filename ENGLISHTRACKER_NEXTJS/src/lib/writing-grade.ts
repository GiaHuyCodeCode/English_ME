import { cjkChars, foldWidth, hasCjk, spaceCjk } from './cjk';
import { isFuzzyMatch } from './domain-utils';
import { readRules } from './grammar-json';
import { bestAnswer } from './sentence-scoring';
import type { Assignment, LessonKind, QuizAnswerResult, QuizQuestion, RewriteAnswerResult, Submission, VocabAnswerResult, VocabKeyword, WritingEssay } from './types';

/** What the learner sends for one task: the first try of a sentence, an essay with the seconds spent on it, or the words heard and the seconds spoken. */
export type WritingAnswer = { questionId: number; studentAnswer: string; seconds?: number };

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
const average = (sum: number, count: number) => (count ? Math.round(sum / count) : 0);
const literal = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Splits a passage at its [words]. A bracket without a keyword cannot be graded, so it stays plain text. */
export function passageParts(passage: string, keywords: VocabKeyword[]): { text: string; keyword?: VocabKeyword }[] {
  return passage
    .split(/(\[[^\]]+\])/)
    .filter(Boolean)
    .map((part) => {
      const text = part.match(/^\[([^\]]+)\]$/)?.[1].trim();
      if (text === undefined) return { text: part };
      const keyword = keywords.find((k) => same(k.word, text));
      return keyword ? { text, keyword } : { text };
    });
}

/** Same rule as `meaningMatches` in SubmissionService.java. */
export function meaningMatches(keyword: VocabKeyword, typed: string): boolean {
  return [keyword.answer, ...(keyword.accept ?? [])].some((meaning) => isFuzzyMatch(typed, meaning || ''));
}

/** `answers` is keyed by the keyword's own word; `overridden` holds the words the learner marked as correct. */
export function gradeContext(keywords: VocabKeyword[], answers: Record<string, string>, overridden: Iterable<string> = []): { score: number; vocabAnswers: VocabAnswerResult[] } {
  const marked = Array.from(overridden);
  const vocabAnswers = keywords.map((k) => {
    const studentAnswer = answers[k.word] ?? '';
    const isCorrect = Boolean(studentAnswer.trim()) && (marked.some((w) => same(w, k.word)) || meaningMatches(k, studentAnswer));
    return { word: k.word, studentAnswer, isCorrect, correctAnswer: k.answer };
  });
  return { score: average(vocabAnswers.filter((a) => a.isCorrect).length * 100, keywords.length), vocabAnswers };
}

/** Same rule as the server: one word must stand alone ("good" is not "go"); a phrase is looked up as written. */
function usesWord(text: string, word: string): boolean {
  if (word.includes(' ')) return text.toLowerCase().includes(word.toLowerCase());
  return new RegExp(`(^|[^a-z0-9])${literal(word)}(?![a-z0-9])`, 'i').test(text);
}

export function gradeKeywords(keywords: VocabKeyword[], studentText: string): { score: number; rewriteAnswers: RewriteAnswerResult } {
  const seen = new Set<string>();
  const foundKeywords: string[] = [];
  const missingKeywords: string[] = [];
  for (const k of keywords) {
    const word = (k?.word ?? '').trim();
    if (!word || seen.has(word.toLowerCase())) continue;
    seen.add(word.toLowerCase());
    (usesWord(studentText, word) ? foundKeywords : missingKeywords).push(word);
  }
  return { score: average(foundKeywords.length * 100, seen.size), rewriteAnswers: { studentText, foundKeywords, missingKeywords } };
}

const HAS_LETTER = new RegExp('[\\p{L}\\p{N}]', 'u');

/** Counted as in the exams: "well-known" and "don't" are one word, a lone dash is none. Every CJK character is a word. */
export function wordCount(text: string): number {
  const folded = foldWidth(text);
  return cjkChars(folded).length + spaceCjk(folded).split(/\s+/).filter((w) => HAS_LETTER.test(w) && !hasCjk(w)).length;
}

/** TOEIC lets the learner change the form of a given word, so the regular endings count as well. */
export function usesAnyForm(text: string, word: string): boolean {
  const w = word.trim().toLowerCase();
  if (!w) return true;
  const stem = literal(w.slice(0, -1));
  const last = literal(w.slice(-1));
  const forms = `${literal(w)}(?:s|es|d|ed|ing|${last}ed|${last}ing)?${w.endsWith('y') ? `|${stem}(?:ies|ied)` : ''}${w.endsWith('e') ? `|${stem}ing` : ''}`;
  return new RegExp(`(^|[^a-z0-9])(?:${forms})(?![a-z0-9])`, 'i').test(text);
}

/** Completion, not quality: the share of the minimum length reached and of the given words used. Speaking for half of the time given is enough, even if no word was heard. */
export function essayCompletion(essay: WritingEssay, text: string, seconds = 0): number {
  if (essay.speak) return Math.round(Math.min(100, (seconds * 200) / essay.speak));
  const count = wordCount(text);
  if (!count) return 0;
  const parts: number[] = [];
  if (essay.minWords) parts.push(Math.min(100, (count * 100) / essay.minWords));
  if (essay.words?.length) parts.push((essay.words.filter((w) => usesAnyForm(text, w)).length * 100) / essay.words.length);
  return parts.length ? Math.round(parts.reduce((a, b) => a + b, 0) / parts.length) : 100;
}

/** Same rules as WritingGrading.java. */
export function gradeWriting(questions: QuizQuestion[], answers: WritingAnswer[]): { score: number; quizAnswers: QuizAnswerResult[] } {
  const quizAnswers = questions.map((q): QuizAnswerResult => {
    const sent = answers.find((a) => String(a.questionId) === String(q.id));
    const studentAnswer = sent?.studentAnswer ?? '';
    const seconds = sent?.seconds !== undefined && q.essay?.speak ? Math.min(sent.seconds, q.essay.speak) : sent?.seconds;
    const { accuracy, model } = q.essay ? { accuracy: essayCompletion(q.essay, studentAnswer, seconds), model: '' } : bestAnswer(studentAnswer, q.answer, q.accept);
    return {
      questionId: q.id,
      question: q.question,
      studentAnswer,
      accuracy,
      isCorrect: accuracy === 100,
      correctAnswer: model,
      explanation: '',
      ...(q.essay ? { wordCount: wordCount(studentAnswer), ...(seconds !== undefined ? { seconds } : {}) } : {}),
    };
  });
  return { score: average(quizAnswers.reduce((sum, a) => sum + (a.accuracy ?? 0), 0), questions.length), quizAnswers };
}

/** rewrite_vocab holds writing tasks (kept in `questions`) or the older paragraph with given words. A submission is shown the way it was made. */
export function isWritingTasks(assignment: Pick<Assignment, 'questions'>, submission?: Pick<Submission, 'quizAnswers' | 'rewriteAnswers'> | null): boolean {
  if (submission?.quizAnswers?.length) return true;
  if (submission?.rewriteAnswers) return false;
  return Boolean(assignment.questions?.length);
}

export const hasEssay = (assignment: Pick<Assignment, 'type' | 'questions'>): boolean =>
  assignment.type === 'rewrite_vocab' && Array.isArray(assignment.questions) && assignment.questions.some((q) => q.essay);

export const isSpeakingLesson = (assignment: Pick<Assignment, 'questions'>): boolean =>
  Array.isArray(assignment.questions) && assignment.questions.some((q) => q.essay?.speak);

export function lessonKind(assignment: Pick<Assignment, 'type' | 'questions' | 'passage'>): LessonKind {
  if (assignment.type === 'rewrite_vocab' && isSpeakingLesson(assignment)) return 'free_speaking';
  if (assignment.type === 'multiple_choice' && readRules(assignment.passage)) return 'grammar_lesson';
  return assignment.type;
}
