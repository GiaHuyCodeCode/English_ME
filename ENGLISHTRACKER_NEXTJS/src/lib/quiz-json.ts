import type { QuizQuestion } from './types';

export type ParsedQuiz = { title: string; passage: string; questions: QuizQuestion[]; warnings: string[] };

type Json = Record<string, unknown>;

const MAX_OPTIONS = 4;
const QUIZ_KEYS = ['title', 'passage', 'questions'];
const QUESTION_KEYS = ['id', 'kind', 'question', 'options', 'answer', 'accept', 'explanation', 'hint', 'translation', 'knowledgeArea', 'evidence'];

/** IELTS statement questions: the teacher writes only the kind, the options are always these. */
export const FIXED_OPTIONS: Record<string, string[]> = {
  tfng: ['True', 'False', 'Not Given'],
  ynng: ['Yes', 'No', 'Not Given'],
};

const isObject = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown): string => (typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '');
const has = (v: unknown) => v !== undefined && v !== null && v !== '';
const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

export const optionLetter = (index: number) => String.fromCharCode(65 + index);

/** The option without a letter the author typed in front, such as "B. goes" or "(B) goes". */
export function cleanOptionText(option: string | undefined, letter: string): string {
  if (!option) return '';
  return option.trim().replace(new RegExp(`^(\\(${letter}\\)|${letter}\\s*[.\\-/):])\\s*`, 'i'), '');
}

/**
 * Same rule as `normalizeGapAnswer` in SubmissionService.java. Stricter than `normalizeAnswer` for listening:
 * apostrophes, hyphens and accents count, so "its" is not "it's".
 */
function normalizeGapAnswer(s: string): string {
  return s.replace(/[\u2018\u2019]/g, "'").toLowerCase().replace(/[ \t\n\r\u00a0]+/g, ' ').replace(/[ .!?]+$/, '').trim();
}

export function gapAnswerMatches(q: Pick<QuizQuestion, 'answer' | 'accept'>, typed: string): boolean {
  const t = normalizeGapAnswer(typed);
  return t !== '' && [q.answer, ...(q.accept ?? [])].some((a) => normalizeGapAnswer(a) === t);
}

export function quizAnswerMatches(q: Pick<QuizQuestion, 'kind' | 'answer' | 'accept'>, given: string): boolean {
  if (q.kind === 'gap') return gapAnswerMatches(q, given);
  return Boolean(given.trim()) && same(given.trim(), (q.answer ?? '').trim());
}

/** The letter of the right option; `answer` is an option's text or a letter. */
export function readAnswer(answer: string, options: string[], label: string, warnings: string[]): string {
  const typedLetter = answer.match(/^\(?([a-z])\s*[.):]?$/i)?.[1].toUpperCase();
  const byLetter = typedLetter ? typedLetter.charCodeAt(0) - 65 : -1;
  const find = (match: (o: string, i: number) => boolean) => options.findIndex(match);
  let byText = find((o) => o === answer);
  if (byText < 0) byText = find((o) => same(o, answer));
  if (byText < 0) byText = find((o, i) => same(cleanOptionText(o, optionLetter(i)), cleanOptionText(answer, optionLetter(i))));
  if (byText >= 0) {
    if (byLetter >= 0 && byLetter < options.length && byLetter !== byText) {
      warnings.push(`${label}: đáp án "${answer}" vừa là nội dung của lựa chọn ${optionLetter(byText)}, vừa có thể hiểu là lựa chọn ${typedLetter}. Hệ thống lấy lựa chọn ${optionLetter(byText)}.`);
    }
    return optionLetter(byText);
  }
  if (byLetter >= 0 && byLetter < options.length) return optionLetter(byLetter);
  throw new Error(`${label}: đáp án "${answer}" không trùng lựa chọn nào trong "options".`);
}

