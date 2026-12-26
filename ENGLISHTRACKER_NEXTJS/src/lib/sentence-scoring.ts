/**
 * Scores a sentence the learner wrote against the lesson's answers, word by word.
 * Same rule as SentenceScoring.java; both are tested with writing-cases.json.
 */
import { canonicalWords, sameWord } from './dictation-scoring';

/** When the next word settles what `'s` or `'d` stands for; otherwise either reading counts. */
const CONTRACTED: [string, RegExp, string][] = [
  ["'s", /^(a|an|the)$/, 'is'],
  ["'s", /^(got|been)$/, 'has'],
  ["'d", /^(like|love|prefer|rather|be)$/, 'would'],
  ["'d", /^(better|got|been)$/, 'had'],
];

function words(text: string): string[] {
  return canonicalWords(text).map((w, i, all) => CONTRACTED.find(([short, next]) => w === short && next.test(all[i + 1] ?? ''))?.[2] ?? w);
}

function distance(a: string[], b: string[]): number {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const above = row[j];
      row[j] = Math.min(above + 1, row[j - 1] + 1, diagonal + (sameWord(a[i - 1], b[j - 1]) ? 0 : 1));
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

/** All words right, for a sentence to correct or to put in order. */
export function sentenceMatches(typed: string, answer: string, accept?: string[]): boolean {
  return bestAnswer(typed, answer, accept).accuracy === 100;
}
