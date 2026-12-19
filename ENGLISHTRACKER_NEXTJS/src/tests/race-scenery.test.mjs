import assert from 'node:assert/strict';
import test from 'node:test';
import { buildRaceMap, terrainAtS } from '../lib/pvp/race-map.ts';
import { STAGES, STAGE_IDS } from '../lib/pvp/race-stage.ts';
import { buildScenery, visibleRange } from '../lib/pvp/race-scenery.ts';

const map = buildRaceMap(5, 14);
const near = (map, x, z) => Math.min(...map.samples.map((p) => Math.hypot(p.x - x, p.z - z)));

test('same room, same scenery; another seed, another layout', () => {
  const a = buildScenery(map, STAGES.coast, 9);
  assert.deepEqual(a, buildScenery(map, STAGES.coast, 9));
  assert.notDeepEqual(a.slice(0, 20), buildScenery(map, STAGES.coast, 10).slice(0, 20));
});

test('nothing stands in the road lane at ground level', () => {
  for (const id of STAGE_IDS) {
    for (const p of buildScenery(map, STAGES[id], 3)) {
      if (p.y < 1 && p.kind !== 'arch') assert.ok(near(map, p.x, p.z) >= 5.9, `${id} ${p.kind} ${near(map, p.x, p.z)}`);
    }
  }
});

test('every kind a stage lists shows up, within the cap, in the terrain it belongs to', () => {
  for (const id of STAGE_IDS) {
    const stage = STAGES[id];
    const out = buildScenery(map, stage, 4, 50);
    const counts = {};
    for (const p of out) counts[p.kind] = (counts[p.kind] ?? 0) + 1;
    for (const t of [0, 1, 2]) {
      for (const r of stage.props[t]) assert.ok(counts[r.kind] > 0, `${id} ${r.kind}`);
    }
    assert.ok(Object.values(counts).every((n) => n <= 50), `${id} cap`);
    for (const p of out) {
      const t = terrainAtS(map, Math.floor(p.s / 4) * 4);
      assert.ok(stage.props[t].some((r) => r.kind === p.kind), `${id} ${p.kind} at terrain ${t}`);
    }
  }
});

test('placements are sorted along the road and the visible slice is exactly the ones in range', () => {
  const out = buildScenery(map, STAGES.forest, 2);
  for (let i = 1; i < out.length; i++) assert.ok(out[i].s >= out[i - 1].s);
  const [lo, hi] = visibleRange(out, 200, 120);
  assert.ok(out.slice(lo, hi).every((p) => Math.abs(p.s - 200) <= 120));
  assert.equal(out.filter((p) => Math.abs(p.s - 200) <= 120).length, hi - lo);
  assert.deepEqual(visibleRange(out, 1e9, 120), [out.length, out.length]);
});

test('short and long races both get scenery', () => {
  for (const n of [5, 30]) assert.ok(buildScenery(buildRaceMap(1, n), STAGES.snow, 1).length > 20);
});
