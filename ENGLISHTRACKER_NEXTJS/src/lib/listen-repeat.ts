import type { ClipEnd } from './lesson-audio';

export type RepeatStep = { round: number; total: number; yourTurn: boolean };

export const DEFAULT_REPEAT = 3;
const DEFAULT_PAUSE_RATIO = 1.3;

/** Plays a sentence `repeat` times and stays quiet after each one, so the learner can say it. Returns stop. */
export function listenAndRepeat({
  play,
  clipMs,
  repeat = DEFAULT_REPEAT,
  pauseRatio = DEFAULT_PAUSE_RATIO,
  later,
  now,
  onStep,
}: {
  play: (onEnd: (reason: ClipEnd) => void) => void;
  /** Length of the clip at the chosen speed; null when the device voice reads, whose length is measured. */
  clipMs: number | null;
  repeat?: number;
  pauseRatio?: number;
  later: (fn: () => void, ms: number) => () => void;
  now: () => number;
  /** null when the loop is over. */
  onStep: (step: RepeatStep | null) => void;
}): () => void {
  let running = true;
  let cancelPause: (() => void) | null = null;

  const stop = () => {
    if (!running) return;
    running = false;
    cancelPause?.();
    onStep(null);
  };

  const run = (round: number) => {
    if (!running) return;
    if (round > repeat) return stop();
    onStep({ round, total: repeat, yourTurn: false });
    const startedAt = now();
    let ended = false;
    play((reason) => {
      if (!running || ended) return;
      ended = true;
      if (reason !== 'ended') return stop();
      const pause = (clipMs ?? Math.max(1000, now() - startedAt)) * pauseRatio;
      if (pause > 0) onStep({ round, total: repeat, yourTurn: true });
      cancelPause = later(() => run(round + 1), pause);
    });
  };
  run(1);
  return stop;
}

/** The speeds to choose from, slowest first, and the one to begin with. */
export function speedChoices(rates?: number[]): { rates: number[]; start: number } {
  const list = rates?.length ? Array.from(new Set(rates)).sort((a, b) => a - b) : [0.75, 1, 1.25, 1.5];
  return { rates: list, start: list.reduce((best, r) => (Math.abs(r - 1) < Math.abs(best - 1) ? r : best)) };
}
