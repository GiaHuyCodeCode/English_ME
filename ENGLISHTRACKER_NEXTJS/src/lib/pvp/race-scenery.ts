import { mulberry32, sampleAt, terrainAtS, type MapSample, type RaceMap } from './race-map';
import type { PropKind, StageDef } from './race-stage';

export interface Placement {
  kind: PropKind;
  x: number;
  y: number;
  z: number;
  rot: number;
  scale: number;
  /** Distance along the road this piece belongs to; the list is sorted by it. */
  s: number;
  side: -1 | 1;
}

/** Where each kind stands: sideways distance range from the road's centre line and its height. */
const SPOT: Record<PropKind, { lat: [number, number]; y: [number, number]; scale: [number, number] }> = {
  palm: { lat: [8, 22], y: [0, 0], scale: [0.9, 1.3] },
  shop: { lat: [9, 16], y: [0, 0], scale: [0.9, 1.2] },
  lamp: { lat: [6.2, 7], y: [0, 0], scale: [1, 1] },
  pine: { lat: [7, 28], y: [0, 0], scale: [0.8, 1.5] },
  snowPine: { lat: [7, 26], y: [0, 0], scale: [0.8, 1.5] },
  tree: { lat: [8, 26], y: [0, 0], scale: [0.8, 1.3] },
  rock: { lat: [7, 24], y: [0, 0], scale: [0.6, 1.6] },
  reed: { lat: [6.5, 14], y: [0, 0], scale: [0.8, 1.3] },
  lotus: { lat: [6.5, 13], y: [0, 0], scale: [0.8, 1.4] },
  buoy: { lat: [6.5, 18], y: [0, 0], scale: [0.9, 1.2] },
  sailboat: { lat: [12, 32], y: [0, 0], scale: [0.9, 1.4] },
  iceberg: { lat: [8, 28], y: [0, 0], scale: [0.8, 2.2] },
  arch: { lat: [0, 0], y: [0, 0], scale: [1, 1] },
  tent: { lat: [9, 16], y: [0, 0], scale: [0.9, 1.2] },
  cloud: { lat: [10, 45], y: [-5, 10], scale: [1, 2.4] },
  balloon: { lat: [9, 26], y: [5, 10], scale: [0.9, 1.3] },
  island: { lat: [18, 45], y: [-3, 5], scale: [1, 2] },
  ring: { lat: [0, 0], y: [2.6, 2.6], scale: [1, 1] },
  bird: { lat: [8, 30], y: [5, 9], scale: [0.8, 1.2] },
  tower: { lat: [15, 34], y: [0, 0], scale: [0.8, 1.5] },
  stall: { lat: [8, 12], y: [0, 0], scale: [0.9, 1.2] },
  lanternLine: { lat: [0, 0], y: [0, 0], scale: [1, 1] },
  lotusLamp: { lat: [6.5, 20], y: [0, 0], scale: [0.8, 1.5] },
  litBoat: { lat: [12, 30], y: [0, 0], scale: [0.9, 1.4] },
  skyLantern: { lat: [7, 34], y: [1.5, 11], scale: [0.8, 1.6] },
  litRing: { lat: [0, 0], y: [2.6, 2.6], scale: [1, 1] },
  umbrella: { lat: [7.5, 20], y: [0, 0], scale: [0.9, 1.2] },
  lighthouse: { lat: [18, 30], y: [0, 0], scale: [0.9, 1.3] },
  hut: { lat: [11, 22], y: [0, 0], scale: [0.9, 1.2] },
  coral: { lat: [6.5, 18], y: [0, 0], scale: [0.7, 1.4] },
  kite: { lat: [8, 26], y: [5, 10], scale: [0.9, 1.6] },
  maple: { lat: [8, 26], y: [0, 0], scale: [0.8, 1.4] },
  goldTree: { lat: [8, 28], y: [0, 0], scale: [0.8, 1.3] },
  hay: { lat: [7.5, 18], y: [0, 0], scale: [0.9, 1.3] },
  windmill: { lat: [18, 30], y: [0, 0], scale: [0.9, 1.3] },
  mushroom: { lat: [6.8, 18], y: [0, 0], scale: [0.7, 1.5] },
  bigMushroom: { lat: [10, 26], y: [0, 0], scale: [0.8, 1.6] },
  glowLotus: { lat: [6.5, 18], y: [0, 0], scale: [0.8, 1.5] },
  mushroomIsle: { lat: [16, 40], y: [-3, 5], scale: [1, 2] },
  cabin: { lat: [11, 20], y: [0, 0], scale: [0.9, 1.2] },
  skiFlag: { lat: [6.4, 7.2], y: [0, 0], scale: [1, 1] },
  floePenguin: { lat: [7.5, 20], y: [0, 0], scale: [0.9, 1.4] },
  crystal: { lat: [7.5, 24], y: [0, 0], scale: [0.7, 2] },
  iceArch: { lat: [0, 0], y: [0, 0], scale: [1, 1] },
  crystalIsle: { lat: [16, 40], y: [-3, 5], scale: [1, 2] },
  crowd: { lat: [8, 8], y: [0, 0], scale: [1, 1] },
  chevron: { lat: [7.5, 7.5], y: [0, 0], scale: [1, 1] },
};

/** Pieces that span the road instead of standing beside it. */
export const OVERHEAD: ReadonlySet<PropKind> = new Set<PropKind>(['arch', 'ring', 'lanternLine', 'litRing', 'iceArch']);

/** Keep ground-level pieces at least this far from any stretch of road, even another loop of it. */
const LANE_CLEAR = 6;
const STEP = 4;
/** Stage densities are written per 100 units for one side of the road; the game wants a livelier verge than that. */
const DENSITY = 3;

