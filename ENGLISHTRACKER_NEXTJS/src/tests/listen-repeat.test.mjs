import test from 'node:test';
import assert from 'node:assert/strict';
import { listenAndRepeat, speedChoices } from '../lib/listen-repeat.ts';

function rig(opts = {}) {
  const steps = [];
  const waits = [];
  const r = { steps, waits, plays: 0, clock: 0, end: null, timer: null };
  r.stop = listenAndRepeat({
    play: (onEnd) => { r.plays++; r.end = onEnd; },
    later: (fn, ms) => { waits.push(ms); r.timer = fn; return () => { r.timer = null; }; },
    now: () => r.clock,
    onStep: (s) => steps.push(s && `${s.round}/${s.total}${s.yourTurn ? ' you' : ''}`),
    clipMs: 2000,
    ...opts,
  });
  r.finishClip = (reason = 'ended', took = 0) => { r.clock += took; r.end(reason); };
  r.finishPause = () => { const fn = r.timer; r.timer = null; fn(); };
  return r;
}

test('plays, waits for the learner, and ends after the given number of rounds', () => {
  const r = rig({ repeat: 2, pauseRatio: 1.5 });
  r.finishClip(); r.finishPause(); r.finishClip(); r.finishPause();
  assert.deepEqual(r.steps, ['1/2', '1/2 you', '2/2', '2/2 you', null]);
  assert.deepEqual(r.waits, [3000, 3000]);
  assert.equal(r.plays, 2);
});

test('missing settings mean 3 rounds and 1.3 times the clip', () => {
  const r = rig();
  r.finishClip();
  assert.deepEqual(r.waits, [2600]);
  assert.equal(r.steps[0], '1/3');
});

test('without a clip the pause follows how long the device voice took', () => {
  const r = rig({ clipMs: null, pauseRatio: 1 });
  r.finishClip('ended', 1800);
  assert.deepEqual(r.waits, [1800]);
  r.finishPause();
  r.finishClip('ended', 5);
  assert.equal(r.waits[1], 1000, 'a voice that says nothing must not race through the rounds');
});

test('a pause ratio of 0 plays the rounds back to back', () => {
  const r = rig({ repeat: 2, pauseRatio: 0 });
  r.finishClip(); r.finishPause(); r.finishClip(); r.finishPause();
  assert.deepEqual(r.steps, ['1/2', '2/2', null]);
});

test('stopping cancels the pause and ignores a late end', () => {
  const r = rig();
  r.finishClip();
  r.stop();
  assert.equal(r.timer, null);
  assert.equal(r.steps.at(-1), null);
  const again = rig();
  again.stop();
  again.stop();
  again.finishClip();
  assert.deepEqual(again.steps, ['1/3', null]);
  assert.equal(again.waits.length, 0);
});

test('a video the browser will not start ends the loop', () => {
  const r = rig();
  r.finishClip('blocked');
  assert.deepEqual(r.steps, ['1/3', null]);
  assert.equal(r.waits.length, 0);
});

test('the lesson decides the speeds; the start is the one nearest to normal', () => {
  assert.deepEqual(speedChoices([1, 0.75, 1]), { rates: [0.75, 1], start: 1 });
  assert.deepEqual(speedChoices([0.6, 0.8]), { rates: [0.6, 0.8], start: 0.8 });
  assert.deepEqual(speedChoices(undefined), { rates: [0.75, 1, 1.25, 1.5], start: 1 });
  assert.deepEqual(speedChoices([]), { rates: [0.75, 1, 1.25, 1.5], start: 1 });
});
