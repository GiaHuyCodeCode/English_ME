/** The 11-character video id from a watch, short, embed, shorts or live link; null when the link is not a YouTube video. */
export function extractVideoId(input: string): string | null {
  const text = (input || '').trim();
  const m = text.match(/^(?:https?:\/\/)?(?:www\.|m\.|music\.)?(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([\w-]{11})(?![\w-])/i);
  return m ? m[1] : null;
}

/** Used when a sentence has no end time: it stops at the next sentence, after at most 15 s; the last one lasts 6 s. */
export const MAX_SENTENCE_SECONDS = 15;
export const DEFAULT_LAST_SECONDS = 6;
