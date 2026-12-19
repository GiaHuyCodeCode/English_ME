import assert from 'node:assert/strict';
import test from 'node:test';
import { queueStep } from '../lib/pvp/queue.ts';

test('a match sends the player to the room', () => {
  assert.equal(queueStep({ status: 'MATCHED', room: { code: 'K7QX' } }), 'enter');
});
test('waiting keeps polling and a missing reply is retried', () => {
  assert.equal(queueStep({ status: 'WAITING' }), 'wait');
  assert.equal(queueStep(null), 'wait');
});
test('an idle queue (timed out or cancelled elsewhere) stops the search', () => {
  assert.equal(queueStep({ status: 'IDLE' }), 'stop');
});
test('a match without a room code is not trusted', () => {
  assert.equal(queueStep({ status: 'MATCHED', room: {} }), 'stop');
});
