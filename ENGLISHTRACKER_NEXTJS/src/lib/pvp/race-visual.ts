import type { RaceMap } from './race-map';
import { FINISH_RUN, laneMotion, type LaneInput } from './race-motion';
import type { RaceView, RacerLane } from './reducer';

/** Map units on the road that stand for one server metre: one corner of the road per server segment. */
export function unitsPerMeter(map: RaceMap, trackLength: number): number {
  const n = Math.max(1, map.corners.length);
  const pitch = map.corners[n - 1].exitS / n;
  return pitch / Math.max(1, Math.floor(trackLength / n));
}

export function laneInput(lane: RacerLane, now: number): LaneInput {
  return {
    corner: lane.corner, mode: lane.mode, elapsedMs: now - lane.since, cruiseMs: lane.cruiseMs, windowMs: lane.windowMs,
    answeredAtMs: lane.answeredAtMs, entry: lane.entry, crashed: lane.crashAt > 0,
  };
}

/**
 * Everyone's drawn distance along the road, by id: each racer's own clock and nothing else, so a bend is always driven
 * through. The server's points must not move a racer: pushed ahead by them it skipped the drift to the next corner.
 */
export function visualProgress(map: RaceMap, race: RaceView, ids: string[], now: number): Record<string, number> {
  const out: Record<string, number> = {};
  for (const id of ids) {
    const lane = race.racers[id];
    out[id] = lane ? laneMotion(map, laneInput(lane, now)).s : 0;
  }
  return out;
}

/**
 * What racers are ranked by (bigger is better): those on or past the final run by when they cross the line, which is
 * the server's finishing order; everybody else, behind them, by how far down the road they are.
 */
export function rankKey(map: RaceMap, lane: RacerLane | undefined, s: number): number {
  return lane && lane.corner >= map.corners.length ? 1e14 - (lane.since + lane.cruiseMs) : s;
}

/** Whether the racer has run through the line (the final run is over). */
export function crossedLine(map: RaceMap, lane: RacerLane | undefined, now: number): boolean {
  return Boolean(lane && lane.corner >= map.corners.length && now - lane.since >= lane.cruiseMs);
}

export { FINISH_RUN };
