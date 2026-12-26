import type { VocabFamilyWord } from './types';
import { foldWidth, hasCjk } from './cjk';
import type { TypingCard } from './vocab-card';

// The rules of the word-typing screen, free of any UI: how an answer is judged, which state follows, which hint opens.

export type AnswerResult =
  | { kind: 'correct'; typed: string }
  | { kind: 'family'; typed: string; entry: VocabFamilyWord }
  | { kind: 'synonym'; typed: string; entry: { word: string; note: string } }
  | { kind: 'other'; typed: string; meaning: string }
  | { kind: 'spelling'; typed: string; target: string }
  | { kind: 'unknown'; typed: string };

const CJK_IGNORED = new RegExp('[\\p{P}\\s]', 'gu');

/** Same rule as `VocabCardFormat.normalize` in Java. In Chinese and Japanese neither punctuation nor spaces count. */
export const normalizeAnswer = (value: string) => {
  const text = foldWidth(value).trim().toLowerCase();
  return hasCjk(text) ? text.replace(CJK_IGNORED, '') : text.replace(/\s+/g, ' ');
};

function levenshtein(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

/** The word or its form in the sentence, whichever is closer to what was typed. */
export function spellingTarget(typed: string, card: Pick<TypingCard, 'word' | 'answer'>) {
  const word = normalizeAnswer(card.word);
  const answer = normalizeAnswer(card.answer);
  return levenshtein(typed, answer) < levenshtein(typed, word) ? answer : word;
}

/** Judges an answer. `deck` holds the other words the student knows from this app; the first matching rule wins. */
export function classifyAnswer(value: string, card: TypingCard, deck: readonly { word: string; meaning: string }[]): AnswerResult {
  const typed = normalizeAnswer(value);
  if (typed === normalizeAnswer(card.word) || typed === normalizeAnswer(card.answer)) return { kind: 'correct', typed };
  const family = card.word_family.find((item) => normalizeAnswer(item.word) === typed);
  if (family) return { kind: 'family', typed, entry: family };
  const synonym = card.synonyms.find((item) => normalizeAnswer(item.word) === typed);
  if (synonym) return { kind: 'synonym', typed, entry: synonym };
  const other = deck.find((item) => normalizeAnswer(item.word) === typed);
  if (other) return { kind: 'other', typed, meaning: other.meaning };
  const target = spellingTarget(typed, card);
  // A different character is a different word, so Chinese and Japanese have no spelling tolerance.
  if (!hasCjk(target) && levenshtein(typed, target) <= (target.length <= 4 ? 1 : 2)) return { kind: 'spelling', typed, target };
  return { kind: 'unknown', typed };
}

/** The [start, end) of each word that differs once the common beginning and end are set aside. */
export function diffSpan(typed: string, target: string): { typed: [number, number]; target: [number, number] } {
  const shortest = Math.min(typed.length, target.length);
  let start = 0;
  while (start < shortest && typed[start] === target[start]) start++;
  let end = 0;
  while (end < shortest - start && typed[typed.length - 1 - end] === target[target.length - 1 - end]) end++;
  return { typed: [start, typed.length - end], target: [start, target.length - end] };
}

export type TypingStep = 'ask' | 'retry' | 'wrong_shown' | 'wrong_hidden' | 'revealed' | 'correct';

export interface TypingState {
  step: TypingStep;
  /** Hints opened so far. */
  hint: number;
  /** Wrong answers the app could not place; the second one reveals the word. */
  misses: number;
  result: AnswerResult | null;
}

export const START: TypingState = { step: 'ask', hint: 0, misses: 0, result: null };

export const isAsking = (state: TypingState) => state.step === 'ask' || state.step === 'retry';

export function submitAnswer(state: TypingState, result: AnswerResult): TypingState {
  if (!isAsking(state)) return state;
  if (result.kind === 'correct') return { ...state, step: 'correct', result };
  if (result.kind !== 'other' && result.kind !== 'unknown') return { ...state, step: 'wrong_shown', result };
  const misses = state.misses + 1;
  return { ...state, step: misses > 1 ? 'revealed' : 'wrong_hidden', misses, result };
}

/** The action button on a result. A right answer leaves the word, which is the caller's business. */
export function pressAction(state: TypingState): TypingState {
  if (state.step === 'wrong_hidden') return { ...state, step: 'ask', result: null };
  if (state.step === 'wrong_shown' || state.step === 'revealed') return { ...state, step: 'retry', hint: 0, result: null };
  return state;
}

export type HintStep = 'letters' | 'synonym' | 'phonetic';

export function hintSteps(card: Pick<TypingCard, 'synonyms' | 'phonetic'>): HintStep[] {
  return ['letters', ...(card.synonyms.length ? ['synonym' as const] : []), ...(card.phonetic ? ['phonetic' as const] : [])];
}

export function openHint(state: TypingState, steps: number): TypingState {
  if (state.hint >= steps || !(isAsking(state) || state.step === 'wrong_hidden')) return state;
  return { ...state, step: state.step === 'wrong_hidden' ? 'ask' : state.step, hint: state.hint + 1, result: null };
}

export const letterCount = (word: string) => word.replace(/\s/g, '').length;

/** Puts a missed word back so it shows after three others (or last). One word waits in the queue only once. */
export function requeue(queue: readonly number[], index: number): number[] {
  if (queue.includes(index)) return [...queue];
  return [...queue.slice(0, 3), index, ...queue.slice(3)];
}

/**
 * Remembers that a word was helped (hint opened or audio played) before its first answer. The server then does not
 * count a right answer as unaided success; score and coins are unaffected.
 */
export function markHint(hinted: Record<string, boolean>, history: Record<string, string[]>, key: string) {
  if (!history[key]?.length) hinted[key] = true;
}
