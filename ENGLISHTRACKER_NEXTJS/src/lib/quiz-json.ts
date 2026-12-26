import { foldWidth, hasCjk } from './cjk';
import { sentenceAccuracy, sentenceMatches } from './sentence-scoring';
import type { QuizQuestion } from './types';

export type ParsedQuiz = { title: string; passage: string; questions: QuizQuestion[]; warnings: string[] };

type Json = Record<string, unknown>;

const MAX_OPTIONS = 10;
const QUIZ_KEYS = ['title', 'passage', 'options', 'questions'];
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

/** A question without options: its `answer` is the text itself. */
export const isTyped = (q: Pick<QuizQuestion, 'kind'>) => q.kind === 'gap' || q.kind === 'fix' || q.kind === 'order';

export const optionLetter = (index: number) => String.fromCharCode(65 + index);

/** The letter picked with a key (1-9 or A-J) on a question with `count` options, or ''. */
export function optionForKey(key: string, count: number): string {
  const index = /^[1-9]$/.test(key) ? Number(key) - 1 : /^[a-z]$/i.test(key) ? key.toUpperCase().charCodeAt(0) - 65 : -1;
  return index >= 0 && index < count ? optionLetter(index) : '';
}

/** The option without a letter the author typed in front, such as "B. goes" or "(B) goes". */
export function cleanOptionText(option: string | undefined, letter: string): string {
  if (!option) return '';
  return option.trim().replace(new RegExp(`^(\\(${letter}\\)|${letter}\\s*[.\\-/):])\\s*`, 'i'), '');
}

const CJK_IGNORED = new RegExp('[\\p{P}\\s]', 'gu');

/**
 * Same rule as `normalizeGapAnswer` in SubmissionService.java. Stricter than `normalizeAnswer` for listening:
 * apostrophes, hyphens and accents count, so "its" is not "it's".
 */
function normalizeGapAnswer(s: string): string {
  const text = foldWidth(s).replace(/[\u2018\u2019]/g, "'").toLowerCase();
  // In Chinese and Japanese neither punctuation nor spaces count.
  if (hasCjk(text)) return text.replace(CJK_IGNORED, '');
  return text.replace(/[ \t\n\r\u00a0]+/g, ' ').replace(/[ .!?\u3002]+$/, '').trim();
}

export function gapAnswerMatches(q: Pick<QuizQuestion, 'answer' | 'accept'>, typed: string): boolean {
  const t = normalizeGapAnswer(typed);
  return t !== '' && [q.answer, ...(q.accept ?? [])].some((a) => normalizeGapAnswer(a) === t);
}

export function quizAnswerMatches(q: Pick<QuizQuestion, 'kind' | 'answer' | 'accept'>, given: string): boolean {
  if (q.kind === 'gap') return gapAnswerMatches(q, given);
  if (isTyped(q)) return sentenceMatches(given, q.answer, q.accept);
  return Boolean(given.trim()) && same(given.trim(), (q.answer ?? '').trim());
}

