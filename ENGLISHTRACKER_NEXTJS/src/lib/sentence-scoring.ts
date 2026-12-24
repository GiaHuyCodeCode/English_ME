/**
 * Scores a sentence the learner wrote against the lesson's answers, word by word.
 * Same rule as SentenceScoring.java; both are tested with writing-cases.json.
 */
const NUMBERS = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ');
const IRREGULAR = new Map([["can't", 'can not'], ['cannot', 'can not'], ["won't", 'will not'], ["shan't", 'shall not'], ["let's", 'let us']]);
/** Words where 's is read as "is"; elsewhere it is a possessive and stays part of the word. */
const S_IS_VERB = new Set(['it', 'he', 'she', 'that', 'there', 'what', 'where', 'who', 'how', 'here', 'when']);
const NOT_A_WORD = new RegExp("[^\\p{L}\\p{N}']+", 'u');

function expand(w: string): string {
  const irregular = IRREGULAR.get(w);
  if (irregular) return irregular;
  if (/^(1?[0-9]|20)$/.test(w)) return NUMBERS[Number(w)];
  const cut = w.lastIndexOf("'");
  if (cut <= 0) return w;
  const head = w.slice(0, cut);
  switch (w.slice(cut)) {
    case "'t": return head.endsWith('n') ? `${head.slice(0, -1)} not` : w;
    case "'m": return `${head} am`;
    case "'re": return `${head} are`;
    case "'ve": return `${head} have`;
    case "'ll": return `${head} will`;
    case "'s": return S_IS_VERB.has(head) ? `${head} is` : w;
    default: return w;
  }
}

function words(text: string): string[] {
  return text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .split(NOT_A_WORD)
    .map((w) => w.replace(/^'+|'+$/g, ''))
    .filter(Boolean)
    .flatMap((w) => expand(w).split(' '));
}

function distance(a: string[], b: string[]): number {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const above = row[j];
      row[j] = Math.min(above + 1, row[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return row[b.length];
}

/** 0 to 100; 100 only when every word matches. */
export function sentenceAccuracy(typed: string, target: string): number {
  const a = words(target);
  const b = words(typed);
  if (!a.length || !b.length) return 0;
  const max = Math.max(a.length, b.length);
  const d = distance(a, b);
  return d === 0 ? 100 : Math.min(99, Math.round(((max - d) * 100) / max));
}

/** `model` is the accepted answer closest to what was typed. */
export function bestAnswer(typed: string, answer: string, accept: string[] = []): { accuracy: number; model: string } {
  let best = { accuracy: sentenceAccuracy(typed, answer), model: answer };
  for (const model of accept) {
    const accuracy = sentenceAccuracy(typed, model);
    if (accuracy > best.accuracy) best = { accuracy, model };
  }
  return best;
}

/** "She's seen" is "she has", but "she's a cook" is not. */
const S_IS_HAS = /\b(it|he|she|that|there|what|where|who|how|here|when)['\u2019\u2018`\u00b4]s(?!\s+(?:an?|the)\b)\b/gi;

/** Every reading of each `'s`, since one sentence can hold both "he has gone" and "she is here". */
function readings(text: string): string[] {
  return Array.from(text.matchAll(S_IS_HAS)).slice(0, 4).reverse().reduce(
    (all, m) => all.flatMap((t) => [t, `${t.slice(0, m.index)}${m[1]} has${t.slice(m.index! + m[0].length)}`]),
    [text],
  );
}

/** All words right, for a sentence to correct or to put in order. */
export function sentenceMatches(typed: string, answer: string, accept?: string[]): boolean {
  return readings(typed).some((t) => bestAnswer(t, answer, accept).accuracy === 100);
}
