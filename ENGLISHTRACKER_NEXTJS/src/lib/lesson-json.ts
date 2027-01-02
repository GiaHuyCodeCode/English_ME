import { isStoredAudio, wholeClip } from './lesson-audio';
import { DEFAULT_PLAYS, lessonPlays, normalizeAnswer } from './listening-questions';
import { FIXED_OPTIONS, readAnswer } from './quiz-json';
import { isSceneId, isYou, SCENES, YOU } from './town/scene';
import type { DictationSentence, LessonInfo, QuizQuestion } from './types';
import { DEFAULT_LAST_SECONDS, extractVideoId, MAX_SENTENCE_SECONDS } from './youtube-script';

export const LESSON_SCHEMA_VERSION = 2;

export const BAD_LINK_WARNING = '"video" chưa phải link YouTube. Dán link vào ô Link video bên dưới, hoặc xóa "video" để dùng giọng đọc AI.';

export type ParsedLesson = {
  title: string;
  source: 'ai' | 'youtube';
  /** The link as written; it may still be a placeholder, which `warnings` reports. */
  video: string;
  info: LessonInfo;
  sentences: DictationSentence[];
  questions: QuizQuestion[];
  warnings: string[];
};

type Json = Record<string, unknown>;

const isObject = (v: unknown): v is Json => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown): string => (typeof v === 'string' ? v.trim() : typeof v === 'number' ? String(v) : '');
const strings = (v: unknown): string[] => (Array.isArray(v) ? v.map(str).filter(Boolean) : []);
const has = (v: unknown) => v !== undefined && v !== null && v !== '';
const round = (n: number) => Math.round(n * 1000) / 1000;
/** Leaves out empty fields, so a saved lesson and its JSON stay short. */
const compact = <T extends object>(o: T): T =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => has(v) && !(Array.isArray(v) && v.length === 0))) as T;

/** Seconds from `7.5`, "7.5", "0:07.5" or "1:02:30"; null when it is not a time. */
export function parseTime(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) && value >= 0 ? value : null;
  const m = str(value).match(/^(?:(?:(\d+):)?(\d+):)?(\d+(?:[.,]\d+)?)$/);
  if (!m) return null;
  const seconds = Number(m[3].replace(',', '.'));
  if (m[2] !== undefined && seconds >= 60) return null;
  if (m[1] !== undefined && Number(m[2]) >= 60) return null;
  return round(Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + seconds);
}