/** Usual first words of a sentence: their capital would give the start away. Names keep theirs. */
const FIRST_WORD = /^(?:he|she|it|we|you|they|an?|the|this|that|these|those|there|my|your|his|her|its|our|their|am|is|are|was|were|do|does|did|have|has|had|can|could|will|would|shall|should|may|might|must|what|where|when|why|who|whose|which|how|if|please|not|never|some|many|most|all|yesterday|today|tonight|tomorrow|now|then|sometimes|usually|often|always|finally|first|also|after|before|last|next|every|in|on|at)(?:n?['\u2019][a-z]+)?$/i;

/** The words of an `order` question, shuffled the same way every time and never into a right answer. */
export function orderWords(q: Pick<QuizQuestion, 'id' | 'kind' | 'answer' | 'accept'>): string[] {
  // A comma would show where the first part of the sentence ends.
  const words = q.answer.trim().replace(/[ .!?]+$/, '').split(/\s+/).map((w) => w.replace(/[,;:]+$/, '')).filter(Boolean);
  words[0] = words[0].replace(FIRST_WORD, (w) => w.toLowerCase());
  let seed = Array.from(`${q.id}:${q.answer}`).reduce((sum, c) => (Math.imul(sum, 31) + c.charCodeAt(0)) >>> 0, 7);
  for (let tries = 0; tries < 50; tries++) {
    for (let i = words.length - 1; i > 0; i--) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const j = Math.floor((seed / 2 ** 32) * (i + 1));
      [words[i], words[j]] = [words[j], words[i]];
    }
    if (!quizAnswerMatches(q, words.join(' '))) break;
  }
  return words;
}

/** What learners read when the teacher wrote no "question" for the words. */
const orderPrompt = (answer: string) => `Sắp xếp các từ thành câu ${answer.trim().endsWith('?') ? 'hỏi ' : ''}đúng.`;

/** Problems in a sentence to correct (`fix`) or to put in order (`order`). Same checks as GrammarLesson.java, and a few more. */
function checkSentence(q: QuizQuestion, label: string, warnings: string[]): void {
  const answers = [q.answer, ...(q.accept ?? [])];
  if (answers.some((a) => !sentenceAccuracy(a, a))) throw new Error(`${label}: "answer" và "accept" phải có chữ.`);
  if (q.kind === 'fix') {
    if (quizAnswerMatches(q, q.question)) throw new Error(`${label}: câu trong "question" đã được tính là đúng. Hãy viết câu sai ở "question", câu đúng ở "answer". Máy không phân biệt chữ hoa và dấu câu.`);
    const short = answers.join(' ').match(/\b(?:it|he|she|that|there|what|where|who|how|here|when)['\u2019]s\b/i)?.[0];
    if (short) warnings.push(`${label}: máy hiểu "${short}" trong đáp án là "is". Nếu ý của thầy/cô là "has", hãy viết đầy đủ.`);
    return;
  }
  const sorted = (s: string) => s.toLowerCase().replace(/[.,!?;:]/g, '').split(/\s+/).filter(Boolean).sort().join(' ');
  if (q.answer.trim().split(/\s+/).length < 3 || quizAnswerMatches(q, orderWords(q).join(' '))) throw new Error(`${label}: "answer" cần ít nhất 3 từ khác nhau để xếp.`);
  const other = q.accept?.find((a) => sorted(a) !== sorted(q.answer));
  if (other) throw new Error(`${label}: câu "${other}" trong "accept" phải dùng đúng các từ của "answer".`);
}

/** The number of an IELTS heading: "iv" in "iv. The cost" or "(iv) The cost". */
const NUMERAL = /^\(?([ivx]+)\s*[.):]\s*/i;
const numeralOf = (option: string) => option.match(NUMERAL)?.[1].toLowerCase();

/** The letter of the right option; `answer` is an option's text or a letter. */
export function readAnswer(answer: string, options: string[], label: string, warnings: string[]): string {
  const typedLetter = answer.match(/^\(?([a-z])\s*[.):]?$/i)?.[1].toUpperCase();
  const byLetter = typedLetter ? typedLetter.charCodeAt(0) - 65 : -1;
  const find = (match: (o: string, i: number) => boolean) => options.findIndex(match);
  let byText = find((o) => o === answer);
  if (byText < 0) byText = find((o) => same(o, answer));
  if (byText < 0) byText = find((o, i) => same(cleanOptionText(o, optionLetter(i)), cleanOptionText(answer, optionLetter(i))));
  if (byText < 0) {
    const numeral = numeralOf(`${answer}.`);
    // Before the letter: on a list i, ii, iii..., "i" is the first heading and not the ninth.
    byText = find((o) => Boolean(numeralOf(o)) && (numeralOf(o) === numeral || same(o.replace(NUMERAL, ''), answer)));
    if (byText >= 0) return optionLetter(byText);
  }
  if (byText >= 0) {
    if (byLetter >= 0 && byLetter < options.length && byLetter !== byText) {
      warnings.push(`${label}: đáp án "${answer}" vừa là nội dung của lựa chọn ${optionLetter(byText)}, vừa có thể hiểu là lựa chọn ${typedLetter}. Hệ thống lấy lựa chọn ${optionLetter(byText)}.`);
    }
    return optionLetter(byText);
  }
  if (byLetter >= 0 && byLetter < options.length) return optionLetter(byLetter);
  throw new Error(`${label}: đáp án "${answer}" không trùng lựa chọn nào trong "options".`);
}

function optionList(raw: unknown): string[] {
  const options = Array.isArray(raw) ? raw.map(str) : [];
  while (options.length && !options[options.length - 1]) options.pop();
  return options;
}

/** `saved`: the questions of the lesson being edited. Options already saved there are reported but never stop the save. */
function readOptions(raw: unknown, label: string, saved: QuizQuestion[], warnings: string[], hint = ''): string[] {
  const options = optionList(raw);
  const blank = options.indexOf('');
  const problem =
    options.length < 2 || options.length > MAX_OPTIONS
      ? `${label} cần từ 2 đến ${MAX_OPTIONS} lựa chọn${options.length ? '' : hint}.`
      : blank >= 0
        ? `${label}: lựa chọn ${optionLetter(blank)} đang trống.`
        : '';
  if (problem) {
    if (!options.length || !saved.some((q) => sameOptions(optionList(q.options), options))) throw new Error(problem);
    warnings.push(problem);
  } else if (new Set(options.map((o) => o.toLowerCase())).size < options.length) warnings.push(`${label} có hai lựa chọn giống nhau.`);
  return options;
}

function parseQuestion(raw: unknown, index: number, shared: string[] | undefined, saved: QuizQuestion[], warnings: string[], id: number, grammar: boolean): QuizQuestion {
  const label = `Câu ${index + 1}`;
  if (!isObject(raw)) throw new Error(`${label} không phải là đối tượng JSON.`);
  const answer = typeof raw.answer === 'boolean' ? String(raw.answer) : str(raw.answer);
  const sentence = grammar && (raw.kind === 'fix' || raw.kind === 'order') ? raw.kind : undefined;
  const question = str(raw.question) || (sentence === 'order' ? orderPrompt(answer) : '');
  const gap = raw.kind === 'gap';
  const fixed = typeof raw.kind === 'string' && Object.hasOwn(FIXED_OPTIONS, raw.kind) ? FIXED_OPTIONS[raw.kind] : undefined;
  if (!question) throw new Error(`${label} thiếu "question".`);
  if (!answer || (gap && !normalizeGapAnswer(answer))) throw new Error(`${label} thiếu "answer".`);
  if (has(raw.kind) && !gap && !sentence && !fixed && raw.kind !== 'choice') warnings.push(`${label}: "kind" chỉ nhận ${grammar ? '"gap", "fix", "order"' : '"gap"'}, "tfng" hoặc "ynng" nên câu này được xem là câu trắc nghiệm.`);

  const rest = {
    id,
    question,
    explanation: str(raw.explanation),
    ...Object.fromEntries(['hint', 'translation', 'knowledgeArea', 'evidence'].map((k) => [k, str(raw[k])]).filter(([, v]) => v)),
  };
  if (gap || sentence) {
    const accept = Array.isArray(raw.accept) ? raw.accept.map(str).filter(Boolean) : [];
    const q: QuizQuestion = { ...rest, kind: sentence ?? 'gap', options: [], answer, ...(accept.length ? { accept } : {}) };
    if (sentence) checkSentence(q, label, warnings);
    return q;
  }
  if (fixed) {
    const right = fixed.findIndex((o) => same(o, answer) || same(o.replace(/[a-z ]/g, ''), answer));
    if (right < 0) throw new Error(`${label}: "answer" phải là ${fixed.map((o) => `"${o}"`).join(', ')}.`);
    return { ...rest, options: [...fixed], answer: optionLetter(right) };
  }
  const options = has(raw.options) || !shared
    ? readOptions(raw.options, label, saved, warnings, ' trong "options", hoặc đặt "kind": "gap" nếu là câu điền từ')
    : [...shared];
  return { ...rest, options, answer: readAnswer(answer, options, label, warnings) };
}

/** Past submissions point at question ids, so a unique id that is already there never changes. */
function questionIds(questions: unknown[]): (string | number)[] {
  const used = new Set<string>();
  const kept = questions.map((raw) => {
    const q: Json = isObject(raw) ? raw : {};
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

/** Where the JSON breaks, in the teacher's words. Browsers name the line, a position, or (Chrome, for a stray character) neither. */
function syntaxError(text: string, message: string): Error {
  const at = message.match(/position (\d+)/);
  let line = Number(message.match(/line (\d+)/)?.[1]) || (at ? text.slice(0, Number(at[1])).split('\n').length : 0);
  if (!line && message.startsWith('Unexpected token')) {
    const rows = text.split('\n');
    // Cut off before the stray character, the JSON is only unfinished and gives another message.
    line = 1 + rows.findIndex((_, i) => {
      try {
        JSON.parse(rows.slice(0, i + 1).join('\n'));
        return false;
      } catch (e) {
        return (e as Error).message.startsWith('Unexpected token');
      }
    });
  }
  return new Error(line ? `JSON sai cú pháp ở dòng ${line} hoặc ngay trước đó. Hãy xem lại dấu phẩy, dấu ngoặc và dấu nháy kép.` : `JSON sai cú pháp: ${message}`);
}

/**
 * Reads the quiz JSON: a list of questions, or `{ title, passage, questions }`. Throws a message for the teacher. `saved`: see `readOptions`.
 * `grammar`: the quiz part of a grammar lesson, which has `rules` instead of `passage` and more kinds of question.
 */
export function parseQuizJson(text: string, saved: QuizQuestion[] = [], grammar = false): ParsedQuiz {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch (e) {
    throw syntaxError(text, (e as Error).message);
  }
  const quiz: Json = Array.isArray(json) ? { questions: json } : isObject(json) ? json : {};
  if (!Array.isArray(quiz.questions) || quiz.questions.length === 0) throw new Error('JSON phải có "questions" là mảng không rỗng.');
  if (!grammar && has(quiz.rules)) throw new Error('Bài có "rules" là bài ngữ pháp. Hãy tạo bài này ở ô "Ngữ pháp".');
  if (has(quiz.passage) && typeof quiz.passage !== 'string') throw new Error('"passage" phải là một chuỗi. Xuống dòng bằng \\n.');

  const warnings: string[] = [];
  const raw = quiz.questions as unknown[];
  const shared = has(quiz.options) ? readOptions(quiz.options, '"options" chung', saved, warnings) : undefined;
  const ids = questionIds(raw);
  const questions = raw.map((q, i) => parseQuestion(q, i, shared, saved, warnings, ids[i] as number, grammar));

  const passage = grammar ? '' : str(quiz.passage);
  questions.forEach((q, i) => {
    if (!q.evidence) return;
    if (!passage) warnings.push(`Câu ${i + 1} có "evidence" nhưng bài chưa có "passage".`);
    else if (!findEvidence(passage, q.evidence)) warnings.push(`Câu ${i + 1}: không tìm thấy "evidence" trong "passage". Hãy chép đúng nguyên văn câu trong bài đọc.`);
  });

  const ignored = new Set([
    ...Object.keys(quiz).filter((k) => (grammar && k === 'passage') || !(QUIZ_KEYS.includes(k) || (grammar && k === 'rules'))),
    ...(shared && (raw as Json[]).every((q, i) => has(q.options) || !isLettered(questions[i])) ? ['options'] : []),
    ...(raw as Json[]).flatMap((q) => Object.keys(q).filter((k) => !QUESTION_KEYS.includes(k))),
  ]);
  if (ignored.size) warnings.push(`Không dùng đến nên bỏ qua: ${Array.from(ignored, (k) => `"${k}"`).join(', ')}.`);
  return { title: str(quiz.title), passage, questions, warnings };
}

const fixedKind = (q: Pick<QuizQuestion, 'options'>) => Object.keys(FIXED_OPTIONS).find((k) => FIXED_OPTIONS[k].join('|') === (q.options ?? []).join('|'));
/** A question whose options the teacher writes: not typed, not True / False / Not Given. */
const isLettered = (q: Pick<QuizQuestion, 'kind' | 'options'>) => !isTyped(q) && !fixedKind(q);
export const sameOptions = (a: string[] | undefined, b: string[] | undefined) => JSON.stringify(a ?? []) === JSON.stringify(b ?? []);

/**
 * The list of options of a matching exercise: the one most questions repeat.
 * A short list counts only when every question has it, so "am / is / are" twice in a grammar quiz stays with its questions.
 */
export function sharedOptions(questions: QuizQuestion[]): string[] | undefined {
  const lists = questions.filter(isLettered).map((q) => q.options ?? []);
  const uses = lists.map((list) => lists.filter((other) => sameOptions(list, other)).length);
  const most = Math.max(0, ...uses);
  const shared = lists[uses.indexOf(most)];
  return most > 1 && shared.length > 1 && (most === lists.length || shared.length > 4) ? shared : undefined;
}

/**
 * The quiz as the teacher's JSON again. `withIds` is for a lesson that learners may have answered:
 * without ids, a question added at the top would take over the answers of the first one.
 */
export function quizToJson({ title, passage, questions }: { title: string; passage?: string; questions: QuizQuestion[] }, { withIds = false } = {}): string {
  const plainIds = !withIds && questions.every((q, i) => q.id === i + 1);
  const shared = sharedOptions(questions);
  // Usually the letter. Where that would be read as another option's text or numeral, the option is written out.
  const answerOf = (q: QuizQuestion) => {
    const letter = (q.answer ?? '').trim().toUpperCase();
    if (isTyped(q) || !/^[A-Z]$/.test(letter)) return q.answer;
    const options = optionList(q.options);
    const text = options[letter.charCodeAt(0) - 65] ?? '';
    const readsBack = (answer: string) => {
      try {
        return readAnswer(answer, options, '', []) === letter;
      } catch {
        return false;
      }
    };
    return [letter, `${letter}. ${cleanOptionText(text, letter)}`, text].find(readsBack) ?? q.answer;
  };
  return JSON.stringify(
    {
      title: title || undefined,
      passage: passage || undefined,
      options: shared,
      questions: questions.map((q) => {
        const fixed = isTyped(q) ? undefined : fixedKind(q);
        const fixedAnswer = fixed && FIXED_OPTIONS[fixed][(q.answer ?? '').charCodeAt(0) - 65];
        return {
          id: plainIds ? undefined : q.id,
          kind: isTyped(q) ? q.kind : fixed,
          question: q.kind === 'order' && q.question === orderPrompt(q.answer) ? undefined : q.question,
          options: isTyped(q) || fixed || sameOptions(q.options, shared) ? undefined : q.options,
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

export const MATCHING_JSON_SAMPLE = `{
  "title": "R2 - Matching headings",
  "passage": "Tom opened his shop in 1990. It was very small.\\n\\nToday the shop has ten workers and a website.",
  "options": ["The first shop", "The shop today", "Plans for next year"],
  "questions": [
    { "question": "Đoạn 1", "answer": "The first shop" },
    { "question": "Đoạn 2", "answer": "B" }
  ]
}`;

/** Part 6: a text with gaps, one of them for a whole sentence. Part 5 is a plain quiz with four options. */
export const TOEIC_JSON_SAMPLE = `{
  "title": "R3 - TOEIC Part 6",
  "passage": "Dear customers,\\n\\nOur store [1] on Monday because of a holiday. [2] We will open again on Tuesday at 9 a.m.",
  "questions": [
    {
      "question": "Chỗ trống [1]",
      "options": ["close", "closing", "will be closed", "has closed"],
      "answer": "will be closed",
      "explanation": "Việc sẽ xảy ra và cửa hàng được đóng, nên dùng will be + V3."
    },
    {
      "question": "Chỗ trống [2]",
      "options": ["We are sorry for the trouble.", "The food was very good.", "He works here.", "Please send your photo."],
      "answer": "We are sorry for the trouble."
    }
  ]
}`;
