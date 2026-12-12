import assert from 'node:assert/strict';
import test from 'node:test';
import { createFrameGate } from '../components/exercises/vocabulary-blocks/frame-gate.ts';

test('one frame in flight: a second is refused until the worker answers', () => {
  const gate = createFrameGate();
  assert.equal(gate.tryStart(0), true);
  assert.equal(gate.tryStart(16), false);
  assert.equal(gate.tryStart(33), false);
  gate.done();
  assert.equal(gate.tryStart(34), true);
});

test('a slow worker is waited for; only one that stops answering for seconds counts as hung', () => {
  const gate = createFrameGate();
  assert.equal(gate.tryStart(0), true);
  // The heaviest frame of an ultimate on a phone can take hundreds of ms: that is slow, not dead.
  assert.equal(gate.isStale(600), false);
  assert.equal(gate.tryStart(600), false);
  assert.equal(gate.isStale(2000), true);
  gate.done();
  assert.equal(gate.tryStart(2001), true);
});

test('the pixel client does not open the gate on reset (a frame sent over a busy worker queues behind it)', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../components/exercises/vocabulary-blocks/pixel-fx-client.ts', import.meta.url), 'utf8');
  const reset = src.slice(src.indexOf('reset() {'), src.indexOf('warm(names)'));
  assert.ok(!/gate\.done\(\)/.test(reset), 'reset() must leave the frame gate alone');
});

test('a hung worker turns the pixel effects off; their painting never moves onto the main thread mid-fight', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../components/exercises/vocabulary-blocks/pixel-fx-client.ts', import.meta.url), 'utf8');
  assert.match(src, /if \(gate\.isStale\(now\)\) retire\(\)/);
  assert.ok(!/isStale\(now\)\) goLocal/.test(src), 'a slow worker must not hand its painting to the main thread');
});

test('the ultimate hands over to the next word two frames after the scene settles, not in the settle frame', async () => {
  const { readFileSync } = await import('node:fs');
  const src = readFileSync(new URL('../components/exercises/vocabulary-blocks/VocabularyScene.tsx', import.meta.url), 'utf8');
  assert.match(src, /ULTI_HANDOVER_MS/);
  assert.ok(!/Math\.max\(after, 34\)/.test(src));
});