function parseQuestion(raw: unknown, index: number, warnings: string[]): Omit<QuizQuestion, 'id'> {
  const label = `Câu ${index + 1}`;
  if (!isObject(raw)) throw new Error(`${label} không phải là đối tượng JSON.`);
  const question = str(raw.question);
  const answer = typeof raw.answer === 'boolean' ? String(raw.answer) : str(raw.answer);
  const gap = raw.kind === 'gap';
  const fixed = typeof raw.kind === 'string' && Object.hasOwn(FIXED_OPTIONS, raw.kind) ? FIXED_OPTIONS[raw.kind] : undefined;
  if (!question) throw new Error(`${label} thiếu "question".`);
  if (!answer || (gap && !normalizeGapAnswer(answer))) throw new Error(`${label} thiếu "answer".`);
  if (has(raw.kind) && !gap && !fixed && raw.kind !== 'choice') warnings.push(`${label}: "kind" chỉ nhận "gap", "tfng" hoặc "ynng" nên câu này được xem là câu trắc nghiệm.`);

  const rest = {
    question,
    explanation: str(raw.explanation),
    ...Object.fromEntries(['hint', 'translation', 'knowledgeArea', 'evidence'].map((k) => [k, str(raw[k])]).filter(([, v]) => v)),
  };
  if (gap) {
    const accept = Array.isArray(raw.accept) ? raw.accept.map(str).filter(Boolean) : [];
    return { ...rest, kind: 'gap', options: [], answer, ...(accept.length ? { accept } : {}) };
  }
  if (fixed) {
    const right = fixed.findIndex((o) => same(o, answer) || same(o.replace(/[a-z ]/g, ''), answer));
    if (right < 0) throw new Error(`${label}: "answer" phải là ${fixed.map((o) => `"${o}"`).join(', ')}.`);
    return { ...rest, options: [...fixed], answer: optionLetter(right) };
  }
  const options = Array.isArray(raw.options) ? raw.options.map(str) : [];
  while (options.length && !options[options.length - 1]) options.pop();
  if (options.length < 2 || options.length > MAX_OPTIONS) {
    throw new Error(`${label} cần từ 2 đến ${MAX_OPTIONS} lựa chọn trong "options"${options.length ? '' : ', hoặc đặt "kind": "gap" nếu là câu điền từ'}.`);
  }
  const blank = options.indexOf('');
  if (blank >= 0) throw new Error(`${label}: lựa chọn ${optionLetter(blank)} đang trống.`);
  if (new Set(options.map((o) => o.toLowerCase())).size < options.length) warnings.push(`${label} có hai lựa chọn giống nhau.`);
  return { ...rest, options, answer: readAnswer(answer, options, label, warnings) };
}

/** Past submissions point at question ids, so a unique id that is already there never changes. */
function questionIds(questions: Json[]): (string | number)[] {
  const used = new Set<string>();
  const kept = questions.map((q) => {
    const id = typeof q.id === 'string' ? q.id.trim() : q.id;
    if ((typeof id !== 'string' && typeof id !== 'number') || id === '' || used.has(String(id))) return undefined;
    used.add(String(id));
    return id;
  });
  let next = questions.length;
  return kept.map((id, i) => {
    if (id !== undefined) return id;
    let fresh = i + 1;
    while (used.has(String(fresh))) fresh = ++next;
    used.add(String(fresh));
    return fresh;
  });
}

/** Reads the quiz JSON: a list of questions, or `{ title, passage, questions }`. Throws a message for the teacher. */
export function parseQuizJson(text: string): ParsedQuiz {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch (e) {
    throw new Error(`JSON sai cú pháp: ${(e as Error).message}`);
  }
  const quiz: Json = Array.isArray(json) ? { questions: json } : isObject(json) ? json : {};
  if (!Array.isArray(quiz.questions) || quiz.questions.length === 0) throw new Error('JSON phải có "questions" là mảng không rỗng.');
  if (has(quiz.passage) && typeof quiz.passage !== 'string') throw new Error('"passage" phải là một chuỗi. Xuống dòng bằng \\n.');

  const warnings: string[] = [];
  const raw = quiz.questions as unknown[];
  const parsed = raw.map((q, i) => parseQuestion(q, i, warnings));
  const ids = questionIds(raw as Json[]);
  const questions = parsed.map((q, i) => ({ id: ids[i] as number, ...q }));

  const passage = str(quiz.passage);
  questions.forEach((q, i) => {
    if (!q.evidence) return;
    if (!passage) warnings.push(`Câu ${i + 1} có "evidence" nhưng bài chưa có "passage".`);
    else if (!findEvidence(passage, q.evidence)) warnings.push(`Câu ${i + 1}: không tìm thấy "evidence" trong "passage". Hãy chép đúng nguyên văn câu trong bài đọc.`);
  });

  const ignored = new Set([
    ...Object.keys(quiz).filter((k) => !QUIZ_KEYS.includes(k)),
    ...(raw as Json[]).flatMap((q) => Object.keys(q).filter((k) => !QUESTION_KEYS.includes(k))),
  ]);
  if (ignored.size) warnings.push(`Không dùng đến nên bỏ qua: ${Array.from(ignored, (k) => `"${k}"`).join(', ')}.`);
  return { title: str(quiz.title), passage, questions, warnings };
}

