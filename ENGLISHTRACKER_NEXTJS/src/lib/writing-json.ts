import { isStoredAudio as isStoredMedia } from './lesson-audio';
import { sentenceAccuracy } from './sentence-scoring';
import type { QuizQuestion, VocabKeyword, WritingEssay } from './types';
import { passageParts } from './writing-grade';

export type ContextLesson = { title: string; passage: string; keywords: VocabKeyword[]; warnings: string[] };
export type RewriteLesson = ContextLesson & { questions: QuizQuestion[] };
type Saved = { title?: string; passage?: string | null; keywords?: VocabKeyword[] | null; questions?: QuizQuestion[] | null };

export const REWRITE_PROMPT = 'Viết một đoạn văn ngắn bằng tiếng Anh, có dùng các từ dưới đây.';
/** What learners see on lessons that were saved without a prompt. */
export const LEGACY_REWRITE_PROMPT = 'Viết một đoạn văn ngắn bằng tiếng Việt, có sử dụng các từ khóa tiếng Anh dưới đây.';

/** Official length and time of each part. TOEIC gives 8 minutes to all five pictures together, so one picture has no time of its own. */
const PARTS: Record<string, { exam: 'IELTS' | 'TOEIC'; minWords: number; minutes: number }> = {
  task1: { exam: 'IELTS', minWords: 150, minutes: 20 },
  task2: { exam: 'IELTS', minWords: 250, minutes: 40 },
  picture: { exam: 'TOEIC', minWords: 0, minutes: 0 },
  email: { exam: 'TOEIC', minWords: 0, minutes: 10 },
  essay: { exam: 'TOEIC', minWords: 300, minutes: 30 },
};
const defaultsOf = (part?: string) => (part ? PARTS[part] : undefined) ?? { minWords: 0, minutes: 0 };

/** Seconds to prepare and to speak. TOEIC as in the current test (the last question of a set allows 30 s instead of 15). IELTS only fixes part 2; parts 1 and 3 are a talk with the examiner, so theirs are usual lengths of one answer. */
const SPEAKING_PARTS: Record<string, { exam: 'IELTS' | 'TOEIC'; prepare: number; speak: number }> = {
  part1: { exam: 'IELTS', prepare: 0, speak: 30 },
  part2: { exam: 'IELTS', prepare: 60, speak: 120 },
  part3: { exam: 'IELTS', prepare: 0, speak: 60 },
  read: { exam: 'TOEIC', prepare: 45, speak: 45 },
  describe: { exam: 'TOEIC', prepare: 45, speak: 30 },
  respond: { exam: 'TOEIC', prepare: 3, speak: 15 },
  opinion: { exam: 'TOEIC', prepare: 45, speak: 60 },
};

/** What the samples hold where a picture is needed; `putImage` fills it in. */
export const IMAGE_PLACEHOLDER = 'DÁN_LINK_ẢNH_VÀO_ĐÂY';

type Json = Record<string, unknown>;

const isObject = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown): string => (typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '');
const strings = (v: unknown): string[] => (Array.isArray(v) ? v : [v]).map(str).filter(Boolean);
const quoted = (list: string[]) => list.map((w) => `"${w}"`).join(', ');

function readLesson(text: string): Json {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch (e) {
    throw new Error(`JSON sai cú pháp: ${(e as Error).message}`);
  }
  if (!isObject(json)) throw new Error('JSON phải là một đối tượng { ... }.');
  if (!str(json.title)) throw new Error('JSON thiếu "title".');
  return json;
}

const keyword = (word: string, meanings: string[]): VocabKeyword => ({
  word,
  answer: meanings[0] ?? '',
  ...(meanings.length > 1 ? { accept: meanings.slice(1) } : {}),
});
const meaningsOf = (k: VocabKeyword) => [k.answer, ...(k.accept ?? [])].filter(Boolean);

