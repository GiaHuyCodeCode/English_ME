import type { DictationSentence } from './types';

/** The 11-character video id from a watch, short, embed, shorts or live link; null when the link is not a YouTube video. */
export function extractVideoId(input: string): string | null {
  const text = (input || '').trim();
  const m = text.match(/^(?:https?:\/\/)?(?:www\.|m\.|music\.)?(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([\w-]{11})(?![\w-])/i);
  return m ? m[1] : null;
}

export const MAX_SENTENCE_SECONDS = 15;
export const DEFAULT_LAST_SECONDS = 6;

export type TimedScript = { sentences: DictationSentence[]; warnings: string[] };

const LINE = /^\s*\[?(?:(\d{1,2}):)?(\d{1,2}):(\d{2})(?:[.,](\d{1,3}))?\]?\s*[-–—:]?\s*(.*)$/;

/**
 * One line per sentence, starting with the time it begins in the video ("0:05 Hello", "1:02:30 B: Thanks").
 * A sentence ends where the next one begins (at most 15 s) and the last one lasts 6 s unless told otherwise.
 * Lines that cannot be used are left out and reported, so the rest still makes a lesson.
 */
export function parseTimedScript(text: string, videoId: string, lastSeconds = DEFAULT_LAST_SECONDS): TimedScript {
  const warnings: string[] = [];
  const rows: { start: number; text: string; speaker?: string }[] = [];
  (text || '').split(/\r?\n/).forEach((raw, i) => {
    if (!raw.trim()) return;
    const m = raw.match(LINE);
    if (!m) return void warnings.push(`Dòng ${i + 1} không có mốc giờ nên bị bỏ qua.`);
    const hours = Number(m[1] ?? 0);
    const seconds = hours * 3600 + Number(m[2]) * 60 + Number(m[3]) + (m[4] ? Number(`0.${m[4]}`) : 0);
    if (Number(m[3]) >= 60) return void warnings.push(`Dòng ${i + 1} có mốc giờ sai (giây phải dưới 60).`);
    let body = m[5].trim();
    const who = body.match(/^([A-Z])\s*:\s*(.*)$/);
    if (who) body = who[2].trim();
    if (!body) return void warnings.push(`Dòng ${i + 1} chỉ có mốc giờ, không có lời nên bị bỏ qua.`);
    const prev = rows[rows.length - 1];
    if (prev && seconds <= prev.start) return void warnings.push(`Dòng ${i + 1} có mốc giờ không lớn hơn dòng trước nên bị bỏ qua.`);
    rows.push({ start: seconds, text: body, ...(who ? { speaker: who[1] } : {}) });
  });
  const round = (n: number) => Math.round(n * 1000) / 1000;
  const sentences = rows.map((r, i) => {
    const next = rows[i + 1];
    const end = next ? Math.min(next.start, r.start + MAX_SENTENCE_SECONDS) : r.start + lastSeconds;
    return { id: i + 1, text: r.text, startTime: round(r.start), endTime: round(end), videoId, ...(r.speaker ? { speaker: r.speaker } : {}) };
  });
  return { sentences, warnings };
}
