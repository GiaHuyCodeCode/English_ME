import assert from 'node:assert/strict';
import test from 'node:test';
import { buildRaceMap, sampleAt, terrainAtS } from '../lib/pvp/race-map.ts';
import { seedFor } from '../lib/pvp/seed.ts';

const turn = (map, c) => sampleAt(map, c.exitS).heading - sampleAt(map, c.entryS).heading;

test('the same seed always draws the same map and another seed draws another', () => {
  assert.deepEqual(buildRaceMap(7, 8), buildRaceMap(7, 8));
  assert.notDeepEqual(buildRaceMap(7, 8).corners.map((c) => c.kind + c.dir), buildRaceMap(8, 8).corners.map((c) => c.kind + c.dir));
  assert.equal(seedFor('ABC'), seedFor('ABC'));
});

test('one corner per word at the limits, in order along the road', () => {
  for (const n of [5, 8, 30]) {
    const m = buildRaceMap(3, n);
    assert.equal(m.corners.length, n);
    m.corners.forEach((c, i) => {
      assert.ok(c.entryS < c.apexS && c.apexS < c.exitS, `corner ${i} ordered`);
      if (i > 0) assert.ok(c.entryS >= m.corners[i - 1].exitS, `corner ${i} after the previous`);
    });
    assert.ok(m.length > m.corners[n - 1].exitS);
  }
});

test('each kind of corner turns the way its name says', () => {
  const seen = new Set();
  for (let seed = 0; seed < 20; seed++) {
    for (const c of buildRaceMap(seed, 30).corners) {
      seen.add(c.kind);
      const t = turn(buildRaceMap(seed, 30), c);
      if (c.kind === 'right-angle') assert.ok(Math.abs(Math.abs(t) - Math.PI / 2) < 0.15);
      if (c.kind === 'hairpin') assert.ok(Math.abs(Math.abs(t) - Math.PI) < 0.15);
      if (c.kind === 's-bend') assert.ok(Math.abs(t) < 0.15);
    }
  }
  assert.equal(seen.size, 3);
});

test('the road never winds past half a turn either way, so it cannot loop onto itself', () => {
  for (let seed = 0; seed < 30; seed++) {
    for (const n of [5, 30]) {
      for (const p of buildRaceMap(seed, n).samples) {
        assert.ok(Math.abs(p.heading) <= Math.PI + 0.01);
        assert.ok(Number.isFinite(p.x) && Number.isFinite(p.z));
      }
    }
  }
});

test('sampleAt is continuous and clamps outside the road', () => {
  const m = buildRaceMap(5, 8);
  for (let s = 0; s < m.length - 1; s += 1) {
    const a = sampleAt(m, s);
    const b = sampleAt(m, s + 1);
    assert.ok(Math.hypot(a.x - b.x, a.z - b.z) <= 1.5);
  }
  assert.deepEqual(sampleAt(m, -50), sampleAt(m, 0));
  assert.deepEqual(sampleAt(m, m.length + 50), sampleAt(m, m.length));
});

test('the terrain goes road, water, sky and never back', () => {
  const m = buildRaceMap(9, 12);
  let last = 0;
  for (let s = 0; s <= m.length; s += 5) {
    const t = terrainAtS(m, s);
    assert.ok(t >= last);
    last = t;
  }
  assert.equal(terrainAtS(m, 0), 0);
  assert.equal(last, 2);
});
