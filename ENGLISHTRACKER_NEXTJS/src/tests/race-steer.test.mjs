import assert from 'node:assert/strict';
import test from 'node:test';
import { buildRaceMap } from '../lib/pvp/race-map.ts';
import { smoothSteer, steerAt } from '../lib/pvp/race-steer.ts';

const map = buildRaceMap(11, 30);
const first = (kind) => map.corners.find((c) => c.kind === kind);

test('on a straight the wheel is centred', () => {
  assert.equal(Math.abs(steerAt(map, 10)) < 1e-6, true);
  assert.equal(Math.abs(steerAt(map, map.length - 5)) < 1e-6, true);
});

test('in a corner the sign is the way it turns on screen (opposite of the dir of the map) and the size follows how tight it is', () => {
  for (const c of map.corners) {
    if (c.kind === 's-bend') continue;
    const v = steerAt(map, c.apexS);
    assert.equal(Math.sign(v), -c.dir, `${c.kind} ${c.index}`);
    assert.ok(Math.abs(v) <= 1);
  }
  const hp = first('hairpin');
  const ra = first('right-angle');
  assert.ok(Math.abs(steerAt(map, hp.apexS)) > 0.9);
  const r = Math.abs(steerAt(map, ra.apexS));
  assert.ok(r > 0.5 && r < 0.8, `right angle ${r}`);
});

test('an S-bend swings both ways and stays inside the range', () => {
  const sb = first('s-bend');
  const a = steerAt(map, sb.entryS + 3);
  const b = steerAt(map, sb.apexS);
  assert.ok(a * b < 0);
  for (let s = sb.entryS; s <= sb.exitS; s += 1) assert.ok(Math.abs(steerAt(map, s)) <= 1);
});

test('smoothing converges to the target without overshooting', () => {
  let v = 0;
  for (let i = 0; i < 60; i++) {
    v = smoothSteer(v, 0.8, 16);
    assert.ok(v <= 0.8 + 1e-9 && v >= 0);
  }
  assert.ok(Math.abs(v - 0.8) < 0.02);
  assert.equal(smoothSteer(0.5, 0.5, 16), 0.5);
});
