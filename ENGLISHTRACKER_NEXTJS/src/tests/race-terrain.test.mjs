import test from 'node:test';
import assert from 'node:assert/strict';
import { terrainForCorner, cornerTransition, zoneFractions } from '../lib/pvp/race.ts';

test('the first straight is road and the terrain only ever moves forward', () => {
  assert.equal(terrainForCorner(0, 12), 0);
  let last = 0;
  for (let c = 0; c < 12; c++) { const t = terrainForCorner(c, 12); assert.ok(t >= last); last = t; }
  assert.equal(last, 2);
});

test('a bend changes the vehicle exactly when the next straight has another terrain', () => {
  const kinds = Array.from({ length: 12 }, (_, c) => cornerTransition(c, 12));
  assert.equal(kinds.filter((k) => k.changes).length, 2);
  for (const k of kinds.filter((x) => x.changes)) assert.equal(k.to, k.from + 1);
  assert.equal(cornerTransition(11, 12).changes, false);
});

test('zones add up to the whole track', () => {
  for (const n of [5, 6, 8, 17, 30]) {
    const [a, b, c] = zoneFractions(n);
    assert.ok(Math.abs(a + b + c - 1) < 1e-9, String(n));
    assert.ok(a > 0 && b > 0 && c > 0, String(n));
  }
});
