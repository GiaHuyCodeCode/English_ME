import assert from 'node:assert/strict';
import test from 'node:test';
import { bagPrice, weeklyPrice } from '../lib/gacha/prices.ts';
import { nextStarTarget, starForMp } from '../lib/gacha/mastery.ts';

test('bag prices follow the pool-size table', () => {
  assert.deepEqual(['THUONG', 'KHAM_PHA', 'NANG_SAO'].map((k) => bagPrice(k, 10)), [400, 560, 440]);
  assert.deepEqual(['THUONG', 'KHAM_PHA', 'NANG_SAO'].map((k) => bagPrice(k, 4)), [440, 620, 480]);
  assert.deepEqual(['THUONG', 'KHAM_PHA', 'NANG_SAO'].map((k) => bagPrice(k, 2)), [500, 700, 550]);
  assert.equal(bagPrice('THUONG', 5), 400);
  assert.equal(bagPrice('THUONG', 3), 440);
  assert.equal(bagPrice('THUONG', 1), 500);
});

test('weekly school discount is floor(price*0.9/10)*10', () => {
  const pairs = [[400, 360], [440, 390], [500, 450], [560, 500], [620, 550], [700, 630], [480, 430], [550, 490]];
  for (const [from, to] of pairs) assert.equal(weeklyPrice(from), to);
});

test('stars follow Mastery points', () => {
  assert.deepEqual([0, 99, 100, 399, 400, 999, 1000, 5000].map(starForMp), [1, 1, 2, 2, 3, 3, 4, 4]);
  assert.deepEqual(nextStarTarget(1, 30), { target: 100, remaining: 70, ratio: 0.3 });
  assert.equal(nextStarTarget(4, 1200), null);
});
