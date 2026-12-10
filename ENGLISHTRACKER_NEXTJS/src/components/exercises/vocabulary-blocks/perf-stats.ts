// Frame-time numbers for the ?perf=1 probe, so every upgrade of the battle is compared with the same yardstick.

/** Latest paint time of the effects layer (worker or main thread), written by pixel-fx-client. */
export const perfSignals = { paintMs: 0 };

export interface FrameSummary {
  frames: number;
  /** Median and 95th percentile time between frames, ms. */
  p50: number;
  p95: number;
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
      return { frames: sorted.length, p50: at(0.5), p95: at(0.95), over33: sorted.filter((t) => t > 33).length, longTasks };
    },
  };
}
