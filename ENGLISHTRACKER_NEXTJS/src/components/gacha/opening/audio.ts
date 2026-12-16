import { playTone } from '@/lib/game-sfx';
import type { BeatKind } from './timeline';
import { spinEdgeTimes } from './card-spin';

/** Synthesised with the project's own WebAudio tone helper (no sample files), so it respects the SFX mute. */
export interface SoundSpec { freq: number; dur: number; type: OscillatorType; vol: number; to?: number }

const SOUNDS: Readonly<Record<BeatKind, SoundSpec>> = {
  tear: { freq: 220, dur: 0.6, type: 'sawtooth', vol: 0.1, to: 70 },
  leak: { freq: 330, dur: 0.9, type: 'sine', vol: 0.05, to: 660 },
  fact: { freq: 180, dur: 0.14, type: 'square', vol: 0.12, to: 90 },
  cardSpin: { freq: 300, dur: 0.5, type: 'sawtooth', vol: 0.07, to: 900 },
  flip: { freq: 880, dur: 0.35, type: 'triangle', vol: 0.14, to: 220 },
  banner: { freq: 523, dur: 0.4, type: 'triangle', vol: 0.12 },
  mpSurge: { freq: 400, dur: 1.2, type: 'sine', vol: 0.08, to: 900 },
  starUp: { freq: 784, dur: 0.7, type: 'triangle', vol: 0.14 },
  legendaryExtra: { freq: 110, dur: 1.1, type: 'sawtooth', vol: 0.12, to: 55 },
  finale: { freq: 659, dur: 0.9, type: 'triangle', vol: 0.14, to: 1319 },
  toChest: { freq: 600, dur: 0.1, type: 'triangle', vol: 0.08 },
};

export function soundFor(kind: BeatKind): SoundSpec | undefined {
  return SOUNDS[kind];
}

/** Riser: each fact beat plays one step higher than the last. */
export function factPitch(index: number): number {
  return 260 * Math.pow(2, (index * 3) / 12);
}

/** Vibration length in ms; 0 means none. */
export function vibrationFor(kind: BeatKind): number {
  if (kind === 'tear') return 30;
  if (kind === 'flip' || kind === 'finale') return 120;
  return 0;
}

export function playBeat(kind: BeatKind, factIndex = 0, reducedMotion = false, spin?: { dur: number; legendary: boolean }): void {
  const s = soundFor(kind);
  if (s) {
    playTone(s.freq, s.dur, s.type, s.vol, 0, s.to);
    if (kind === 'fact') playTone(factPitch(factIndex), 0.22, 'triangle', 0.1);
    if (kind === 'cardSpin' && spin && !reducedMotion) {
      // One tick each time the card turns edge-on; they spread out as the card slows down.
      spinEdgeTimes(spin.dur, spin.legendary).forEach((at, i) => playTone(520 + i * 24, 0.05, 'square', 0.06, at, 300));
    }
    if (kind === 'starUp') { playTone(988, 0.5, 'triangle', 0.12, 0.12); playTone(1319, 0.6, 'triangle', 0.1, 0.26); }
  }
  const v = vibrationFor(kind);
  if (v > 0 && !reducedMotion && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try { navigator.vibrate(v); } catch { /* unsupported (iOS Safari) */ }
  }
}

/** Seconds into the tear beat when the lid pops (the same moment the lid art lifts). */
export const LID_POP_AT = 0.5;

/** The lid latch: a dry click, a low thump of wood and a short shimmer of the light coming out. */
export function playLidPop(reducedMotion = false): void {
  playTone(1400, 0.05, 'square', 0.1, 0, 320);
  playTone(150, 0.16, 'sine', 0.16, 0.02, 55);
  playTone(1568, 0.3, 'triangle', 0.06, 0.1, 2093);
  if (!reducedMotion && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try { navigator.vibrate(40); } catch { /* unsupported (iOS Safari) */ }
  }
}

export interface LockClick { freq: number; to: number; dur: number; vol: number; delay: number }

/** Picking a lock: a few light ticks of the pick on the pins, then the heavier catch. Times are in seconds. */
export function lockPickClicks(): LockClick[] {
  const ticks: LockClick[] = [0, 0.11, 0.2, 0.34, 0.45].map((delay, i) => ({
    freq: 2400 + i * 260, to: 900, dur: 0.035, vol: 0.07, delay,
  }));
  return [...ticks, { freq: 520, to: 140, dur: 0.14, vol: 0.12, delay: 0.62 }];
}

/** Tapping a chest in the shop: the lock is picked at, a little. Respects the SFX mute through playTone. */
export function playLockPick(reducedMotion = false): void {
  for (const c of lockPickClicks()) playTone(c.freq, c.dur, 'square', c.vol, c.delay, c.to);
  if (!reducedMotion && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try { navigator.vibrate([12, 60, 12, 80, 30]); } catch { /* unsupported (iOS Safari) */ }
  }
}
