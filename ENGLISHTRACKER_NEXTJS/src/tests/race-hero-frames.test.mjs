import test from 'node:test';
import assert from 'node:assert/strict';
import { FrameCache, loopFrame, seatedFrame } from '../lib/pvp/race-hero-frames.ts';

test('a minute of racing on straights and bends needs only a handful of hero paintings', () => {
  for (const [vehicle, most] of [['kart', 18], ['boat', 12], ['plane', 6]]) {
    const keys = new Set();
    for (let ms = 0; ms < 60_000; ms += 16) keys.add(seatedFrame(vehicle, ms / 1000, false, Math.sin(ms / 900), 0).key);
    assert.ok(keys.size <= most, `${vehicle}: ${keys.size}`);
  }
});

test('the loop is seamless: one whole cycle later is the same painting', () => {
  // Kart: the head sways at 0.3 Hz; boat rows at 0.7 Hz; plane at 0.55 Hz.
  for (const [vehicle, hz] of [['kart', 0.3], ['boat', 0.7], ['plane', 0.55]]) {
    assert.equal(seatedFrame(vehicle, 0.01, false, 0, 0).key, seatedFrame(vehicle, 0.01 + 1 / hz, false, 0, 0).key);
  }
});

test('the pose painted is the one the key names, whatever moment asked for it', () => {
  const a = seatedFrame('boat', 0.01, false, 0.9, 0);
  const b = seatedFrame('boat', 0.05, false, 1, 0);
  assert.deepEqual(a, b);
});

test('a crash, a turned wheel and a spin each get their own painting', () => {
  const plain = seatedFrame('kart', 0, false, 0, 0).key;
  assert.notEqual(seatedFrame('kart', 0, true, 0, 0).key, plain);
  assert.notEqual(seatedFrame('kart', 0, false, 1, 0).key, plain);
  assert.notEqual(seatedFrame('kart', 0, false, 0, Math.PI).key, plain);
});

test('a rival, seen small and far, needs only a few paintings and ignores the wheel', () => {
  const keys = new Set();
  for (let ms = 0; ms < 60_000; ms += 16) keys.add(seatedFrame('kart', ms / 1000, false, Math.sin(ms / 900), 0, true).key);
  assert.ok(keys.size <= 3, String(keys.size));
});

test('a repeating dance is painted once round and then only replayed', () => {
  const keys = new Set();
  for (let ms = 0; ms < 60_000; ms += 16) keys.add(loopFrame(ms / 1000, 4, 16).slot);
  assert.equal(keys.size, 16);
  assert.deepEqual(loopFrame(0.1, 4, 16), loopFrame(4.1, 4, 16));
  assert.equal(loopFrame(1.1, 4, 16).time, 1);
});

test('spinning round needs at most eight paintings, and a full turn is facing forward again', () => {
  const keys = new Set();
  for (let a = 0; a < Math.PI * 4; a += 0.05) keys.add(seatedFrame('kart', a, false, a % 1, a).key);
  keys.delete(seatedFrame('kart', 0, false, 0, 0).key);
  assert.ok(keys.size <= 18 + 8, String(keys.size));
  assert.equal(seatedFrame('kart', 0, false, 0, Math.PI * 2).key, seatedFrame('kart', 0, false, 0, 0).key);
});

test('the cache drops the painting unused for longest and hands it back to be freed', () => {
  const dropped = [];
  const c = new FrameCache(2, (v) => dropped.push(v));
  c.set('a', 1);
  c.set('b', 2);
  assert.equal(c.get('a'), 1);
  c.set('c', 3);
  assert.deepEqual(dropped, [2]);
  assert.equal(c.get('b'), undefined);
  c.clear();
  assert.deepEqual(dropped, [2, 1, 3]);
});
