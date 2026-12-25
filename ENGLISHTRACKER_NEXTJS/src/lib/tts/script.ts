import type { DictationSentence } from '../types';
import { isStoredAudio } from '../lesson-audio';

export const MAX_SPEAKERS = 4;
export const DEFAULT_SPEAKER = 'Người đọc';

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
