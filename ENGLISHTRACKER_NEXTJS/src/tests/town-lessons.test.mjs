import test from 'node:test';
import assert from 'node:assert/strict';
import { townLessons } from '../lib/town/lessons.ts';

const a = (id, type, scene) => ({ id, type, passage: scene ? JSON.stringify({ schemaVersion: 2, scene }) : undefined });

test('listening and speaking lessons with a scene, undone first', () => {
  const t = townLessons(
    [a('1', 'dictation', 'restaurant'), a('2', 'shadowing', 'restaurant'), a('3', 'dictation'), a('4', 'vocabulary', 'office'), a('5', 'shadowing', 'office')],
    new Set(['1']),
  );
  assert.deepEqual(t.restaurant.map((l) => [l.assignment.id, l.done]), [['2', false], ['1', true]]);
  assert.deepEqual(t.office.map((l) => l.assignment.id), ['5']);
});
