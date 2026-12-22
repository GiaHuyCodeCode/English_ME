/**
 * Text and phoneme preparation for the Kokoro-82M voice model.
 * The clean-up rules follow kokoro.js (Apache-2.0, https://github.com/hexgrad/kokoro), with phone numbers
 * and British clock times (7.30) added.
 */

/** Phoneme to token id, from the tokenizer of onnx-community/Kokoro-82M-v1.0-ONNX. */
const VOCAB = {"$": 0, ";": 1, ":": 2, ",": 3, ".": 4, "!": 5, "?": 6, "—": 9, "…": 10, "\"": 11, "(": 12, ")": 13, "“": 14, "”": 15, " ": 16, "̃": 17, "ʣ": 18, "ʥ": 19, "ʦ": 20, "ʨ": 21, "ᵝ": 22, "ꭧ": 23, "A": 24, "I": 25, "O": 31, "Q": 33, "S": 35, "T": 36, "W": 39, "Y": 41, "ᵊ": 42, "a": 43, "b": 44, "c": 45, "d": 46, "e": 47, "f": 48, "h": 50, "i": 51, "j": 52, "k": 53, "l": 54, "m": 55, "n": 56, "o": 57, "p": 58, "q": 59, "r": 60, "s": 61, "t": 62, "u": 63, "v": 64, "w": 65, "x": 66, "y": 67, "z": 68, "ɑ": 69, "ɐ": 70, "ɒ": 71, "æ": 72, "β": 75, "ɔ": 76, "ɕ": 77, "ç": 78, "ɖ": 80, "ð": 81, "ʤ": 82, "ə": 83, "ɚ": 85, "ɛ": 86, "ɜ": 87, "ɟ": 90, "ɡ": 92, "ɥ": 99, "ɨ": 101, "ɪ": 102, "ʝ": 103, "ɯ": 110, "ɰ": 111, "ŋ": 112, "ɳ": 113, "ɲ": 114, "ɴ": 115, "ø": 116, "ɸ": 118, "θ": 119, "œ": 120, "ɹ": 123, "ɾ": 125, "ɻ": 126, "ʁ": 128, "ɽ": 129, "ʂ": 130, "ʃ": 131, "ʈ": 132, "ʧ": 133, "ʊ": 135, "ʋ": 136, "ʌ": 138, "ɣ": 139, "ɤ": 140, "χ": 142, "ʎ": 143, "ʒ": 147, "ʔ": 148, "ˈ": 156, "ˌ": 157, "ː": 158, "ʰ": 162, "ʲ": 164, "↓": 169, "→": 171, "↗": 172, "↘": 173, "ᵻ": 177};

/** The model reads at most this many phonemes at a time. */
export const MAX_TOKENS = 509;

