import assert from 'node:assert/strict';
import test from 'node:test';
import { HERO_CATALOG } from '../lib/gacha/catalog.ts';
import { HERO_ARCS } from '../lib/hero-arcs.ts';
import { FORM_LOOKS, formLookFor } from '../lib/form-looks.ts';
import { evolutionStage } from '../components/exercises/vocabulary-blocks/hero-evolution.ts';
import { heroUltiAt } from '../components/exercises/vocabulary-blocks/hero-identity/ulti-evolution.ts';
import { HERO_IDENTITY } from '../components/exercises/vocabulary-blocks/hero-identity/index.ts';

const PILOT = new Set(['rubber_captain', 'solo_monarch', 'nine_tails']);

test('every hero has a ★2/★3/★4 arc (the pilots by hand, the rest from canon arcs)', () => {
  for (const { id } of HERO_CATALOG) {
    assert.ok(PILOT.has(id) || HERO_ARCS[id], `${id} has no arc`);
    for (const star of [2, 3, 4]) {
      assert.ok(formLookFor(id, star), `${id} ★${star} look`);
      const evo = evolutionStage(id, star);
      assert.ok(evo?.name && evo.sub && evo.ulti, `${id} ★${star} banner`);
    }
  }
});

test('each star changes the look from the star before', () => {
  for (const { id } of HERO_CATALOG) {
    for (const star of [3, 4]) {
      const a = FORM_LOOKS[id][star - 1];
      const b = FORM_LOOKS[id][star];
      assert.notDeepEqual([a.hair, a.coat, a.aura], [b.hair, b.coat, b.aura], `${id} ★${star} looks like ★${star - 1}`);
    }
  }
});

test('each star has its own ultimate: new name and a different staging of effects', () => {
  for (const { id } of HERO_CATALOG) {
    const names = new Set([1, 2, 3, 4].map((f) => heroUltiAt(id, f).name));
    assert.equal(names.size, 4, `${id} repeats an ultimate name`);
    const fx = (f) => heroUltiAt(id, f).phases.map((p) => p.fx).join(',');
    assert.notEqual(fx(2), fx(3), `${id} ★2 and ★3 stage the same effects`);
    assert.notEqual(fx(3), fx(4), `${id} ★3 and ★4 stage the same effects`);
  }
  assert.equal(heroUltiAt('rubber_captain', 1), HERO_IDENTITY.rubber_captain.ulti);
});

test('no evolved ultimate stacks more effect work than the budget; weapons reshape at every star', async () => {
  const { ULTI_PEAK_BUDGET_MS, ultiPeakMs } = await import('../components/exercises/vocabulary-blocks/fx-budget.ts');
  for (const { id } of HERO_CATALOG) {
    for (const star of [2, 3, 4]) {
      const peak = ultiPeakMs({ ulti: heroUltiAt(id, star) });
      assert.ok(peak <= ULTI_PEAK_BUDGET_MS, `${id} ★${star}: ${peak.toFixed(1)} ms`);
      const w = formLookFor(id, star)?.weapon;
      assert.ok(w && w.fx && w.len > 1, `${id} ★${star} weapon`);
    }
    assert.ok(formLookFor(id, 4).weapon.reach > 0 && formLookFor(id, 3).weapon.ghost, `${id} weapon escalates`);
  }
});

test('every hero has all three ultimates staged by hand, each with its own effects', async () => {
  const { CASTS_A } = await import('../components/exercises/vocabulary-blocks/hero-identity/ulti-casts-a.ts');
  const { CASTS_B } = await import('../components/exercises/vocabulary-blocks/hero-identity/ulti-casts-b.ts');
  const { CASTS_C } = await import('../components/exercises/vocabulary-blocks/hero-identity/ulti-casts-c.ts');
  const all = { ...CASTS_A, ...CASTS_B, ...CASTS_C };
  for (const { id } of HERO_CATALOG) {
    if (id === 'solo_monarch') continue;
    const casts = all[id];
    assert.ok(casts?.length === 3, `${id} is not hand-staged`);
    const key = (c) => JSON.stringify(c.slice(1));
    assert.equal(new Set(casts.map(key)).size, 3, `${id}: two stars share one cast`);
  }
});
