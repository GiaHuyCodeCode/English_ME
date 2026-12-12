// One frame in flight at a time between the page and the effects worker. A busy worker skips frames and catches up
// on the time instead of building a queue that would play the effects ever later.
//
// A reset (start or end of an exchange) must NOT open the gate: the worker may still be painting the frame it was
// sent, and a second one sent on top of it queues behind it. On a phone, in the heaviest moment of an ultimate,
// those queued frames were then painted back to back: frames piled on each other and the screen stuttered. A reply
// that never comes is covered by `staleMs`, so the frames cannot stop for good.
export function createFrameGate(staleMs = 250) {
  let inFlight = false;
  let sentAt = 0;
  return {
    /** True (and the gate closes) when a frame may be sent at `now`. */
    tryStart(now: number): boolean {
      if (inFlight && now - sentAt < staleMs) return false;
      inFlight = true;
      sentAt = now;
      return true;
    },
    /** The worker answered, or is gone: the gate opens. */
    done() {
      inFlight = false;
    },
  };
}