export function formatTime(seconds: number): string {
  const total = round(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const [whole, fraction] = String(round(total % 60)).split('.');
  const s = whole.padStart(2, '0') + (fraction ? `.${fraction}` : '');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

function parseSentence(raw: unknown, index: number, video: { on: boolean; id: string | null }): DictationSentence {
  const label = `Câu ${index + 1}`;
  if (!isObject(raw)) throw new Error(`${label} không phải là đối tượng JSON.`);
  const text = str(raw.text);
  if (!text) throw new Error(`${label} thiếu "text".`);
  const sentence: DictationSentence = {
    ...compact({
      phonetic: str(raw.ipa) || str(raw.phonetic),
      translation: str(raw.vi) || str(raw.translation),
      speaker: str(raw.speaker),
      voice: str(raw.voice),
      sayAs: str(raw.sayAs),
      chunks: strings(raw.chunks),
      stress: strings(raw.stress),
      tip: str(raw.tip),
      cue: str(raw.cue),
      accept: strings(raw.accept),
    }),
    id: has(raw.id) ? (raw.id as string | number) : index + 1,
    text,
    startTime: 0,
  };

  const start = has(raw.start) ? raw.start : raw.startTime;
  const end = has(raw.end) ? raw.end : raw.endTime;
  if (video.on) {
    const from = parseTime(start);
    if (from === null) throw new Error(`${label}: "start" thiếu hoặc sai. Viết dạng "0:05" hoặc "0:07.5".`);
    const to = has(end) ? parseTime(end) : undefined;
    if (to === null) throw new Error(`${label}: "end" sai. Viết dạng "0:05" hoặc "0:07.5".`);
    if (to !== undefined && to <= from) throw new Error(`${label}: "end" phải lớn hơn "start".`);
    return { ...sentence, startTime: from, ...(to !== undefined ? { endTime: to } : {}), ...(video.id ? { videoId: video.id } : {}) };
  }
  // An AI voice already made for this lesson is kept; other links are never played.
  const audioUrl = str(raw.audioUrl);
  if (!isStoredAudio(audioUrl)) return sentence;
  const to = parseTime(end);
  return { ...sentence, audioUrl, startTime: parseTime(start) ?? 0, ...(to ? { endTime: to } : {}), ...(str(raw.clipKey) ? { clipKey: str(raw.clipKey) } : {}) };
}

/** Past submissions, marks and drafts point at these ids, so a unique id that is already there (3 or "q3") never changes. */
export function keepIds(list: unknown[]): number[] {
  const used = new Set<number>();
  const kept = list.map((raw) => {
    const id = isObject(raw) ? Number(str(raw.id).replace(/^q/i, '')) : NaN;
    if (!Number.isInteger(id) || id < 1 || used.has(id)) return 0;
    used.add(id);
    return id;
  });
  let next = Math.max(0, ...kept);
  return kept.map((id) => id || ++next);
}

function parseQuestion(raw: unknown, index: number, id: number, plays: number, sentenceIds: Set<string>, warnings: string[]): QuizQuestion {
  const label = `Câu hỏi ${index + 1}`;
  if (!isObject(raw)) throw new Error(`${label} không phải là đối tượng JSON.`);
  const question = str(raw.question);
  const answer = typeof raw.answer === 'boolean' ? String(raw.answer) : str(raw.answer);
  if (!question) throw new Error(`${label} thiếu "question".`);
  if (!answer) throw new Error(`${label} thiếu "answer".`);
  const sentenceId = str(raw.sentenceId);
  const known = sentenceIds.has(sentenceId);
  if (sentenceId && !known) warnings.push(`${label} trỏ tới câu "${sentenceId}" không có trong bài nên bỏ liên kết này.`);
  const base = {
    id,
    question,
    explanation: str(raw.explanation),
    plays,
    ...(known ? { sentenceId } : {}),
    ...(str(raw.hint) ? { hint: str(raw.hint) } : {}),
  };
  if (raw.kind === 'gap') {
    const accept = strings(raw.accept);
    return { ...base, kind: 'gap', options: [], answer, ...(accept.length ? { accept } : {}) };
  }
  const options = strings(raw.options);
  const fixed = typeof raw.kind === 'string' && Object.hasOwn(FIXED_OPTIONS, raw.kind) ? FIXED_OPTIONS[raw.kind] : undefined;
  if (fixed && options.length < 2) {
    const given = normalizeAnswer(answer);
    const right = given ? fixed.find((o) => [o, o.replace(/[a-z ]/g, '')].some((form) => normalizeAnswer(form) === given)) : undefined;
    if (!right) throw new Error(`${label}: "answer" phải là ${fixed.map((o) => `"${o}"`).join(', ')}.`);
    return { ...base, kind: 'choice', options: [...fixed], answer: right };
  }
  if (options.length < 2) throw new Error(`${label} cần ít nhất 2 lựa chọn trong "options", hoặc đặt "kind": "gap" nếu là câu điền từ, "tfng" nếu là câu True / False / Not Given.`);
  // The text of the option is stored, not its letter: the server compares it with the option the learner chose.
  const key = normalizeAnswer(answer);
  const right =
    options.find((o) => o === answer) ??
    // With nothing left to compare, such as a symbol alone, every other symbol would look the same.
    (key ? options.find((o) => normalizeAnswer(o) === key) : undefined) ??
    options[readAnswer(answer, options, label, warnings).charCodeAt(0) - 65];
  return { ...base, kind: 'choice', options, answer: right };
}

function parseShadowing(raw: unknown, warnings: string[]): LessonInfo['shadowing'] {
  if (!isObject(raw)) return undefined;
  const rates = Array.isArray(raw.rates) ? raw.rates.filter((r): r is number => typeof r === 'number' && r >= 0.25 && r <= 2) : [];
  const number = (key: string, min: number, max: number) => {
    const v = raw[key];
    if (!has(v)) return undefined;
    if (typeof v === 'number' && v >= min && v <= max) return v;
    warnings.push(`"shadowing.${key}" phải là số từ ${min} đến ${max} nên bị bỏ qua.`);
    return undefined;
  };
  if (Array.isArray(raw.rates) && rates.length < raw.rates.length) warnings.push('"shadowing.rates" chỉ nhận số từ 0.25 đến 2, giá trị khác bị bỏ qua.');
  const repeat = number('repeat', 1, 10);
  const result = compact({ rates, repeat: repeat && Math.round(repeat), pauseRatio: number('pauseRatio', 0, 5) });
  return Object.keys(result).length ? result : undefined;
}

/** Reads the one lesson JSON shared by listening and speaking. Old JSON (`phonetic`, `translation`, `startTime`) still works. Throws a message for the teacher. */
export function parseLessonJson(text: string): ParsedLesson {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch (e) {
    throw new Error(`JSON sai cú pháp: ${(e as Error).message}`);
  }
  if (!isObject(json)) throw new Error('JSON phải là một đối tượng { ... } chứa "title" và "sentences".');
  if (Number(json.schemaVersion) > LESSON_SCHEMA_VERSION) throw new Error(`Chưa hỗ trợ "schemaVersion": ${json.schemaVersion}. Hãy dùng ${LESSON_SCHEMA_VERSION}.`);
  if (!Array.isArray(json.sentences) || json.sentences.length === 0) throw new Error('JSON phải có "sentences" là mảng không rỗng.');

  const warnings: string[] = [];
  const saved = json.sentences.find((s) => isObject(s) && str(s.videoId)) as Json | undefined;
  const video = str(json.video) || (saved ? `https://youtu.be/${str(saved.videoId)}` : '');
  const videoId = extractVideoId(video);
  if (video && !videoId) warnings.push(BAD_LINK_WARNING);

  const sentences = json.sentences.map((s, i) => parseSentence(s, i, { on: Boolean(video), id: videoId }));
  if (video) {
    sentences.forEach((s, i) => {
      if (s.endTime !== undefined) return;
      const next = sentences[i + 1]?.startTime;
      s.endTime = next !== undefined && next > s.startTime ? Math.min(next, s.startTime + MAX_SENTENCE_SECONDS) : s.startTime + DEFAULT_LAST_SECONDS;
    });
  }
  const ids = new Set<string>();
  for (const s of sentences) {
    if (ids.has(String(s.id))) throw new Error(`Có hai câu cùng "id": "${s.id}". Mỗi câu cần một id riêng.`);
    ids.add(String(s.id));
  }

  const scene = isSceneId(json.scene) ? json.scene : undefined;
  if (has(json.scene) && !scene) warnings.push(`"scene" chỉ nhận ${Object.keys(SCENES).map((k) => `"${k}"`).join(' hoặc ')}, nên bài không có cảnh.`);
  if (scene && !sentences.some(isYou)) throw new Error(`Bài có "scene" cần ít nhất một câu có "speaker": "${YOU}" để học viên nói.`);
  const plain = (w: string) => w.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9'\s]/g, '');
  sentences.forEach((s, i) => {
    const words = new Set(plain(s.text).split(/\s+/));
    const lost = (s.stress ?? []).flatMap((w) => w.split(/\s+/)).filter((w) => !words.has(plain(w)));
    if (lost.length) warnings.push(`Câu ${i + 1}: từ cần nhấn ${lost.map((w) => `"${w}"`).join(', ')} không có trong câu.`);
  });

  const plays = has(json.plays) ? Number(json.plays) : undefined;
  const validPlays = plays !== undefined && Number.isInteger(plays) && plays >= 0;
  if (plays !== undefined && !validPlays) warnings.push(`"plays" phải là số nguyên từ 0 (0 là không giới hạn), nên dùng ${DEFAULT_PLAYS}.`);
  const list = (key: string) => (Array.isArray(json[key]) ? (json[key] as unknown[]).filter(isObject) : []);
  const rawQuestions = Array.isArray(json.questions) ? json.questions : [];
  const savedPlays = lessonPlays(rawQuestions.filter(isObject) as unknown as QuizQuestion[]);
  const questionIds = keepIds(rawQuestions);
  const questions = rawQuestions.map((q, i) => parseQuestion(q, i, questionIds[i], validPlays ? plays : savedPlays, ids, warnings));

  const vocabulary = list('vocabulary').filter((v) => str(v.word)).map((v) => {
    const sentenceId = str(v.sentenceId);
    if (sentenceId && !ids.has(sentenceId)) warnings.push(`Từ "${str(v.word)}" trỏ tới câu "${sentenceId}" không có trong bài nên bỏ liên kết này.`);
    return compact({ word: str(v.word), ipa: str(v.ipa), vi: str(v.vi), sentenceId: ids.has(sentenceId) ? sentenceId : '' });
  });
  const patterns = list('patterns').filter((p) => str(p.pattern)).map((p) => compact({ pattern: str(p.pattern), vi: str(p.vi), examples: strings(p.examples) }));

  return {
    title: str(json.title),
    source: video ? 'youtube' : 'ai',
    video,
    info: compact({
      schemaVersion: LESSON_SCHEMA_VERSION,
      id: str(json.id),
      level: str(json.level),
      topic: str(json.topic),
      objective: str(json.objective),
      plays: validPlays ? plays : undefined,
      scene,
      shadowing: parseShadowing(json.shadowing, warnings),
      vocabulary,
      patterns,
    }),
    sentences,
    questions,
    warnings,
  };
}

/** 'tfng' or 'ynng' when the options are exactly those of an IELTS statement question. */
export function fixedKind(q: Pick<QuizQuestion, 'kind' | 'options'>): string | undefined {
  return q.kind === 'gap' ? undefined : Object.keys(FIXED_OPTIONS).find((k) => FIXED_OPTIONS[k].join('|') === (q.options ?? []).join('|'));
}

/** The lesson as the teacher's JSON again, so a saved lesson can be edited and pasted back. */
export function lessonToJson({ title, info, sentences, questions }: { title: string; info?: LessonInfo; sentences: DictationSentence[]; questions?: QuizQuestion[] }): string {
  const videoId = sentences.find((s) => s.videoId)?.videoId;
  const plays = questions?.length ? lessonPlays(questions) : info?.plays;
  return JSON.stringify(
    compact({
      schemaVersion: LESSON_SCHEMA_VERSION,
      id: info?.id,
      title,
      level: info?.level,
      topic: info?.topic,
      objective: info?.objective,
      video: videoId && `https://youtu.be/${videoId}`,
      plays,
      scene: info?.scene,
      shadowing: info?.shadowing,
      sentences: sentences.map((s) => {
        const timed = Boolean(videoId) || isStoredAudio(s.audioUrl);
        return compact({
          id: s.id,
          start: timed ? formatTime(s.startTime || 0) : undefined,
          end: timed && s.endTime ? formatTime(s.endTime) : undefined,
          speaker: s.speaker,
          text: s.text,
          vi: s.translation,
          ipa: s.phonetic,
          chunks: s.chunks,
          stress: s.stress,
          tip: s.tip,
          cue: s.cue,
          accept: s.accept,
          sayAs: s.sayAs,
          ...(!videoId && isStoredAudio(s.audioUrl) ? { audioUrl: s.audioUrl, voice: s.voice, clipKey: s.clipKey } : { voice: s.voice }),
        });
      }),
      vocabulary: info?.vocabulary,
      patterns: info?.patterns,
      questions: questions?.map((q) =>
        compact({ id: `q${q.id}`, sentenceId: q.sentenceId, kind: q.kind === 'gap' ? 'gap' : fixedKind(q), question: q.question, options: fixedKind(q) ? undefined : q.options, answer: q.answer, accept: q.accept, hint: q.hint, explanation: q.explanation }),
      ),
    }),
    null,
    2,
  );
}

/** Lesson details are kept in `passage`; lessons saved before them hold their sentences there instead. */
export function readLessonInfo(passage: unknown): LessonInfo {
  let value = passage;
  if (typeof value === 'string') {
    try {
      value = JSON.parse(value);
    } catch {
      value = null;
    }
  }
  return isObject(value) && Number(value.schemaVersion) === LESSON_SCHEMA_VERSION ? (value as unknown as LessonInfo) : { schemaVersion: LESSON_SCHEMA_VERSION };
}

/** Removes links to sentences the teacher deleted. */
export function dropMissingLinks<T extends { sentenceId?: string }>(items: T[], sentences: DictationSentence[]): T[] {
  const ids = new Set(sentences.map((s) => String(s.id)));
  return items.map((item) => (item.sentenceId && !ids.has(item.sentenceId) ? { ...item, sentenceId: undefined } : item));
}

/** Ids stay fixed when sentences are added or removed: questions, vocabulary and past submissions point at them. */
export function nextSentenceId(sentences: DictationSentence[]): string | number {
  const ids = new Set(sentences.map((s) => String(s.id)));
  const prefix = sentences.some((s) => /^s\d+$/.test(String(s.id))) ? 's' : '';
  let n = sentences.length + 1;
  while (ids.has(`${prefix}${n}`)) n++;
  return prefix ? `${prefix}${n}` : n;
}

/** What still stops the lesson from being saved, or null. `sentences` are the ones that have text. */
export function lessonProblem({ source, video, sentences, questions }: { source: 'ai' | 'youtube'; video: string; sentences: DictationSentence[]; questions: QuizQuestion[] }): string | null {
  if (source === 'youtube') {
    if (!extractVideoId(video)) return 'Link video YouTube chưa đúng. Dán link vào ô Link video YouTube.';
    const bad = sentences.findIndex((s) => !s.videoId || !(s.endTime && s.endTime > s.startTime));
    if (bad >= 0) return `Câu ${bad + 1} chưa có mốc video hợp lệ. Kiểm tra mốc bắt đầu và kết thúc.`;
  }
  if (questions.length === 0) return null;
  if (source === 'ai' && !sentences.every((s) => isStoredAudio(s.audioUrl))) return 'Câu hỏi nghe hiểu cần giọng đọc AI cho cả bài. Hãy bấm Tạo giọng đọc cho mọi câu.';
  if (source === 'youtube' && !wholeClip(sentences)) return 'Các câu phải xếp theo đúng thứ tự trong video thì học viên mới nghe được cả đoạn để trả lời câu hỏi.';
  return null;
}

/** The short form for the AI voice: no video, times or ids. `speaker` decides who gets which voice. */
export const AI_LESSON_JSON_SAMPLE = `{
  "title": "D1 - At the coffee shop",
  "level": "A1",
  "topic": "Ordering drinks",
  "plays": 2,
  "sentences": [
    { "speaker": "Staff", "text": "Hi, can I help you?", "vi": "Chào bạn, tôi giúp gì được ạ?" },
    { "speaker": "Mai", "text": "Can I have a coffee, please?", "vi": "Cho tôi một ly cà phê nhé." },
    { "speaker": "Staff", "text": "Sure. That's two dollars.", "vi": "Vâng. Của bạn hết hai đô la." }
  ],
  "questions": [
    {
      "question": "What does Mai want?",
      "options": ["A coffee", "A tea", "Some water"],
      "answer": "A coffee",
      "explanation": "Mai nói: Can I have a coffee, please?"
    },
    {
      "kind": "tfng",
      "question": "The coffee is free.",
      "answer": "False",
      "explanation": "Nhân viên nói: That's two dollars."
    },
    {
      "kind": "gap",
      "question": "The coffee is ____ dollars.",
      "answer": "two",
      "accept": ["2"],
      "explanation": "Nhân viên nói: That's two dollars."
    }
  ]
}`;

/** The full form, for a YouTube video. */
export const LESSON_JSON_SAMPLE = `{
  "schemaVersion": 2,
  "id": "d1-coffee-shop",
  "title": "D1 - At the coffee shop",
  "level": "A1",
  "topic": "Ordering drinks",
  "objective": "Gọi đồ uống và hiểu giá tiền",
  "video": "DÁN_LINK_YOUTUBE_VÀO_ĐÂY",
  "plays": 2,
  "shadowing": { "rates": [0.75, 1], "repeat": 3, "pauseRatio": 1.3 },
  "sentences": [
    {
      "id": "s1",
      "start": "0:05",
      "end": "0:07.5",
      "speaker": "Staff",
      "text": "Hi, can I help you?",
      "vi": "Chào bạn, tôi giúp gì được ạ?",
      "ipa": "/haɪ | kən aɪ ˈhɛlp ju/",
      "chunks": ["Hi,", "can I help you?"],
      "stress": ["Hi", "help"],
      "tip": "Nối 'can I' thành /kənaɪ/."
    },
    {
      "id": "s2",
      "start": "0:08",
      "end": "0:11",
      "speaker": "Mai",
      "text": "Can I have a coffee, please?",
      "vi": "Cho tôi một ly cà phê nhé.",
      "ipa": "/kən aɪ ˈhæv ə ˈkɔfi | pliz/",
      "chunks": ["Can I have a coffee,", "please?"],
      "stress": ["have", "coffee", "please"],
      "tip": "Nối 'have a' thành /hævə/."
    }
  ],
  "vocabulary": [
    { "word": "coffee", "ipa": "/ˈkɔfi/", "vi": "cà phê", "sentenceId": "s2" }
  ],
  "patterns": [
    { "pattern": "Can I have ___, please?", "vi": "Cho tôi ___ nhé.", "examples": ["a tea", "some water"] }
  ],
  "questions": [
    {
      "id": "q1",
      "sentenceId": "s2",
      "question": "What does Mai want?",
      "options": ["A coffee", "A tea", "Some water"],
      "answer": "A coffee",
      "explanation": "Mai nói: Can I have a coffee, please?"
    },
    {
      "id": "q2",
      "sentenceId": "s2",
      "kind": "gap",
      "question": "Mai orders a ____.",
      "answer": "coffee",
      "accept": ["cup of coffee"],
      "explanation": "Mai gọi một ly cà phê."
    }
  ]
}`;
