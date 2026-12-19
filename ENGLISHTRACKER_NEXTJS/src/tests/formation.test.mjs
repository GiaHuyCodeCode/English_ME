import assert from 'node:assert/strict';
import test from 'node:test';
import { formationSlots } from '../lib/pvp/formation.ts';

const by = (slots) => Object.fromEntries(slots.map((s) => [s.rank, s]));

test('one player stands at the apex in the middle', () => {
  assert.deepEqual(formationSlots(1), [{ rank: 1, dx: 0, depth: 0 }]);
});

test('an odd count puts rank 1 exactly in the middle and splits the rest left and right', () => {
  const s = by(formationSlots(5));
  assert.equal(s[1].dx, 0);
  assert.equal(s[1].depth, 0);
  assert.ok(s[2].dx > 0 && s[3].dx < 0 || s[2].dx < 0 && s[3].dx > 0);
  assert.equal(s[2].depth, 1);
  assert.equal(s[3].depth, 1);
  assert.equal(s[4].depth, 2);
  assert.equal(s[5].depth, 2);
});

test('an even count shares the apex between ranks 1 and 2 and is symmetric', () => {
  for (const n of [2, 4, 6]) {
    const dx = formationSlots(n).map((x) => x.dx).sort((a, b) => a - b);
    assert.deepEqual(dx, dx.map((v) => -v).reverse(), `n=${n}`);
  }
  const s = by(formationSlots(4));
  assert.equal(s[1].depth, 0);
  assert.equal(s[2].depth, 0);
  assert.equal(s[1].dx, -0.5);
  assert.equal(s[2].dx, 0.5);
});

test('odd ranks stand on the left arm and even ranks on the right', () => {
  const s = by(formationSlots(6));
  for (const r of [1, 3, 5]) assert.ok(s[r].dx < 0, `rank ${r}`);
  for (const r of [2, 4, 6]) assert.ok(s[r].dx > 0, `rank ${r}`);
});

test('no two heroes share a spot, for any count', () => {
  for (let n = 1; n <= 6; n++) {
    const keys = formationSlots(n).map((s) => `${s.dx}/${s.depth}`);
    assert.equal(new Set(keys).size, n, `n=${n}`);
  }
});
