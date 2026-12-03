import assert from 'node:assert/strict';
import test from 'node:test';
import {
  bossStageSizes,
  currentBossIndex,
  BOSS_STAGES,
  rollRound1BossOrder,
  rollRevengeBoss,
  getBossStageByOrder,
} from '../components/exercises/vocabulary-blocks/boss-stages.ts';

test('three bosses divide Round 1 evenly with remainder on final boss, and Round 2+ uses 1 Revenge Boss', () => {
  assert.equal(BOSS_STAGES.length, 8);
  assert.equal(new Set(BOSS_STAGES.map((stage) => stage.id)).size, 8);
  assert.deepEqual(bossStageSizes(9, 3), [3, 3, 3]);
  assert.deepEqual(bossStageSizes(10, 3), [3, 3, 4]);
  assert.deepEqual(bossStageSizes(2, 3), [1, 1]);
  assert.deepEqual(bossStageSizes(0, 3), []);

  // Round 2+ single Revenge Boss holds all remaining wrong words
  assert.deepEqual(bossStageSizes(5, 1), [5]);
  assert.deepEqual(bossStageSizes(1, 1), [1]);
  assert.deepEqual(bossStageSizes(0, 1), []);
});

test('boss changes when its final word is handled', () => {
  const sizes = bossStageSizes(10, 3);
  assert.deepEqual(
    [0, 1, 2, 3, 4, 5, 6, 9, 10].map((n) => currentBossIndex(n, sizes)),
    [0, 0, 0, 1, 1, 1, 2, 2, 2]
  );
});

test('rollRound1BossOrder draws 3 distinct bosses from the 8-boss roster', () => {
  const order = rollRound1BossOrder(() => 0.42);
  assert.equal(order.length, 3);
  assert.equal(new Set(order).size, 3);
  assert.ok(order.every((id) => BOSS_STAGES.some((stage) => stage.id === id)));

  const stage0 = getBossStageByOrder(order, 0);
  assert.equal(stage0.id, order[0]);

  const revenge = rollRevengeBoss('spectral_lich', () => 0);
  assert.notEqual(revenge, 'spectral_lich');
});
