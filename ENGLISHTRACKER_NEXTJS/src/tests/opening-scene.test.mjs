import assert from 'node:assert/strict';
import test from 'node:test';
import { HERO_CATALOG } from '../lib/gacha/catalog.ts';
import { sceneFor, SPECIAL_SCENE, starField } from '../components/gacha/opening/scene.ts';

test('every hero resolves to a scene: its own domain or its school motif', () => {
  for (const h of HERO_CATALOG) assert.ok(sceneFor(h.id, h.school), h.id);
});

test('the ten best-known heroes have a domain of their own, and they are all Legendary tier', () => {
  const ids = Object.keys(SPECIAL_SCENE);
  assert.equal(ids.length, 10);
  assert.equal(new Set(Object.values(SPECIAL_SCENE)).size, 10);
  for (const id of ids) assert.ok(HERO_CATALOG.find((h) => h.id === id).tier >= 4, id);
});

test('the star field is deterministic', () => {
  assert.equal(starField(20, 7), starField(20, 7));
  assert.notEqual(starField(20, 7), starField(20, 8));
});
