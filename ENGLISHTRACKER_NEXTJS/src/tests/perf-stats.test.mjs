import assert from 'node:assert/strict';
import test from 'node:test';
import { createFrameStats } from '../components/exercises/vocabulary-blocks/perf-stats.ts';

test('no frames yet: every number is zero', () => {
  assert.deepEqual(createFrameStats().summary(), { frames: 0, p50: 0, p95: 0, max: 0, over33: 0, longTasks: 0 });
});

test('percentiles, slow frames and long tasks', () => {
  const stats = createFrameStats();
  for (let i = 0; i < 95; i++) stats.push(16);
  for (let i = 0; i < 5; i++) stats.push(50);
  stats.longTask();
  assert.deepEqual(stats.summary(), { frames: 100, p50: 16, p95: 16, max: 50, over33: 5, longTasks: 1 });
  stats.push(50);
  assert.equal(stats.summary().p95, 50);
  stats.reset();
  assert.equal(stats.summary().frames, 0);
});

test('only the latest frames are kept', () => {
  const stats = createFrameStats(10);
  for (let i = 0; i < 10; i++) stats.push(100);
  for (let i = 0; i < 10; i++) stats.push(16);
  assert.deepEqual(stats.summary(), { frames: 10, p50: 16, p95: 16, max: 16, over33: 0, longTasks: 0 });
});
