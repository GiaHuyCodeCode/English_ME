// Is the device keeping up? Fed the frame times of one exchange, it says when cinematic is too heavy to keep.

export interface FrameGuardLimits {
  /** 95th-percentile frame time, ms, above which the exchange was not smooth. */
  p95MaxMs: number;
  /** A frame longer than this counts as a spike. */
  spikeMs: number;
  /** More spikes than this in one exchange is a stutter. */
  spikesMax: number;
}

export const DEFAULT_FRAME_LIMITS: FrameGuardLimits = { p95MaxMs: 33, spikeMs: 50, spikesMax: 3 };

/** Fewer frames than this say nothing about the device (a tab that was in the background, a very short exchange). */
const MIN_FRAMES = 10;

export function createFrameGuard(limits: FrameGuardLimits = DEFAULT_FRAME_LIMITS) {
  let frames: number[] = [];
  return {
    push(frameMs: number) {
      if (Number.isFinite(frameMs) && frameMs > 0) frames.push(frameMs);
    },
    endExchange(): 'ok' | 'demote' {
      const taken = frames;
      frames = [];
      if (taken.length < MIN_FRAMES) return 'ok';
      const sorted = [...taken].sort((a, b) => a - b);
      const p95 = sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * 0.95) - 1)];
      const spikes = taken.filter((ms) => ms > limits.spikeMs).length;
      return p95 > limits.p95MaxMs || spikes > limits.spikesMax ? 'demote' : 'ok';
    },
  };
}
