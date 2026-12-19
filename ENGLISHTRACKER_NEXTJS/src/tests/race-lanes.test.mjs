import assert from 'node:assert/strict';
import test from 'node:test';
import { initialPvpState, pvpReducer } from '../lib/pvp/reducer.ts';
import { APPROACH, CRASH_BACK, DRIFT_MS, FINISH_RUN, laneMotion } from '../lib/pvp/race-motion.ts';
import { buildRaceMap } from '../lib/pvp/race-map.ts';

const server = (type, data, now = 1000) => ({ type: 'server', msg: { type, data }, now });
const run = (actions, state = initialPvpState) => actions.reduce(pvpReducer, state);
const start = server('race_start', { corners: 8, cruiseMs: 3000, windowMs: 9000, trackLength: 1000, mysteryCorners: [1, 3, 5] }, 5000);
const map = buildRaceMap(7, 8);
const W = 9000;
const lane = (over) => ({ corner: 1, mode: 'cruise', elapsedMs: 0, cruiseMs: 3000, windowMs: W, answeredAtMs: null, entry: 'ok', crashed: false, ...over });

test('every racer has a lane of their own and one racer setting off leaves the others alone', () => {
  const s = run([start,
    server('race_cruise', { playerId: 'a', corner: 0, cruiseMs: 3000, positions: { a: 125, b: 125 } }, 6000),
    server('race_cruise', { playerId: 'b', corner: 0, cruiseMs: 3000, positions: { a: 125, b: 125 } }, 6100),
    server('race_window', { playerId: 'a', corner: 0, windowMs: 9000, elapsedMs: 0 }, 9000),
    server('race_cruise', { playerId: 'b', corner: 1, cruiseMs: 3000, positions: { a: 125, b: 250 } }, 9500),
  ]);
  assert.equal(s.race.racers.a.mode, 'window');
  assert.equal(s.race.racers.a.since, 9000);
  assert.equal(s.race.racers.b.mode, 'cruise');
  assert.equal(s.race.racers.b.corner, 1);
  assert.deepEqual(s.race.positions, { a: 125, b: 250 });
});

test('another racer setting off or finishing a corner does not pull the viewer out of their open word', () => {
  let s = run([start, server('race_cruise', { playerId: 'a', corner: 0, cruiseMs: 3000, positions: {} }, 6000),
    server('question_start', { questionId: 'q1', index: 1, timeoutMs: 9000 }, 9000)]);
  assert.equal(s.phase, 'question');
  s = run([server('race_cruise', { playerId: 'b', corner: 3, cruiseMs: 3000, positions: { b: 400 } }, 9500),
    server('race_corner', { corner: 2, playerId: 'b', questionId: null, answer: null, results: [{ playerId: 'b', judgment: 'GOOD', delta: 30, combo: 1, item: null, position: 300 }] }, 9600)], s);
  assert.equal(s.phase, 'question');
  assert.equal(s.question.questionId, 'q1');
  assert.equal(s.race.lastCorner, null, 'a stranger\'s corner never shows a word');
});

test('the viewer\'s own corner closes their word at once and shows the answer', () => {
  let s = run([start, server('race_window', { playerId: 'a', corner: 0, windowMs: 9000, elapsedMs: 0 }, 9000),
    server('question_start', { questionId: 'q1', index: 1, timeoutMs: 9000 }, 9000),
    server('race_judgment', { questionId: 'q1', playerId: 'a', corner: 0, judgment: 'PERFECT', elapsedMs: 1200 }, 10200),
    server('race_corner', { corner: 0, playerId: 'a', questionId: 'q1', answer: 'cat', results: [{ playerId: 'a', judgment: 'PERFECT', delta: 40, combo: 1, item: 'BOOST', position: 165 }] }, 10200)]);
  assert.equal(s.question, null);
  assert.equal(s.phase, 'between');
  assert.equal(s.race.lastCorner.answer, 'cat');
  assert.equal(s.race.racers.a.answeredAtMs, 1200);
  assert.equal(s.race.items.a.item, 'BOOST');
  assert.equal(s.race.racers.a.crashAt, 0);
});

test('a miss marks the lane crashed and the next cruise starts from the crash', () => {
  const s = run([start, server('race_window', { playerId: 'a', corner: 2, windowMs: 9000, elapsedMs: 0 }, 9000),
    server('race_corner', { corner: 2, playerId: 'a', questionId: 'q1', answer: 'cat', results: [{ playerId: 'a', judgment: 'MISS', delta: -20, combo: 0, item: null, position: 230 }] }, 18000),
    server('race_cruise', { playerId: 'a', corner: 3, cruiseMs: 3000, positions: { a: 330 } }, 18900)]);
  assert.equal(s.race.racers.a.entry, 'crash');
  assert.equal(s.race.racers.a.corner, 3);
});

test('a wrong try marks that racer whatever corner they are on', () => {
  const s = run([start, server('race_wrong', { questionId: 'q9', playerId: 'b', corner: 4 })]);
  assert.deepEqual(s.race.wrong, { b: true });
});

test('a lane is continuous from the drift into the next cruise and from the crash into the next cruise', () => {
  const c = map.corners;
  const driftEnd = laneMotion(map, lane({ corner: 1, mode: 'window', elapsedMs: 2000 + DRIFT_MS, answeredAtMs: 2000 }));
  assert.ok(Math.abs(driftEnd.s - c[1].exitS) < 1e-9);
  assert.equal(laneMotion(map, lane({ corner: 2, entry: 'ok', elapsedMs: 0 })).s, c[1].exitS);
  const crashed = laneMotion(map, lane({ corner: 1, mode: 'window', elapsedMs: W + 5000, crashed: true }));
  assert.equal(crashed.s, c[1].apexS - CRASH_BACK);
  assert.equal(laneMotion(map, lane({ corner: 2, entry: 'crash', elapsedMs: 0 })).s, c[1].apexS - CRASH_BACK);
});

test('a cruise ends at the approach of its corner and the word starts from there', () => {
  const end = laneMotion(map, lane({ corner: 3, elapsedMs: 3000 }));
  const open = laneMotion(map, lane({ corner: 3, mode: 'window', elapsedMs: 0 }));
  assert.ok(Math.abs(end.s - map.corners[3].apexS + APPROACH) < 1e-9);
  assert.ok(Math.abs(end.s - open.s) < 1e-9);
  assert.equal(end.lat, 0);
});

test('the run for the finish line goes past the last exit and stops there', () => {
  const n = map.corners.length;
  const done = laneMotion(map, lane({ corner: n, elapsedMs: 99999 }));
  assert.equal(done.s, map.corners[n - 1].exitS + FINISH_RUN);
});

test('two racers on different corners are each wherever their own clock says', () => {
  const a = laneMotion(map, lane({ corner: 5, elapsedMs: 1000 }));
  const b = laneMotion(map, lane({ corner: 2, mode: 'window', elapsedMs: 4000 }));
  assert.ok(a.s > b.s, 'the racer on the later corner is further along');
});
