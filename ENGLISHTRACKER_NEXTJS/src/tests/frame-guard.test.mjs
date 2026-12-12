import assert from 'node:assert/strict';
import test from 'node:test';
import { createFrameGuard } from '../components/exercises/vocabulary-blocks/frame-guard.ts';

const feed = (guard, ...runs) => runs.forEach(([ms, n]) => { for (let i = 0; i < n; i++) guard.push(ms); });

test('a smooth exchange keeps cinematic', () => {
  const guard = createFrameGuard();
  feed(guard, [16, 60]);
  assert.equal(guard.endExchange(), 'ok');
});

test('four frames over 50 ms in one exchange demote', () => {
  const guard = createFrameGuard();
  feed(guard, [16, 56], [55, 4]);
  assert.equal(guard.endExchange(), 'demote');
});

test('three frames over 50 ms are tolerated', () => {
  const guard = createFrameGuard();
  feed(guard, [16, 57], [55, 3]);
  assert.equal(guard.endExchange(), 'ok');
});

test('a slow 95th percentile demotes even without long spikes', () => {
  const guard = createFrameGuard();
  feed(guard, [16, 50], [40, 10]);
  assert.equal(guard.endExchange(), 'demote');
});

test('a handful of frames is not evidence', () => {
  const guard = createFrameGuard();
  feed(guard, [80, 4]);
  assert.equal(guard.endExchange(), 'ok');
});

test('each exchange starts from a clean count', () => {
  const guard = createFrameGuard();
  feed(guard, [16, 56], [55, 4]);
  assert.equal(guard.endExchange(), 'demote');
  feed(guard, [16, 60]);
  assert.equal(guard.endExchange(), 'ok');
});

test('a frame that is not a finite positive number is ignored', () => {
  const guard = createFrameGuard();
  feed(guard, [16, 60]);
  guard.push(NaN); guard.push(-3); guard.push(Infinity);
  assert.equal(guard.endExchange(), 'ok');
});

test('thresholds can be tightened', () => {
  const guard = createFrameGuard({ p95MaxMs: 20, spikeMs: 50, spikesMax: 3 });
  feed(guard, [16, 50], [25, 10]);
  assert.equal(guard.endExchange(), 'demote');
});
