import type { DictationSentence } from '../types';
import { isStoredAudio } from '../lesson-audio';

export const MAX_SPEAKERS = 4;
export const DEFAULT_SPEAKER = 'Người đọc';

export type ScriptSentence = { speaker: string; text: string };

/** "Name: text", where the name is at most three words starting with a letter (so "At 7:30" is not a name). */
const SPEAKER = /^\s*([A-Za-zÀ-ỹ][A-Za-zÀ-ỹ0-9.'’-]*(?: [A-Za-zÀ-ỹ0-9.'’-]+){0,2})\s*:\s+(.+)$/;
/** A full stop after these does not end a sentence. */
const ABBREVIATION = /(?:^|[\s("'])(?:Mr|Mrs|Ms|Dr|Prof|St|Mt|No|vs|etc|[A-Za-z]|a\.m|p\.m|e\.g|i\.e|U\.K|U\.S)\.$/i;

const wordCount = (s: string) => s.split(/\s+/).filter(Boolean).length;

export function splitSentences(text: string): string[] {
  const out: string[] = [];
  let from = 0;
  const end = /[.!?…]+["'”’)]*(?=\s+\S)/g;
  let m: RegExpExecArray | null;
  while ((m = end.exec(text))) {
    const to = m.index + m[0].length;
    const part = text.slice(from, to).trim();
    const next = text.slice(to).trimStart()[0];
    // "I" is a word, not an initial.
    if (m[0] === '.' && ABBREVIATION.test(part) && !/\bI\.$/.test(part)) continue;
    if (/[a-z]/.test(next)) continue;
    out.push(part);
    from = to;
  }
  const rest = text.slice(from).trim();
  if (rest) out.push(rest);
  return out;
}

/** Very short sentences sound worse on their own, so they join a neighbour on the same line. */
function joinShort(parts: string[]): string[] {
  const out: string[] = [];
  let carry = '';
  for (const part of parts) {
    const text = carry ? `${carry} ${part}` : part;
    if (wordCount(text) < 3) carry = text;
    else { out.push(text); carry = ''; }
  }
  if (carry) {
    if (out.length) out[out.length - 1] += ` ${carry}`;
    else out.push(carry);
  }
  return out;
}

export function parseScript(script: string): { sentences: ScriptSentence[]; speakers: string[]; error?: string } {
  const turns: ScriptSentence[] = [];
  for (const line of script.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const m = SPEAKER.exec(line);
    // A line without a name belongs to whoever spoke last.
    if (m) turns.push({ speaker: m[1].trim(), text: m[2].trim() });
    else turns.push({ speaker: turns[turns.length - 1]?.speaker ?? DEFAULT_SPEAKER, text: line.trim() });
  }
  const sentences = turns.flatMap((t) =>
    joinShort(splitSentences(t.text.replace(/\s+/g, ' '))).map((text) => ({ speaker: t.speaker, text })),
  );
  const speakers = Array.from(new Set(sentences.map((s) => s.speaker)));
  if (!sentences.length) return { sentences, speakers, error: 'Kịch bản chưa có câu nào.' };
  if (speakers.length > MAX_SPEAKERS)
    return { sentences, speakers, error: `Kịch bản có ${speakers.length} người nói (${speakers.join(', ')}). Tối đa ${MAX_SPEAKERS} người.` };
  return { sentences, speakers };
}

export const spokenText = (s: Pick<DictationSentence, 'text' | 'sayAs'>) => (s.sayAs?.trim() || s.text).trim();

/** What a clip was made from. The spoken text comes last, so it may hold any character. */
export const clipKeyOf = (s: Pick<DictationSentence, 'text' | 'sayAs'>, voice: string, speed: number) => `${voice}|${speed}|${spokenText(s)}`;

/** False when the text was edited after the clip was made. */
export function isClipCurrent(s: DictationSentence): boolean {
  if (!s.clipKey) return true;
  return s.clipKey.split('|').slice(2).join('|') === spokenText(s);
}

/** Takes the audio off edited sentences and unplayable links, so learners never hear something else than the text they must type. */
export function dropStaleClips(sentences: DictationSentence[]): DictationSentence[] {
  return sentences.map((s) => {
    if (s.videoId) return s.endTime && s.endTime > s.startTime ? s : { ...s, videoId: undefined, startTime: 0, endTime: undefined };
    if (isStoredAudio(s.audioUrl) && isClipCurrent(s)) return s;
    // A link typed by hand (YouTube, .mp3) is never played; the lesson reads with the device voice until a voice is made.
    return { ...s, audioUrl: '', startTime: 0, endTime: undefined, clipKey: undefined };
  });
}
