import assert from 'node:assert/strict';
import test from 'node:test';
import { spinLayout, spinState, spinEdgeTimes } from '../components/gacha/opening/card-spin.ts';

test('the card lands face up: whole turns plus a half turn', () => {
  for (const legendary of [false, true]) {
    const L = spinLayout(legendary ? 4 : 3, legendary);
    assert.equal(L.total % 360, 180);
    const end = spinState(L.zoomStart, legendary ? 4 : 3, legendary);
    assert.ok(Math.abs(end.angle - L.total) < 1, `angle ${end.angle}`);
  }
});

test('the artwork only shows once the card is edge-on for the last time, never while it spins back first', () => {
  const dur = 3;
  assert.equal(spinState(0.2, dur, false).reveal, false);
  assert.equal(spinState(1.2, dur, false).reveal, false);
  assert.equal(spinState(2.2, dur, false).reveal, true);
});

test('it rises from below, zooms in at the end and flashes white only in the last 0.2 s', () => {
  const dur = 3;
  assert.ok(spinState(0, dur, false).rise < 0.01);
  assert.equal(spinState(1.5, dur, false).white, 0);
  assert.ok(spinState(2.9, dur, false).white > 0.4);
  assert.equal(spinState(3, dur, false).white, 1);
  assert.ok(spinState(2.95, dur, false).scale > 3);
});

test('ticks fall inside the spin and bunch up early, spreading as the card slows down', () => {
  const dur = 3;
  const e = spinEdgeTimes(dur, false);
  const L = spinLayout(dur, false);
  assert.equal(e.length, 7);
  assert.ok(e.every((x) => x > 0.4 && x < 0.4 + L.spinDur));
  const gaps = e.slice(1).map((x, i) => x - e[i]);
  for (let i = 1; i < gaps.length; i++) assert.ok(gaps[i] > gaps[i - 1], 'gaps widen');
});

test('reduced motion does not spin: the face is shown at once at rest', () => {
  const s = spinState(0.6, 3, false, true);
  assert.equal(s.angle, 180);
  assert.equal(s.reveal, true);
  assert.equal(s.scale, 1);
});
