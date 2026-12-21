import assert from 'node:assert/strict';
import test from 'node:test';
import { laneMotion } from '../lib/pvp/race-motion.ts';
import { APPROACH, CRASH_BACK, DRIFT_MS, SLOW_FLOOR, approachFraction, chaseCamera, racerS, timeScaleAt } from '../lib/pvp/race-motion.ts';
import { driftColors } from '../lib/pvp/race-drift.ts';

const W = 9000;
const corner = { index: 0, kind: 'hairpin', dir: 1, entryS: 100, apexS: 120, exitS: 140 };
const base = { corner, behindUnits: 0, elapsedMs: 0, windowMs: W, answeredAtMs: null, crashed: false };

test('the approach covers the whole distance, only ever forward, slowing to the floor', () => {
  assert.equal(approachFraction(0, W), 0);
  assert.equal(approachFraction(W, W), 1);
  assert.equal(approachFraction(W * 2, W), 1);
  const steps = Array.from({ length: 21 }, (_, i) => approachFraction((i / 20) * W, W));
  for (let i = 1; i < steps.length; i++) assert.ok(steps[i] > steps[i - 1]);
  const first = steps[1] - steps[0];
  const last = steps[20] - steps[19];
  assert.ok(Math.abs(last / first - SLOW_FLOOR) < 0.1, `last/first ${last / first}`);
});

test('time scale falls from 1 to the floor and never below it', () => {
  assert.equal(timeScaleAt(0, W), 1);
  assert.ok(Math.abs(timeScaleAt(W, W) - SLOW_FLOOR) < 1e-9);
  assert.equal(timeScaleAt(W * 3, W), SLOW_FLOOR);
});

test('an unanswered racer ends the window at the wall and the ones behind queue up', () => {
  assert.equal(racerS({ ...base, elapsedMs: W }), corner.apexS);
  assert.equal(racerS({ ...base, elapsedMs: 0 }), corner.apexS - APPROACH);
  const gap = racerS({ ...base, elapsedMs: 4000 }) - racerS({ ...base, elapsedMs: 4000, behindUnits: 10 });
  assert.ok(Math.abs(gap - 10) < 1e-9);
});

test('answering takes the corner at once: passes the apex and ends on the exit', () => {
  const answered = { ...base, answeredAtMs: 2000 };
  assert.equal(racerS({ ...answered, elapsedMs: 2000 }), racerS({ ...base, elapsedMs: 2000 }));
  assert.ok(racerS({ ...answered, elapsedMs: 2000 + DRIFT_MS }) === corner.exitS);
  assert.equal(racerS({ ...answered, elapsedMs: W * 5 }), corner.exitS);
  let prev = -Infinity;
  for (let t = 2000; t <= 2000 + DRIFT_MS; t += 100) {
    const s = racerS({ ...answered, elapsedMs: t });
    assert.ok(s >= prev);
    prev = s;
  }
});

test('an earlier Enter is further down the road at the same moment', () => {
  const t = 3500;
  assert.ok(racerS({ ...base, answeredAtMs: 1000, elapsedMs: t }) > racerS({ ...base, answeredAtMs: 2500, elapsedMs: t }));
});

test('a crash stops at the wall then is thrown back', () => {
  assert.equal(racerS({ ...base, crashed: true, elapsedMs: W }), corner.apexS);
  assert.equal(racerS({ ...base, crashed: true, elapsedMs: W + 5000 }), corner.apexS - CRASH_BACK);
});

test('a client that joins late still gets finite places', () => {
  for (const e of [0, W, W * 10]) assert.ok(Number.isFinite(racerS({ ...base, elapsedMs: e, behindUnits: 0 })));
  assert.ok(Number.isFinite(racerS({ ...base, elapsedMs: 1e9, answeredAtMs: 1e9 + 5 })));
});

test('the chase camera sits behind and above at forty-five degrees', () => {
  const cam = chaseCamera({ x: 10, z: 20, heading: 0 });
  assert.deepEqual(cam.lookAt, [10, 0, 20]);
  assert.ok(cam.position[2] < 20);
  assert.equal(cam.position[1], 20 - cam.position[2]);
  const turned = chaseCamera({ x: 0, z: 0, heading: Math.PI / 2 });
  assert.ok(turned.position[0] < 0 && Math.abs(turned.position[2]) < 1e-9);
});

test('a hero drifts in its own colours and an unknown one gets the fallback', () => {
  const unknown = driftColors('no-such-hero');
  assert.equal(unknown.length, 4);
  const ids = ['water_breather', 'flame_pillar'];
  for (const id of ids) {
    const c = driftColors(id);
    assert.equal(c.length, 4);
    assert.ok(c.every((x) => /^#[0-9a-f]{6}$/i.test(x)));
  }
  assert.notDeepEqual(driftColors('water_breather'), driftColors('flame_pillar'));
});

import { DODGE, lateralAt } from '../lib/pvp/race-motion.ts';

test('a racer who answered swings to the inside and back inside the bend, bounded by the dodge', () => {
  const at = (t) => lateralAt({ ...base, answeredAtMs: 1000, elapsedMs: 1000 + t });
  assert.equal(at(0), 0);
  assert.ok(Math.abs(at(DRIFT_MS)) < 1e-9);
  let peak = 0;
  for (let t = 0; t <= DRIFT_MS * 2; t += 50) { assert.ok(at(t) >= 0 && at(t) <= DODGE + 1e-9); peak = Math.max(peak, at(t)); }
  assert.ok(peak > DODGE * 0.99);
});

test('after a right word the racer runs up to the bend first and only then drifts through it', () => {
  const answered = { ...base, answeredAtMs: 500 };
  const state = (t) => laneMotion({ corners: [corner], length: corner.exitS + 100 }, { corner: 0, mode: 'window', elapsedMs: 500 + t, cruiseMs: 1, windowMs: W, answeredAtMs: 500, entry: 'start', crashed: false });
  assert.equal(state(0).drift, -1);
  assert.equal(state(100).drift, -1);
  assert.ok(state(100).s < corner.entryS);
  const inBend = [];
  for (let t = 0; t <= DRIFT_MS; t += 50) { const m = state(t); if (m.drift >= 0) inBend.push(m); }
  assert.ok(inBend.length > 5);
  assert.ok(inBend.every((m) => m.s >= corner.entryS - 1e-9 && m.s <= corner.exitS + 1e-9));
  assert.ok(inBend[0].drift < 0.05 && Math.abs(inBend.at(-1).drift - 1) < 0.05);
  // the drift does not outrun the road: no jump bigger than a normal stride between two samples
  let prev = state(0).s;
  for (let t = 50; t <= DRIFT_MS; t += 50) { const s = state(t).s; assert.ok(s - prev < 4, `jump ${s - prev} at ${t}`); prev = s; }
  void answered;
});