/** Reads `words` ({ "happy": "vui" } or { "happy": ["vui", "hạnh phúc"] }) or the older `keywords` list. */
function readWords(json: Json, warnings: string[]): VocabKeyword[] {
  let entries: [string, string[]][];
  if (isObject(json.words)) entries = Object.entries(json.words).map(([word, meaning]) => [word.trim(), strings(meaning)]);
  else if (Array.isArray(json.keywords)) entries = json.keywords.map((k) => (isObject(k) ? [str(k.word), [...strings(k.answer), ...strings(k.accept)]] : [str(k), []]));
  else throw new Error('JSON phải có "words", ví dụ "words": { "happy": "hạnh phúc" }.');
  if (!entries.length) throw new Error('"words" đang trống.');

  const byWord = new Map<string, [string, string[]]>();
  entries.forEach(([word, meanings], i) => {
    if (!word) throw new Error(`Từ thứ ${i + 1} đang trống.`);
    const first = byWord.get(word.toLowerCase());
    if (first) warnings.push(`Từ "${word}" có nhiều hơn một lần nên được gộp lại.`);
    byWord.set(word.toLowerCase(), [first?.[0] ?? word, Array.from(new Set([...(first?.[1] ?? []), ...meanings]))]);
  });
  return Array.from(byWord.values(), ([word, meanings]) => keyword(word, meanings));
}

function wordsToJson(keywords: VocabKeyword[]): Json {
  const words = new Map<string, string[]>();
  for (const k of keywords) words.set(k.word, Array.from(new Set([...(words.get(k.word) ?? []), ...meaningsOf(k)])));
  return Object.fromEntries(Array.from(words, ([word, meanings]) => [word, meanings.length > 1 ? meanings : meanings[0] ?? '']));
}

/** Reads the JSON of a "meaning in context" lesson. Throws a message for the teacher. */
export function parseContextJson(text: string): ContextLesson {
  const json = readLesson(text);
  const passage = str(json.passage);
  if (!passage) throw new Error('JSON thiếu "passage" (đoạn văn).');
  const warnings: string[] = [];
  const keywords = readWords(json, warnings);

  const bracketed = Array.from(passage.matchAll(/\[([^\]]+)\]/g), (m) => m[1].trim());
  if (!bracketed.length) throw new Error('Đoạn văn chưa có từ nào trong [ ]. Ví dụ: She felt [happy].');
  const known = new Set(keywords.map((k) => k.word.toLowerCase()));
  const unknown = new Set(bracketed.map((w) => w.toLowerCase()).filter((w) => !known.has(w)));
  if (unknown.size === new Set(bracketed.map((w) => w.toLowerCase())).size) throw new Error(`Từ trong [ ] chưa có nghĩa trong "words": ${Array.from(unknown).join(', ')}.`);
  if (unknown.size) warnings.push(`Từ trong [ ] chưa có nghĩa trong "words" nên hiện như chữ thường: ${Array.from(unknown).join(', ')}.`);
  const used = new Set(passageParts(passage, keywords).flatMap((p) => p.keyword ?? []));
  const blank = keywords.filter((k) => used.has(k) && !k.answer).map((k) => k.word);
  if (blank.length) throw new Error(`Từ ${quoted(blank)} thiếu nghĩa.`);
  const unused = keywords.filter((k) => !used.has(k)).map((k) => k.word);
  if (unused.length) warnings.push(`Từ ${quoted(unused)} không nằm trong [ ] của đoạn văn nên bị bỏ qua.`);

  return { title: str(json.title), passage, keywords: keywords.filter((k) => used.has(k)), warnings };
}

export function contextToJson({ title, passage, keywords }: Saved): string {
  return JSON.stringify({ title: title ?? '', passage: passage ?? '', words: wordsToJson(keywords ?? []) }, null, 2);
}

/** Past submissions, marks and drafts point at task ids, so a unique id that is already there never changes. */
function taskIds(list: unknown[]): number[] {
  const used = new Set<number>();
  const kept = list.map((raw) => {
    const id = isObject(raw) ? Number(raw.id) : NaN;
    if (!Number.isInteger(id) || id < 1 || used.has(id)) return 0;
    used.add(id);
    return id;
  });
  let next = Math.max(0, ...kept);
  return kept.map((id) => id || ++next);
}

function readSentence(raw: Json, id: number, label: string): QuizQuestion {
  const vi = str(raw.vi);
  const answer = str(raw.answer);
  if (!vi) throw new Error(`${label} thiếu "vi" (câu tiếng Việt).`);
  if (!answer) throw new Error(`${label} thiếu "answer" (câu tiếng Anh mẫu).`);
  if (sentenceAccuracy(answer, answer) !== 100) throw new Error(`${label}: "answer" phải có chữ.`);
  const accept = strings(raw.accept);
  const hint = str(raw.hint);
  return { id, question: vi, answer, ...(accept.length ? { accept } : {}), ...(hint ? { hint } : {}), options: [], explanation: '' };
}

