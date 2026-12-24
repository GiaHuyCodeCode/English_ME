import { isStoredAudio, wholeClip } from './lesson-audio';
import { extractVideoId, DEFAULT_LAST_SECONDS, MAX_SENTENCE_SECONDS } from './youtube-script';
import type { DictationSentence, QuizQuestion } from './types';

export type LessonJson = {
  title?: string;
  sentences: DictationSentence[];
  /** Left out when the JSON has no `questions`, so the ones already in the form stay. */
  questions?: QuizQuestion[];
  isVideo: boolean;
};

type Raw = Record<string, unknown>;
const str = (v: unknown) => (typeof v === 'string' || typeof v === 'number' ? String(v).trim() : '');
const round = (n: number) => Math.round(n * 1000) / 1000;

/** Seconds (12.5) or a clock time ("0:12.5", "1:02:30"); null when it is neither. */
export function parseTime(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) && value >= 0 ? value : null;
  const m = str(value).match(/^(?:(?:(\d+):)?(\d+):)?(\d+(?:[.,]\d+)?)$/);
  if (!m) return null;
  const seconds = Number(m[3].replace(',', '.'));
  if (m[2] !== undefined && seconds >= 60) return null;
  return round(Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + seconds);
}

/** Comprehension questions need the video to play straight through: a pause of 1 s or more between sentences breaks it. */
export const playsStraightThrough = (sentences: DictationSentence[]) => wholeClip(sentences) !== null;

/**
 * Reads the JSON a teacher pastes for a listening lesson. A YouTube lesson has `video` (link or id) and a `start` on every
 * sentence; `end` defaults to the next start. Throws an Error with a message for the teacher.
 */
export function parseDictationJson(raw: string): LessonJson {
  let json: Raw;
  try {
    json = JSON.parse(raw);
  } catch {
    throw new Error('JSON không hợp lệ. Vui lòng kiểm tra lại định dạng.');
  }
  if (!Array.isArray(json?.sentences) || json.sentences.length === 0) {
    throw new Error('JSON phải có trường "sentences" là mảng không rỗng.');
  }
  const rows = json.sentences as Raw[];
  // Saved lessons keep the id on each sentence; hand-written ones give the link once at the top.
  const link = str(json.video) || str(rows.find((s) => s?.videoId)?.videoId);
  const videoId = /^[\w-]{11}$/.test(link) ? link : extractVideoId(link);
  if (link && !videoId) {
    throw new Error('Trường "video" chưa đúng. Dán link dạng https://www.youtube.com/watch?v=… hoặc https://youtu.be/…');
  }

  const sentences = rows.map((s, i): DictationSentence => {
    const translation = str(s?.vi) || str(s?.translation);
    const base = {
      id: (s?.id as string | number) ?? i + 1,
      text: str(s?.text),
      phonetic: str(s?.phonetic),
      ...(translation ? { translation } : {}),
      ...(str(s?.speaker) ? { speaker: str(s.speaker) } : {}),
    };
    if (videoId) {
      if (!base.text) throw new Error(`Câu ${i + 1} chưa có "text".`);
      const start = parseTime(s.start ?? s.startTime);
      if (start === null) throw new Error(`Câu ${i + 1} chưa có mốc "start" hợp lệ (VD "0:05" hoặc 5.5).`);
      const endRaw = s.end ?? s.endTime;
      const given = endRaw === undefined || endRaw === '' ? undefined : parseTime(endRaw);
      if (given === null) throw new Error(`Câu ${i + 1} có mốc "end" không hợp lệ (VD "0:08" hoặc 8.5).`);
      const next = rows[i + 1] && parseTime(rows[i + 1].start ?? rows[i + 1].startTime);
      if (typeof next === 'number' && next <= start) throw new Error(`Câu ${i + 2} phải có "start" lớn hơn câu ${i + 1}.`);
      const end = given ?? (typeof next === 'number' ? Math.min(next, start + MAX_SENTENCE_SECONDS) : start + DEFAULT_LAST_SECONDS);
      if (end <= start) throw new Error(`Câu ${i + 1} có "end" phải lớn hơn "start".`);
      return { ...base, videoId, startTime: start, endTime: round(end) };
    }
    // The AI voice already made for a sentence is kept; hand-typed audio links are not.
    const kept = isStoredAudio(s?.audioUrl as string | undefined);
    return {
      ...base,
      startTime: kept ? Number(s.startTime) || 0 : 0,
      ...(kept ? { audioUrl: s.audioUrl as string } : {}),
      ...(kept && s.endTime ? { endTime: Number(s.endTime) } : {}),
      ...(kept && s.clipKey ? { clipKey: str(s.clipKey) } : {}),
      ...(s?.voice ? { voice: str(s.voice) } : {}),
      ...(s?.sayAs ? { sayAs: str(s.sayAs) } : {}),
    };
  });

  let questions: QuizQuestion[] | undefined;
  if (Array.isArray(json.questions)) {
    questions = (json.questions as Raw[]).map((q, i) => {
      const options = Array.isArray(q?.options) ? q.options.map(str) : [];
      const answer = str(q?.answer);
      const kind = q?.kind === 'gap' || options.length === 0 ? 'gap' : 'choice';
      if (kind === 'choice' && !options.includes(answer)) {
        throw new Error(`Câu hỏi ${i + 1}: "answer" phải giống hệt một lựa chọn trong "options".`);
      }
      const plays = q?.plays ?? json.plays;
      return {
        id: i + 1,
        kind,
        question: str(q?.question),
        options,
        answer,
        explanation: str(q?.explanation),
        ...(Array.isArray(q?.accept) ? { accept: q.accept.map(str) } : {}),
        ...(typeof plays === 'number' ? { plays } : {}),
      };
    });
  }
  return { title: str(json.title) || undefined, sentences, questions, isVideo: Boolean(videoId) };
}
