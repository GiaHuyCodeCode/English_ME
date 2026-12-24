import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { addTry, createMic, createRecording, speakingKey } from '../lib/speaking-session.ts';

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

function recordingSetup({ recorder = true, request } = {}) {
  const stream = fakeStream();
  const seen = { active: [], streams: [], timers: [], stops: 0, stream };
  const recording = createRecording({
    mic: createMic(request ?? (() => Promise.resolve(stream))),
    listen: (done) => { seen.hear = done; },
    stopListening: () => { seen.stops++; },
    record: () => (recorder ? { stop: async () => 'blob:voice' } : null),
    later: (fn) => { seen.timers.push(fn); return () => { seen.timers = seen.timers.filter((t) => t !== fn); }; },
    onActive: (on) => seen.active.push(on),
    onStream: (s) => seen.streams.push(s),
  });
  return { recording, seen };
}
const settle = () => new Promise((r) => { setTimeout(r); });

test('a recording gives the words and the sound, then lets the microphone go', async () => {
  const { recording, seen } = recordingSetup();
  const results = [];
  recording.start(8, (...r) => results.push(r));
  await settle();
  assert.equal(recording.isActive(), true);
  recording.stop();
  assert.deepEqual([recording.isActive(), seen.stops, seen.timers.length], [false, 1, 0]);
  seen.hear('hello');
  await settle();
  assert.deepEqual(results, [['hello', 'blob:voice']]);
  assert.equal(seen.stream.track.stopped, true);
  assert.deepEqual([seen.active.at(-1), seen.streams.at(-1)], [false, null]);
});

test('a recording stops by itself when the time is up', async () => {
  const { recording, seen } = recordingSetup();
  recording.start(8, () => {});
  await settle();
  seen.timers[0]();
  assert.deepEqual([recording.isActive(), seen.stops], [false, 1]);
});

test('without a recorder the microphone is let go as soon as the learner stops', async () => {
  const { recording, seen } = recordingSetup({ recorder: false });
  recording.start(8, () => {});
  await settle();
  recording.stop();
  assert.equal(seen.stream.track.stopped, true);
});

test('leaving during a recording releases the microphone and reports nothing', async () => {
  let allow;
  const { recording, seen } = recordingSetup({ request: () => new Promise((r) => { allow = r; }) });
  const results = [];
  recording.start(8, (...r) => results.push(r));
  recording.cancel();
  allow(seen.stream);
  seen.hear('late');
  await settle();
  assert.deepEqual([seen.stream.track.stopped, results, seen.timers], [true, [], []]);
});

test('a refused microphone still gives the words that were heard', async () => {
  const { recording, seen } = recordingSetup({ request: () => Promise.reject(new Error('denied')) });
  const results = [];
  recording.start(8, (...r) => results.push(r));
  await settle();
  seen.hear('hello');
  await settle();
  assert.deepEqual(results, [['hello', undefined]]);
});

// No DOM in these tests: this only guards that both speaking screens share one score and one microphone.
test('word cards and sentences use the same score and the same recorder', () => {
  for (const name of ['ShadowingBlock', 'SentenceShadowingBlock']) {
    const block = readFileSync(new URL(`../components/exercises/vocabulary-blocks/${name}.tsx`, import.meta.url), 'utf8');
    assert.match(block, /scoreSpeaking\(/);
    assert.match(block, /useSpeechRecorder\(/);
    assert.doesNotMatch(block, /getUserMedia|levenshtein/);
  }
});

test('practice never reaches the server on the speaking and dictation pages', () => {
  const read = (name) => readFileSync(new URL(`../app/student/${name}/[id]/page.tsx`, import.meta.url), 'utf8');
  assert.match(read('shadowing'), /if \(!isPractice && !\(await save\(/);
  const dictation = read('dictation');
  const [guard, post] = [dictation.indexOf('if (isPractice) {'), dictation.indexOf('await submitDictation(')];
  assert.ok(guard > 0 && guard < post);
  for (const page of [read('shadowing'), dictation]) assert.match(page, /isPractice=\{isPractice\}/);
});