function readEssay(raw: Json, id: number, label: string, lessonExam: WritingEssay['exam'], warnings: string[]): QuizQuestion {
  const prompt = str(raw.prompt);
  if (!prompt) throw new Error(`${label} thiếu "prompt" (đề bài).`);
  const part = str(raw.part);
  const partsOf = (all: Record<string, { exam: string }>) => Object.keys(all).filter((p) => !lessonExam || all[p].exam === lessonExam);
  const [writing, speaking] = [partsOf(PARTS), partsOf(SPEAKING_PARTS)];
  if (part && !writing.includes(part) && !speaking.includes(part)) {
    throw new Error(`${label}: "part": "${part}" không hợp lệ${lessonExam ? ` với ${lessonExam}` : ''}. Dùng một trong: ${writing.join(', ')}. Bài nói: ${speaking.join(', ')}.`);
  }
  const given = (key: string) => raw[key] !== undefined && raw[key] !== null;
  const spoken = SPEAKING_PARTS[part] ?? (!part && given('speak') ? { exam: undefined, prepare: 0, speak: 0 } : undefined);
  if (!spoken && (given('prepare') || given('speak'))) throw new Error(`${label}: "prepare" và "speak" chỉ dùng cho bài nói. Bài nói có "part": ${speaking.join(', ')}.`);
  const number = (key: string, usual: number, min: number, max: number) => {
    const value = raw[key];
    if (!given(key)) return usual;
    if (typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max) throw new Error(`${label}: "${key}" phải là số nguyên từ ${min} đến ${max}.`);
    return value;
  };
  const image = str(raw.image);
  if (image && !/^https:\/\/[^\s/]+\.[^\s]+$/.test(image) && !isStoredMedia(image)) throw new Error(`${label}: "image" phải là link ảnh bắt đầu bằng https://. Có thể bấm "Tải ảnh lên" để lấy ảnh từ máy.`);
  if (raw.words !== undefined && !Array.isArray(raw.words)) throw new Error(`${label}: "words" phải là danh sách từ, ví dụ ["woman", "carry"].`);
  const words = strings(raw.words ?? []);
  const outline = strings(raw.outline ?? []);
  const model = str(raw.model);
  const exam = lessonExam ?? spoken?.exam ?? PARTS[part]?.exam;

  if (spoken) {
    const unused = ['words', 'minWords', 'minutes'].filter(given);
    if (unused.length) warnings.push(`${label}: bài nói không dùng ${quoted(unused)} nên bị bỏ qua.`);
    if (part === 'describe' && !image) warnings.push(`${label}: câu tả hình chưa có "image".`);
  }

  if (part === 'task1' && !image) warnings.push(`${label}: Task 1 Academic cần "image" (biểu đồ). Nếu là bài viết thư thì không cần.`);
  if (part === 'picture' && !image) warnings.push(`${label}: câu theo hình chưa có "image".`);
  if (part === 'picture' && words.length !== 2) warnings.push(`${label}: đề TOEIC cho 2 từ trong "words", bài này có ${words.length}.`);

  const essay: WritingEssay = {
    ...(exam ? { exam } : {}),
    ...(part ? { part } : {}),
    ...(image ? { image } : {}),
    ...(spoken
      ? { prepare: number('prepare', spoken.prepare, 0, 600), speak: number('speak', spoken.speak, 5, 300) }
      : { ...(words.length ? { words } : {}), minWords: number('minWords', defaultsOf(part).minWords, 0, 5000), minutes: number('minutes', defaultsOf(part).minutes, 0, 300) }),
    ...(outline.length ? { outline } : {}),
    ...(model ? { model } : {}),
  };
  return { id, question: prompt, answer: '', essay, options: [], explanation: '' };
}

