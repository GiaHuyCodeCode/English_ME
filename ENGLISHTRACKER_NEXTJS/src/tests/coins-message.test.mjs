import assert from 'node:assert/strict';
import test from 'node:test';
import { coinsMessage } from '../lib/gacha/coins-message.ts';

test('a paid practice shows the coins and which attempt of the day it was', () => {
  const m = coinsMessage({ coins: 12, attemptNo: 1 }, 0);
  assert.equal(m.title, '+12 coin');
  assert.match(m.detail, /1\/3/);
  assert.match(m.detail, /ít coin hơn/);
});
test('the last paid practice says the lesson stopped paying for today', () => {
  assert.match(coinsMessage({ coins: 4, attemptNo: 3 }, 0).detail, /hết lượt/);
});
test('an unpaid practice says +0 and why', () => {
  const m = coinsMessage({ coins: 0, attemptNo: 4, capped: true }, 0);
  assert.equal(m.title, '+0 coin');
  assert.match(m.detail, /không nhận thêm coin/);
});
test('without a server reward the wallet change is shown', () => {
  assert.equal(coinsMessage(null, 37).title, '+37 coin');
  assert.equal(coinsMessage(undefined, 0).title, 'Coin của bài này đã được tính');
});
