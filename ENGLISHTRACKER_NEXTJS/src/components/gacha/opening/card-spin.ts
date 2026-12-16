/**
 * The card that spins between the last fact and the reveal stage. Pure maths so it can be tested and so the audio
 * ticks land on the same moments as the picture. Times are seconds into the `cardSpin` beat.
 */
export const SPIN_RISE = 0.5;
export const SPIN_START = 0.4;
const ZOOM_LEN = 0.45;
const HOLD = 0.35;

const ease = (p: number) => 1 - Math.pow(1 - p, 3);
const clamp = (x: number) => Math.min(1, Math.max(0, x));

export interface SpinLayout {
  /** Whole turns before the final half turn that lands the face towards the viewer. */
  turns: number;
  /** Degrees the card turns in total. */
  total: number;
  spinDur: number;
  zoomStart: number;
}

export function spinLayout(dur: number, legendary: boolean): SpinLayout {
  const turns = legendary ? 4 : 3;
  const zoomStart = dur - ZOOM_LEN;
  return { turns, total: turns * 360 + 180, spinDur: zoomStart - SPIN_START - HOLD, zoomStart };
}

export interface SpinState {
  /** 0 below the screen, 1 in place. */
  rise: number;
  angle: number;
  scale: number;
  /** The artwork may show: the card is edge-on for the last time, so the swap is invisible. */
  reveal: boolean;
  /** 0..1 white flash at the very end, handing over to the stage. */
  white: number;
  /** 0..1 rank-coloured glow behind the card. */
  glow: number;
  /** -100..100: where the light sweep sits on the face once it is revealed. */
  shine: number;
}

export function spinState(local: number, dur: number, legendary: boolean, reducedMotion = false): SpinState {
  const L = spinLayout(dur, legendary);
  if (reducedMotion) {
    return { rise: 1, angle: 180, scale: 1, reveal: local > 0.4, white: clamp((local - (dur - 0.2)) / 0.2), glow: 0.5, shine: 100 };
  }
  const rise = ease(clamp(local / SPIN_RISE));
  const p = clamp((local - SPIN_START) / L.spinDur);
  const angle = L.total * ease(p);
  const zoom = clamp((local - L.zoomStart) / ZOOM_LEN);
  return {
    rise,
    angle,
    scale: (0.35 + 0.65 * rise) * (1 + 6 * zoom * zoom),
    reveal: angle >= L.total - 90,
    white: clamp((local - (dur - 0.2)) / 0.2),
    glow: 0.15 + 0.6 * ease(clamp(local / (SPIN_START + L.spinDur))),
    shine: -100 + clamp((local - (SPIN_START + L.spinDur)) / HOLD) * 200,
  };
}

/** Seconds (into the beat) at which the spinning card turns edge-on, i.e. each time it "ticks". */
export function spinEdgeTimes(dur: number, legendary: boolean): number[] {
  const L = spinLayout(dur, legendary);
  const out: number[] = [];
  for (let a = 90; a < L.total; a += 180) {
    const p = 1 - Math.pow(1 - a / L.total, 1 / 3);
    out.push(SPIN_START + L.spinDur * p);
  }
  return out;
}
