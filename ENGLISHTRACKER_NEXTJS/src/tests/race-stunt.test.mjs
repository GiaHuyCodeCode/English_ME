import assert from 'node:assert/strict';
import test from 'node:test';
import { STUNT_DELAY_MS, STUNT_MS, addFeel, addStunt, flatPitch, restPose, stuntFor, stuntProgress } from '../lib/pvp/race-stunt.ts';
import { DRIFT_MS } from '../lib/pvp/race-motion.ts';
import { initialPvpState, pvpReducer } from '../lib/pvp/reducer.ts';

const KINDS = ['kart', 'boat', 'plane'];
const near = (a, b, e = 0.02) => Math.abs(a - b) < e;

test('stunts start at three right words in a row, for every vehicle', () => {
  for (const v of KINDS) {
    for (const run of [0, 1, 2]) assert.equal(stuntFor(v, run), null);
    for (const run of [3, 4, 5, 6, 20]) assert.ok(stuntFor(v, run));
  }
});

test('a plane both rolls and loops, and spins twice at 6 and 9', () => {
  assert.deepEqual([3, 4, 5, 6, 9].map((r) => stuntFor('plane', r)), [
    { kind: 'roll', turns: 1 }, { kind: 'loop', turns: 1 }, { kind: 'roll', turns: 1 }, { kind: 'roll', turns: 2 }, { kind: 'roll', turns: 2 },
  ]);
});

test('a stunt is over before the drift is, and starts and ends level', () => {
  assert.ok(STUNT_DELAY_MS + STUNT_MS < DRIFT_MS);
  assert.equal(stuntProgress(STUNT_DELAY_MS), -1);
  assert.equal(stuntProgress(STUNT_DELAY_MS + STUNT_MS), -1);
  for (const v of KINDS) for (const run of [3, 4, 6]) for (const k of [0.0005, 0.9995]) {
    const p = restPose();
    addStunt(p, stuntFor(v, run), k);
    for (const a of [p.pitch, p.roll, p.yaw]) assert.ok(near(Math.cos(a), 1), `${v} ${run} ${k}`);
    assert.ok(near(p.lift, 0) && near(p.ahead, 0));
  }
});

test('no vehicle dips under the road during a stunt', () => {
  for (const v of KINDS) for (const run of [3, 4, 6]) for (let k = 0.01; k < 1; k += 0.01) {
    const p = restPose();
    addStunt(p, stuntFor(v, run), k);
    assert.ok(p.lift >= 0);
  }
});

test('everyday motion stays small', () => {
  for (const v of KINDS) for (let t = 0; t < 20; t += 0.1) {
    const p = restPose();
    addFeel(p, v, t * 15, 15, t % 2 ? 500 : -500, t);
    assert.ok(Math.abs(p.pitch) < 0.3 && Math.abs(p.roll) < 0.1 && Math.abs(p.lift) < 0.2);
  }
});

test('the flat hero turns over only on the upper half of a loop', () => {
  assert.equal(flatPitch(0.2).upsideDown, false);
  assert.equal(flatPitch(Math.PI).upsideDown, true);
  assert.ok(flatPitch(Math.PI / 2).height > 0.3);
});

test('a miss sends the run of right words back to nothing, whatever form the hero keeps', () => {
  const go = (s, type, data) => pvpReducer(s, { type: 'server', msg: { type, data }, now: 1000 });
  let s = go(initialPvpState, 'race_start', { corners: 9, cruiseMs: 1, windowMs: 1, trackLength: 100, mysteryCorners: [] });
  const corner = (judgment) => { s = go(s, 'race_corner', { corner: 0, playerId: 'a', questionId: null, answer: null, results: [{ playerId: 'a', judgment, position: 1, item: null }] }); };
  for (let i = 0; i < 6; i++) corner('GOOD');
  assert.equal(s.race.runs.a, 6);
  corner('MISS');
  assert.equal(s.race.runs.a, 0);
  assert.equal(s.race.streaks.a, 3);
  corner('PERFECT');
  assert.equal(s.race.runs.a, 1);
});

test('karts and boats change stunt from word to word, and every new one lands level without touching the road', () => {
  for (const v of KINDS) {
    const kinds = [3, 4, 5, 6, 7, 8].map((r) => stuntFor(v, r).kind);
    assert.ok(new Set(kinds).size >= 3, `${v} ${kinds}`);
    for (let run = 3; run < 20; run++) {
      const s = stuntFor(v, run);
      for (let k = 0.01; k < 1; k += 0.01) { const p = restPose(); addStunt(p, s, k); assert.ok(p.lift >= 0, `${s.kind} ${k}`); }
      const end = restPose();
      addStunt(end, s, 0.9995);
      for (const a of [end.pitch, end.roll, end.yaw]) assert.ok(near(Math.cos(a), 1), s.kind);
      assert.ok(near(end.lift, 0));
    }
  }
});
