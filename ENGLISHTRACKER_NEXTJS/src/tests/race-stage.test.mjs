import assert from 'node:assert/strict';
import test from 'node:test';
import { STAGES, stageFor, STAGE_IDS } from '../lib/pvp/race-stage.ts';

const HEX = /^#[0-9a-f]{6}$/i;

test('there are three stages with their Vietnamese names', () => {
  assert.deepEqual(STAGE_IDS, ['coast', 'forest', 'snow']);
  assert.equal(STAGES.coast.label, 'Phố biển hoàng hôn');
  assert.equal(STAGES.forest.label, 'Rừng sương sớm');
  assert.equal(STAGES.snow.label, 'Núi tuyết đêm');
});

test('every stage dresses all three terrains and uses real colours', () => {
  for (const id of STAGE_IDS) {
    const st = STAGES[id];
    for (const t of [0, 1, 2]) {
      assert.ok(st.props[t].length >= 3, `${id} terrain ${t} has scenery`);
      assert.ok(st.props[t].every((r) => r.density > 0 && r.density <= 12));
      assert.ok(HEX.test(st.road[t]) && HEX.test(st.ground[t]));
    }
    assert.ok(HEX.test(st.sky[0]) && HEX.test(st.sky[1]) && HEX.test(st.fog) && HEX.test(st.light.sun));
    assert.ok(st.light.ambient > 0 && st.light.ambient <= 1.2);
  }
});

test('each stage looks different: no two share a sky or a prop set', () => {
  const skies = new Set(STAGE_IDS.map((i) => STAGES[i].sky.join()));
  assert.equal(skies.size, 3);
  const sets = STAGE_IDS.map((i) => [0, 1, 2].flatMap((t) => STAGES[i].props[t].map((r) => r.kind)).sort().join());
  assert.equal(new Set(sets).size, 3);
  assert.equal(STAGES.snow.night, true);
  assert.equal(STAGES.coast.night, false);
});

test('a room picks its stage, and an old or missing theme still gets a steady one', () => {
  assert.equal(stageFor('forest', 1).id, 'forest');
  assert.equal(stageFor('dojo', 7).id, stageFor(null, 7).id);
  assert.equal(stageFor(undefined, -7).id, stageFor('temple', -7).id);
  assert.ok(STAGE_IDS.includes(stageFor('rooftop', -123456789).id));
  const seen = new Set([0, 1, 2].map((s) => stageFor(null, s).id));
  assert.equal(seen.size, 3);
});
