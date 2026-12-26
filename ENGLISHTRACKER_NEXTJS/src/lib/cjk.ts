/**
 * Chinese and Japanese are scored by the script of the text, not by any setting: every Han character or kana is a
 * word of its own, and full-width and half-width forms are the same. Same rules as common/Cjk.java.
 */
const CHARS = '\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}ー\\uFF70';
const ANY = new RegExp(`[${CHARS}]`, 'u');
const EACH = new RegExp(`[${CHARS}]`, 'gu');
/** CJK punctuation and full-width forms: what a Chinese or Japanese input method types. */
const WIDE = new RegExp(`[${CHARS}\\u3000-\\u303F\\uFF00-\\uFFEF]`, 'u');
/** One CJK character with the marks that belong to it, or a run of anything else. */
const RUNS = new RegExp(`[${CHARS}][\\p{M}\\uFF9E\\uFF9F]*|(?:(?![${CHARS}])[^])+`, 'gu');
const WORD_CHAR = new RegExp('[\\p{L}\\p{N}]', 'u');
const OPENING = new RegExp('[\\p{Ps}\\p{Pi}]*$', 'u');

export const hasCjk = (text: string) => ANY.test(text);

/** NFKC, only for text typed with CJK, so that Latin and Vietnamese are left exactly as they are. */
export const foldWidth = (text: string) => (WIDE.test(text) ? text.normalize('NFKC') : text);

export const spaceCjk = (text: string) => text.replace(EACH, ' $& ');

export const cjkChars = (text: string): string[] => text.match(EACH) ?? [];

/** Punctuation stays on the word before it, an opening bracket on the word after it. */
function split(chunk: string): string[] {
  const out: string[] = [];
  let opening = '';
  for (const run of chunk.match(RUNS) ?? []) {
    const tail = hasCjk(run) ? '' : OPENING.exec(run)![0];
    const body = run.slice(0, run.length - tail.length);
    if (body && (hasCjk(body) || WORD_CHAR.test(body))) { out.push(opening + body); opening = ''; }
    else if (out.length) out[out.length - 1] += body;
    else opening += body;
    opening += tail;
  }
  if (opening) out.length ? (out[out.length - 1] += opening) : out.push(opening);
  return out;
}

/** The words of a text as they are shown: split at spaces, and at every CJK character. */
export function displayWords(text: string): string[] {
  return text.split(/\s+/).filter(Boolean).flatMap((chunk) => (hasCjk(chunk) ? split(chunk) : [chunk]));
}

/** Puts words back into a line: no space next to a CJK word. `source` is what the words were before masking. */
export function joinWords(words: string[], source: string[] = words): string {
  return words.map((w, i) => (i && !hasCjk(source[i - 1]) && !hasCjk(source[i]) ? ' ' : '') + w).join('');
}
