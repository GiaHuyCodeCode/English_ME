import assert from 'node:assert/strict';
import test from 'node:test';
import { obstacleFor } from '../lib/pvp/race-obstacles.ts';
import { STAGE_IDS } from '../lib/pvp/race-stage.ts';

const WATER = ['shark', 'wreck', 'netBuoys', 'crocodile', 'log', 'whirlpool', 'floe', 'seal', 'crackedIce'];
const SKY = ['balloons', 'birds', 'islet', 'rockBelt', 'meteor', 'stormCloud', 'auroraWall'];

test('every stage, terrain and corner has an obstacle that belongs to that terrain', () => {
  for (const id of STAGE_IDS) for (const t of [0, 1, 2]) for (let c = 0; c < 30; c++) {
    const ob = obstacleFor(id, t, c, 7);
    assert.ok(ob && ob.kind && ob.hit, `${id} ${t} ${c}`);
    if (t === 1) assert.ok(WATER.includes(ob.kind), `${id} water ${ob.kind}`);
    if (t === 2) assert.ok(SKY.includes(ob.kind), `${id} sky ${ob.kind}`);
    if (t === 0) assert.ok(!WATER.includes(ob.kind) && !SKY.includes(ob.kind), `${id} road ${ob.kind}`);
  }
});

test('the same arguments give the same obstacle, and corners vary', () => {
  for (const id of STAGE_IDS) {
    assert.deepEqual(obstacleFor(id, 0, 3, 9), obstacleFor(id, 0, 3, 9));
    const kinds = new Set(Array.from({ length: 12 }, (_, c) => obstacleFor(id, 1, c, 9).kind));
    assert.ok(kinds.size >= 2, `${id} variety`);
  }
});

test('the forest river has crocodiles and logs, the storm cloud zaps', () => {
  const kinds = Array.from({ length: 6 }, (_, c) => obstacleFor('forest', 1, c, 0).kind);
  assert.ok(kinds.includes('crocodile') && kinds.includes('log'));
  const cloud = Array.from({ length: 6 }, (_, c) => obstacleFor('snow', 2, c, 0)).find((x) => x.kind === 'stormCloud');
  assert.equal(cloud.hit, 'zap');
});
