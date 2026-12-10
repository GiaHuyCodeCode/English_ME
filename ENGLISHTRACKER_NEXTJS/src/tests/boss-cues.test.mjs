import assert from 'node:assert/strict';
import test from 'node:test';
import { BOSS_MOVE_CUES, BOSS_ULTI_CUES, bossCueIds } from '../components/exercises/vocabulary-blocks/boss-cues.ts';
import { BOSS_MOVES, BOSS_ULTIMATES } from '../components/exercises/vocabulary-blocks/boss-attack-vfx.ts';
import { PFX } from '../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts';
import { DEFAULT_BOSS_ORDER } from '../components/exercises/vocabulary-blocks/boss-stages.ts';
import { selectBossSkill, bossUltimateFor } from '../components/exercises/vocabulary-blocks/combat-engine.ts';

const real = (cues) => {
  assert.ok(cues.length > 0);
  let last = 0;
  for (const c of cues) {
    assert.ok(PFX[c.fx], c.fx);
    assert.ok(c.start >= last && c.start < 1, `${c.fx} starts in order`);
    last = c.start;
  }
};

test('every boss move and both phases of every ultimate play real pixel effects', () => {
  assert.deepEqual(Object.keys(BOSS_MOVE_CUES).sort(), Object.keys(BOSS_MOVES).sort());
  assert.deepEqual(Object.keys(BOSS_ULTI_CUES).sort(), Object.keys(BOSS_ULTIMATES).sort());
  Object.values(BOSS_MOVE_CUES).forEach(real);
  for (const { p1, p2 } of Object.values(BOSS_ULTI_CUES)) {
    real(p1);
    real(p2);
    assert.notDeepEqual(p1, p2);
  }
});

test("a boss's cue ids cover its three moves and its ultimate, for the warm-up", () => {
  for (const boss of DEFAULT_BOSS_ORDER) {
    const ids = bossCueIds(boss);
    for (let i = 0; i < 3; i++) for (const c of BOSS_MOVE_CUES[selectBossSkill(boss, i)]) assert.ok(ids.includes(c.fx), c.fx);
    for (const c of BOSS_ULTI_CUES[bossUltimateFor(boss)].p2) assert.ok(ids.includes(c.fx), c.fx);
  }
});
