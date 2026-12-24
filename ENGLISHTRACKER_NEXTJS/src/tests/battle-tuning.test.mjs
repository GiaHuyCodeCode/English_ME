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
import { createPixelFxLayer } from '../components/exercises/vocabulary-blocks/pixel-fx-layer.ts';
import { PFX } from '../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts';
import { HERO_IDENTITY, heroKitAt } from '../components/exercises/vocabulary-blocks/hero-identity/index.ts';
import { heroUltiAt } from '../components/exercises/vocabulary-blocks/hero-identity/ulti-evolution.ts';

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
  const t = normalizeBattleTuning({ normalUltiStretch: 1.5, normalUltiMaxSec: 9, cinematicUltiMaxSec: 12, cinematicWaitForScene: false, cinematicFxBudgetMs: 6, cinematicFxStaggerMaxMs: 900 });
  const normal = tunedProfile('normal', t);
  assert.equal(normal.pacing.ulti, 1.5);
  assert.equal(normal.pacing.ultiMaxMs, 9000);
  assert.equal(normal.fx.staggerMaxMs, 0, 'normal never delays an effect');
  const cine = tunedProfile('cinematic', t);
  assert.equal(cine.pacing.ultiMaxMs, 12000);
  assert.equal(cine.waitForScene, false);
  assert.deepEqual(cine.fx, { budgetMs: 6, staggerMaxMs: 900 });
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

test('the logo switch hides only the mark: every blow of every hero still shows its technique', () => {
  assert.equal(DEFAULT_BATTLE_TUNING.heroMark, true);
  assert.equal(normalizeBattleTuning({ heroMark: false }).heroMark, false);
  const at = { x: 280, y: 90, floorY: 140, scale: 2, seed: 5, hx: 80, hy: 90 };
  const isMark = (cue) => PFX[cue.fx].meta.tags.includes('mark');
  const played = (heroMark, id, form, move) => {
    const layer = createPixelFxLayer();
    layer.tune({ heroMark });
    layer.technique(id, move === 'finisher' ? 'slashDown' : move, undefined, { ...at, ultiForm: form }, 0, move === 'finisher', 0.5);
    for (let ms = 0; ms <= 600; ms += 100) layer.render(null, 360, 160, 2, 0, false, ms);
    return layer.spawnedCount;
  };
  for (const id of Object.keys(HERO_IDENTITY)) for (const form of [1, 2, 3, 4]) {
    const kit = heroKitAt(id, form);
    for (const blow of [...kit.techniques, { ...kit.finisher, move: 'finisher' }]) {
      const rest = blow.cues.filter((cue) => !isMark(cue));
      assert.equal(rest.length, blow.cues.length - 1, `${id} ${blow.name} has one mark`);
      assert.ok(rest.length > 0, `${id} ${blow.name} is only a logo`);
      const on = played(true, id, form, blow.move), off = played(false, id, form, blow.move);
      // Without its mark a blow that is only an aura gets the school's own strike in its place.
      assert.ok(off >= 1 && off <= on, `${id} ★${form} ${blow.name}: ${on} -> ${off}`);
    }
    assert.ok(!heroUltiAt(id, form).phases.some(isMark), `${id} ★${form}: an ultimate does not depend on the mark`);
  }
});
