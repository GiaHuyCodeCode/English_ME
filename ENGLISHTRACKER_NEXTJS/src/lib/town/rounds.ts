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
 * Tells when the learner starts to speak from the microphone level (0 to 1), so that the noise of the room alone
 * neither stops the round 3 hints nor counts as a quick answer. The first moments set the level of the room.
 */
export function createVoiceDetector(): (level: number) => boolean {
  const room: number[] = [];
  let loud = 0;
  return (level) => {
    if (level <= 0) return false; // the microphone is not open yet
    if (room.length < 18) {
      room.push(level);
      return false;
    }
    const floor = [...room].sort((a, b) => a - b)[9];
    loud = level > Math.max(0.35, Math.min(floor, 0.6) + 0.2) ? loud + 1 : 0;
    return loud >= 6;
  };
}
