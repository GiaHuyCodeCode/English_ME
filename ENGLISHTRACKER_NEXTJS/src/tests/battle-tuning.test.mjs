import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BATTLE_TUNING_GROUPS,
  DEFAULT_BATTLE_TUNING,
  getBattleTuning,
  normalizeBattleTuning,
  setBattleTuning,
} from '../components/exercises/vocabulary-blocks/battle-tuning.ts';
import { BATTLE_PROFILES, tunedProfile } from '../components/exercises/vocabulary-blocks/battle-mode.ts';

test('every setting has a form field, and every default sits inside its own range', () => {
  const fields = BATTLE_TUNING_GROUPS.flatMap((g) => g.fields);
  assert.deepEqual(fields.map((f) => f.key).sort(), Object.keys(DEFAULT_BATTLE_TUNING).sort());
  for (const f of fields) {
    if (f.kind !== 'number') continue;
    const v = DEFAULT_BATTLE_TUNING[f.key];
    assert.ok((f.zeroMeansNone && v === 0) || (v >= f.min && v <= f.max), f.key);
  }
});

test('stored values are clamped, wrong types ignored, missing ones defaulted', () => {
  const t = normalizeBattleTuning({ normalUltiStretch: 99, cinematicFxBudgetMs: '12', normalBossGetUp: 'yes', cinematicUltiMaxSec: -3, junk: 1 });
  assert.equal(t.normalUltiStretch, 2.5);
  assert.equal(t.cinematicFxBudgetMs, 12);
  assert.equal(t.normalBossGetUp, DEFAULT_BATTLE_TUNING.normalBossGetUp);
  assert.equal(t.cinematicUltiMaxSec, 0, 'zero or less means no limit');
  assert.equal('junk' in t, false);
  assert.deepEqual(normalizeBattleTuning(null), DEFAULT_BATTLE_TUNING);
  assert.deepEqual(normalizeBattleTuning('{bad'), DEFAULT_BATTLE_TUNING);
});

test('the default tuning gives the built-in profiles', () => {
  for (const mode of ['simple', 'normal', 'cinematic']) {
    assert.deepEqual(tunedProfile(mode, DEFAULT_BATTLE_TUNING), BATTLE_PROFILES[mode], mode);
  }
});

test('a teacher tuning reaches the battle profiles', () => {
  const t = normalizeBattleTuning({ normalUltiStretch: 1.5, normalUltiMaxSec: 9, cinematicUltiMaxSec: 12, cinematicWaitForScene: false, cinematicFxBudgetMs: 6, cinematicFxStaggerMaxMs: 900, fxMinShownMs: 200 });
  const normal = tunedProfile('normal', t);
  assert.equal(normal.pacing.ulti, 1.5);
  assert.equal(normal.pacing.ultiMaxMs, 9000);
  assert.equal(normal.fx.staggerMaxMs, 0, 'normal never delays an effect');
  const cine = tunedProfile('cinematic', t);
  assert.equal(cine.pacing.ultiMaxMs, 12000);
  assert.equal(cine.waitForScene, false);
  assert.deepEqual(cine.fx, { budgetMs: 6, staggerMaxMs: 900, minShownMs: 200 });
  assert.equal(tunedProfile('cinematic', DEFAULT_BATTLE_TUNING).pacing.ultiMaxMs, Infinity);
});

test('the shared tuning store only changes on a real change', () => {
  const before = getBattleTuning();
  assert.equal(setBattleTuning({ ...before }), before, 'same values keep the same object');
  const next = setBattleTuning({ normalFxBudgetMs: 14 });
  assert.equal(next.normalFxBudgetMs, 14);
  setBattleTuning(null);
  assert.deepEqual(getBattleTuning(), DEFAULT_BATTLE_TUNING);
});
