/**
 * Short synthesized sounds for answering: a soft tick when Enter is pressed, a bright chime on PERFECT (rising with the
 * combo) and a low buzz on a MISS. Made with Web Audio so no sound files are needed; every call is a no-op where the
 * browser has no AudioContext or refuses to start one.
 */
let ctx: AudioContext | null = null;

/** The page's one audio context for short effects, or null where there is none. */
export function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    try { ctx = new Ctor(); } catch { return null; }
  }
  if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined);
  return ctx;
}

function tone(freq: number, startOffset: number, duration: number, type: OscillatorType, volume: number): void {
  const c = audio();
  if (!c) return;
  const t0 = c.currentTime + startOffset;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain).connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

export function playEnter(): void {
  tone(880, 0, 0.05, 'square', 0.04);
}

/** Two stacked notes; each combo step lifts the pitch by a semitone, up to an octave. */
export function playPerfect(combo: number): void {
  const lift = 2 ** (Math.min(Math.max(combo - 1, 0), 12) / 12);
  tone(660 * lift, 0, 0.16, 'triangle', 0.1);
  tone(990 * lift, 0.07, 0.22, 'triangle', 0.09);
}

/** A single softer note: right word, but sent late. */
export function playGood(): void {
  tone(587, 0, 0.14, 'triangle', 0.08);
}

export function playMiss(): void {
  tone(160, 0, 0.22, 'sawtooth', 0.07);
  tone(120, 0.08, 0.22, 'sawtooth', 0.06);
}
