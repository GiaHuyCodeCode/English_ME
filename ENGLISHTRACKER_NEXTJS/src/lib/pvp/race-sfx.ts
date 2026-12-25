import { audio } from './answer-sfx';

/** Synthesised race sounds: short, quiet, and nothing where the browser has no audio. The caller checks the mute button. */

let noise: AudioBuffer | null = null;
function noiseSource(c: AudioContext): AudioBufferSourceNode {
  if (!noise || noise.sampleRate !== c.sampleRate) {
    noise = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = c.createBufferSource();
  s.buffer = noise;
  s.loop = true;
  return s;
}

/** Filtered noise that sweeps from one pitch to another under a swell. */
function sweep(from: number, to: number, at: number, seconds: number, volume: number, q: number): void {
  const c = audio();
  if (!c) return;
  const t0 = c.currentTime + at;
  const src = noiseSource(c);
  const band = c.createBiquadFilter();
  const gain = c.createGain();
  band.type = 'bandpass';
  band.Q.value = q;
  band.frequency.setValueAtTime(from, t0);
  band.frequency.exponentialRampToValueAtTime(to, t0 + seconds);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(volume, t0 + seconds * 0.35);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  src.connect(band).connect(gain).connect(c.destination);
  src.start(t0);
  src.stop(t0 + seconds + 0.02);
}

/** Air rushing past as a rival is overtaken. */
export function playWhoosh(): void { sweep(400, 2400, 0, 0.38, 0.12, 1.2); }

/** The stand cheering at the final stretch and at the line: a murmur that swells, in two voices. */
export function playCheer(): void {
  sweep(700, 1150, 0, 1.5, 0.09, 1.6);
  sweep(1500, 2100, 0.12, 1.2, 0.05, 2.2);
}