/** Reads the JSON of a writing or free speaking lesson: `tasks` (sentences and essays, or spoken answers), `sentences` as a shorthand, or the older `words` to use in one paragraph. Throws a message for the teacher. */
export function parseRewriteJson(text: string): RewriteLesson {
  const json = readLesson(text);
  const title = str(json.title);
  const warnings: string[] = [];
  const used = ['tasks', 'sentences', 'words', 'keywords'].filter((key) => json[key] !== undefined);
  if (!used.length) throw new Error('JSON phải có "sentences" (viết từng câu) hoặc "tasks" (câu và bài luận).');
  if (used.length > 1) throw new Error(`Chỉ dùng một trong ${quoted(used)}.`);

  if (used[0] === 'words' || used[0] === 'keywords') {
    return { title, passage: str(json.prompt) || str(json.passage) || REWRITE_PROMPT, keywords: readWords(json, warnings), questions: [], warnings };
  }

  const exam = str(json.exam).toUpperCase();
  if (exam && exam !== 'IELTS' && exam !== 'TOEIC') throw new Error('"exam" chỉ nhận "IELTS" hoặc "TOEIC".');
  const list = json[used[0]];
  if (!Array.isArray(list) || !list.length) throw new Error(`"${used[0]}" phải là mảng có ít nhất 1 mục.`);
  const ids = taskIds(list);
  const questions = list.map((raw, i) => {
    const label = `${used[0] === 'tasks' ? 'Bài' : 'Câu'} ${i + 1}`;
    if (!isObject(raw)) throw new Error(`${label} không phải là đối tượng JSON.`);
    const kind = str(raw.kind) || (raw.prompt !== undefined && used[0] === 'tasks' ? 'essay' : 'sentence');
    if (kind !== 'sentence' && kind !== 'essay') throw new Error(`${label}: "kind" chỉ nhận "sentence" hoặc "essay".`);
    return kind === 'essay' ? readEssay(raw, ids[i], label, (exam || undefined) as WritingEssay['exam'], warnings) : readSentence(raw, ids[i], label);
  });
  const spoken = questions.filter((q) => q.essay?.speak).length;
  if (spoken && spoken < questions.length) throw new Error('Một bài học chỉ gồm bài viết, hoặc chỉ gồm bài nói. Hãy tách thành hai bài học.');
  if (exam && !questions.some((q) => q.essay)) warnings.push('"exam" chỉ có tác dụng với bài luận nên không được lưu.');
  // The database only takes this lesson type when it has keywords.
  return { title, passage: '', keywords: [{ word: title, answer: '' }], questions, warnings };
}

/** The lesson's JSON with an uploaded picture in the essay task that waits for one, and that task's number. Throws a message for the teacher. */
export function putImage(text: string, url: string): { json: string; task: number } {
  if (!text.trim()) throw new Error('Hãy dán JSON bài học trước khi tải ảnh lên.');
  const json = readLesson(text);
  const tasks = Array.isArray(json.tasks) ? json.tasks : [];
  const essays = tasks.filter((t): t is Json => isObject(t) && t.prompt !== undefined);
  if (!essays.length) throw new Error('Chỉ bài có "prompt" trong "tasks" mới có ảnh.');
  const waiting = essays.filter((t) => !str(t.image));
  const task = essays.find((t) => str(t.image) === IMAGE_PLACEHOLDER) ?? waiting.find((t) => t.part === 'picture' || t.part === 'task1' || t.part === 'describe') ?? waiting[0];
  if (!task) throw new Error('Bài nào cũng đã có ảnh. Muốn đổi ảnh, hãy xóa "image" của bài đó rồi tải lại.');
  task.image = url;
  return { json: JSON.stringify(json, null, 2), task: tasks.indexOf(task) + 1 };
}

const sentenceToJson = (q: QuizQuestion) => ({ id: q.id, vi: q.question, answer: q.answer, ...(q.accept?.length ? { accept: q.accept } : {}), ...(q.hint ? { hint: q.hint } : {}) });

function essayToJson(q: QuizQuestion, essay: WritingEssay) {
  const { exam: _exam, part, image, words, minWords = 0, minutes = 0, prepare = 0, speak, outline, model } = essay;
  const official = defaultsOf(part);
  const officialTalk = part ? SPEAKING_PARTS[part] : undefined;
  return {
    id: q.id,
    ...(part ? { part } : {}),
    prompt: q.question,
    ...(image ? { image } : {}),
    ...(words ? { words } : {}),
    ...(minWords !== official.minWords ? { minWords } : {}),
    ...(minutes !== official.minutes ? { minutes } : {}),
    ...(prepare !== (officialTalk?.prepare ?? 0) ? { prepare } : {}),
    ...(speak !== officialTalk?.speak ? { speak } : {}),
    ...(outline ? { outline } : {}),
    ...(model ? { model } : {}),
  };
}

