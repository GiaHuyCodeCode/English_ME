import assert from 'node:assert/strict';
import test from 'node:test';
import { detectOvertakes, gapToNearest, isNearMiss } from '../lib/pvp/race-fx.ts';

test('a near miss is a right word typed with a quarter of the window or less left', () => {
  assert.equal(isNearMiss(6750, 9000), true);
  assert.equal(isNearMiss(6749, 9000), false);
  assert.equal(isNearMiss(9000, 9000), true);
  assert.equal(isNearMiss(9001, 9000), false);
  assert.equal(isNearMiss(-1, 9000), false);
  assert.equal(isNearMiss(100, 0), false);
});

test('overtakes are strict changes of order between two readings', () => {
  const r = detectOvertakes({ me: 100, a: 120, b: 80 }, { me: 150, a: 140, b: 160 }, 'me');
  assert.deepEqual(r, { passed: ['a'], passedBy: ['b'] });
});

test('ties, missing ids and a missing self change nothing', () => {
  assert.deepEqual(detectOvertakes({ me: 100, a: 100 }, { me: 120, a: 100 }, 'me'), { passed: [], passedBy: [] });
  assert.deepEqual(detectOvertakes({ me: 100, a: 120 }, { me: 130 }, 'me'), { passed: [], passedBy: [] });
  assert.deepEqual(detectOvertakes({ a: 1, b: 2 }, { a: 2, b: 1 }, 'me'), { passed: [], passedBy: [] });
  assert.deepEqual(detectOvertakes({ me: 5, a: 1 }, { me: 6, a: 2 }, 'me'), { passed: [], passedBy: [] });
});

test('the nearest racer is found by distance in either direction and a solo racer has none', () => {
  assert.deepEqual(gapToNearest({ me: 500, a: 480.4, b: 700 }, 'me'), { id: 'a', meters: 20 });
  assert.deepEqual(gapToNearest({ me: 500, a: 400, b: 512 }, 'me'), { id: 'b', meters: 12 });
  assert.equal(gapToNearest({ me: 500 }, 'me'), null);
  assert.equal(gapToNearest({ a: 5, b: 9 }, 'me'), null);
});
