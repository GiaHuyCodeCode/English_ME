import test from 'node:test';
import assert from 'node:assert/strict';
import { MOVE_FAMILY, moveFrame } from '../lib/sprite-sheet-loader.ts';
import { WARRIOR_KITS, EXCLUSIVE_MOVES } from '../components/exercises/vocabulary-blocks/combat-engine.ts';

test('every move in every hero kit has a drawn family', () => {
  const missing = new Set();
  for (const kit of Object.values(WARRIOR_KITS)) for (const t of kit.techniques) if (!MOVE_FAMILY[t.move]) missing.add(t.move);
  for (const m of EXCLUSIVE_MOVES) if (!MOVE_FAMILY[m]) missing.add(m);
  assert.deepEqual([...missing], []);
});
test('a beat winds back first, then strikes; flurries alternate', () => {
  assert.equal(moveFrame('slashDown', 0.05, 0).col, 0);
  assert.equal(moveFrame('slashDown', 0.6, 0).col, 1);
  assert.equal(moveFrame('slashDown', 0.6, 3).col, 1);
  assert.notEqual(moveFrame('rushJab', 0.6, 0).col, moveFrame('rushJab', 0.6, 1).col);
  assert.equal(moveFrame('notAMove', 0.5, 0), null);
  const rows = new Set(Object.values(MOVE_FAMILY).map((f) => moveFrame(Object.keys(MOVE_FAMILY).find((k) => MOVE_FAMILY[k] === f), 0.5, 0).row));
  assert.equal(rows.size, 10);
});
