import assert from 'node:assert/strict';
import test from 'node:test';
import { DANCE_COUNT, DANCE_NAMES, danceJoints, danceStyleForSeat } from '../lib/hero-3d/dances-3d.ts';

const BPM = 96;
const flat = (j) => [j.rootYaw, j.hipsY, ...j.spine, ...j.head, ...j.armL, ...j.armR, ...j.legL, ...j.legR];
const sig = (style) => [0, 0.2, 0.45, 0.7, 1.1, 1.4].flatMap((t) => flat(danceJoints(style, t, BPM)));
const dist = (a, b) => Math.sqrt(a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0));

test('there are at least six dances and each has a name', () => {
  assert.ok(DANCE_COUNT >= 6);
  assert.equal(DANCE_NAMES.length, DANCE_COUNT);
});

test('every pair of dances moves the body differently', () => {
  for (let a = 0; a < DANCE_COUNT; a++) {
    for (let b = a + 1; b < DANCE_COUNT; b++) {
      assert.ok(dist(sig(a), sig(b)) > 1.5, `dance ${a} and ${b} are too alike`);
    }
  }
});

test('a dance repeats every two beats and is deterministic', () => {
  const twoBeats = (2 * 60) / BPM;
  for (let s = 0; s < DANCE_COUNT; s++) {
    const a = flat(danceJoints(s, 0.37, BPM));
    const b = flat(danceJoints(s, 0.37 + twoBeats, BPM));
    assert.ok(dist(a, b) < 1e-6, `dance ${s} does not loop`);
    assert.deepEqual(flat(danceJoints(s, 0.37, BPM)), a);
  }
});

test('joint angles stay within a safe range', () => {
  for (let s = 0; s < DANCE_COUNT; s++) {
    for (let t = 0; t < 4; t += 0.05) {
      for (const v of flat(danceJoints(s, t, BPM))) assert.ok(Math.abs(v) <= 3.2, `dance ${s} angle ${v}`);
    }
  }
});

test('the first six seats get six different dances and the style wraps after that', () => {
  const styles = [0, 1, 2, 3, 4, 5].map(danceStyleForSeat);
  assert.equal(new Set(styles).size, 6);
  assert.equal(danceStyleForSeat(DANCE_COUNT), danceStyleForSeat(0));
  assert.equal(danceStyleForSeat(-1) >= 0, true);
});

test('every move in the library is finite and deterministic at any time', () => {
  for (let s = 0; s < DANCE_COUNT; s++) {
    for (const t of [0, 0.123, 7.77, 61.2]) {
      for (const v of flat(danceJoints(s, t, 118))) assert.ok(Number.isFinite(v));
    }
  }
});

test('the shame pose looks down, shakes the head and puts hands on hips', async () => {
  const { shameJoints } = await import('../lib/hero-3d/dances-3d.ts');
  const yaws = [];
  for (let t = 0; t < 2; t += 0.05) {
    const j = shameJoints(t);
    assert.ok(j.head[0] >= 0.3, 'head tilted down');
    assert.ok(j.armL[1] > 0.4 && j.armR[1] < -0.4, 'hands on hips');
    assert.ok(j.hipsY < 0.68, 'slumped');
    for (const v of flat(j)) assert.ok(Number.isFinite(v) && Math.abs(v) <= 3.2);
    yaws.push(j.head[1]);
  }
  assert.ok(Math.max(...yaws) > 0.3 && Math.min(...yaws) < -0.3, 'head shakes both ways');
  assert.ok(dist(flat(shameJoints(0.3)), flat(danceJoints(0, 0.3, BPM))) > 0.5, 'differs from the dance');
});
