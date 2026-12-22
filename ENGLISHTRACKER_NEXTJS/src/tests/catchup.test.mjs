import assert from 'node:assert/strict';
import test from 'node:test';
import { orderTodo, catchupHeadline, catchupLabel } from '../lib/catchup.ts';

const toDate = (iso) => iso.slice(0, 10);
const lesson = (id, day) => ({ id, createdAt: `2026-12-${day}T05:00:00.000Z` });

test('todo order is today first, then catch-up (oldest first), then the rest as they came', () => {
  const todo = [lesson('recent', '16'), lesson('today', '18'), lesson('cu-new', '03'), lesson('cu-old', '01'), lesson('mid', '10')];
  const out = orderTodo(todo, new Set(['cu-old', 'cu-new']), '2026-12-18', toDate).map((a) => a.id);
  assert.deepEqual(out, ['today', 'cu-old', 'cu-new', 'recent', 'mid']);
});

test('with no catch-up the order is today first and the rest unchanged', () => {
  const todo = [lesson('b', '16'), lesson('today', '18'), lesson('a', '10')];
  assert.deepEqual(orderTodo(todo, new Set(), '2026-12-18', toDate).map((a) => a.id), ['today', 'b', 'a']);
});

test('the headline is hidden at zero and names the count otherwise', () => {
  assert.equal(catchupHeadline(0), null);
  assert.equal(catchupHeadline(4), 'Còn 4 bài nữa là em theo kịp lớp');
});

test('the badge names the original lesson day as DD/MM', () => {
  assert.equal(catchupLabel('2026-11-05'), 'Bài bù · bài ngày 05/11');
});

test('isLessonOwed: personal mode skips lessons given before the student joined, unless handed as catch-up', async () => {
  const { isLessonOwed } = await import('../lib/catchup.ts');
  const day = (iso) => iso.slice(0, 10);
  const joinedAt = '2026-12-20T08:00:00Z';
  const old = { id: 'a', createdAt: '2026-12-10T08:00:00Z' };
  const fresh = { id: 'b', createdAt: '2026-12-20T09:00:00Z' };
  assert.equal(isLessonOwed(old, { personal: true, joinedAt }, day), false);
  assert.equal(isLessonOwed(fresh, { personal: true, joinedAt }, day), true);
  assert.equal(isLessonOwed(old, { personal: true, joinedAt, catchupIds: new Set(['a']) }, day), true);
  assert.equal(isLessonOwed(old, { personal: false, joinedAt }, day), true);
});

test('isLessonOwed: class mode, missing dates and same-day lessons are always owed', async () => {
  const { isLessonOwed } = await import('../lib/catchup.ts');
  const day = (iso) => iso.slice(0, 10);
  const lesson = { id: 'x', createdAt: '2026-12-20T01:00:00Z' };
  assert.equal(isLessonOwed(lesson, { personal: true, joinedAt: '2026-12-20T20:00:00Z' }, day), true, 'same day as joining');
  assert.equal(isLessonOwed({ id: 'y' }, { personal: true, joinedAt: '2026-12-20T00:00:00Z' }, day), true, 'no creation date');
  assert.equal(isLessonOwed(lesson, { personal: true }, day), true, 'no join date');
  assert.equal(isLessonOwed(lesson, { personal: false, joinedAt: '2026-12-25T00:00:00Z' }, day), true, 'class mode');
});
