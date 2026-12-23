import test from 'node:test';
import assert from 'node:assert/strict';
import { LIVE_PAINT_GAP_MS, OPENING_MS, isExchangePlaying, nearestSlot, setExchangePlaying, standIn } from '../lib/hero-3d/prebake.ts';

const near = () => 'near';

test('at rest a missing pose is simply painted', () => {
  setExchangePlaying(false, 0);
  assert.equal(standIn(10, near), undefined);
});

test('an exchange opens without painting anything that has a stand-in, then paints one pose at a time', () => {
  setExchangePlaying(true, 1000);
  assert.ok(isExchangePlaying());
  for (let t = 1000; t < 1000 + OPENING_MS; t += 16) assert.equal(standIn(t, near), 'near');
  let painted = 0;
  const from = 1000 + OPENING_MS;
  for (let t = from; t < from + 1400; t += 16) if (!standIn(t, near)) painted++;
  assert.ok(painted >= 5 && painted <= Math.ceil(1400 / LIVE_PAINT_GAP_MS), String(painted));
  // Nothing painted at all yet: there is no choice.
  setExchangePlaying(false, 5000);
  setExchangePlaying(true, 6000);
  assert.equal(standIn(6000, () => undefined), undefined);
  setExchangePlaying(false, 9000);
});

test('a re-run in the middle of an exchange does not start its opening again', () => {
  setExchangePlaying(true, 0);
  setExchangePlaying(true, 5000);
  assert.equal(standIn(5000, near), undefined);
  setExchangePlaying(false, 6000);
});

test('the stand-in is the closest slot, the one before it first', () => {
  const known = new Map([[1, 'a'], [5, 'b'], [6, 'c']]);
  const find = (slot) => known.get(slot);
  assert.equal(nearestSlot(3, 12, find), 'a');
  assert.equal(nearestSlot(4, 12, find), 'b');
  assert.equal(nearestSlot(20, 5, find), undefined);
});