function roadGrid(map: RaceMap): (x: number, z: number) => number {
  const cell = 8;
  const grid = new Map<string, MapSample[]>();
  for (const p of map.samples) {
    const key = `${Math.floor(p.x / cell)},${Math.floor(p.z / cell)}`;
    (grid.get(key) ?? grid.set(key, []).get(key)!).push(p);
  }
  return (x, z) => {
    const cx = Math.floor(x / cell);
    const cz = Math.floor(z / cell);
    let best = Infinity;
    for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) {
        for (const p of grid.get(`${cx + i},${cz + j}`) ?? []) best = Math.min(best, Math.hypot(p.x - x, p.z - z));
      }
    }
    return best;
  };
}

/**
 * Scenery beside the road: the same for everyone in a room, drawn from the stage's rules for the terrain at each
 * stretch. `maxPerKind` thins a crowded kind evenly along the whole road instead of cutting its tail.
 */
export function buildScenery(map: RaceMap, stage: StageDef, seed: number, maxPerKind = 400, propScale = 1): Placement[] {
  const rnd = mulberry32(seed ^ 0x5eed);
  const farFromRoad = roadGrid(map);
  const carry = new Map<PropKind, number>();
  const out: Placement[] = [];
  for (let s = 0; s <= map.length; s += STEP) {
    const terrain = terrainAtS(map, s);
    const c = sampleAt(map, s);
    for (const rule of stage.props[terrain]) {
      let owed = (carry.get(rule.kind) ?? 0) + (rule.density * DENSITY * propScale * STEP) / 100;
      while (owed >= 1) {
        owed -= 1;
        const spot = SPOT[rule.kind];
        const side: -1 | 1 = rnd() < 0.5 ? -1 : 1;
        const lat = spot.lat[0] + rnd() * (spot.lat[1] - spot.lat[0]);
        const along = rnd() * STEP;
        const px = c.x + Math.cos(c.heading) * lat * side + Math.sin(c.heading) * along;
        const pz = c.z - Math.sin(c.heading) * lat * side + Math.cos(c.heading) * along;
        const y = spot.y[0] + rnd() * (spot.y[1] - spot.y[0]);
        const scale = spot.scale[0] + rnd() * (spot.scale[1] - spot.scale[0]);
        const rot = rnd() * Math.PI * 2;
        if (y < 1 && lat > 0 && farFromRoad(px, pz) < LANE_CLEAR) continue;
        out.push({ kind: rule.kind, x: px, y, z: pz, rot: OVERHEAD.has(rule.kind) ? c.heading : rot, scale, s: s + along, side });
      }
      carry.set(rule.kind, owed);
    }
  }
  const total = new Map<PropKind, number>();
  for (const p of out) total.set(p.kind, (total.get(p.kind) ?? 0) + 1);
  const seen = new Map<PropKind, number>();
  const thinned = out.filter((p) => {
    const n = total.get(p.kind)!;
    if (n <= maxPerKind) return true;
    const i = seen.get(p.kind) ?? 0;
    seen.set(p.kind, i + 1);
    return Math.floor((i * maxPerKind) / n) !== Math.floor(((i - 1) * maxPerKind) / n) || i === 0;
  });
  return thinned.sort((a, b) => a.s - b.s);
}

/** Stands of fans: how far apart, and how much road past the start and past the last bend they line. */
const CROWD_EVERY = 7;
const CROWD_START = 42;

/**
 * What every track has whatever its look: arrow boards on the outside of each bend, pointing the way it turns, and
 * fans lining the start and the final stretch. Sorted along the road like the scenery.
 */
export function trackside(map: RaceMap, finishRun: number): Placement[] {
  const farFromRoad = roadGrid(map);
  const out: Placement[] = [];
  const put = (kind: PropKind, s: number, side: -1 | 1, lat: number, rot: number) => {
    const c = sampleAt(map, s);
    const x = c.x + Math.cos(c.heading) * lat * side;
    const z = c.z - Math.sin(c.heading) * lat * side;
    if (farFromRoad(x, z) >= LANE_CLEAR) out.push({ kind, x, y: 0, z, rot: c.heading + rot, scale: 1, s, side });
  };
  for (const c of map.corners) {
    // An S-bend swings back, so its boards would point the wrong way half the time.
    if (c.kind === 's-bend') continue;
    const outer = (c.dir === 1 ? -1 : 1) as -1 | 1;
    // The arrow is drawn pointing to local +x, which is where `dir` 1 turns.
    for (const at of [0.2, 0.5, 0.8]) put('chevron', c.entryS + (c.exitS - c.entryS) * at, outer, 7.5, c.dir === 1 ? 0 : Math.PI);
  }
  const last = map.corners[map.corners.length - 1].exitS;
  for (const [from, to] of [[4, CROWD_START], [last + 4, last + finishRun + 14]]) {
    // Turned to face the road.
    for (let s = from; s <= to; s += CROWD_EVERY) for (const side of [-1, 1] as const) put('crowd', s, side, 8.2, side === 1 ? -Math.PI / 2 : Math.PI / 2);
  }
  return out.sort((a, b) => a.s - b.s);
}

/** The slice [from, to) of a sorted list from `radius` behind distance `s` to `ahead` in front of it. */
export function visibleRange(placements: Placement[], s: number, radius = 120, ahead = radius): [number, number] {
  const lower = (x: number) => {
    let lo = 0;
    let hi = placements.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (placements[mid].s < x) lo = mid + 1; else hi = mid;
    }
    return lo;
  };
  const upper = (x: number) => {
    let lo = 0;
    let hi = placements.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (placements[mid].s <= x) lo = mid + 1; else hi = mid;
    }
    return lo;
  };
  return [lower(s - radius), upper(s + ahead)];
}
