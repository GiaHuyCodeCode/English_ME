import assert from 'node:assert/strict';
import test from 'node:test';
import { FORM_LOOKS, formLookFor } from '../lib/form-looks.ts';
import { HERO_PALETTE, heroPaletteFor } from '../components/exercises/vocabulary-blocks/hero-palettes.ts';

const PILOT = ['rubber_captain', 'solo_monarch', 'nine_tails'];

test('a hero or star without an arc keeps its base look', () => {
  for (const id of PILOT) {
    assert.equal(formLookFor(id, 0), undefined);
    assert.equal(formLookFor(id, 1), undefined);
  }
  assert.equal(formLookFor('water_breather', 3), undefined);
  assert.equal(formLookFor(undefined, 3), undefined);
});

test('each pilot star changes hair, outfit and aura from the star before', () => {
  for (const id of PILOT) {
    for (const star of [2, 3, 4]) {
      const look = FORM_LOOKS[id][star];
      assert.ok(look, `${id} ★${star}`);
      assert.ok(look.hair && look.coat && look.aura && look.weaponPalette, `${id} ★${star} sets hair, coat, aura, weapon`);
      const prev = FORM_LOOKS[id][star - 1];
      if (prev) assert.notDeepEqual([look.hair, look.coat, look.aura], [prev.hair, prev.coat, prev.aura]);
    }
  }
});

test('skill colours follow the star: ★1 keeps the hero ramp, evolved stars differ', () => {
  for (const id of PILOT) {
    assert.deepEqual(heroPaletteFor(id, 1), HERO_PALETTE[id]);
    for (const star of [2, 3, 4]) assert.notDeepEqual(heroPaletteFor(id, star), HERO_PALETTE[id]);
  }
  assert.deepEqual(heroPaletteFor('water_breather', 4), HERO_PALETTE.water_breather);
});
