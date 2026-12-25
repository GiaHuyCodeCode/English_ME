import assert from 'node:assert/strict';
import test from 'node:test';
import { FORM_LOOKS, formLookFor } from '../lib/form-looks.ts';
import { resolveTierOverride } from '../lib/hero-3d/tier-gear.ts';
import { HERO_PALETTE, heroPaletteFor } from '../components/exercises/vocabulary-blocks/hero-palettes.ts';

const PILOT = ['rubber_captain', 'solo_monarch', 'nine_tails'];

test('a hero or star without an arc keeps its base look', () => {
  for (const id of PILOT) {
    assert.equal(formLookFor(id, 0), undefined);
    assert.equal(formLookFor(id, 1), undefined);
  }
  assert.equal(formLookFor('no_such_hero', 3), undefined);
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
  assert.deepEqual(heroPaletteFor('no_such_hero', 4), undefined);
});

const LEAD_TEMPLATE_HEROES = [
  'storm_avenger', 'hero_academy', 'titan_heir', 'black_clover', 'levelling_farmer',
  'abyss_king', 'scarlet_sharingan', 'godspeed_kid', 'flame_pillar',
];

test('lead heroes change weapon shape and eyes from ★1 to ★4, with their own ★4 headgear and back effect', () => {
  const weapon = (o) => JSON.stringify([o.weaponR ?? null, o.weaponL ?? null]);
  const eyes = (o) => JSON.stringify([o.eyeColor, o.eyeColorL, o.eyeColorR, o.eyeStyle, o.expression]);
  const own = { head: new Set(), back: new Set() };
  for (const id of LEAD_TEMPLATE_HEROES) {
    const [a, b, c, d] = [1, 2, 3, 4].map((t) => resolveTierOverride(id, t));
    assert.notEqual(weapon(a), weapon(d), `${id} weapon`);
    assert.ok(new Set([a, b, c, d].map(weapon)).size >= 3, `${id} weapon over the stars`);
    assert.notEqual(eyes(a), eyes(d), `${id} eyes`);
    // The curse king keeps the smirk -> menace face that hero-3d-face.test.mjs already pins.
    const faces = id === 'abyss_king' ? ['smirk', 'fierce', 'menace', 'menace'] : ['normal', 'fierce', 'fierce', 'awakened'];
    assert.deepEqual([a, b, c, d].map((o) => o.expression), faces, `${id} face`);
    for (const generic of [undefined, 'none', 'halo', 'crown', 'spikeCrown', 'sunCrown']) assert.notEqual(d.headgear, generic, `${id} ★4 headgear`);
    for (const generic of [undefined, 'aura-ring', 'halo-double', 'sun-halo']) assert.notEqual(d.backEffect, generic, `${id} ★4 back`);
    own.head.add(d.headgear);
    own.back.add(d.backEffect);
  }
  assert.equal(own.head.size, LEAD_TEMPLATE_HEROES.length);
  assert.equal(own.back.size, LEAD_TEMPLATE_HEROES.length);
});

const HEROINES = [
  'frost_demon_maid', 'darling_pilot', 'insect_breath', 'spy_thorn', 'control_devil', 'bamboo_demon',
  'yorha_blade', 'byakugan_princess', 'storm_navigator', 'stone_empress', 'electro_archon', 'frost_spirit',
];

function checkWaifus(ids) {
  const weapon = (o) => JSON.stringify([o.weaponR ?? null, o.weaponL ?? null]);
  const eyes = (o) => JSON.stringify([o.eyeColor, o.eyeStyle, o.expression]);
  const own = { head: new Set(), back: new Set() };
  for (const id of ids) {
    const [a, b, c, d] = [1, 2, 3, 4].map((t) => resolveTierOverride(id, t));
    assert.notEqual(weapon(a), weapon(d), `${id} weapon`);
    assert.ok(new Set([a, b, c, d].map(weapon)).size >= 3, `${id} weapon over the stars`);
    assert.notEqual(eyes(a), eyes(d), `${id} eyes`);
    assert.deepEqual([a, b, c, d].map((o) => o.expression), ['normal', 'fierce', 'fierce', 'awakened'], `${id} face`);
    for (const generic of [undefined, 'none', 'halo', 'crown', 'tiara', 'spikeCrown', 'sunCrown']) assert.notEqual(d.headgear, generic, `${id} ★4 headgear`);
    for (const generic of [undefined, 'aura-ring', 'halo-double', 'sun-halo', 'sun-disc']) assert.notEqual(d.backEffect, generic, `${id} ★4 back`);
    own.head.add(d.headgear);
    own.back.add(d.backEffect);
  }
  assert.equal(own.head.size, ids.length);
  assert.equal(own.back.size, ids.length);
}

const HEROINES_B = [
  'eternal_elf', 'crimson_explosion', 'scarf_sentinel', 'moon_sailor', 'clock_spirit', 'quantum_bunny',
  'cosplay_queen', 'idol_mage', 'starlight_idol', 'love_breath', 'lycoris_ace',
];

test('waifu heroes change weapon shape and face over the stars, with their own ★4 headgear and back effect', () => checkWaifus(HEROINES));

test('group 2B heroines do the same, and never hold a second long weapon', () => {
  checkWaifus(HEROINES_B);
  const short = [undefined, 'paperback', 'trigger-grip', 'pocket-watch'];
  for (const id of HEROINES_B) for (const t of [1, 2, 3, 4]) assert.ok(short.includes(resolveTierOverride(id, t).weaponL), `${id} ★${t} off hand`);
});

const GROUP_3 = [
  'steel_alchemist', 'pegasus_knight', 'time_sage', 'fire_fairy', 'stone_scientist', 'slime_king', 'time_leaper', 'tower_bam',
  'mount_hua', 'reader_omniscient', 'card_captor', 'crimson_magus', 'king_of_knights', 'titania_knight', 'railgun_ace',
];

test('group 3 heroes change weapon shape and face over the stars, and hold one weapon only', () => {
  checkWaifus(GROUP_3);
  for (const id of GROUP_3) for (const t of [1, 2, 3, 4]) assert.equal(resolveTierOverride(id, t).weaponL, undefined, `${id} ★${t} off hand`);
});
