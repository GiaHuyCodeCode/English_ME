import type { QuizAnswerResult, WritingEssay } from './types';

/** The teacher's mark for one essay, kept in `details.writing.marks` by question id. No code here judges the quality of an essay. */
export type WritingMark = { ta?: number; cc?: number; lr?: number; gra?: number; overall?: number; score?: number; max?: number };
export type Criterion = 'ta' | 'cc' | 'lr' | 'gra';

const TOEIC_MAX: Record<string, number> = { picture: 3, email: 4, essay: 5 };
const PART_LABELS: Record<string, string> = { task1: 'IELTS Task 1', task2: 'IELTS Task 2', picture: 'TOEIC: câu theo hình', email: 'TOEIC: trả lời email', essay: 'TOEIC: bài luận' };

export const partLabel = (essay?: WritingEssay): string => (essay?.part && PART_LABELS[essay.part]) || essay?.exam || 'Bài viết';

export function ieltsCriteria(essay?: WritingEssay): { key: Criterion; label: string; check: string }[] {
  const response = essay?.part === 'task1';
  return [
    response
      ? { key: 'ta', label: 'Task Achievement', check: 'Bài nêu đủ các ý chính của đề và có câu tổng quan.' }
      : { key: 'ta', label: 'Task Response', check: 'Bài trả lời đúng mọi phần của đề, có quan điểm rõ và ví dụ.' },
    { key: 'cc', label: 'Coherence and Cohesion', check: 'Mỗi đoạn có một ý chính, các câu nối với nhau hợp lý.' },
    { key: 'lr', label: 'Lexical Resource', check: 'Từ vựng đa dạng, đúng nghĩa, đúng chính tả và ít lặp.' },
    { key: 'gra', label: 'Grammatical Range and Accuracy', check: 'Có cả câu đơn và câu phức; đã soát thì, mạo từ và số ít, số nhiều.' },
  ];
}

export function selfCheckList(essay?: WritingEssay): string[] {
  if (essay?.exam === 'IELTS') return ieltsCriteria(essay).map((c) => `${c.label}: ${c.check}`);
  return [
    'Ngữ pháp: câu đủ chủ ngữ và động từ, đúng thì, đúng số ít và số nhiều.',
    essay?.part === 'picture' ? 'Nội dung: câu nói đúng điều có trong hình và dùng đủ các từ cho sẵn.' : 'Nội dung: bài trả lời đúng và đủ các ý mà đề hỏi.',
    'Từ vựng: dùng từ đúng nghĩa, đúng chính tả.',
    essay?.part === 'picture' ? 'Trình bày: viết trọn một câu, có dấu chấm câu.' : 'Bố cục: có mở, thân, kết và từ nối giữa các ý.',
  ];
}

export const markMax = (essay?: WritingEssay): number => (essay?.exam === 'TOEIC' && essay.part && TOEIC_MAX[essay.part]) || 100;

/** IELTS rounding: .25 goes up to the half band, .75 up to the next whole band. Same as `halfBand` in WritingGrading.java. */
export const halfBand = (mean: number): number => Math.floor(mean * 2 + 0.5) / 2;

export const markText = (mark: WritingMark): string => (mark.overall !== undefined ? `Band ${mark.overall.toFixed(1)}` : `${mark.score}/${mark.max}`);

export const isEssayAnswer = (a: QuizAnswerResult): boolean => a.wordCount !== undefined;

export function savedMarks(details: unknown): Record<string, WritingMark> {
  let value = details;
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value);
    } catch {
      return {};
    }
  }
  return (value as { writing?: { marks?: Record<string, WritingMark> } } | null | undefined)?.writing?.marks ?? {};
}

/** Essays of a submission that the teacher has not marked yet. A lesson the teacher ticked as done has no text to mark. */
export function essaysToMark(submission: { quizAnswers?: QuizAnswerResult[]; details?: unknown }): number {
  if (!Array.isArray(submission.quizAnswers)) return 0;
  const marks = savedMarks(submission.details);
  return submission.quizAnswers.filter((a) => isEssayAnswer(a) && a.studentAnswer && !marks[String(a.questionId)]).length;
}
