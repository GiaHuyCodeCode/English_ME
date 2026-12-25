import { resolveSubmissionAnswers } from './domain-utils';
import { readRules } from './grammar-json';
import { attemptTime, gradedQuestions, sameQuestion, savedAnswers, stillWrong } from './mistakes';
import { isAssignmentVisibleToStudent } from './quest-map';
import { cleanOptionText, parseQuizJson, quizToJson } from './quiz-json';
import type { Assignment, QuizQuestion, Submission } from './types';

export type ClassMistake = {
  key: string;
  assignment: Assignment;
  question: QuizQuestion;
  /** Learners who answered the question as it is now. */
  answered: number;
  /** Names of those who got it wrong. */
  wrong: string[];
  /** The wrong answer given most often; `text` is empty when it was left blank. */
  common: { text: string; count: number };
};

/** A quiz saves the letter of an option; the teacher needs to read the option. */
export function answerText({ type }: Assignment, q: QuizQuestion, answer: string): string {
  const letter = answer.trim().toUpperCase();
  const option = type === 'multiple_choice' && q.kind !== 'gap' && /^[A-Z]$/.test(letter) ? q.options?.[letter.charCodeAt(0) - 65] : undefined;
  return option ? `${letter}. ${cleanOptionText(option, letter)}` : answer.trim();
}

const fold = (answer: string) => answer.toLowerCase().replace(/\s+/g, ' ').replace(/[ .!?]+$/, '').trim();

/** The questions most learners got wrong, worst first. Each learner counts once per question, with their newest attempt. */
export function collectClassMistakes(
  submissions: Submission[],
  assignments: Assignment[],
  { sinceMs = 0, minWrong = 2, limit = 10 }: { sinceMs?: number; minWrong?: number; limit?: number } = {},
): ClassMistake[] {
  const lessons = new Map(
    assignments.filter((a) => isAssignmentVisibleToStudent(a)).map((a) => [a.id, { assignment: a, questions: gradedQuestions(a) ?? [] }]),
  );
  const real = submissions
    .filter((s) => Number(s.durationMs) > 0 && attemptTime(s) >= sinceMs && !resolveSubmissionAnswers(s).isAutoSubmit)
    .sort((a, b) => attemptTime(b) - attemptTime(a));

  type Tally = Omit<ClassMistake, 'answered' | 'common'> & { learners: Set<string>; answers: Map<string, ClassMistake['common']> };
  const tallies = new Map<string, Tally>();
  for (const sub of real) {
    const lesson = lessons.get(sub.assignmentId);
    if (!lesson) continue;
    const { assignment, questions } = lesson;
    const learner = sub.studentId || sub.studentName;
    for (const saved of savedAnswers(sub, assignment)) {
      const question = saved && questions.find((q) => String(q.id) === String(saved.questionId));
      if (!question || !sameQuestion(assignment.type, saved, question)) continue;
      const key = `${assignment.id}:${question.id}`;
      const tally: Tally = tallies.get(key) ?? { key, assignment, question, wrong: [], learners: new Set(), answers: new Map() };
      tallies.set(key, tally);
      if (tally.learners.has(learner)) continue;
      tally.learners.add(learner);
      if (!stillWrong(assignment.type, saved, question)) continue;
      tally.wrong.push(sub.studentName);
      const typed = String(saved.studentAnswer ?? '');
      const same = tally.answers.get(fold(typed)) ?? { text: answerText(assignment, question, typed), count: 0 };
      same.count++;
      tally.answers.set(fold(typed), same);
    }
  }
  return Array.from(tallies.values())
    .filter((t) => t.wrong.length >= minWrong)
    .sort((a, b) => b.wrong.length - a.wrong.length || a.learners.size - b.learners.size)
    .slice(0, limit)
    .map(({ learners, answers, ...rest }) => ({
      ...rest,
      answered: learners.size,
      common: Array.from(answers.values()).sort((a, b) => b.count - a.count)[0],
    }));
}

/** Makes sense without its lesson, and the new-quiz form can read it back. */
function standsAlone({ assignment, question }: ClassMistake): boolean {
  if (assignment.type !== 'multiple_choice' || (assignment.passage && !readRules(assignment.passage)) || assignment.pdfUrl || assignment.imageUrl) return false;
  if (!['choice', 'gap'].includes(question.kind ?? 'choice')) return false;
  try {
    parseQuizJson(quizToJson({ title: '', questions: [question] }));
    return true;
  } catch {
    return false;
  }
}

/** The quiz to paste into the new-quiz form, and how many of the questions could not go in it. */
export function reviewQuiz(mistakes: ClassMistake[]): { json: string; count: number; skipped: number } {
  const questions = mistakes.filter(standsAlone).map(({ question }, i) => ({ ...question, id: i + 1, evidence: undefined }));
  return {
    json: questions.length ? quizToJson({ title: 'Ôn tập câu hay sai', questions }) : '',
    count: questions.length,
    skipped: mistakes.length - questions.length,
  };
}
