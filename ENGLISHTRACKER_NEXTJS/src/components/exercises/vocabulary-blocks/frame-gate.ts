// Keep at most one frame in flight. A reset must not open the gate while the worker may still be painting: a frame
// sent on top of it queues behind it, and queued frames are painted back to back (the effects pile up and stutter).
// A slow worker is waited for: the heaviest frame of an ultimate on a phone's Safari can take hundreds of ms, and the
// time it missed is caught up in the next frame. Only one that stops answering for seconds is treated as hung.
export const HUNG_WORKER_MS = 2000;

export function createFrameGate(staleMs = HUNG_WORKER_MS) {
  let inFlight = false;
  let sentAt = 0;
  return {
    /** True (and the gate closes) when a frame may be sent at `now`. */
    tryStart(now: number): boolean {
      if (inFlight) return false;
      inFlight = true;
      sentAt = now;
      return true;
    },
    /** True when the worker has not acknowledged its frame for `staleMs`: it is hung, not slow. */
    isStale(now: number): boolean {
      return inFlight && now - sentAt >= staleMs;
    },
    /** The worker answered, or is gone: the gate opens. */
    done() {
      inFlight = false;
    },
  };
}
