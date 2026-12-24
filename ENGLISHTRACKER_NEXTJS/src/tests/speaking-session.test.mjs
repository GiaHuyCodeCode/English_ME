import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { addTry, createMic, speakingKey } from '../lib/speaking-session.ts';

function fakeStream() {
  const track = { stopped: false, stop() { this.stopped = true; } };
  return { track, getTracks: () => [track] };
}

test('leaving while the permission question is open releases the microphone', async () => {
  let allow;
  const stream = fakeStream();
  const mic = createMic(() => new Promise((r) => { allow = r; }));
  const opening = mic.open();
  mic.close();
  allow(stream);
  assert.equal(await opening, null);
  assert.equal(stream.track.stopped, true);
});

test('only the latest of two pending questions keeps its stream', async () => {
  const allow = [];
  const mic = createMic(() => new Promise((r) => { allow.push(r); }));
  const [a, b] = [fakeStream(), fakeStream()];
  const first = mic.open();
  const second = mic.open();
  allow[1](b);
  allow[0](a);
  assert.equal(await first, null);
  assert.equal(await second, b);
  assert.deepEqual([a.track.stopped, b.track.stopped], [true, false]);
  mic.close();
  assert.equal(b.track.stopped, true);
});

test('a refused microphone still reports its error', async () => {
  await assert.rejects(createMic(() => Promise.reject(new Error('denied'))).open(), /denied/);
});

test('the best try is kept while the last one is still shown', () => {
  const good = { recognized: 'hello', accuracy: 100 };
  const silent = { recognized: '', accuracy: 0 };
  const better = { recognized: 'hello you', accuracy: 60 };
  assert.deepEqual(addTry(addTry(undefined, good), silent), { best: good, last: silent, count: 2 });
  assert.deepEqual(addTry(addTry(undefined, silent), better), { best: better, last: better, count: 2 });
});

test('Ctrl never plays the sample, and nothing changes the sentence, while recording', () => {
  assert.equal(speakingKey('Control', { recording: false }), 'sample');
  assert.equal(speakingKey('Control', { recording: true }), null);
  assert.equal(speakingKey('Control', { recording: false, repeat: true }), null);
  for (const key of ['ArrowLeft', 'ArrowRight', 'Enter']) assert.equal(speakingKey(key, { recording: true }), null);
  assert.equal(speakingKey(' ', { recording: true }), 'record');
});

test('Enter and Space on a button only press that button', () => {
  assert.equal(speakingKey('Enter', { recording: false, tag: 'BUTTON' }), null);
  assert.equal(speakingKey(' ', { recording: false, tag: 'BUTTON' }), null);
  assert.equal(speakingKey('ArrowRight', { recording: false, tag: 'BUTTON' }), 'next');
  assert.equal(speakingKey('ArrowRight', { recording: false, tag: 'SELECT' }), null);
  assert.equal(speakingKey('Enter', { recording: false, tag: 'BODY' }), 'next');
});

// No DOM in these tests: this only guards that the page keeps the attempt and offers to send it again.
test('a failed save keeps the attempt and offers to save it again', () => {
  const page = readFileSync(new URL('../app/student/shadowing/[id]/page.tsx', import.meta.url), 'utf8');
  assert.match(page, /setUnsaved\(attempt\)/);
  assert.match(page, /onClick=\{\(\) => void save\(unsaved\)\}/);
  assert.match(page, /Lưu lại/);
});
