// Frame-time numbers for the ?perf=1 probe, so every upgrade of the battle is compared with the same yardstick.

/** pixel-fx-client reports every effect paint (worker or main thread) here while a probe is listening. */
export const perfSignals: {
  onPaint: ((ms: number) => void) | null;
  /** Called after every tick of a battle exchange: how long its own work took, and where in the exchange it was. */
  onTick: ((bodyMs: number, phase: string) => void) | null;
  phase: string;
} = { onPaint: null, onTick: null, phase: '' };

export interface FrameSummary {
  frames: number;
  /** Median and 95th percentile time between frames, ms. */
  p50: number;
  p95: number;
  max: number;
  /** Frames that took longer than two 60 Hz frames. */
  over33: number;
  longTasks: number;
}

/** Keeps the last `limit` frame times (one minute at 60 Hz). */
export function createFrameStats(limit = 3600) {
  let times: number[] = [];
  let longTasks = 0;
  return {
    push(dtMs: number) {
      times.push(dtMs);
      if (times.length > limit) times.shift();
    },
    longTask() {
      longTasks++;
    },
    reset() {
      times = [];
      longTasks = 0;
    },
    summary(): FrameSummary {
      const sorted = [...times].sort((a, b) => a - b);
      const at = (q: number) => (sorted.length ? Math.round(sorted[Math.floor((sorted.length - 1) * q)] * 10) / 10 : 0);
      return { frames: sorted.length, p50: at(0.5), p95: at(0.95), max: at(1), over33:sorted.filter((t) => t > 33).length, longTasks };
    },
  };
}
