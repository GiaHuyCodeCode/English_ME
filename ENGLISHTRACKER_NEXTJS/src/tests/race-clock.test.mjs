import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createBattleClock,
  getEffectiveElapsedMs,
  holdBattleClock,
  releaseBattleClock,
} from '../components/exercises/vocabulary-blocks/combat-engine.ts';

const none = new Set();

test('the clock keeps running until something holds it', () => {
  const clock = createBattleClock(0);
  assert.equal(getEffectiveElapsedMs(clock, 1500), 1500);
});

test('a hold stops the clock and the release lets it run again without the paused time', () => {
  let { state, holds } = holdBattleClock(createBattleClock(0), none, 'answer', 1000);
  assert.equal(getEffectiveElapsedMs(state, 2500), 1000);
  ({ state, holds } = releaseBattleClock(state, holds, 'answer', 2000));
  assert.equal(state.totalPausedMs, 1000);
  assert.equal(getEffectiveElapsedMs(state, 2600), 1600);
  assert.equal(holds.size, 0);
});

test('two holds overlap: the clock waits for the last one', () => {
  let { state, holds } = holdBattleClock(createBattleClock(0), none, 'answer', 1000);
  ({ state, holds } = holdBattleClock(state, holds, 'stageClear', 1100));
  ({ state, holds } = releaseBattleClock(state, holds, 'stageClear', 1500));
  assert.equal(getEffectiveElapsedMs(state, 1900), 1000);
  ({ state, holds } = releaseBattleClock(state, holds, 'answer', 2000));
  assert.equal(state.totalPausedMs, 1000);
  assert.equal(getEffectiveElapsedMs(state, 2000), 1000);
});

test('releasing a reason that holds nothing changes nothing', () => {
  const clock = createBattleClock(0);
  const out = releaseBattleClock(clock, none, 'cutaway', 500);
  assert.equal(out.state, clock);
  assert.equal(out.holds, none);
});

test('holding the same reason twice is one hold', () => {
  let { state, holds } = holdBattleClock(createBattleClock(0), none, 'answer', 1000);
  ({ state, holds } = holdBattleClock(state, holds, 'answer', 1200));
  ({ state, holds } = releaseBattleClock(state, holds, 'answer', 2000));
  assert.equal(state.totalPausedMs, 1000);
});
