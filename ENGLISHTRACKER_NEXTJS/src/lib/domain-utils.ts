import { Assignment, Submission } from './types';
import { toLocalDateString } from './utils';

function levenshtein(a: string, b: string): number {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)),
  );
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

export function isFuzzyMatch(student: string, correct: string, threshold = 0.8): boolean {
  const a = student.trim().toLowerCase();
  const b = correct.trim().toLowerCase();
  if (!a || !b) return false;
  if (a === b) return true;
  const maxLen = Math.max(a.length, b.length);
  return maxLen === 0 ? true : 1 - levenshtein(a, b) / maxLen >= threshold;
}

export const ASSIGNMENT_VALIDATION_RULES: Record<string, (a: Partial<Assignment>) => boolean> = {
  vocabulary: a => Array.isArray(a.vocabCards) && a.vocabCards.length > 0,
  multiple_choice: a => Array.isArray(a.questions) && a.questions.length > 0,
  vocab_context: a => Array.isArray(a.keywords) && a.keywords.length > 0,
  rewrite_vocab: a => Array.isArray(a.keywords) && a.keywords.length > 0,
  dictation: a => (Array.isArray(a.sentences) && a.sentences.length > 0) || Boolean(a.passage),
  shadowing: a => (Array.isArray(a.sentences) && a.sentences.length > 0) || Boolean(a.passage),
  grammar: a => Boolean(a.pdfUrl || a.passage),
  repetition: a => (Array.isArray(a.vocabCards) && a.vocabCards.length > 0) || (Array.isArray(a.keywords) && a.keywords.length > 0) || Boolean(a.passage),
};

export function validateAssignmentData(a: Partial<Assignment>): { valid: boolean; reason?: string } {
  if (!a.type) return { valid: false, reason: 'Thiếu loại bài tập (type)' };
  if (!a.title || !a.title.trim()) return { valid: false, reason: 'Thiếu tiêu đề bài tập' };

  const rule = ASSIGNMENT_VALIDATION_RULES[a.type];
  if (!rule) return { valid: false, reason: `Loại bài tập không hợp lệ: "${a.type}"` };
  if (!rule(a)) return { valid: false, reason: `Bài tập loại "${a.type}" đang thiếu thành phần dữ liệu bắt buộc` };
  return { valid: true };
}

