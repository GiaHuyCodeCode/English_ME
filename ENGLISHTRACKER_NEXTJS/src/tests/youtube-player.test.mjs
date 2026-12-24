import test from 'node:test';
import assert from 'node:assert/strict';
import { createYoutubeController, getYoutubeController, nearestRate, setYoutubeController, youtubeReady } from '../lib/youtube-player.ts';

function rig(opts = {}) {
  const log = [];
  const state = { time: 0, state: -1, throwOn: null };
  const player = {
    seekTo: (t) => { log.push(`seek ${t}`); state.time = t; },
    playVideo: () => { log.push('play'); if (opts.autoplay !== false) state.state = 1; },
    pauseVideo: () => { log.push('pause'); state.state = 2; },
    getCurrentTime: () => { if (state.throwOn === 'time') throw new Error('gone'); return state.time; },
    getPlayerState: () => state.state,
    setPlaybackRate: (r) => log.push(`rate ${r}`),
    getAvailablePlaybackRates: () => [0.5, 0.75, 1, 1.25, 1.5, 2],
  };
  let tick = null, wait = null;
  const env = { every: (fn) => { tick = fn; return () => { tick = null; }; }, later: (fn) => { wait = fn; return () => { wait = null; }; } };
  const ends = [];
  const events = { onStart: () => ends.push('start'), onEnd: (r) => ends.push(r) };
  return { log, state, ends, events, ctl: createYoutubeController(player, env), tick: () => tick?.(), timeout: () => wait?.() };
}

test('speeds snap to what YouTube offers', () => {
  assert.equal(nearestRate([0.75, 1, 1.25, 1.5], 0.8), 0.75);
  assert.equal(nearestRate([0.75, 1, 1.25, 1.5], 1.4), 1.5);
  assert.equal(nearestRate([], 1.4), 1);
});

test('plays from the start of the clip and stops at its end', () => {
  const r = rig();
  r.ctl.play({ url: 'youtube:x', start: 5, end: 8 }, 0.8, r.events);
  assert.deepEqual(r.log.slice(0, 3), ['rate 0.75', 'seek 5', 'play']);
  r.tick();
  assert.deepEqual(r.ends, ['start']);
  r.state.time = 7.9; r.tick();
  assert.deepEqual(r.ends, ['start']);
  r.state.time = 8.02; r.tick();
  assert.deepEqual(r.ends, ['start', 'ended']);
  assert.equal(r.log.at(-1), 'pause');
  r.tick(); r.tick();
  assert.deepEqual(r.ends, ['start', 'ended'], 'no second end');
});

test('a video that does not start (iPhone wants a tap) reports blocked, not silence or a wrong voice', () => {
  const r = rig({ autoplay: false });
  r.ctl.play({ url: 'youtube:x', start: 5, end: 8 }, 1, r.events);
  r.tick();
  r.timeout();
  assert.deepEqual(r.ends, ['blocked']);
});

test('starting another clip stops the first one once', () => {
  const r = rig();
  r.ctl.play({ url: 'youtube:x', start: 5, end: 8 }, 1, r.events);
  r.ctl.play({ url: 'youtube:x', start: 9, end: 12 }, 1, r.events);
  assert.deepEqual(r.ends, ['stopped']);
  r.ctl.stop();
  assert.deepEqual(r.ends, ['stopped', 'stopped']);
});

test('a removed video fails every clip so the text can be read aloud instead', () => {
  const r = rig();
  r.ctl.play({ url: 'youtube:x', start: 5, end: 8 }, 1, r.events);
  r.ctl.fail();
  assert.deepEqual(r.ends, ['failed']);
  r.ctl.play({ url: 'youtube:x', start: 9, end: 12 }, 1, r.events);
  assert.deepEqual(r.ends, ['failed', 'failed']);
});

test('a player that vanishes mid-clip ends as failed', () => {
  const r = rig();
  r.ctl.play({ url: 'youtube:x', start: 5, end: 8 }, 1, r.events);
  r.state.throwOn = 'time'; r.tick();
  assert.deepEqual(r.ends, ['failed']);
});

test('stop always pauses the video, also when the learner started it by hand after blocked', () => {
  const r = rig({ autoplay: false });
  r.ctl.play({ url: 'youtube:x', start: 5, end: 8 }, 1, r.events);
  r.timeout();
  r.state.state = 1; // the learner taps play on the video
  r.log.length = 0;
  r.ctl.stop();
  assert.deepEqual(r.log, ['pause']);
  assert.deepEqual(r.ends, ['blocked'], 'no second end');
});

test('a sentence asked for while the player loads waits for it, but not for long', async () => {
  setYoutubeController('loading');
  assert.equal(getYoutubeController(), null);
  const player = rig().ctl;
  const waiting = youtubeReady(1000);
  setYoutubeController(player);
  assert.equal(await waiting, player);
  assert.equal(await youtubeReady(1000), player);

  setYoutubeController('loading');
  assert.equal(await youtubeReady(5), null, 'too slow');
  const failed = youtubeReady(60000);
  setYoutubeController(null);
  assert.equal(await failed, null, 'the player could not load');
  assert.equal(await youtubeReady(60000), null, 'no video on this page');
});
