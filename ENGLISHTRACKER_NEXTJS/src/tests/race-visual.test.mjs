import test from 'node:test';
import assert from 'node:assert/strict';
import { buildRaceMap } from '../lib/pvp/race-map.ts';
import { gapOf, visualProgress, unitsPerMeter, crossedLine } from '../lib/pvp/race-visual.ts';

const map = buildRaceMap(7, 8);
const lane = (corner, o = {}) => ({ corner, mode: 'cruise', since: 0, cruiseMs: 4000, windowMs: 15000, answeredAtMs: null, entry: 'ok', crashAt: 0, ...o });
const race = (positions, racers) => ({ corners: 8, trackLength: 1000, positions, racers });

test('gap is the position minus the checkpoint of the corner the racer heads to', () => {
  assert.equal(gapOf({ positions: { a: 125 + 40 }, trackLength: 1000, corners: 8 }, { corner: 0 }, 'a'), 40);
  assert.equal(gapOf({ positions: { a: 375 - 20 }, trackLength: 1000, corners: 8 }, { corner: 2 }, 'a'), -20);
});

test('on the same corner the racer with the bigger gap is drawn ahead', () => {
  const r = race({ a: 250 + 60, b: 250 - 10 }, { a: lane(1), b: lane(1) });
  const v = visualProgress(map, r, ['a', 'b'], 2000);
  assert.ok(v.a > v.b);
});

test('a racer ahead on the ranking is never drawn behind a racer on the same corner', () => {
  const r = race({ me: 375 + 30, rival: 375 - 5 }, { me: lane(2, { since: 1000 }), rival: lane(2, { since: 0 }) });
  const v = visualProgress(map, r, ['me', 'rival'], 3000);
  assert.ok(v.me >= v.rival - 1e-6 || r.positions.me < r.positions.rival);
});

test('a big gap cannot push a racer through the wall of the corner', () => {
  const r = race({ a: 125 + 100 }, { a: lane(0, { mode: 'window', since: 0 }) });
  const v = visualProgress(map, r, ['a'], 1000);
  assert.ok(v.a <= map.corners[0].apexS - 3 + 0.01);
});

test('finished racers end level on the line, ordered by gap', () => {
  const r = race({ a: 1000 + 40, b: 1000 - 30 }, { a: lane(8), b: lane(8) });
  const v = visualProgress(map, r, ['a', 'b'], 9000);
  assert.ok(v.a > v.b);
  assert.ok(Math.abs(v.a - v.b) < 0.05);
  assert.ok(crossedLine(map, r.racers.a, 9000));
  assert.ok(unitsPerMeter(map, 1000) > 0);
});
