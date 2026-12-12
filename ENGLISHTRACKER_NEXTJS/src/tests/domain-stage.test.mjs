import assert from 'node:assert/strict';
import test from 'node:test';
import { DOMAIN_FROM, DOMAIN_TO, SCHOOL_MOTIF, drawDomain, mix } from '../components/exercises/vocabulary-blocks/domain-stage.ts';
import { SCHOOLS } from '../components/exercises/vocabulary-blocks/hero-schools.ts';

const view = { width: 360, height: 180, bx: 280, by: 110, floorY: 156, hx: 90, scale: 2, dark: '#111122', main: '#22cc88', seed: 5 };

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

test('every fighting school has a domain look', () => {
  for (const id of Object.keys(SCHOOLS)) assert.ok(SCHOOL_MOTIF[id], id);
  assert.equal(Object.keys(SCHOOL_MOTIF).length, Object.keys(SCHOOLS).length);
});

test('each motif paints with finite coordinates while the domain stands, and nothing outside it', () => {
  for (const motif of new Set(Object.values(SCHOOL_MOTIF))) {
    const { ctx, calls } = recorder();
    for (let u = DOMAIN_FROM + 0.005; u < DOMAIN_TO; u += 0.01) drawDomain(ctx, motif, u, view);
    assert.ok(calls.includes('fillRect'), `${motif} paints`);
    const idle = recorder();
    drawDomain(idle.ctx, motif, 0, view);
    drawDomain(idle.ctx, motif, DOMAIN_FROM, view);
    drawDomain(idle.ctx, motif, DOMAIN_TO, view);
    drawDomain(idle.ctx, motif, 1, view);
    assert.deepEqual(idle.calls, [], `${motif} is quiet outside the domain`);
  }
});

test('the domain draws a few dozen calls a frame at most (phones)', () => {
  for (const motif of new Set(Object.values(SCHOOL_MOTIF))) {
    const { ctx, calls } = recorder();
    drawDomain(ctx, motif, 0.5, view);
    assert.ok(calls.length < 140, `${motif}: ${calls.length}`);
  }
});

test('mix blends two colours and leaves odd input alone', () => {
  assert.equal(mix('#000000', '#ffffff', 0.5), '#808080');
  assert.equal(mix('#102030', '#ffffff', 0), '#102030');
  assert.equal(mix('red', '#ffffff', 0.5), 'red');
});
