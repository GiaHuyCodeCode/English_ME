import test from 'node:test';
import assert from 'node:assert/strict';
import { dueText, groupMissions, nextMission } from '../lib/mission-groups.ts';
import { isWordDue, reviewMinutes } from '../lib/memory-stages.ts';
import { messageFor } from '../lib/pvp/error-text.ts';
import { BffRequestError } from '../lib/api-client.ts';

const now = new Date(2026, 11, 23, 10);
const on = (d) => new Date(2026, 11, d, 23).toISOString();
const a = (id, day, extra = {}) => ({ id, title: id, type: 'vocabulary', dueDate: day ? on(day) : undefined, ...extra });
const todo = [a('open'), a('later', 31), a('week', 28), a('soon', 25), a('today', 23), a('late', 20), a('sr', null, { type: 'repetition' })];

test('missions are grouped by deadline, nearest first', () => {
  assert.deepEqual(groupMissions(todo, now).map((g) => [g.id, g.items.map((x) => x.id)]), [
    ['overdue', ['late']], ['today', ['sr', 'today']], ['week', ['soon', 'week']], ['later', ['later']], ['open', ['open']],
  ]);
  assert.deepEqual(groupMissions([], now), []);
});

test('the next mission is a started one, then a catch-up one, then the nearest deadline', () => {
  const none = new Set();
  assert.equal(nextMission(todo, new Set(['week']), new Set(['later']), now).id, 'week');
  assert.equal(nextMission(todo, none, new Set(['later']), now).id, 'later');
  assert.equal(nextMission(todo, none, none, now).id, 'late');
  assert.equal(nextMission([], none, none, now), null);
});

test('deadline text counts whole days', () => {
  assert.deepEqual(dueText(a('x', 20), now), { text: 'Trễ 3 ngày', late: true });
  assert.deepEqual(dueText(a('x', 23), now), { text: 'Hôm nay', late: false });
  assert.deepEqual(dueText(a('x', 28), now), { text: 'Còn 5 ngày', late: false });
  assert.equal(dueText(a('x'), now), null);
});

test('a word is due only when learned, reviewed, and its day has come', () => {
  const word = { stage: 2, lastReviewed: on(20), nextReviewDate: on(23) };
  assert.equal(isWordDue(word, '2026-12-23'), true);
  assert.equal(isWordDue(word, '2026-12-22'), false);
  assert.equal(isWordDue({ ...word, stage: 0 }, '2026-12-23'), false);
  assert.equal(isWordDue({ ...word, lastReviewed: '' }, '2026-12-23'), false);
  assert.equal(isWordDue(undefined), false);
  assert.equal(reviewMinutes(8), 3);
});

test('players never read a raw HTTP code', () => {
  assert.doesNotMatch(messageFor(new BffRequestError('HTTP 404', 404)), /HTTP|404/);
  assert.doesNotMatch(messageFor(new BffRequestError('Internal Server Error', 500)), /Server Error/);
  assert.equal(messageFor(new BffRequestError('x', 409, 'ROOM_FULL')), 'Phòng đã đủ người.');
  assert.equal(messageFor(new BffRequestError('Phòng đang bảo trì.', 409)), 'Phòng đang bảo trì.');
});
