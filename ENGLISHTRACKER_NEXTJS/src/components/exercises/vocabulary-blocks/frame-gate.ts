// Keep at most one frame in flight. A reset must not open the gate while the worker may still be painting; if it
// stops replying, the caller abandons it before allowing frames to continue, so they cannot queue behind it.
export function createFrameGate(staleMs = 250) {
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
    /** True when the caller should terminate a worker that never acknowledged its frame. */
    isStale(now: number): boolean {
      return inFlight && now - sentAt >= staleMs;
    },
    /** The worker answered, or is gone: the gate opens. */
    done() {
      inFlight = false;
    },
  };
}
