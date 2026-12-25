import test from 'node:test';
import assert from 'node:assert/strict';
import { createClipPlayer, parseSentences, sentenceClip, wholeClip } from '../lib/lesson-audio.ts';

const s = (over) => ({ id: 1, text: 'Hi there you', startTime: 0, endTime: 2, audioUrl: '/api/media/a', ...over });

test('only stored files with a real time range can be played', () => {
  assert.deepEqual(sentenceClip(s()), { url: '/api/media/a', start: 0, end: 2 });
  assert.equal(sentenceClip(s({ endTime: undefined })), null);
  assert.equal(sentenceClip(s({ startTime: 3, endTime: 2 })), null);
  assert.equal(sentenceClip(s({ audioUrl: 'https://youtu.be/abcdefghijk' })), null);
  assert.equal(sentenceClip(s({ audioUrl: '' })), null);
  assert.equal(sentenceClip(undefined), null);
});

test('the whole passage needs every sentence in the same file', () => {
  assert.deepEqual(wholeClip([s(), s({ startTime: 2.4, endTime: 5 })]), { url: '/api/media/a', start: 0, end: 5 });
  assert.equal(wholeClip([s(), s({ audioUrl: '/api/media/b' })]), null);
  assert.equal(wholeClip([s(), s({ audioUrl: '' })]), null);
  assert.equal(wholeClip([]), null);
  assert.equal(wholeClip([s(), s({ startTime: 8, endTime: 9 })]), null, 'a sentence was removed in between');
  assert.equal(wholeClip([s({ startTime: 4, endTime: 5 }), s()]), null, 'reordered');
});

test('sentences are read from an array, JSON and doubly encoded JSON', () => {
  const list = [s()];
  assert.deepEqual(parseSentences(list), list);
  assert.deepEqual(parseSentences(JSON.stringify(list)), list);
  assert.deepEqual(parseSentences(JSON.stringify(JSON.stringify(list))), list);
  assert.deepEqual(parseSentences({ sentences: list }), list);
  assert.deepEqual(parseSentences(JSON.stringify({ sentences: list })), list);
  for (const bad of [null, undefined, '', '{', '{}', '{"schemaVersion":2}', 5]) assert.deepEqual(parseSentences(bad), []);
});

function setup({ play = async () => {}, load = async (u) => `blob:${u}` } = {}) {
  const el = { currentTime: 0, playbackRate: 1, paused: true, src: '', log: [],
    play() { this.log.push(`play ${this.src} @${this.currentTime}`); this.paused = false; return play(); },
    pause() { this.paused = true; } };
  let tick = null;
  const player = createClipPlayer({ element: () => el, load, every: (fn) => { tick = fn; return () => { tick = null; }; } });
  return { el, player, tick: () => tick?.(), ticking: () => tick !== null };
}
const events = () => { const log = []; return { log, onStart: () => log.push('start'), onEnd: (r) => log.push(r) }; };

test('plays the sentence from its start and stops at its end', async () => {
  const { el, player, tick, ticking } = setup();
  const ev = events();
  await player.play({ url: '/api/media/a', start: 3, end: 5 }, 0.75, ev);
  assert.deepEqual(el.log, ['play blob:/api/media/a @3']);
  assert.equal(el.playbackRate, 0.75);
  el.currentTime = 4.9; tick();
  assert.equal(el.paused, false);
  el.currentTime = 5; tick();
  assert.equal(el.paused, true);
  assert.equal(ticking(), false);
  assert.deepEqual(ev.log, ['start', 'ended']);
});

test('pressing another sentence while the first is loading plays only the second', async () => {
  let release;
  const slow = new Promise((r) => { release = r; });
  const { el, player } = setup({ load: async (u) => { if (u === 'slow') await slow; return u; } });
  const a = events(); const b = events();
  const first = player.play({ url: 'slow', start: 0, end: 1 }, 1, a);
  await player.play({ url: 'fast', start: 7, end: 8 }, 1, b);
  release(); await first;
  assert.deepEqual(el.log, ['play fast @7']);
  assert.deepEqual(a.log, ['stopped']);
  assert.deepEqual(b.log, ['start']);
});

test('a blocked autoplay is not a broken file', async () => {
  const blocked = Object.assign(new Error('no gesture'), { name: 'NotAllowedError' });
  const one = setup({ play: async () => { throw blocked; } });
  const ev = events();
  await one.player.play({ url: 'a', start: 0, end: 1 }, 1, ev);
  assert.deepEqual(ev.log, ['blocked']);
  const two = setup({ load: async () => { throw new Error('404'); } });
  const ev2 = events();
  await two.player.play({ url: 'a', start: 0, end: 1 }, 1, ev2);
  assert.deepEqual(ev2.log, ['failed']);
});

test('stop ends the current clip once', async () => {
  const { el, player } = setup();
  const ev = events();
  await player.play({ url: 'a', start: 0, end: 1 }, 1, ev);
  player.stop(); player.stop();
  assert.equal(el.paused, true);
  assert.deepEqual(ev.log, ['start', 'stopped']);
});
