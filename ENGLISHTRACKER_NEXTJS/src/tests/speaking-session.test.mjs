import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { addTry, createMic, createRecording, createTalk, joinHeard, listenLong, speakingKey } from '../lib/speaking-session.ts';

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
  const seen = { active: [], streams: [], timers: [], stops: 0, dropped: [], stream };
  const recording = createRecording({
    mic: createMic(request ?? (() => Promise.resolve(stream))),
    listen: (done) => { seen.hear = done; },
    stopListening: () => { seen.stops++; },
    record: () => (recorder ? { stop: async () => 'blob:voice' } : null),
    later: (fn) => { seen.timers.push(fn); return () => { seen.timers = seen.timers.filter((t) => t !== fn); }; },
    onActive: (on) => seen.active.push(on),
    onStream: (s) => seen.streams.push(s),
    drop: (url) => seen.dropped.push(url),
  });
  return { recording, seen };
}
const settle = () => new Promise((r) => { setTimeout(r); });

test('leaving in the middle of a recording frees the sound', async () => {
  const { recording, seen } = recordingSetup();
  recording.start(8, () => assert.fail('nobody is there to hear it'));
  await settle();
  recording.cancel();
  await settle();
  assert.deepEqual(seen.dropped, ['blob:voice']);
});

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
    assert.match(block, /addTry\(/);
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

/** A browser recognizer that the test drives by hand. */
function fakeRecognizers() {
  const made = [];
  const timers = [];
  const make = () => {
    const r = { running: false, start() { r.running = true; }, stop() { r.stopped = true; }, abort() { r.aborted = true; } };
    made.push(r);
    return r;
  };
  const later = (fn, ms) => { const t = { fn, ms }; timers.push(t); return () => { t.off = true; }; };
  const runTimers = () => timers.splice(0).forEach((t) => { if (!t.off) t.fn(); });
  const say = (r, ...texts) => r.onresult({ results: texts.map((t) => Object.assign([{ transcript: t }], { isFinal: true })) });
  return { made, timers, make, later, runTimers, say };
}

test('a long answer keeps every piece when the browser stops itself after a silence', async () => {
  const env = fakeRecognizers();
  const talk = listenLong(env.make, env.later);
  env.say(env.made[0], 'My teacher', ' is kind.');
  env.made[0].onend();
  env.runTimers();
  assert.equal(env.made.length, 2);
  env.made[1].onerror({ error: 'no-speech' });
  env.made[1].onend();
  env.runTimers();
  env.say(env.made[2], 'She helps me');
  const text = talk.finish();
  assert.equal(env.made[2].stopped, true);
  env.say(env.made[2], 'She helps me a lot');
  env.made[2].onend();
  assert.equal(await text, 'My teacher is kind. She helps me a lot');
  env.runTimers();
  assert.equal(env.made.length, 3);
});

test('a phone that repeats the growing sentence does not write it several times', () => {
  assert.equal(joinHeard(['hello', 'hello how', 'Hello how are you', '', 'fine']), 'Hello how are you fine');
});

test('listening ends without the browser: refused, frozen, or silent between two pieces', async () => {
  const refused = fakeRecognizers();
  const a = listenLong(refused.make, refused.later);
  refused.made[0].onerror({ error: 'not-allowed' });
  refused.made[0].onend();
  refused.runTimers();
  assert.equal(refused.made.length, 1);
  assert.equal(await a.finish(), '');

  const frozen = fakeRecognizers();
  const b = listenLong(frozen.make, frozen.later);
  frozen.say(frozen.made[0], 'hello');
  const text = b.finish();
  frozen.runTimers();
  assert.equal(await text, 'hello');
  assert.equal(frozen.made[0].aborted, true);

  const between = fakeRecognizers();
  const c = listenLong(between.make, between.later);
  between.say(between.made[0], 'hi');
  between.made[0].onend();
  assert.equal(await c.finish(), 'hi');
  between.runTimers();
  assert.equal(between.made.length, 1);

  const left = fakeRecognizers();
  listenLong(left.make, left.later).cancel();
  assert.equal(left.made[0].aborted, true);
  assert.equal(left.made[0].onend, null);

  const throws = listenLong(() => ({ start() { throw new Error('x'); }, stop() {}, abort() {} }), left.later);
  assert.equal(await throws.finish(), '');
});

function talkSetup({ request, listens = true, records = true } = {}) {
  const stream = fakeStream();
  const seen = { stream, active: [], timers: [], clock: 1000, cancelled: 0, dropped: [] };
  const talk = createTalk({
    mic: createMic(request ?? (() => Promise.resolve(stream))),
    listen: () => (listens ? { finish: async () => 'I like her', cancel: () => { seen.cancelled++; } } : null),
    record: () => (records ? { stop: async () => 'blob:voice' } : null),
    later: (fn, ms) => { const t = { fn, ms }; seen.timers.push(t); return () => { t.off = true; }; },
    now: () => seen.clock,
    onStream: (s) => seen.active.push(Boolean(s)),
    drop: (url) => seen.dropped.push(url),
  });
  return { talk, seen };
}

test('a talk ends by itself at 120 s with the words, the voice and the time spoken', async () => {
  const { talk, seen } = talkSetup();
  const results = [];
  assert.equal(await talk.start(120, (r) => results.push(r)), true);
  assert.deepEqual([seen.timers[0].ms, seen.active], [120_000, [true]]);
  seen.clock += 120_400;
  seen.timers[0].fn();
  await settle();
  assert.deepEqual(results, [{ transcript: 'I like her', audioUrl: 'blob:voice', seconds: 120 }]);
  assert.equal(seen.stream.track.stopped, true);
  assert.equal(seen.active.at(-1), false);
  talk.stop();
  await settle();
  assert.equal(results.length, 1);
});

test('a talk counts its time without recognition or a recorder', async () => {
  const { talk, seen } = talkSetup({ listens: false, records: false });
  const results = [];
  await talk.start(60, (r) => results.push(r));
  seen.clock += 20_000;
  talk.stop();
  await settle();
  assert.deepEqual(results, [{ transcript: '', audioUrl: undefined, seconds: 20 }]);
  assert.equal(seen.stream.track.stopped, true);
});

test('a refused microphone says so and never counts as speaking', async () => {
  const { talk, seen } = talkSetup({ request: () => Promise.reject(new Error('denied')) });
  await assert.rejects(talk.start(60, () => assert.fail()), /denied/);
  assert.deepEqual(seen.timers, []);
});

test('leaving a talk lets the microphone go, while asking, speaking or saving', async () => {
  let allow;
  const asking = talkSetup({ request: () => new Promise((r) => { allow = r; }) });
  const started = asking.talk.start(60, () => assert.fail());
  asking.talk.cancel();
  allow(asking.seen.stream);
  assert.equal(await started, false);
  assert.equal(asking.seen.stream.track.stopped, true);

  const speaking = talkSetup();
  await speaking.talk.start(60, () => assert.fail());
  speaking.talk.cancel();
  await settle();
  assert.deepEqual([speaking.seen.stream.track.stopped, speaking.seen.cancelled, speaking.seen.timers[0].off], [true, 1, true]);
  assert.deepEqual(speaking.seen.dropped, ['blob:voice']);

  const saving = talkSetup();
  await saving.talk.start(60, () => assert.fail());
  saving.talk.stop();
  saving.talk.cancel();
  await settle();
  assert.equal(saving.seen.stream.track.stopped, true);
  assert.deepEqual(saving.seen.dropped, ['blob:voice']);
});
