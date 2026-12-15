import assert from 'node:assert/strict';
import test from 'node:test';
import { chestLineup } from '../lib/gacha/chest-lineup.ts';
import { LEGENDARY_WARRIORS, WARRIOR_ROSTER } from '../components/exercises/vocabulary-blocks/combat-engine.ts';

const regular = WARRIOR_ROSTER.map((w) => w.id).filter((id) => !LEGENDARY_WARRIORS.includes(id));
const own = (ids) => ids.map((id) => ({ id, star: 1 }));
const seeded = (seed) => { let x = seed; return () => (x = (x * 16807) % 2147483647) / 2147483647; };

test('four owned heroes fill five slots using only owned heroes', () => {
  const ids = regular.slice(0, 4);
  for (let seed = 1; seed < 40; seed++) {
    const line = chestLineup(own(ids), seeded(seed));
    assert.equal(line.length, 5);
    assert.ok(line.every((id) => ids.includes(id)));
    assert.equal(new Set(line.slice(0, 4)).size, 4, 'no repeat while enough heroes');
  }
});

test('a single owned hero fills every slot', () => {
  const line = chestLineup(own([regular[0]]));
  assert.deepEqual([...line], Array(5).fill(regular[0]));
});

test('an owned legendary takes the last slot', () => {
  const ids = [...regular.slice(0, 5), LEGENDARY_WARRIORS[2]];
  for (let seed = 1; seed < 30; seed++) {
    const line = chestLineup(own(ids), seeded(seed));
    assert.equal(line[4], LEGENDARY_WARRIORS[2]);
    assert.ok(line.slice(0, 4).every((id) => id !== LEGENDARY_WARRIORS[2]));
  }
});

test('never returns a hero outside the chest, even with only legendaries', () => {
  const ids = [LEGENDARY_WARRIORS[0], LEGENDARY_WARRIORS[1]];
  for (let seed = 1; seed < 30; seed++) {
    const line = chestLineup(own(ids), seeded(seed));
    assert.ok(line.every((id) => ids.includes(id)));
  }
});

test('an empty chest is a programming error', () => {
  assert.throws(() => chestLineup([]));
});
