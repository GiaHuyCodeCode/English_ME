import assert from 'node:assert/strict';
import test from 'node:test';
import { RANKS } from '../lib/gacha/rank.ts';
import { HERO_CATALOG } from '../lib/gacha/catalog.ts';
import { buildBeats, collectionTeaser } from '../lib/gacha/facts.ts';

const byId = Object.fromEntries(HERO_CATALOG.map((h) => [h.id, h]));
const hasVi = (fact) => fact.label.vi !== undefined || fact.value.vi !== undefined;

test('buildBeats returns four beats in reveal order', () => {
  for (const h of HERO_CATALOG) {
    assert.deepEqual(buildBeats(h, 'BI').map((f) => f.kind), ['rank', 'weapon', 'ulti', 'work'], h.id);
  }
});

test('unarmed heroes show Martial Arts / Nhu thuật', () => {
  const unarmed = HERO_CATALOG.find((h) => h.unarmed);
  const weapon = buildBeats(unarmed, 'BI')[1];
  assert.equal(weapon.value.en, 'Martial Arts');
  assert.equal(weapon.value.vi, 'Nhu thuật');
  assert.equal(buildBeats(unarmed, 'EN')[1].value.vi, undefined);
});

test('English-only mode carries no Vietnamese anywhere', () => {
  for (const h of HERO_CATALOG) {
    for (const f of buildBeats(h, 'EN')) assert.ok(!hasVi(f), `${h.id} ${f.kind}`);
    assert.equal(collectionTeaser(h, 'EN').fact.value.vi, undefined, h.id);
  }
});

test('bilingual mode never translates proper names', () => {
  for (const h of HERO_CATALOG) {
    const [rank, weapon, ulti, work] = buildBeats(h, 'BI');
    assert.equal(work.value.en, h.work);
    assert.equal(work.value.vi, undefined, `${h.id} work`);
    assert.equal(ulti.value.en, h.ultiName);
    assert.equal(ulti.value.vi, undefined, `${h.id} ulti`);
    assert.ok(rank.value.vi && rank.label.vi && rank.note.vi, `${h.id} rank`);
    assert.equal(rank.value.vi, RANKS[h.rank].vi, `${h.id} shows its own rank`);
    assert.equal(rank.note.vi, RANKS[h.rank].blurb.vi);
    assert.ok(weapon.value.vi && weapon.label.vi, `${h.id} weapon`);
  }
});

test('every English value is short', () => {
  for (const h of HERO_CATALOG) {
    for (const f of buildBeats(h, 'BI')) {
      const words = f.value.en.trim().split(/\s+/).length;
      if (f.kind === 'work' || f.kind === 'ulti') continue; // names are fixed text
      assert.ok(words <= 8, `${h.id} ${f.kind}: ${f.value.en}`);
    }
  }
});

test('collection teaser exposes only work and one teaser word', () => {
  for (const h of HERO_CATALOG) {
    const t = collectionTeaser(h, 'BI');
    assert.equal(t.work, h.work);
    assert.equal(t.fact.value.en, h.teaser);
    assert.ok(t.fact.value.vi, `${h.id} teaser needs a Vietnamese gloss`);
    const json = JSON.stringify(t);
    assert.ok(!json.includes(h.character) || h.work.includes(h.character), `${h.id} leaks character`);
    assert.ok(!json.includes(h.name) || h.work.includes(h.name), `${h.id} leaks name`);
    assert.ok(!json.includes(h.ultiName), `${h.id} leaks ulti`);
  }
});

test('hero catalog entries know their weapon kind', () => {
  assert.equal(byId.lunar_samurai.weapon, 'katana');
  assert.equal(byId.flame_brawler.weapon, 'fist');
});
