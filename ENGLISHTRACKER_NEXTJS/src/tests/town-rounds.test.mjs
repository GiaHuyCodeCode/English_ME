import test from 'node:test';
import assert from 'node:assert/strict';
import { keyWords, hintLevel, micSeconds, scoreBest, startRound, createVoiceDetector } from '../lib/town/rounds.ts';
import { loudness } from '../lib/town/loudness.ts';

const s = { text: "I'm allergic to peanuts. Can I have the salad instead?", stress: ['allergic', 'peanuts', 'salad', 'instead'], accept: ['Could I have the salad?'] };

test('key words in capitals, in sentence order', () => {
  assert.deepEqual(keyWords(s), ['ALLERGIC', 'PEANUTS', 'SALAD', 'INSTEAD']);
  assert.deepEqual(keyWords({ text: 'Hi there' }), []);
});

test('hints after 4 and 7 silent seconds', () => {
  assert.deepEqual([0, 3.9, 4, 6.9, 7, 30].map(hintLevel), [0, 0, 1, 1, 2, 2]);
});

test('speaking time is sample x 1.3 + 2, between 4 and 12 seconds', () => {
  assert.equal(micSeconds(4, 9), 7);
  assert.equal(micSeconds(0.5, 2), 4);
  assert.equal(micSeconds(20, 30), 12);
  assert.equal(micSeconds(null, 2), 4);
});

test('the closest accepted sentence is the one marked', () => {
  assert.equal(scoreBest(s, 'could i have the salad').accuracy, 100);
  assert.equal(scoreBest(s, 'could i have the salad').target, 'Could I have the salad?');
  assert.equal(scoreBest(s, '').accuracy, 0);
  assert.equal(scoreBest(s, '').target, s.text);
});

test('the round to start from', () => {
  assert.equal(startRound(undefined), 1);
  assert.equal(startRound([]), 1);
  assert.equal(startRound([{ noText: true }, {}]), 2);
  assert.equal(startRound([{ noText: true }, { noText: true }]), 3);
});

test('loudness is scaled to the loudest part', () => {
  const pcm = new Float32Array(400);
  pcm.fill(0.2, 100, 200);
  pcm.fill(0.4, 200, 300);
  assert.deepEqual(loudness(pcm, 4).map((v) => Math.round(v * 10) / 10), [0, 0.5, 1, 0]);
  assert.deepEqual(loudness(new Float32Array(10), 2), [0, 0]);
  assert.deepEqual(loudness(new Float32Array(0), 3), [0, 0, 0]);
});

test('a voice is told apart from the noise of the room', () => {
  const feed = (levels) => { const hears = createVoiceDetector(); return levels.map(hears).indexOf(true); };
  const times = (n, v) => Array(n).fill(v);
  assert.equal(feed(times(200, 0.66)), -1);
  // What a browser gave for a noisy room: loud at first, then quieter as its noise filter settles.
  const settling = [1, 0.96, 0.97, 0.89, 0.88, 0.87, 0.92, 0.91, 0.91, 0.82, 0.81, 0.82, 0.82, 0.78, 0.78, 0.77, 0.74, 0.73, 0.74, 0.71, 0.66, 0.63, 0.67, 0.66, 0.72, 0.68, 0.64, 0.66, 0.62, 0.69];
  assert.equal(feed([0, ...settling.flatMap((v) => times(6, v))]), -1);
  assert.equal(feed([...times(60, 0.5), 0.9, 0.5, 0.9]), -1); // a single knock is not speech
  assert.ok(feed([...times(60, 0.5), ...times(10, 0.85)]) >= 60);
  assert.ok(feed([...times(60, 0.05), ...times(10, 0.6)]) >= 60);
  assert.ok(feed([...times(60, 1), ...times(10, 0.02), ...times(10, 1)]) >= 70); // speaking from the first moment: caught after a pause
});
