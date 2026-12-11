import assert from 'node:assert/strict';
import test from 'node:test';
import { band, drawUltiStage } from '../components/exercises/vocabulary-blocks/ulti-stage.ts';

const view = { width: 360, height: 180, bx: 280, by: 110, floorY: 156, hx: 90, scale: 2, dark: '#111111', main: '#22cc88', seed: 5 };

function recorder() {
  const calls = [];
  const ctx = new Proxy({}, {
    get: (_, name) => (...args) => {
      calls.push(name);
      for (const value of args) if (typeof value === 'number') assert.ok(Number.isFinite(value), `${String(name)} ${value}`);
    },
    set: () => true,
  });
  return { ctx, calls };
}

test('band ramps in and out and is silent outside its window', () => {
  assert.equal(band(0.1, 0.2, 0.8), 0);
  assert.equal(band(0.5, 0.2, 0.8), 1);
  assert.equal(band(0.9, 0.2, 0.8), 0);
  assert.ok(band(0.23, 0.2, 0.8) > 0 && band(0.23, 0.2, 0.8) < 1);
});

test('all twelve stagings draw something with finite coordinates, and nothing before or after the ultimate', () => {
  for (let k = 1; k <= 12; k++) {
    const { ctx, calls } = recorder();
    for (let u = 0.01; u < 1; u += 0.01) drawUltiStage(ctx, `K${k}`, u, view);
    assert.ok(calls.some((name) => name === 'fillRect' || name === 'stroke' || name === 'fill'), `K${k} draws`);
    const idle = recorder();
    drawUltiStage(idle.ctx, `K${k}`, 0, view);
    drawUltiStage(idle.ctx, `K${k}`, 1, view);
    assert.deepEqual(idle.calls, [], `K${k} is quiet outside the ultimate`);
  }
});
