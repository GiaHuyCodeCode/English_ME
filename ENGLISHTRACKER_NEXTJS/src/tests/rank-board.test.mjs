import assert from 'node:assert/strict';
import test from 'node:test';
import { rankBoard } from '../lib/pvp/rank-board.ts';

const players = ['a', 'b', 'c', 'd', 'e'].map((id) => ({ id, name: id.toUpperCase() }));

test('rows are sorted by score and carry their rank', () => {
  const rows = rankBoard(players, { a: 10, b: 50, c: 30, d: 0, e: 0 }, 'a');
  assert.deepEqual(rows.map((r) => [r.id, r.rank]), [['b', 1], ['c', 2], ['a', 3]]);
});

test('equal scores keep the joining order so rows do not flicker', () => {
  const rows = rankBoard(players, { a: 10, b: 10, c: 10, d: 10, e: 10 }, 'a');
  assert.deepEqual(rows.map((r) => r.id), ['a', 'b', 'c']);
});

test('the viewer is always listed, with their real rank, when outside the top rows', () => {
  const rows = rankBoard(players, { a: 1, b: 50, c: 40, d: 30, e: 20 }, 'a');
  assert.deepEqual(rows.map((r) => [r.id, r.rank, r.self]), [['b', 1, false], ['c', 2, false], ['d', 3, false], ['a', 5, true]]);
});

test('a missing score counts as zero and fewer players than the limit are all shown', () => {
  const rows = rankBoard(players.slice(0, 2), {}, 'b');
  assert.deepEqual(rows.map((r) => [r.id, r.score]), [['a', 0], ['b', 0]]);
});
