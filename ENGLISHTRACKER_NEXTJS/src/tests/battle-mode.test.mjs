import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BATTLE_PROFILES,
  SIMPLE_ADVANCE_MS,
  parseBattleMode,
  readBattleMode,
  writeBattleMode,
} from '../components/exercises/vocabulary-blocks/battle-mode.ts';
import { ULTI_PEAK_BUDGET_MS } from '../components/exercises/vocabulary-blocks/fx-budget.ts';

const store = (initial = {}) => {
  const data = { ...initial };
  return { data, getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); } };
};
const throwing = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };

test('the default mode is normal', () => {
  assert.equal(readBattleMode(store()), 'normal');
  assert.equal(readBattleMode(null), 'normal');
});

test('a stored mode is read back, a corrupt one falls back to normal', () => {
  assert.equal(readBattleMode(store({ me_battle_mode: 'cinematic' })), 'cinematic');
  assert.equal(readBattleMode(store({ me_battle_mode: 'simple' })), 'simple');
  assert.equal(readBattleMode(store({ me_battle_mode: 'ultra' })), 'normal');
});

test('blocked storage never throws', () => {
  assert.equal(readBattleMode(throwing), 'normal');
  assert.doesNotThrow(() => writeBattleMode('simple', throwing));
});

test('writeBattleMode persists for the next read', () => {
  const s = store();
  writeBattleMode('cinematic', s);
  assert.equal(readBattleMode(s), 'cinematic');
});

test('?mode= overrides the stored mode for the tab', () => {
  const tab = store();
  assert.equal(readBattleMode(store({ me_battle_mode: 'cinematic' }), '?mode=simple', tab), 'simple');
  // remembered for the tab, so moving between exercises keeps it
  assert.equal(readBattleMode(store({ me_battle_mode: 'cinematic' }), '', tab), 'simple');
  assert.equal(readBattleMode(store(), '?mode=bogus', store()), 'normal');
});

test('parseBattleMode accepts only the three modes', () => {
  assert.equal(parseBattleMode('simple'), 'simple');
  assert.equal(parseBattleMode('Normal'), null);
  assert.equal(parseBattleMode(null), null);
  assert.equal(parseBattleMode(undefined), null);
});

test('simple turns every flag off', () => {
  const { fxBudgetMs, ...flags } = BATTLE_PROFILES.simple;
  for (const [name, on] of Object.entries(flags)) assert.equal(on, false, name);
  assert.equal(fxBudgetMs, 0);
});

test('normal keeps today\'s battle and none of the cinematic extras', () => {
  const p = BATTLE_PROFILES.normal;
  for (const k of ['arena', 'exchangeHold', 'stageClearPause', 'battleMusic']) assert.equal(p[k], true, k);
  for (const k of ['bossIntro', 'ultiCutaway', 'stagingExtras']) assert.equal(p[k], false, k);
  assert.equal(p.fxBudgetMs, ULTI_PEAK_BUDGET_MS);
});

test('cinematic is normal plus the three cinematic flags', () => {
  assert.deepEqual(BATTLE_PROFILES.cinematic, { ...BATTLE_PROFILES.normal, bossIntro: true, ultiCutaway: true, stagingExtras: true });
});

test('simple moves to the next word after 600 ms', () => {
  assert.equal(SIMPLE_ADVANCE_MS, 600);
});
