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

test('a voice is told apart from a steady noisy room', () => {
  const feed = (levels) => { const hears = createVoiceDetector(); return levels.map(hears).indexOf(true); };
  const room = Array(40).fill(0.5);
  assert.equal(feed(room), -1);
  assert.equal(feed([...Array(5).fill(0), ...room, 0.9, 0.5, 0.9]), -1); // a single knock is not speech
  assert.ok(feed([...room, ...Array(10).fill(0.85)]) > 40);
  assert.ok(feed([...Array(30).fill(0.05), ...Array(10).fill(0.6)]) > 30);
  assert.ok(feed(Array(40).fill(1)) > 0); // speaking from the first moment
});