/** For editing a saved lesson, so the task ids are written out. */
export function rewriteToJson({ title, passage, keywords, questions }: Saved): string {
  const head = { title: title ?? '' };
  if (!questions?.length) return JSON.stringify({ ...head, prompt: passage || LEGACY_REWRITE_PROMPT, words: wordsToJson(keywords ?? []) }, null, 2);
  const essays = questions.flatMap((q) => q.essay ?? []);
  if (!essays.length) return JSON.stringify({ ...head, sentences: questions.map(sentenceToJson) }, null, 2);
  // One lesson may mix parts of both exams; each part then names its own exam.
  const exam = essays.every((e) => e.exam === essays[0].exam) ? essays[0].exam : undefined;
  return JSON.stringify({ ...head, ...(exam ? { exam } : {}), tasks: questions.map((q) => (q.essay ? essayToJson(q, q.essay) : sentenceToJson(q))) }, null, 2);
}

export const CONTEXT_JSON_SAMPLE = `{
  "title": "C1 - A sunny day",
  "passage": "It was [sunny]. Mai [decided] to go out. She felt [happy].",
  "words": {
    "sunny": "nắng",
    "decided": "quyết định",
    "happy": ["hạnh phúc", "vui"]
  }
}`;

export const SENTENCES_JSON_SAMPLE = `{
  "title": "W1 - Daily routine",
  "sentences": [
    {
      "vi": "Tôi thức dậy lúc 6 giờ.",
      "answer": "I wake up at six.",
      "accept": ["I get up at six."],
      "hint": "wake up"
    },
    { "vi": "Tôi đi học bằng xe đạp.", "answer": "I go to school by bike." }
  ]
}`;

export const IELTS_JSON_SAMPLE = `{
  "title": "W2 - IELTS Task 2: Online learning",
  "exam": "IELTS",
  "tasks": [
    {
      "part": "task2",
      "prompt": "Some people think online learning is better than classroom learning. To what extent do you agree or disagree?",
      "outline": ["Mở bài: nêu lại đề và quan điểm", "Thân bài 1: lợi ích", "Thân bài 2: hạn chế", "Kết bài"],
      "model": "Dán bài mẫu vào đây, hoặc xóa dòng này."
    }
  ]
}`;

export const TOEIC_JSON_SAMPLE = `{
  "title": "W3 - TOEIC Writing",
  "exam": "TOEIC",
  "tasks": [
    {
      "part": "picture",
      "prompt": "Write one sentence based on the picture. Use both words.",
      "image": "${IMAGE_PLACEHOLDER}",
      "words": ["woman", "carry"]
    },
    {
      "part": "email",
      "prompt": "Reply to the email: We are happy to offer you a tour of our office. When can you come? Give ONE time and ask TWO questions."
    },
    { "part": "essay", "prompt": "Do you agree that people should work from home? Give reasons and examples." }
  ]
}`;

export const SPEAKING_IELTS_JSON_SAMPLE = `{
  "title": "S1 - IELTS Speaking: Teachers",
  "exam": "IELTS",
  "tasks": [
    { "part": "part1", "prompt": "What subject do you like most at school?" },
    {
      "part": "part2",
      "prompt": "Describe a teacher you like.",
      "outline": ["Who this person is", "What he or she teaches", "Why you like this teacher"],
      "model": "Dán bài mẫu vào đây, hoặc xóa dòng này."
    },
    { "part": "part3", "prompt": "What makes a good teacher?" }
  ]
}`;

export const SPEAKING_TOEIC_JSON_SAMPLE = `{
  "title": "S2 - TOEIC Speaking",
  "exam": "TOEIC",
  "tasks": [
    { "part": "read", "prompt": "Welcome to the City Museum. Our tour starts at ten o'clock. Please leave your bags, coats, and umbrellas at the front desk." },
    { "part": "describe", "prompt": "Describe the picture in as much detail as you can.", "image": "${IMAGE_PLACEHOLDER}" },
    { "part": "respond", "prompt": "How often do you eat out?" },
    { "part": "opinion", "prompt": "Is it better to work in a team or alone? Give reasons and examples." }
  ]
}`;