const DIGITS = ['oh', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const spell = (digits) => Array.from(digits, (d) => DIGITS[Number(d)]).join(' ');

function readClock(hour, minute, hasSuffix) {
  if (Number(minute) === 0) return hasSuffix ? `${Number(hour)}` : `${Number(hour)} o'clock`;
  return Number(minute) < 10 ? `${Number(hour)} oh ${Number(minute)}` : `${Number(hour)} ${minute}`;
}

function readYear(text) {
  const year = parseInt(text.slice(0, 4), 10);
  if (year < 1100 || year % 1000 < 10) return text;
  const left = text.slice(0, 2);
  const right = parseInt(text.slice(2, 4), 10);
  const s = text.endsWith('s') ? 's' : '';
  if (right === 0) return `${left} hundred${s}`;
  return right < 10 ? `${left} oh ${right}${s}` : `${left} ${right}${s}`;
}

function readMoney(text) {
  const unit = text[0] === '$' ? 'dollar' : text[0] === '€' ? 'euro' : 'pound';
  const rest = text.slice(1);
  if (Number.isNaN(Number(rest))) return `${rest} ${unit}s`;
  const [whole, part] = rest.split('.');
  const main = `${whole} ${unit}${whole === '1' ? '' : 's'}`;
  const cents = part ? parseInt(part.padEnd(2, '0'), 10) : 0;
  return cents ? `${main} ${cents}` : main;
}

export function prepareText(input) {
  return input
    .replace(/[‘’]/g, "'")
    .replace(/[“”«»]/g, '"')
    .replace(/[()]/g, ', ')
    .replace(/\s+/g, ' ')
    .replace(/\bD[Rr]\.(?= [A-Z])/g, 'Doctor')
    .replace(/\bMr\./gi, 'Mister')
    .replace(/\bMs\./gi, 'Miss')
    .replace(/\bMrs\./gi, 'Missus')
    .replace(/\betc\.(?! [A-Z])/gi, 'etc')
    // Phone numbers: digit by digit, with a short pause between groups.
    .replace(/(?<![\d£$€.,:])\d{2,}(?:[ -]\d{2,})+(?![\d.,:]\d|\d)/g, (m) =>
      m.replace(/\D/g, '').length >= 7 ? m.split(/[ -]/).map(spell).join(', ') : m)
    .replace(/(?<![\d£$€.,:])(?:0\d+|\d{7,})(?![\d.,:]\d|\d)/g, spell)
    .replace(/(?<![\d:])([01]?\d|2[0-3]):([0-5]\d)(?![\d:])(\s*[ap]\.?m\b)?/gi, (_, h, m, s) => readClock(h, m, s) + (s || ''))
    .replace(/(?<![\d£$€.])([01]?\d|2[0-3])\.([0-5]\d)(?=\s*[ap]\.?m\b)/gi, (_, h, m) => readClock(h, m, true))
    .replace(/\b(at|by|until|till|before|after|from|around)\s+([01]?\d|2[0-3])\.([0-5]\d)(?![\d%])/gi, (_, w, h, m) => `${w} ${readClock(h, m, false)}`)
    .replace(/(\d)\s*([ap])\.?m\b\.?(?=(\s+[A-Z])?)/gi, (_, d, x) => `${d} ${x.toUpperCase()}M`)
    .replace(/(?<=[£$€][\d,]*),(?=\d{3})/g, '')
    .replace(/[£$€]\d+(?:\.\d+)?(?: hundred| thousand| (?:[bm]|tr)illion)*\b/gi, readMoney)
    .replace(/(?<![\d.,])\d{4}s?\b(?!\.\d)/g, readYear)
    .replace(/(?<=\d),(?=\d{3})/g, '')
    .replace(/(\d*)\.(\d+)/g, (_, a, b) => `${a || 'zero'} point ${b.split('').join(' ')}`)
    .replace(/(?<=\d)-(?=\d)/g, ' to ')
    .replace(/(?<=[A-Z])\.(?=[A-Z])/g, '-')
    .replace(/ +/g, ' ')
    .trim();
}

const PUNCTUATION = /(\s*[;:,.!?¡¿—…"]+\s*)+/g;

/** @param {(text: string, language: string) => Promise<string[]>} phonemize */
export async function toPhonemes(input, voice, phonemize) {
  const text = prepareText(input);
  const american = voice[0] === 'a';
  let out = '';
  let last = 0;
  const speak = async (part) => (part.trim() ? (await phonemize(part, american ? 'en-us' : 'en')).join(' ') : part);
  for (const m of text.matchAll(PUNCTUATION)) {
    out += (await speak(text.slice(last, m.index))) + m[0];
    last = m.index + m[0].length;
  }
  out += await speak(text.slice(last));
  out = out
    .replace(/ʲ/g, 'j')
    .replace(/r/g, 'ɹ')
    .replace(/x/g, 'k')
    .replace(/ɬ/g, 'l')
    .replace(/(?<=[a-zɹː])(?=hˈʌndɹɪd)/g, ' ')
    .replace(/ z(?=[;:,.!?—…" ]|$)/g, 'z');
  if (american) out = out.replace(/(?<=nˈaɪn)ti(?!ː)/g, 'di');
  return out.trim();
}

export function toTokens(phonemes) {
  return Array.from(phonemes, (c) => VOCAB[c]).filter((id) => id !== undefined);
}
