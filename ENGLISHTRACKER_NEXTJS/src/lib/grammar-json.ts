import { isTyped, parseQuizJson, quizToJson, type ParsedQuiz } from './quiz-json';
import type { Assignment, GrammarRule, QuizQuestion } from './types';
import { LANGUAGE } from '@/lib/language';

/**
 * A grammar lesson is a `multiple_choice` lesson whose `passage` holds its rules as `{ schemaVersion, rules }`.
 * The server checks the same shape in GrammarLesson.java.
 */
const SCHEMA_VERSION = 1;
const RULE_KEYS = ['title', 'text', 'form', 'examples', 'mistake'];

type Json = Record<string, unknown>;
const isObject = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown): string => (typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '');
/** One string, or a list with one line each. */
const lines = (v: unknown): string => (Array.isArray(v) ? v : [v]).map(str).filter(Boolean).join('\n');
/** A list is easier to edit, but it would lose the blank line between paragraphs. */
const asLines = (text?: string) => (text?.includes('\n') && !/\n\s*\n/.test(text) ? text.split('\n') : text);

/** The rules kept in a lesson's passage, or null when it is a reading text or empty. */
export function readRules(passage: unknown): GrammarRule[] | null {
  if (typeof passage !== 'string' || !passage.trimStart().startsWith('{')) return null;
  try {
    const { rules } = JSON.parse(passage) as { rules?: unknown };
    return Array.isArray(rules) && rules.length ? rules : null;
  } catch {
    return null;
  }
}

function parseRule(raw: unknown, index: number, unused: Set<string>): GrammarRule {
  const label = `Quy tắc ${index + 1}`;
  if (!isObject(raw)) throw new Error(`${label} phải nằm trong { ... }.`);
  Object.keys(raw).filter((k) => !RULE_KEYS.includes(k)).forEach((k) => unused.add(k));
  const title = str(raw.title);
  if (!title) throw new Error(`${label} thiếu "title".`);
  const text = lines(raw.text);
  const form = lines(raw.form);

  const pairs: [unknown, unknown][] = Array.isArray(raw.examples)
    ? raw.examples.map((e) => (isObject(e) ? [e.en, e.vi] : [e, '']))
    : isObject(raw.examples) ? Object.entries(raw.examples) : raw.examples === undefined ? [] : [[raw.examples, '']];
  const examples = pairs.map(([en, vi], i) => {
    if (!str(en)) throw new Error(`${label}: ví dụ ${i + 1} thiếu câu ${LANGUAGE.name}.`);
    return { en: str(en), ...(str(vi) ? { vi: str(vi) } : {}) };
  });

  let mistake: GrammarRule['mistake'];
  if (raw.mistake !== undefined && raw.mistake !== null) {
    const pair = isObject(raw.mistake) ? raw.mistake : {};
    mistake = { wrong: str(pair.wrong), right: str(pair.right) };
    if (!mistake.wrong || !mistake.right) throw new Error(`${label}: "mistake" phải có đủ "wrong" (câu sai) và "right" (câu đúng).`);
  }
  if (!text && !form && !examples.length && !mistake) throw new Error(`${label} chưa có nội dung. Hãy thêm "text", "form" hoặc "examples".`);
  return { title, ...(text ? { text } : {}), ...(form ? { form } : {}), ...(examples.length ? { examples } : {}), ...(mistake ? { mistake } : {}) };
}

/** Reads the JSON of a grammar lesson. Throws a message for the teacher. `saved`: the questions of the lesson being edited. */
export function parseGrammarJson(text: string, saved: QuizQuestion[] = []): ParsedQuiz {
  const quiz = parseQuizJson(text, saved, true);
  const { rules } = JSON.parse(text) as Json;
  if (!quiz.title) throw new Error('JSON thiếu "title" (tên bài).');
  if (!Array.isArray(rules) || !rules.length) throw new Error('JSON phải có "rules" với ít nhất 1 quy tắc. Bài chỉ có câu hỏi thì tạo ở ô "Trắc nghiệm".');
  const unused = new Set<string>();
  const parsed = rules.map((r, i) => parseRule(r, i, unused));
  if (unused.size) quiz.warnings.push(`Trong "rules" có phần không dùng đến nên bỏ qua: ${Array.from(unused, (k) => `"${k}"`).join(', ')}.`);
  return { ...quiz, passage: JSON.stringify({ schemaVersion: SCHEMA_VERSION, rules: parsed }) };
}

/** For editing a saved lesson, so the question ids are written out. */
export function grammarToJson({ title, passage, questions }: Pick<Assignment, 'title' | 'passage' | 'questions'>): string {
  const { title: name, ...quiz } = JSON.parse(quizToJson({ title, questions: questions ?? [] }, { withIds: true })) as Json;
  const rules = (readRules(passage) ?? []).map(({ text, form, examples, ...rule }) => ({
    title: rule.title,
    text: asLines(text),
    form: asLines(form),
    // A map is shorter, but it keeps only one of two examples with the same sentence.
    examples: examples && (new Set(examples.map((e) => e.en)).size < examples.length ? examples : Object.fromEntries(examples.map((e) => [e.en, e.vi ?? '']))),
    mistake: rule.mistake,
  }));
  return JSON.stringify({ title: name, rules, ...quiz }, null, 2);
}

/** What the teacher reads in the preview next to a question. */
export const answerText = (q: QuizQuestion): string =>
  isTyped(q) ? [q.answer, ...(q.accept ?? [])].join(' / ') : `${q.answer}. ${q.options[q.answer.charCodeAt(0) - 65] ?? ''}`;

export const GRAMMAR_JSON_SAMPLE = `{
  "title": "G1 - Present perfect",
  "rules": [
    {
      "title": "Cách dùng",
      "text": "Nói về việc bắt đầu trong quá khứ và còn tiếp tục đến bây giờ.",
      "form": ["S + have/has + V3", "S + have/has + not + V3"],
      "examples": {
        "I have lived here for two years.": "Tôi đã sống ở đây được hai năm."
      },
      "mistake": { "wrong": "I have see it.", "right": "I have seen it." }
    }
  ],
  "questions": [
    {
      "question": "She ____ here since 2020.",
      "options": ["works", "has worked", "is working"],
      "answer": "has worked",
      "explanation": "Có \\"since 2020\\" nên dùng has + V3."
    },
    { "kind": "gap", "question": "They ____ (not / finish) yet.", "answer": "haven't finished", "accept": ["have not finished"] },
    { "kind": "fix", "question": "She have seen it.", "answer": "She has seen it." },
    { "kind": "order", "answer": "I have never been there." }
  ]
}`;
