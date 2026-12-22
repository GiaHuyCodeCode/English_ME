import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRaceMap } from '../lib/pvp/race-map.ts';
import { DRIFT_MS } from '../lib/pvp/race-motion.ts';
import { visualProgress, rankKey, unitsPerMeter, crossedLine } from '../lib/pvp/race-visual.ts';

const map = buildRaceMap(7, 8);
const lane = (corner, o = {}) => ({ corner, mode: 'cruise', since: 0, cruiseMs: 4000, windowMs: 15000, answeredAtMs: null, entry: 'ok', crashAt: 0, ...o });
const race = (positions, racers) => ({ corners: 8, trackLength: 1000, positions, racers });

test('points never push a racer past the bend they are drifting round', () => {
  const r = race({ a: 125 + 400 }, { a: lane(0, { mode: 'window', answeredAtMs: 1000 }) });
  for (let now = 1000; now <= 1000 + DRIFT_MS; now += 100) assert.ok(visualProgress(map, r, ['a'], now).a <= map.corners[0].exitS + 1e-9);
  assert.ok(Math.abs(visualProgress(map, r, ['a'], 1000 + DRIFT_MS).a - map.corners[0].exitS) < 1e-6);
});

test('the first over the line ranks first, then the next, then whoever is still on the road', () => {
  const first = lane(8, { since: 1000 });
  const second = lane(8, { since: 1500 });
  assert.ok(rankKey(map, first, 0) > rankKey(map, second, 9999));
  assert.ok(rankKey(map, second, 0) > rankKey(map, lane(7), map.length));
  assert.ok(crossedLine(map, first, 9000));
  assert.ok(unitsPerMeter(map, 1000) > 0);
});