/** The quiz as the teacher's JSON again. Ids are written only when they are not simply 1, 2, 3... */
export function quizToJson({ title, passage, questions }: { title: string; passage?: string; questions: QuizQuestion[] }): string {
  const plainIds = questions.every((q, i) => q.id === i + 1);
  // An option whose text is itself a letter would win over the letter, so such an answer is written as "A. text".
  const answerOf = (q: QuizQuestion) => {
    if (!q.answer || q.kind === 'gap' || !(q.options ?? []).some((o) => same(o.trim(), q.answer))) return q.answer;
    return `${q.answer}. ${q.options[q.answer.charCodeAt(0) - 65] ?? ''}`;
  };
  return JSON.stringify(
    {
      title: title || undefined,
      passage: passage || undefined,
      questions: questions.map((q) => {
        const fixed = q.kind === 'gap' ? undefined : Object.keys(FIXED_OPTIONS).find((k) => FIXED_OPTIONS[k].join('|') === (q.options ?? []).join('|'));
        const fixedAnswer = fixed && FIXED_OPTIONS[fixed][(q.answer ?? '').charCodeAt(0) - 65];
        return {
          id: plainIds ? undefined : q.id,
          kind: q.kind === 'gap' ? 'gap' : fixed,
          question: q.question,
          options: q.kind === 'gap' || fixed ? undefined : q.options,
          answer: fixedAnswer || answerOf(q),
          accept: q.accept?.length ? q.accept : undefined,
          explanation: q.explanation || undefined,
          hint: q.hint || undefined,
          translation: q.translation || undefined,
          knowledgeArea: q.knowledgeArea || undefined,
          evidence: q.evidence || undefined,
        };
      }),
    },
    null,
    2,
  );
}

/** Lower case, plain quotes and single spaces, with the place of every kept character in the original. */
function fold(text: string): { chars: string; at: number[] } {
  let chars = '';
  const at: number[] = [];
  for (let i = 0; i < text.length; i++) {
    let c = text[i];
    if (/\s/.test(c)) c = ' ';
    else if (/[\u2018\u2019]/.test(c)) c = "'";
    else if (/[\u201c\u201d]/.test(c)) c = '"';
    else if (c.toLowerCase().length === 1) c = c.toLowerCase();
    if (c === ' ' && chars.endsWith(' ')) continue;
    chars += c;
    at.push(i);
  }
  return { chars, at };
}

function findEvidence(passage: string, evidence: string): [number, number] | null {
  const wanted = fold(evidence.trim()).chars;
  const { chars, at } = fold(passage);
  const start = wanted ? chars.indexOf(wanted) : -1;
  return start < 0 ? null : [at[start], at[start + wanted.length - 1] + 1];
}

/** `labels`: the questions this piece answers; `ends`: those whose evidence stops here, so the label is shown once. */
export type PassagePiece = { text: string; labels: string[]; ends: string[] };

/** The passage as paragraphs, cut where the evidence of a question starts or ends. */
export function markEvidence(passage: string, evidence: { label: string; text: string }[]): PassagePiece[][] {
  const ranges = evidence.flatMap(({ label, text }) => {
    const found = findEvidence(passage, text);
    return found ? [{ label, start: found[0], end: found[1] }] : [];
  });
  const paragraphs: PassagePiece[][] = [];
  let offset = 0;
  for (const line of passage.split('\n')) {
    const from = offset;
    const to = from + line.length;
    offset = to + 1;
    if (!line.trim()) continue;
    const cuts = Array.from(new Set([from, to, ...ranges.flatMap((r) => [r.start, r.end]).filter((c) => c > from && c < to)])).sort((a, b) => a - b);
    paragraphs.push(
      cuts.slice(0, -1).map((start, i) => {
        const on = ranges.filter((r) => r.start <= start && r.end > start);
        return { text: passage.slice(start, cuts[i + 1]), labels: on.map((r) => r.label), ends: on.filter((r) => r.end <= cuts[i + 1]).map((r) => r.label) };
      }),
    );
  }
  return paragraphs;
}

export const QUIZ_JSON_SAMPLE = `{
  "title": "G1 - Present simple",
  "questions": [
    {
      "question": "She ____ to school every day.",
      "options": ["go", "goes", "going"],
      "answer": "goes",
      "explanation": "Chủ ngữ số ít nên động từ thêm -es."
    },
    {
      "kind": "gap",
      "question": "They ____ (not / like) coffee.",
      "answer": "don't like",
      "accept": ["do not like"]
    }
  ]
}`;

export const READING_JSON_SAMPLE = `{
  "title": "R1 - Tom's shop",
  "passage": "Tom has a small shop. It opens at nine.\\n\\nHe sells bread and milk. He goes home at six.",
  "questions": [
    {
      "question": "When does the shop open?",
      "options": ["At six", "At nine", "At ten"],
      "answer": "At nine",
      "evidence": "It opens at nine."
    },
    {
      "kind": "tfng",
      "question": "Tom sells milk.",
      "answer": "True",
      "evidence": "He sells bread and milk."
    },
    {
      "kind": "gap",
      "question": "Tom goes home at ____.",
      "answer": "six",
      "accept": ["6"],
      "evidence": "He goes home at six."
    }
  ]
}`;
