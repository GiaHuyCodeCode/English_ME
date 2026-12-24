import test from 'node:test';
import assert from 'node:assert/strict';
import { isExchangePlaying, nearestSlot, setExchangePlaying, standIn, ultiWarmJobs } from '../lib/hero-3d/prebake.ts';

const near = () => 'near';

test('at rest a missing pose is simply painted', () => {
  setExchangePlaying(false);
  assert.equal(standIn(near), undefined);
});

test('an exchange never paints a pose that has a stand-in, however long it lasts', () => {
  setExchangePlaying(true);
  assert.ok(isExchangePlaying());
  assert.equal(standIn(near), 'near');
  // Nothing painted at all yet: there is no choice.
  assert.equal(standIn(() => undefined), undefined);
  setExchangePlaying(false);
  assert.equal(standIn(near), undefined);
});

test('a hero that has just evolved has a stand-in for every ultimate pose after a short warm-up', () => {
  const moves = ['rushJab', 'roundKick', 'slashFlat', 'uppercut', 'thrust', 'diveSlam', 'finisher'];
  const jobs = ultiWarmJobs(moves);
  const kindOf = (j) => [j.pose, j.move, j.glow, j.alt, Boolean(j.air)].join(':');
  const wanted = new Set(jobs.filter((j) => j.glow).map(kindOf));
  const early = new Set(jobs.slice(0, 20).map(kindOf));
  for (const kind of wanted) assert.ok(early.has(kind), `${kind} has no frame early on`);
  // The order changes, nothing is dropped or painted twice.
  assert.equal(new Set(jobs.map((j) => `${kindOf(j)}:${j.slot}`)).size, jobs.length);
});

test('the stand-in is the closest slot, the one before it first', () => {
  const known = new Map([[1, 'a'], [5, 'b'], [6, 'c']]);
  const find = (slot) => known.get(slot);
  assert.equal(nearestSlot(3, 12, find), 'a');
  assert.equal(nearestSlot(4, 12, find), 'b');
  assert.equal(nearestSlot(20, 5, find), undefined);
});
