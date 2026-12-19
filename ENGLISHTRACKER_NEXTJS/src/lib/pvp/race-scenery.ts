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
};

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
        out.push({ kind: rule.kind, x: px, y, z: pz, rot: rule.kind === 'arch' || rule.kind === 'ring' ? c.heading : rot, scale, s: s + along, side });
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

/** The slice [from, to) of a sorted list within `radius` of distance `s`. */
export function visibleRange(placements: Placement[], s: number, radius = 120): [number, number] {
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
  return [lower(s - radius), upper(s + radius)];
}
