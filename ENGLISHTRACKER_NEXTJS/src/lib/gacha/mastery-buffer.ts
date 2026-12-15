import { addMasteryWord } from './battle-heroes';
import { markCoinBaseline } from './store';

/** Words answered correctly in the running battle, grouped by the hero that fought; sent with the session result. */
let words: Record<string, string[]> = {};

export function recordMasteryWord(heroId: string, wordId: string): void {
  addMasteryWord(words, heroId, wordId);
}

export function resetMastery(): void {
  words = {};
  markCoinBaseline();
}

/** The grouped words so far (a copy), or undefined when nothing was recorded. */
export function peekMastery(): Record<string, string[]> | undefined {
  const keys = Object.keys(words);
  if (!keys.length) return undefined;
  return Object.fromEntries(keys.map((k) => [k, [...words[k]]]));
}
