import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { WARRIOR_ROSTER, LEGENDARY_WARRIORS } from '../components/exercises/vocabulary-blocks/combat-engine.ts';
import {
  HERO_CATALOG,
  heroesBySchool,
  heroesByWork,
  poolPriceTier,
} from '../lib/gacha/catalog.ts';
import { TEASER_WORDS } from '../lib/gacha/teasers.ts';

const VIETNAMESE = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;

test('catalog lists every roster hero exactly once', () => {
  assert.equal(HERO_CATALOG.length, WARRIOR_ROSTER.length);
  assert.equal(new Set(HERO_CATALOG.map((h) => h.id)).size, WARRIOR_ROSTER.length);
});

test('exactly the legendary roster is flagged legendary', () => {
  const flagged = HERO_CATALOG.filter((h) => h.legendary).map((h) => h.id).sort();
  assert.deepEqual(flagged, [...LEGENDARY_WARRIORS].sort());
  assert.equal(flagged.length, 64);
});

test('waifu pool has 67 female heroes including 29 female legendaries', () => {
  const females = HERO_CATALOG.filter((h) => h.female);
  const femaleLegendaries = females.filter((h) => h.legendary);
  assert.equal(females.length, 67);
  assert.equal(femaleLegendaries.length, 29);
});

test('every hero carries school, work, character, ulti and first technique', () => {
  for (const h of HERO_CATALOG) {
    for (const key of ['school', 'work', 'character', 'name', 'ultiName', 'firstTechnique']) {
      assert.ok(typeof h[key] === 'string' && h[key].length > 0, `${h.id} lacks ${key}`);
    }
  }
});

test('proper names stay English: no Vietnamese letters in name, ulti or technique', () => {
  for (const h of HERO_CATALOG) {
    for (const key of ['name', 'character', 'work', 'ultiName', 'firstTechnique']) {
      assert.ok(!VIETNAMESE.test(h[key]), `${h.id}.${key} = "${h[key]}"`);
    }
  }
});

test('each hero has exactly one teaser word and each word is shared by at least 5 heroes', () => {
  const counts = new Map();
  for (const h of HERO_CATALOG) {
    assert.ok(TEASER_WORDS.includes(h.teaser), `${h.id} has unknown teaser ${h.teaser}`);
    counts.set(h.teaser, (counts.get(h.teaser) ?? 0) + 1);
  }
  for (const w of TEASER_WORDS) assert.ok((counts.get(w) ?? 0) >= 5, `${w} used ${counts.get(w) ?? 0} times`);
});

test('school and work groupings cover every hero', () => {
  const schools = new Set(HERO_CATALOG.map((h) => h.school));
  const works = new Set(HERO_CATALOG.map((h) => h.work));
  assert.equal(HERO_CATALOG.length, [...schools].reduce((n, s) => n + heroesBySchool(s).length, 0));
  assert.equal(HERO_CATALOG.length, [...works].reduce((n, w) => n + heroesByWork(w).length, 0));
  assert.equal(schools.size, 24);
});

test('price tier follows pool size', () => {
  assert.equal(poolPriceTier(10), 1);
  assert.equal(poolPriceTier(5), 1);
  assert.equal(poolPriceTier(4), 2);
  assert.equal(poolPriceTier(3), 2);
  assert.equal(poolPriceTier(2), 3);
  assert.equal(poolPriceTier(1), 3);
});

test('unarmed heroes are flagged', () => {
  const byId = Object.fromEntries(HERO_CATALOG.map((h) => [h.id, h]));
  assert.equal(byId.flame_brawler.unarmed, true); // fist
  assert.equal(byId.lunar_samurai.unarmed, false); // katana
  assert.ok(HERO_CATALOG.some((h) => h.unarmed));
});

test('exported backend catalog matches the TypeScript catalog', () => {
  const file = new URL('../../../ENGLISHTRACKER_BACKEND/src/main/resources/gacha/hero-catalog.json', import.meta.url);
  const exported = JSON.parse(readFileSync(file, 'utf8'));
  const expected = HERO_CATALOG.map((h) => ({ id: h.id, school: h.school, work: h.work, legendary: h.legendary, female: h.female }));
  assert.deepEqual(exported, expected);
});

test('every hero has a rank, and exactly the LEGENDARY_WARRIORS are Huyền Thoại', async () => {
  const { RANKS } = await import('../lib/gacha/rank.ts');
  const { LEGENDARY_WARRIORS } = await import('../components/exercises/vocabulary-blocks/combat-engine.ts');
  for (const h of HERO_CATALOG) {
    assert.ok(h.rank in RANKS, `${h.id} rank ${h.rank}`);
    assert.equal(h.rank === 'huyen_thoai', LEGENDARY_WARRIORS.includes(h.id), h.id);
  }
});
