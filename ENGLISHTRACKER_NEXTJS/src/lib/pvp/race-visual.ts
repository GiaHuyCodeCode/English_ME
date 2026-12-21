import type { RaceMap } from './race-map';
import { FINISH_RUN, laneMotion, type LaneInput } from './race-motion';
import type { RaceView, RacerLane } from './reducer';

/** Metres of the server's track covered by one corner (the server uses the same integer division). */
export function segmentOf(trackLength: number, corners: number): number {
  return Math.max(1, Math.floor(trackLength / Math.max(1, corners)));
}

/** Map units on the road that stand for one server metre: one corner of the road per server segment. */
export function unitsPerMeter(map: RaceMap, trackLength: number): number {
  const n = Math.max(1, map.corners.length);
  const pitch = map.corners[n - 1].exitS / n;
  return pitch / segmentOf(trackLength, n);
}

/**
 * A racer's running gap in server metres: how far ahead (+) or behind (-) of their checkpoint they stand. The server
 * reports `position = segment * (corner + 1) + gap`, so the gap falls out of the position and the lane.
 */
export function gapOf(race: Pick<RaceView, 'positions' | 'trackLength' | 'corners'>, lane: Pick<RacerLane, 'corner'> | undefined, id: string): number {
  const pos = race.positions[id];
  if (pos === undefined || !lane) return 0;
  return pos - segmentOf(race.trackLength, race.corners) * Math.min(race.corners, lane.corner + 1);
}

export function laneInput(lane: RacerLane, now: number): LaneInput {
  return {
    corner: lane.corner, mode: lane.mode, elapsedMs: now - lane.since, cruiseMs: lane.cruiseMs, windowMs: lane.windowMs,
    answeredAtMs: lane.answeredAtMs, entry: lane.entry, crashed: lane.crashAt > 0,
  };
}

/** The furthest a racer may be pushed ahead by their gap: short of the wall of the corner they are at (or about to reach). */
export function aheadCap(map: RaceMap, lane: RacerLane): number {
  const n = map.corners.length;
  if (lane.corner >= n) return map.length;
  const at = lane.mode === 'window' && lane.answeredAtMs !== null ? lane.corner + 1 : lane.corner;
  return at >= n ? map.length : map.corners[at].apexS - 3;
}

/** Share (0..1) of the final run to the line already covered; 0 before it. */
function finalRun(map: RaceMap, lane: RacerLane, now: number): number {
  if (lane.corner < map.corners.length) return 0;
  return Math.max(0, Math.min(1, (now - lane.since) / Math.max(1, lane.cruiseMs)));
}

/**
 * Where a racer is drawn along the road: their own clock (the corner they are on and how far into it) pushed ahead or
 * behind by the gap the server keeps for them, so the order on screen is the order of the ranking. On the final run the
 * gap fades out and everybody ends level on the line.
 */
export function offsetUnits(map: RaceMap, race: RaceView, id: string, lane: RacerLane, now: number): number {
  return gapOf(race, lane, id) * unitsPerMeter(map, race.trackLength) * (1 - finalRun(map, lane, now));
}

export function visualS(map: RaceMap, baseS: number, lane: RacerLane, offset: number): number {
  const s = baseS + offset;
  return Math.max(0, Math.min(s, Math.max(baseS, aheadCap(map, lane))));
}

/** Everyone's drawn distance along the road, by id. A tiny gap term keeps a level finish ordered like the standings. */
export function visualProgress(map: RaceMap, race: RaceView, ids: string[], now: number): Record<string, number> {
  const out: Record<string, number> = {};
  for (const id of ids) {
    const lane = race.racers[id];
    if (!lane) { out[id] = 0; continue; }
    const base = laneMotion(map, laneInput(lane, now)).s;
    out[id] = visualS(map, base, lane, offsetUnits(map, race, id, lane, now)) + gapOf(race, lane, id) * 1e-4;
  }
  return out;
}

/** Whether the racer has run through the line (the final run is over). */
export function crossedLine(map: RaceMap, lane: RacerLane | undefined, now: number): boolean {
  return Boolean(lane && lane.corner >= map.corners.length && now - lane.since >= lane.cruiseMs);
}

export { FINISH_RUN };
