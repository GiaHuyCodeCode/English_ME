import assert from 'node:assert/strict';
import test from 'node:test';
import { HERO_CATALOG } from '../lib/gacha/catalog.ts';
import { sceneFor, SPECIAL_SCENE, DOMAIN_BY_WORK, particleCount, starField } from '../components/gacha/opening/scene.ts';

test('every series has its own domain, and no hero is left without a scene', () => {
  for (const h of HERO_CATALOG) {
    assert.ok(DOMAIN_BY_WORK[h.work], `${h.work} has no domain`);
    assert.ok(sceneFor(h.id, h.work), h.id);
  }
});

test('series domains are all different compositions', () => {
  const keys = Object.values(DOMAIN_BY_WORK).map((d) => `${d.sky.join()}|${d.core}|${d.ground}|${d.fx}`);
  assert.equal(new Set(keys).size, keys.length);
});

test('heroes of one series differ in detail but a hero always gets the same scene', () => {
  const kim = HERO_CATALOG.filter((h) => h.work === 'Kimetsu no Yaiba' && !SPECIAL_SCENE[h.id]);
  const looks = new Set(kim.map((h) => JSON.stringify(sceneFor(h.id, h.work))));
  assert.ok(looks.size >= kim.length - 1, 'details should vary per hero');
  assert.equal(JSON.stringify(sceneFor(kim[0].id, kim[0].work)), JSON.stringify(sceneFor(kim[0].id, kim[0].work)));
});

test('the ten best-known heroes have a domain of their own', () => {
  const ids = Object.keys(SPECIAL_SCENE);
  assert.equal(ids.length, 10);
  assert.equal(new Set(Object.values(SPECIAL_SCENE)).size, 10);
  for (const id of ids) assert.equal(sceneFor(id, 'x').kind, 'special');
});

test('richer tiers get a fuller sky', () => {
  assert.ok(particleCount(8) > particleCount(1));
  assert.ok(particleCount(8) <= 8);
});

test('the star field is deterministic', () => {
  assert.equal(starField(20, 7), starField(20, 7));
  assert.notEqual(starField(20, 7), starField(20, 8));
});
