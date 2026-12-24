import { terrainForCorner } from './race';

export type CornerKind = 'right-angle' | 's-bend' | 'hairpin';

/** A point of the road: `s` is the distance along it, `heading` the direction (0 = +z, turning right is positive). */
export interface MapSample { s: number; x: number; z: number; heading: number }
export interface MapCorner { index: number; kind: CornerKind; dir: 1 | -1; entryS: number; apexS: number; exitS: number }
export interface RaceMap { length: number; corners: MapCorner[]; samples: MapSample[] }

const STEP = 2;
/** The road between two bends: long enough for a real run before the next word. */
const STRAIGHT = 80;
const KINDS: CornerKind[] = ['right-angle', 's-bend', 'hairpin'];
/** Arc length and the heading change of each kind (the S-bend swings out and back, so its net change is 0). */
const ARC: Record<CornerKind, { len: number; net: number; peak: number }> = {
  'right-angle': { len: 30, net: Math.PI / 2, peak: Math.PI / 2 },
  hairpin: { len: 40, net: Math.PI, peak: Math.PI },
  's-bend': { len: 50, net: 0, peak: Math.PI / 3 },
};

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One road for the whole race: a straight, a corner, a straight, ... one corner per word. Same seed, same road. */
export function buildRaceMap(seed: number, corners: number): RaceMap {
  const rnd = mulberry32(seed);
  const samples: MapSample[] = [{ s: 0, x: 0, z: 0, heading: 0 }];
  const list: MapCorner[] = [];
  let s = 0;
  let heading = 0;
  let cumulative = 0;

  const advance = (length: number, turnAt: (t: number) => number) => {
    const start = samples[samples.length - 1];
    const steps = Math.round(length / STEP);
    let { x, z } = start;
    const h0 = heading;
    for (let i = 1; i <= steps; i++) {
      const h = h0 + turnAt(i / steps);
      x += Math.sin(h) * STEP;
      z += Math.cos(h) * STEP;
      s += STEP;
      samples.push({ s, x, z, heading: h });
    }
    heading = h0 + turnAt(1);
  };

  for (let i = 0; i < corners; i++) {
    advance(STRAIGHT, () => 0);
    let kind = KINDS[Math.floor(rnd() * KINDS.length)];
    let dir: 1 | -1 = rnd() < 0.5 ? 1 : -1;
    // The S-bend swings both ways, so it needs room on both sides; a road already turned far round takes a right angle back.
    if (kind === 's-bend' && Math.abs(cumulative) + ARC[kind].peak > Math.PI + 1e-6) kind = 'right-angle';
    const arc = ARC[kind];
    const fits = (d: 1 | -1) => Math.abs(cumulative + d * arc.peak) <= Math.PI + 1e-6 && Math.abs(cumulative + d * arc.net) <= Math.PI + 1e-6;
    if (!fits(dir)) dir = (dir === 1 ? -1 : 1);
    const entryS = s;
    const turn = kind === 's-bend'
      ? (t: number) => dir * arc.peak * Math.sin(2 * Math.PI * t)
      : (t: number) => dir * arc.net * t;
    advance(arc.len, turn);
    cumulative += dir * arc.net;
    list.push({ index: i, kind, dir, entryS, apexS: entryS + arc.len / 2, exitS: s });
  }
  advance(STRAIGHT, () => 0);
  return { length: s, corners: list, samples };
}

/** The point `s` along the road. Pass `out` in a frame loop to reuse one object instead of making a new one. */
export function sampleAt(map: RaceMap, s: number, out: MapSample = { s: 0, x: 0, z: 0, heading: 0 }): MapSample {
  const clamped = Math.max(0, Math.min(map.length, s));
  const i = Math.min(map.samples.length - 2, Math.floor(clamped / STEP));
  const a = map.samples[i];
  const b = map.samples[i + 1];
  const k = (clamped - a.s) / (b.s - a.s);
  out.s = clamped;
  out.x = a.x + (b.x - a.x) * k;
  out.z = a.z + (b.z - a.z) * k;
  out.heading = a.heading + (b.heading - a.heading) * k;
  return out;
}

/** 0 road, 1 water, 2 sky: the terrain of the next corner, so the road changes in the thirds the server counts. */
export function terrainAtS(map: RaceMap, s: number): 0 | 1 | 2 {
  const n = map.corners.length;
  let next = 0;
  while (next < n - 1 && map.corners[next].exitS <= s) next++;
  return terrainForCorner(next, n);
}
