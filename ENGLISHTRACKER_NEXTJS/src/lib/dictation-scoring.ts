/**
 * Dictation scoring: every word must be right, but different ways of writing the same thing are equal
 * (I'm = I am, 15 = fifteen, £15 = fifteen pounds, centre = center). Both sentences are turned into the same
 * canonical words, then lined up with the fewest edits, so one missing word costs one word.
 */
import { displayWords, foldWidth, hasCjk, joinWords, spaceCjk } from './cjk';

export type DictationOp = {
  type: 'correct' | 'missing' | 'extra' | 'substitute';
  /** Words of the original sentence, as written. */
  target?: string;
  /** Words the student typed. */
  typed?: string;
  /** Index of the first original word. */
  targetIndex?: number;
};

export type DictationAlignment = {
  ops: DictationOp[];
  correct: number;
  total: number;
  extra: number;
  accuracy: number;
  perfect: boolean;
};

/** One canonical word and the source words it came from (inclusive range). */
type Token = { key: string; from: number; to: number };

/** No prototype, so that words such as "constructor" are not found by accident. */
const dict = <T,>(entries: Record<string, T>): Record<string, T> => Object.assign(Object.create(null), entries);

const UNITS: Record<string, number> = dict({
  zero: 0, nought: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
});
const TENS: Record<string, number> = dict({ twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 });
const SCALES: Record<string, number> = dict({ hundred: 100, thousand: 1000, million: 1000000 });
const ORDINALS: Record<string, number> = dict({
  first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10, eleventh: 11,
  twelfth: 12, thirteenth: 13, fourteenth: 14, fifteenth: 15, sixteenth: 16, seventeenth: 17, eighteenth: 18, nineteenth: 19,
  twentieth: 20, thirtieth: 30,
});

const IRREGULAR: Record<string, string[]> = dict({
  "can't": ['can', 'not'], cannot: ['can', 'not'], "won't": ['will', 'not'], "shan't": ['shall', 'not'], "let's": ['let', 'us'],
  ok: ['okay'], percent: ['percent'], mum: ['mum'],
});
/** Forms typed without the apostrophe that cannot be mistaken for another word. */
const NO_APOSTROPHE: Record<string, string> = dict({
  im: "i'm", ive: "i've", youre: "you're", youve: "you've", theyre: "they're", theyve: "they've", weve: "we've",
  dont: "don't", doesnt: "doesn't", didnt: "didn't", isnt: "isn't", arent: "aren't", wasnt: "wasn't", werent: "weren't",
  cant: "can't", couldnt: "couldn't", wouldnt: "wouldn't", shouldnt: "shouldn't", hasnt: "hasn't", havent: "haven't", hadnt: "hadn't",
  mustnt: "mustn't", thats: "that's", whats: "what's", theres: "there's",
});
/** Words where 's means "is" or "has"; elsewhere it is a possessive and stays part of the word. */
const S_IS_VERB = new Set(['it', 'he', 'she', 'that', 'there', 'what', 'where', 'who', 'how', 'here', 'when']);

/** British spelling to American, by stem so that endings (-s, -ed, -ing) come along. */
const SPELLING: [RegExp, string][] = [
  [/^(un)?(col|fav|flav|hon|lab|neighb|behavi|harb|hum|rum|vap|end?eav)our/, '$1$2or'],
  [/^(centi|kilo|milli)?metre/, '$1meter'],
  [/^(cent|theat|lit|fib)re/, '$1er'],
  [/^((?:re|dis)?organ|real|recogn|apolog|special|memor|summar|emphas|critic|minim|maxim|util|general|final|modern|symbol|civil|author|popular|priorit)is(e|ed|es|er|ers|ing|ation|ations)$/, '$1iz$2'],
  [/^(anal|paral)ys(e|ed|es|ing)$/, '$1yz$2'],
  [/^(travel|cancel|model|label|signal|jewel|marvel|fuel)l(ed|ing|er|ers|ery)$/, '$1$2'],
  [/^grey/, 'gray'],
  [/^programme(s?)$/, 'program$1'],
  [/^(catal|dial|anal)ogue/, '$1og'],
  [/^(def|off)ence/, '$1ense'],
  [/^licence/, 'license'],
  [/^practis/, 'practic'],
  [/^tyre/, 'tire'],
  [/^aeroplane/, 'airplane'],
  [/^pyjama/, 'pajama'],
  [/^enrol(s|ment)?$/, 'enroll$1'],
  [/^fulfil(s|ment)?$/, 'fulfill$1'],
];

function canonicalSpelling(word: string): string {
  for (const [re, to] of SPELLING) if (re.test(word)) return word.replace(re, to);
  return word;
}

