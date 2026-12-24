import type { QuizAnswerResult, WritingEssay } from './types';

/** The teacher's mark for one essay or spoken answer, kept in `details.writing.marks` by question id. No code here judges the quality of an essay. */
export type WritingMark = { ta?: number; cc?: number; fc?: number; lr?: number; gra?: number; p?: number; overall?: number; score?: number; max?: number };
export type Criterion = 'ta' | 'cc' | 'fc' | 'lr' | 'gra' | 'p';

const TOEIC_MAX: Record<string, number> = { picture: 3, email: 4, essay: 5, read: 3, describe: 3, respond: 3, opinion: 5 };
const PART_LABELS: Record<string, string> = {
  task1: 'IELTS Task 1',
  task2: 'IELTS Task 2',
  picture: 'TOEIC: câu theo hình',
  email: 'TOEIC: trả lời email',
  essay: 'TOEIC: bài luận',
  part1: 'IELTS Speaking Part 1',
  part2: 'IELTS Speaking Part 2',
  part3: 'IELTS Speaking Part 3',
  read: 'TOEIC: đọc to đoạn văn',
  describe: 'TOEIC: tả hình',
  respond: 'TOEIC: trả lời câu hỏi',
  opinion: 'TOEIC: nêu ý kiến',
};

export const partLabel = (essay?: WritingEssay): string => (essay?.part && PART_LABELS[essay.part]) || essay?.exam || (essay?.speak ? 'Bài nói' : 'Bài viết');

export function ieltsCriteria(essay?: WritingEssay): { key: Criterion; label: string; check: string; optional?: boolean }[] {
  if (essay?.speak) {
    return [
      { key: 'fc', label: 'Fluency and Coherence', check: 'Nói đều, ít ngập ngừng; các ý nối với nhau hợp lý.' },
      { key: 'lr', label: 'Lexical Resource', check: 'Từ vựng đa dạng, đúng nghĩa và ít lặp.' },
      { key: 'gra', label: 'Grammatical Range and Accuracy', check: 'Có cả câu đơn và câu phức; đúng thì, đúng số ít và số nhiều.' },
      // The teacher only sees text, so this one cannot always be judged.
      { key: 'p', label: 'Pronunciation', check: 'Nghe lại giọng mình: rõ âm cuối và trọng âm.', optional: true },
    ];
  }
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
  if (essay?.part === 'read') {
    return ['Phát âm: rõ từng từ, có âm cuối.', 'Ngữ điệu: lên giọng, xuống giọng và nhấn từ quan trọng.', 'Ngắt nghỉ: dừng ở dấu câu, không dừng giữa cụm từ.'];
  }
  if (essay?.speak) {
    return [
      essay.part === 'describe' ? 'Nội dung: tả đúng người, vật và việc có trong hình.' : 'Nội dung: trả lời đúng câu hỏi, có lý do hoặc ví dụ.',
      'Độ trôi chảy: nói đều, ít ngập ngừng.',
      'Ngữ pháp và từ vựng: đúng thì, dùng từ đúng nghĩa.',
      'Phát âm: rõ âm cuối và trọng âm.',
    ];
  }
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

/** The overall band: the mean of the criteria that were given. */
export function meanBand(essay: WritingEssay | undefined, mark: WritingMark): number {
  const given = ieltsCriteria(essay).flatMap((c) => mark[c.key] ?? []);
  return halfBand(given.reduce((a, b) => a + b, 0) / given.length);
}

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
