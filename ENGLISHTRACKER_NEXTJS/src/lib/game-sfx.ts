const SFX_MUTE_KEY = 'et_sfx_muted';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (isSfxMuted()) return null;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      void sharedAudioCtx.resume();
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

export function isSfxMuted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(SFX_MUTE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setSfxMuted(muted: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SFX_MUTE_KEY, muted ? 'true' : 'false');
  } catch {
    // Ignore storage error
  }
}

export function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.14,
  delay = 0,
  endFreq?: number
) {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore audio context errors
  }
}

export function playClickSfx() {
  playTone(620, 0.06, 'triangle', 0.1, 0, 820);
}

export function playStepSfx() {
  playTone(340, 0.07, 'sine', 0.1, 0, 520);
}

export function playAttackSfx() {
  playTone(440, 0.09, 'square', 0.08, 0, 880);
  playTone(660, 0.12, 'triangle', 0.12, 0.06, 990);
}

export function playDamageSfx() {
  playTone(220, 0.16, 'sawtooth', 0.09, 0, 110);
  playTone(165, 0.18, 'square', 0.07, 0.07, 90);
}

export function playComboSfx(combo: number) {
  const base = Math.min(880, 480 + combo * 55);
  playTone(base, 0.09, 'triangle', 0.12, 0);
  playTone(base * 1.25, 0.12, 'triangle', 0.12, 0.06);
}

export function playVictorySfx() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    playTone(n, 0.16, 'triangle', 0.13, idx * 0.09);
  });
}

export function playDefeatSfx() {
  const notes = [392, 349.23, 311.13, 261.63];
  notes.forEach((n, idx) => {
    playTone(n, 0.18, 'sawtooth', 0.07, idx * 0.11);
  });
}

export function playUnlockSfx() {
  playTone(587.33, 0.1, 'sine', 0.12, 0);
  playTone(880, 0.16, 'triangle', 0.13, 0.08);
}

/** PvP: the opponent landed a hit on you. */
export function playPvpHitSfx() {
  playTone(180, 0.12, 'sawtooth', 0.11, 0, 70);
  playTone(120, 0.2, 'square', 0.08, 0.05, 60);
}

/** PvP: one beat of the 3-2-1 countdown. */
export function playCountdownSfx(final = false) {
  playTone(final ? 880 : 520, final ? 0.22 : 0.1, 'triangle', 0.12);
}
