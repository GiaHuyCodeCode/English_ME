import test from 'node:test';
import assert from 'node:assert/strict';
import { sceneBudget } from '../lib/pvp/race-budget.ts';

test('the low tier is strictly cheaper than the high one', () => {
  const hi = sceneBudget('high');
  const lo = sceneBudget('low');
  assert.ok(lo.dpr < hi.dpr && lo.propScale < hi.propScale && lo.maxPerKind < hi.maxPerKind);
  assert.equal(lo.weather, false);
  assert.equal(hi.weather, true);
  assert.ok(lo.dpr >= 1 && hi.dpr <= 1.5);
});
