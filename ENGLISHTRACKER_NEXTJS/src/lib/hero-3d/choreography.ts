import { DANCE_COUNT, DANCE_NAMES, KPOP_NAMES, naturalJoints, type DanceJoints, type Vec3 } from './dances-3d';

/**
 * Turns the move library into a routine for a whole song. Everyone on stage follows the same routine, so it is a
 * pure function of (seed, song length, tempo): the move changes every phrase, a short motif of four phrases repeats
 * like a chorus, and one move never plays twice in a row.
 */
export const PHRASE_BEATS = 8;
// A change of move is a quick, decisive switch landing on the downbeat, not a two-beat dissolve between two bodies.
const CROSSFADE_BEATS = 0.5;

export interface Choreography {
  seed: number;
  /** Move index for each phrase of the song. */
  phrases: number[];
  /** Whether each phrase is danced as a mirror image (left and right swapped), so a move returns looking different. */
  mirrored: boolean[];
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
  const shuffle = (xs: number[]) => {
    for (let i = xs.length - 1; i > 0; i--) {
      const j = Math.floor(next() * (i + 1));
      [xs[i], xs[j]] = [xs[j], xs[i]];
    }
    return xs;
  };
  const all = Array.from({ length: DANCE_COUNT }, (_, i) => i);
  const isKpop = (i: number) => KPOP_NAMES.includes(DANCE_NAMES[i]);
  const phraseSec = (PHRASE_BEATS * 60) / bpm;
  const count = Math.max(1, Math.ceil(durationSec / phraseSec));
  // Every move is used once before any is used again, KPop first, so a lesson never repeats a move
  // (a show longer than the whole library starts a fresh shuffle, never opening with the move it just ended on).
  const phrases: number[] = [];
  let first = true;
  while (phrases.length < count) {
    const round = [...shuffle(all.filter(isKpop)), ...shuffle(all.filter((i) => !isKpop(i)))];
    if (!first && round[0] === phrases[phrases.length - 1]) round.push(round.shift() as number);
    first = false;
    phrases.push(...round);
  }
  const mirrored = Array.from({ length: count }, () => next() < 0.5);
  return { seed, phrases: phrases.slice(0, count), mirrored };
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

const flip = (v: Vec3): Vec3 => [v[0], -v[1], -v[2]];
/** The same move as a mirror image: left and right swap and every sideways or twisting angle reverses. */
function mirror(j: DanceJoints): DanceJoints {
  return { rootYaw: -j.rootYaw, hipsY: j.hipsY, spine: flip(j.spine), head: flip(j.head), armL: flip(j.armR), armR: flip(j.armL), legL: flip(j.legR), legR: flip(j.legL) };
}
const danced = (c: Choreography, phrase: number, move: number, t: number, bpm: number): DanceJoints => {
  const j = naturalJoints(move, t, bpm);
  return c.mirrored?.[phrase] ? mirror(j) : j;
};

export function choreoJoints(c: Choreography, timeSec: number, bpm: number): DanceJoints {
  const at = moveAt(c, timeSec, bpm);
  const now = danced(c, at.phrase, at.move, timeSec, bpm);
  if (at.from === null) return now;
  const old = danced(c, at.phrase - 1, at.from, timeSec, bpm);
  const w = 1 - (1 - at.blend) ** 3;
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


/** How a hero moves across the stage, in percent of the stage width (x, right is positive) and a little in depth (y, towards the audience is positive). */
export interface Travel { x: number; y: number }

const TRAVEL_X = 7.5;
const TRAVEL_PATTERNS: Array<(beat: number) => Travel> = [
  (b) => ({ x: TRAVEL_X * Math.sin((Math.PI * b) / 4), y: 0 }), // long side step, left to right and back
  (b) => ({ x: 0.7 * TRAVEL_X * Math.sin((Math.PI * b) / 2), y: -1 + 1.8 * Math.sin((Math.PI * b) / 4) }), // quick shuffle with a step in and out
  (b) => ({ x: 0.85 * TRAVEL_X * Math.cos((Math.PI * b) / 4), y: -1 + 2 * Math.sin((Math.PI * b) / 4) }), // a loop around the spot
  (b) => ({ x: 0.5 * TRAVEL_X * Math.sin((Math.PI * b) / 2), y: -1 - 1.8 * Math.cos((Math.PI * b) / 2) }), // step forward and back on the beat
  (b) => ({ x: TRAVEL_X * Math.sin((Math.PI * b) / 8), y: -1 + 1.5 * Math.sin((Math.PI * b) / 2) }), // slow sweep across with a bounce
];

function patternAt(phrase: number, beat: number): Travel {
  const n = TRAVEL_PATTERNS.length;
  const p = TRAVEL_PATTERNS[(((Math.trunc(phrase) % n) + n) % n)](beat);
  return { x: p.x, y: Math.min(1, Math.max(-3, p.y)) };
}

/** Where a hero's dance has carried them from their spot. Like the moves, the same for everyone and continuous in time. */
export function travelAt(c: Choreography, timeSec: number, bpm: number): Travel {
  const beat = (Math.max(0, timeSec) * bpm) / 60;
  const at = moveAt(c, timeSec, bpm);
  const now = patternAt(at.phrase + c.seed, beat);
  if (at.from === null) return now;
  const old = patternAt(at.phrase - 1 + c.seed, beat);
  const w = smooth(at.blend);
  return { x: mix(old.x, now.x, w), y: mix(old.y, now.y, w) };
}
