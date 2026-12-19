import { DANCE_COUNT, danceJoints, type DanceJoints, type Vec3 } from './dances-3d';

/**
 * Turns the move library into a routine for a whole song. Everyone on stage follows the same routine, so it is a
 * pure function of (seed, song length, tempo): the move changes every phrase, a short motif of four phrases repeats
 * like a chorus, and one move never plays twice in a row.
 */
export const PHRASE_BEATS = 8;
const CROSSFADE_BEATS = 1;
const MOTIF_LENGTH = 4;
const MOTIFS = 4;
/** Which motif each four-phrase section plays; B is the chorus that keeps coming back. */
const SECTIONS = [0, 1, 0, 1, 2, 1, 3, 1];

export interface Choreography {
  seed: number;
  /** Move index for each phrase of the song. */
  phrases: number[];
}

function rng(seed: number): () => number {
  let a = (seed | 0) + 0x6d2b79f5;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function choreographyFor(seed: number, durationSec: number, bpm: number): Choreography {
  const next = rng(seed);
  const pool = Array.from({ length: DANCE_COUNT }, (_, i) => i);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  // Sixteen different moves, so no motif ends on the move the next one opens with.
  const motifs = Array.from({ length: MOTIFS }, (_, m) => pool.slice(m * MOTIF_LENGTH, (m + 1) * MOTIF_LENGTH));
  const phraseSec = (PHRASE_BEATS * 60) / bpm;
  const count = Math.max(1, Math.ceil(durationSec / phraseSec));
  const phrases: number[] = [];
  for (let i = 0; i < count; i++) {
    const section = SECTIONS[Math.floor(i / MOTIF_LENGTH) % SECTIONS.length];
    phrases.push(motifs[section][i % MOTIF_LENGTH]);
  }
  return { seed, phrases };
}

export interface MoveAt {
  move: number;
  /** The move being faded out of, or null once the fade is over. */
  from: number | null;
  /** 0 = still the old move, 1 = fully the new one. */
  blend: number;
  phrase: number;
}

export function moveAt(c: Choreography, timeSec: number, bpm: number): MoveAt {
  const beat = (Math.max(0, timeSec) * bpm) / 60;
  const phrase = Math.min(c.phrases.length - 1, Math.floor(beat / PHRASE_BEATS));
  const into = beat - phrase * PHRASE_BEATS;
  const move = c.phrases[phrase];
  if (phrase === 0 || into >= CROSSFADE_BEATS) return { move, from: null, blend: 1, phrase };
  return { move, from: c.phrases[phrase - 1], blend: into / CROSSFADE_BEATS, phrase };
}

const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, w: number) => a + (b - a) * w;
const mixV = (a: Vec3, b: Vec3, w: number): Vec3 => [mix(a[0], b[0], w), mix(a[1], b[1], w), mix(a[2], b[2], w)];

/** Shortest-way blend of two yaw angles so a spin fades into a standing move without unwinding. */
function mixYaw(a: number, b: number, w: number): number {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * w;
}

export function choreoJoints(c: Choreography, timeSec: number, bpm: number): DanceJoints {
  const at = moveAt(c, timeSec, bpm);
  const now = danceJoints(at.move, timeSec, bpm);
  if (at.from === null) return now;
  const old = danceJoints(at.from, timeSec, bpm);
  const w = smooth(at.blend);
  return {
    rootYaw: mixYaw(old.rootYaw, now.rootYaw, w),
    hipsY: mix(old.hipsY, now.hipsY, w),
    spine: mixV(old.spine, now.spine, w),
    head: mixV(old.head, now.head, w),
    armL: mixV(old.armL, now.armL, w),
    armR: mixV(old.armR, now.armR, w),
    legL: mixV(old.legL, now.legL, w),
    legR: mixV(old.legR, now.legR, w),
  };
}