const MONEY = new RegExp('^[^\\p{L}\\p{N}£$€]*([£$€])(\\d+)(?:\\.(\\d{1,2}))?', 'u');
const EDGES = new RegExp('^[^\\p{L}\\p{N}]+|[^\\p{L}\\p{N}%]+$', 'gu');
const BETWEEN_WORDS = new RegExp("[^\\p{L}\\p{N}']+", 'u');

/** Splits one written word into lower-case pieces: money, clock times, contractions and hyphens. */
function pieces(raw: string, lenient: boolean): string[] {
  let w = foldWidth(raw).toLowerCase().replace(/[’‘`´]/g, "'").replace(/^'+|'+$/g, '');
  w = w.replace(/(\d),(?=\d{3}(?!\d))/g, '$1');
  const money = MONEY.exec(w);
  if (money) {
    const unit = money[1] === '£' ? 'pound' : money[1] === '$' ? 'dollar' : 'euro';
    const cents = money[3] ? money[3].padEnd(2, '0') : '';
    return [money[2] + (Number(cents) ? cents : ''), unit];
  }
  w = w.replace(EDGES, '');
  if (/^(?:[a-z]\.)+[a-z]$/.test(w)) return [w.replace(/\./g, '')]; // a.m, U.K
  w = w.replace(/(\d)[:.](\d\d)(?!\d)/g, '$1$2').replace(/(\d)\.(\d)/g, '$1 point $2').replace(/%/g, ' percent ');
  w = w.replace(/(\d)(?!st\b|nd\b|rd\b|th\b)([a-z])/g, '$1 $2');
  return spaceCjk(w)
    .split(BETWEEN_WORDS)
    .map((p) => p.replace(/^'+|'+$/g, ''))
    .filter(Boolean)
    .flatMap((p) => {
      const word = (lenient && NO_APOSTROPHE[p]) || p;
      if (IRREGULAR[word]) return IRREGULAR[word];
      if (word.endsWith("n't")) return [word.slice(0, -3), 'not'];
      const m = /^(.+)'(m|re|ve|ll|d)$/.exec(word);
      if (m) return [m[1], { m: 'am', re: 'are', ve: 'have', ll: 'will', d: "'d" }[m[2]] as string];
      if (word.endsWith("'s") && S_IS_VERB.has(word.slice(0, -2))) return [word.slice(0, -2), "'s"];
      return [canonicalSpelling(word)];
    });
}

/** Reads a run of number words and digits starting at i. "fifteen" -> 15, "oh seven seven" -> 077, "seven thirty" -> 730. */
function readNumber(list: Token[], i: number): { key: string; next: number } | null {
  let out = '';
  let j = i;
  while (j < list.length) {
    const w = list[j].key;
    const next = list[j + 1]?.key;
    if (/^\d+$/.test(w) && !(next && SCALES[next])) { out += w; j++; continue; }
    if (/^\d+(?:st|nd|rd|th)$/.test(w)) return { key: `${out}${parseInt(w, 10)}th`, next: j + 1 };
    // "oh" is a digit only next to other digits; elsewhere it is an exclamation.
    if (w === 'oh' || w === 'o') {
      if (!out && !(next && (next in UNITS || next === 'double' || next === 'oh' || /^\d+$/.test(next)))) break;
      out += '0'; j++; continue;
    }
    if (w === 'double' && next && next in UNITS && UNITS[next] < 10) { out += String(UNITS[next]).repeat(2); j += 2; continue; }
    const cardinal = readCardinal(list, j);
    if (cardinal) {
      if (cardinal.ordinal) return { key: `${out}${cardinal.value}th`, next: cardinal.next };
      out += String(cardinal.value); j = cardinal.next; continue;
    }
    // "second" on its own is ambiguous but both sentences are read the same way.
    if (w in ORDINALS) return { key: `${out}${ORDINALS[w]}th`, next: j + 1 };
    break;
  }
  return j > i ? { key: out, next: j } : null;
}

/** One spoken cardinal, optionally ending in an ordinal: "one hundred and five", "twenty first". */
function readCardinal(list: Token[], i: number): { value: number; next: number; ordinal?: boolean } | null {
  const small = (k: number): { value: number; next: number; ordinal?: boolean } | null => {
    const w = list[k]?.key;
    if (w === undefined) return null;
    if (w in TENS) {
      const n = list[k + 1]?.key;
      if (n !== undefined && n in UNITS && UNITS[n] > 0 && UNITS[n] < 10) return { value: TENS[w] + UNITS[n], next: k + 2 };
      if (n !== undefined && n in ORDINALS && ORDINALS[n] < 10) return { value: TENS[w] + ORDINALS[n], next: k + 2, ordinal: true };
      return { value: TENS[w], next: k + 1 };
    }
    if (w in UNITS) return { value: UNITS[w], next: k + 1 };
    if (/^\d+$/.test(w)) return { value: Number(w), next: k + 1 };
    return null;
  };
  const head = small(i);
  if (!head || head.ordinal) return head;
  let total = 0;
  let part = head.value;
  let j = head.next;
  let scaled = false;
  while (j < list.length && list[j].key in SCALES) {
    const scale = SCALES[list[j].key];
    if (scale === 100) part *= 100;
    else { total += part * scale; part = 0; }
    scaled = true;
    j++;
    const afterAnd = list[j]?.key === 'and' ? j + 1 : j;
    const rest = small(afterAnd);
    if (!rest) break;
    part += rest.value;
    j = rest.next;
    if (rest.ordinal) return { value: total + part, next: j, ordinal: true };
  }
  return scaled || !/^\d+$/.test(list[i].key) ? { value: total + part, next: j } : null;
}

const CURRENCY: Record<string, string> = dict({ pounds: 'pound', dollars: 'dollar', euros: 'euro' });

function tokenize(text: string, lenient = true): { words: string[]; tokens: Token[] } {
  const words = displayWords(text.normalize('NFC'));
  const flat: Token[] = [];
  words.forEach((w, i) => pieces(w, lenient).forEach((key) => flat.push({ key, from: i, to: i })));

  const tokens: Token[] = [];
  for (let i = 0; i < flat.length; ) {
    if (flat[i].key === 'per' && flat[i + 1]?.key === 'cent') {
      tokens.push({ key: 'percent', from: flat[i].from, to: flat[i + 1].to });
      i += 2;
      continue;
    }
    const num = readNumber(flat, i);
    if (!num) { tokens.push(flat[i]); i++; continue; }
    let last = num.next - 1;
    let key = num.key;
    const unit = flat[num.next]?.key;
    // Money: "fifteen pounds fifty" and "15.50 pounds" both become 1550 pound.
    if (unit !== undefined && (CURRENCY[unit] || Object.values(CURRENCY).includes(unit)) && !key.endsWith('th')) {
      const currency = CURRENCY[unit] || unit;
      const cents = CURRENCY[unit] ? readNumber(flat, num.next + 1) : null;
      if (cents && /^[1-9]\d$/.test(cents.key)) { key += cents.key; last = cents.next - 1; } else last = num.next;
      tokens.push({ key, from: flat[i].from, to: flat[last].to }, { key: currency, from: flat[i].from, to: flat[last].to });
    } else {
      tokens.push({ key, from: flat[i].from, to: flat[last].to });
    }
    i = last + 1;
  }
  return { words, tokens };
}

/**
 * The canonical words of a sentence, for scoring written sentences. Unlike dictation, a missing apostrophe
 * ("dont") stays a mistake: the learner is being marked on writing. Same as SentenceScoring.words in Java.
 */
export function canonicalWords(text: string): string[] {
  return tokenize(text, false).tokens.map((t) => t.key);
}

/** Equal canonical words; an unresolved `'s` is "is" or "has", an unresolved `'d` is "would" or "had". */
export function sameWord(a: string, b: string): boolean {
  if (a === b) return true;
  const pair = (x: string, y: string) => (x === "'s" && (y === 'is' || y === 'has')) || (x === "'d" && (y === 'would' || y === 'had'));
  return pair(a, b) || pair(b, a);
}

/** 0 (nothing alike) to 1 (same letters), by shared prefix and suffix. Only used to choose between equal alignments. */
function likeness(a: string, b: string): number {
  const max = Math.max(a.length, b.length);
  let p = 0;
  while (p < a.length && p < b.length && a[p] === b[p]) p++;
  let s = 0;
  while (s < a.length - p && s < b.length - p && a[a.length - 1 - s] === b[b.length - 1 - s]) s++;
  return max ? (p + s) / max : 0;
}

type RawOp = { type: DictationOp['type']; t?: Token; s?: Token };

function alignTokens(target: Token[], typed: Token[]): RawOp[] {
  const n = target.length;
  const m = typed.length;
  const cost = Array.from({ length: n + 1 }, () => new Float64Array(m + 1));
  // One edit always outweighs every likeness bonus together, so the edit count stays minimal.
  const bonus = 1 / (Math.min(n, m) + 1) / 2;
  const sub = (i: number, j: number) =>
    sameWord(target[i].key, typed[j].key) ? 0 : 1 - bonus * likeness(target[i].key, typed[j].key);
  for (let i = 1; i <= n; i++) cost[i][0] = i;
  for (let j = 1; j <= m; j++) cost[0][j] = j;
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++)
      cost[i][j] = Math.min(cost[i - 1][j - 1] + sub(i - 1, j - 1), cost[i - 1][j] + 1, cost[i][j - 1] + 1);

  const ops: RawOp[] = [];
  let i = n;
  let j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && Math.abs(cost[i][j] - (cost[i - 1][j - 1] + sub(i - 1, j - 1))) < 1e-9) {
      i--; j--;
      ops.push({ type: sameWord(target[i].key, typed[j].key) ? 'correct' : 'substitute', t: target[i], s: typed[j] });
    } else if (i > 0 && Math.abs(cost[i][j] - (cost[i - 1][j] + 1)) < 1e-9) {
      i--;
      ops.push({ type: 'missing', t: target[i] });
    } else {
      j--;
      ops.push({ type: 'extra', s: typed[j] });
    }
  }
  return ops.reverse();
}

/** Joins the parts of one written word ("I'm" is two canonical words) back into one line for display. */
function toDisplay(raw: RawOp[], targetWords: string[], typedWords: string[]): DictationOp[] {
  const groups: RawOp[][] = [];
  for (const op of raw) {
    const last = groups[groups.length - 1];
    const joins = last?.some((o) => (o.t && op.t && o.t.to >= op.t.from) || (o.s && op.s && o.s.to >= op.s.from));
    if (joins) last.push(op);
    else groups.push([op]);
  }
  const span = (words: string[], list: (Token | undefined)[]) => {
    const real = list.filter((t): t is Token => Boolean(t));
    if (!real.length) return undefined;
    return joinWords(words.slice(Math.min(...real.map((t) => t.from)), Math.max(...real.map((t) => t.to)) + 1));
  };
  return groups.map((g) => {
    const target = span(targetWords, g.map((o) => o.t));
    const typed = span(typedWords, g.map((o) => o.s));
    const op: DictationOp = {
      type: g.every((o) => o.type === 'correct') ? 'correct' : target === undefined ? 'extra' : typed === undefined ? 'missing' : 'substitute',
    };
    if (target !== undefined) {
      op.target = target;
      op.targetIndex = Math.min(...g.filter((o) => o.t).map((o) => (o.t as Token).from));
    }
    if (typed !== undefined) op.typed = typed;
    return op;
  });
}

export function alignDictation(target: string, typed: string): DictationAlignment {
  const a = tokenize(target);
  const b = tokenize(typed);
  const raw = alignTokens(a.tokens, b.tokens);
  const correct = raw.filter((o) => o.type === 'correct').length;
  const extra = raw.filter((o) => o.type === 'extra').length;
  const total = a.tokens.length;
  const perfect = total > 0 && correct === total && extra === 0;
  const accuracy = perfect ? 100 : total === 0 ? 0 : Math.min(99, Math.round((correct / (total + extra)) * 100));
  return { ops: toDisplay(raw, a.words, b.words), correct, total, extra, accuracy, perfect };
}

export function describeErrors(ops: DictationOp[]): string[] {
  return ops.flatMap((o) =>
    o.type === 'substitute' ? [`${o.typed} → ${o.target}`] : o.type === 'missing' ? [`thiếu: ${o.target}`] : o.type === 'extra' ? [`thừa: ${o.typed}`] : [],
  );
}

const LETTER = /[A-Za-z0-9\u00C0-\u024F\uFF10-\uFF19\uFF21-\uFF3A\uFF41-\uFF5A]/;
const mask = (word: string, showFirst: boolean) => {
  let shown = !showFirst;
  return Array.from(word, (ch) => {
    // A CJK character is the whole word, so there is no first letter to give away.
    if (hasCjk(ch)) return '*';
    if (!LETTER.test(ch)) return ch;
    if (!shown) { shown = true; return ch; }
    return '*';
  }).join('');
};

/**
 * Shows the words before the first mistake, the first letter of the wrong one, and hides the rest.
 * When the only mistake is extra words, says which and hides the sentence from the first of them.
 */
export function buildDictationHint(target: string, typed: string, attempts: number): string | null {
  if (attempts <= 0 || !target) return null;
  if (attempts >= 6) return target;
  const words = displayWords(target);
  const { ops } = alignDictation(target, typed);
  const masked = (at: number) => joinWords(words.map((w, i) => (i < at ? w : mask(w, i === at))), words);
  const wrong = ops.find((o) => (o.type === 'missing' || o.type === 'substitute') && o.targetIndex !== undefined);
  if (wrong) return masked(wrong.targetIndex!);
  const first = ops.findIndex((o) => o.type === 'extra');
  if (first < 0) return masked(words.length);
  const named = `Em gõ thừa từ ${ops.filter((o) => o.type === 'extra').map((o) => `"${o.typed}"`).join(', ')}`;
  const at = ops.slice(first).find((o) => o.targetIndex !== undefined)?.targetIndex;
  return at === undefined ? `${named} ở cuối câu.` : `${named}. ${masked(at)}`;
}
