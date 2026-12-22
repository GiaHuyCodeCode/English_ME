import { audioManager } from '@/lib/audio';

/** A clip "url" of this form is not a file: the word after the prefix is read by the browser's text-to-speech. */
export const TTS_PREFIX = 'tts:';

/** Reads a `tts:` clip aloud and returns true; false leaves a real file for the caller to play. */
export function speakClip(url: string, onEnd?: () => void): boolean {
  if (!url.startsWith(TTS_PREFIX)) return false;
  audioManager.speak(url.slice(TTS_PREFIX.length), 0.9, undefined, undefined, undefined, undefined, onEnd);
  return true;
}