export const STAGE_CONFIG = [
  { label: 'Chưa học',            bar: 'bg-slate-400',   badge: 'bg-slate-500/10 text-slate-400 border-slate-500/20',     interval: '—'       },
  { label: 'Stage 1',             bar: 'bg-red-400',     badge: 'bg-red-500/10 text-red-400 border-red-500/20',           interval: '1 ngày'  },
  { label: 'Stage 2',             bar: 'bg-amber-400',   badge: 'bg-amber-500/10 text-amber-400 border-amber-500/20',       interval: '3 ngày'  },
  { label: 'Stage 3',             bar: 'bg-yellow-400',  badge: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',    interval: '7 ngày'  },
  { label: 'Stage 4',             bar: 'bg-indigo-400',  badge: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',    interval: '14 ngày' },
  { label: '🏆 Master (Stage 5)', bar: 'bg-emerald-400', badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', interval: '30 ngày' },
];

export const REVIEW_INTERVALS = [1, 3, 7, 14, 30];

export function parseBoolean(val: any): boolean {
  return val === true || val === 'true' || val === 'TRUE' || val === 1 || val === '1';
}

export function getLocalDateString(dateInput?: string | Date): string {
  if (!dateInput) return toLocalDateString(new Date());
  return toLocalDateString(dateInput);
}

export function getSRRoundForDiff(diff: number): number | null {
  if (diff === 1) return 2;
  if (diff === 3) return 3;
  if (diff === 10) return 4;
  if (diff === 24) return 5;
  if (diff === 54) return 6;
  return null;
}

export function resolveSubmissionAnswers(sub: Submission, assignment?: Assignment | null) {
  let detailsObj: any = {};
  if (sub.details) {
    if (typeof sub.details === 'string') {
      try { detailsObj = JSON.parse(sub.details); } catch {}
    } else if (typeof sub.details === 'object') {
      detailsObj = sub.details;
    }
  }

  let vocabAnswers = sub.vocabAnswers;
  if ((!vocabAnswers || vocabAnswers.length === 0) && Array.isArray(detailsObj.vocabAnswers)) {
    vocabAnswers = detailsObj.vocabAnswers;
  }

  let quizAnswers = sub.quizAnswers;
  if ((!quizAnswers || quizAnswers.length === 0) && Array.isArray(detailsObj.quizAnswers)) {
    quizAnswers = detailsObj.quizAnswers;
  }

  let dictationResults = sub.dictationResults;
  if ((!dictationResults || dictationResults.length === 0) && Array.isArray(detailsObj.dictationResults)) {
    dictationResults = detailsObj.dictationResults;
  }

  let shadowingResults = sub.shadowingResults;
  if ((!shadowingResults || shadowingResults.length === 0) && Array.isArray(detailsObj.shadowingResults)) {
    shadowingResults = detailsObj.shadowingResults;
  }

  let rewriteAnswers = sub.rewriteAnswers;
  if (!rewriteAnswers && detailsObj.rewriteAnswers) {
    rewriteAnswers = detailsObj.rewriteAnswers;
  }

  const isSynced100 =
    sub.isTeacherSynced ||
    detailsObj.isTeacherSynced === true ||
    detailsObj.auto_submit === true ||
    sub.score === 100;

  if (assignment && isSynced100) {
    if ((!vocabAnswers || vocabAnswers.length === 0) && assignment.type === 'vocab_context' && assignment.keywords?.length) {
      vocabAnswers = assignment.keywords.map(k => ({
        word: k.word,
        studentAnswer: k.answer || k.word,
        isCorrect: true,
        correctAnswer: k.answer || k.word,
      }));
    }
    if ((!vocabAnswers || vocabAnswers.length === 0) && (assignment.type === 'vocabulary' || assignment.type === 'repetition') && assignment.vocabCards?.length) {
      vocabAnswers = assignment.vocabCards.map(c => ({
        word: c.word,
        studentAnswer: c.word,
        isCorrect: true,
        correctAnswer: c.word,
      }));
    }
    if ((!quizAnswers || quizAnswers.length === 0) && assignment.type === 'multiple_choice' && assignment.questions?.length) {
      quizAnswers = assignment.questions.map(q => ({
        questionId: q.id,
        studentAnswer: q.answer,
        isCorrect: true,
        correctAnswer: q.answer,
        explanation: q.explanation || '',
        knowledgeArea: q.knowledgeArea,
      }));
    }
  }

  return {
    vocabAnswers,
    quizAnswers,
    dictationResults,
    shadowingResults,
    rewriteAnswers,
    isAutoSubmit: detailsObj.auto_submit === true || Boolean(sub.isTeacherSynced),
  };
}

export function generateTeacherSyncAnswers(a: Assignment) {
  const result: any = {
    vocabAnswers: [],
    quizAnswers: [],
    dictationResults: [],
    shadowingResults: [],
    rewriteAnswers: undefined,
  };

  if (a.type === 'vocabulary' || a.type === 'repetition') {
    result.vocabAnswers = (a.vocabCards || []).map(c => ({
      word: c.word,
      studentAnswer: c.word,
      isCorrect: true,
      correctAnswer: c.word,
    }));
  } else if (a.type === 'vocab_context') {
    result.vocabAnswers = (a.keywords || []).map(k => ({
      word: k.word,
      studentAnswer: k.answer || k.word,
      isCorrect: true,
      correctAnswer: k.answer || k.word,
    }));
  } else if (a.type === 'multiple_choice') {
    result.quizAnswers = (a.questions || []).map(q => ({
      questionId: q.id,
      studentAnswer: q.answer,
      isCorrect: true,
      correctAnswer: q.answer,
      explanation: q.explanation || '',
      knowledgeArea: q.knowledgeArea,
    }));
  } else if (a.type === 'rewrite_vocab' && a.questions?.length) {
    result.quizAnswers = a.questions.map(q => ({
      questionId: q.id,
      question: q.question,
      studentAnswer: q.answer,
      accuracy: 100,
      isCorrect: true,
      correctAnswer: q.answer,
      explanation: '',
      ...(q.essay ? { wordCount: 0 } : {}),
    }));
  } else if (a.type === 'rewrite_vocab') {
    const kws = (a.keywords || []).map(k => k.word);
    result.rewriteAnswers = {
      studentText: 'Đã đồng bộ hoàn thành bởi Giáo viên.',
      foundKeywords: kws,
      missingKeywords: [],
    };
  }

  return result;
}
