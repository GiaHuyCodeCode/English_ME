import { scoreSpeaking, type SpokenWord } from '../speaking-score';
import { stressedChunks } from '../sentence-notes';
import type { DictationSentence } from '../types';

/** 1: the whole sentence. 2: only the stressed words. 3: no writing at all. */
export type Round = 1 | 2 | 3;

export const PASS = 80;

const EDGES = new RegExp('^[^\\p{L}\\p{N}]+|[^\\p{L}\\p{N}]+$', 'gu');

/** The stressed words of a sentence in capitals, in the order they are said. */
export function keyWords(s: Pick<DictationSentence, 'text' | 'stress'>): string[] {
  return stressedChunks({ text: s.text, stress: s.stress })
    .flat()
    .filter((w) => w.strong)
    .map((w) => w.text.replace(EDGES, '').toUpperCase());
}

/** Round 3: after 4 silent seconds the first key word shows, 3 seconds later all of them. */
export const hintLevel = (silentSeconds: number): 0 | 1 | 2 => (silentSeconds >= 7 ? 2 : silentSeconds >= 4 ? 1 : 0);

/** How long the microphone stays open: the sample times 1.3 plus 2 seconds, between 4 and 12. */
export function micSeconds(sampleSeconds: number | null, words: number): number {
  const sample = sampleSeconds ?? words * 0.45;
  return Math.min(12, Math.max(4, Math.round(sample * 1.3 + 2)));
}

/** Marks what was heard against the sample and every other accepted sentence; the closest one counts. */
export function scoreBest(s: Pick<DictationSentence, 'text' | 'accept'>, heard: string): { accuracy: number; words: SpokenWord[]; target: string } {
  return [s.text, ...(s.accept ?? [])]
    .map((target) => ({ target, ...scoreSpeaking(target, heard) }))
    .reduce((best, next) => (next.accuracy > best.accuracy ? next : best));
}

/** A lesson done before starts without the read-along round; one spoken without writing starts at the last. */
export function startRound(previous?: { noText?: boolean }[]): Round {
  if (!previous?.length) return 1;
  return previous.every((r) => r.noText) ? 3 : 2;
}

/**
 * Tells when the learner starts to speak from the microphone level (0 to 1): a rise above the quietest moment of the
 * last two seconds. A noisy room alone is no voice, not even while the browser's noise filter is still settling.
 */
export function createVoiceDetector(): (level: number) => boolean {
  const recent: number[] = [];
  let settling = 30;
  let loud = 0;
  return (level) => {
    if (level <= 0 && !recent.length) return false; // the microphone is not open yet
    if (settling > 0) {
      settling--;
      return false;
    }
    recent.push(level);
    if (recent.length > 120) recent.shift();
    loud = level > Math.max(0.35, Math.min(...recent) + 0.2) ? loud + 1 : 0;
    return loud >= 6;
  };
}
