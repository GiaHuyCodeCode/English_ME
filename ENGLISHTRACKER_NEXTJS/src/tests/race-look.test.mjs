import assert from 'node:assert/strict';
import test from 'node:test';
import { LOOKS, lookFor, raceSeed } from '../lib/pvp/race-look.ts';
import { STAGES, STAGE_IDS } from '../lib/pvp/race-stage.ts';
import { buildRaceMap } from '../lib/pvp/race-map.ts';
import { buildScenery, OVERHEAD, trackside, visibleRange } from '../lib/pvp/race-scenery.ts';
import { obstacleFor, obstacleList } from '../lib/pvp/race-obstacles.ts';
import { EVENT_COUNT, EVENT_RUN, eventFor, eventPose, eventProgress } from '../lib/pvp/race-events.ts';
import { INTRO_FROM, introAngle, stretchAmount, winAngle } from '../lib/pvp/race-camera.ts';
import { bodyStyleFor } from '../lib/pvp/vehicle-form.ts';
import { FINISH_RUN } from '../lib/pvp/race-motion.ts';

const ALL = STAGE_IDS.flatMap((id) => LOOKS[id].map((look) => ({ id, look })));
const room = (themeId, song, code = 'QX7K2P') => ({ code, themeId, song: { id: song } });
const map = buildRaceMap(11, 14);
const near = (x, z) => Math.min(...map.samples.map((p) => Math.hypot(p.x - x, p.z - z)));

test('every stage has three looks, the first being the stage itself, all with their own sky and scenery', () => {
  for (const id of STAGE_IDS) {
    assert.equal(LOOKS[id].length, 3);
    assert.equal(LOOKS[id][0], STAGES[id]);
    assert.ok(LOOKS[id].every((l) => l.id === id));
  }
  assert.equal(new Set(ALL.map(({ look }) => look.look)).size, 9);
  assert.equal(new Set(ALL.map(({ look }) => look.sky.join())).size, 9);
  assert.equal(new Set(ALL.map(({ look }) => [0, 1, 2].flatMap((t) => look.props[t].map((r) => r.kind)).join())).size, 9);
});

test('two players holding the same room data get the same race, whatever else is in the room', () => {
  const a = { ...room('coast', 's1'), players: [{ studentId: 'a' }], status: 'LOBBY' };
  const b = { ...room('coast', 's1'), players: [{ studentId: 'b' }], status: 'IN_MATCH' };
  assert.equal(raceSeed(a), raceSeed(b));
  assert.equal(lookFor(a), lookFor(b));
  assert.equal(raceSeed({ code: 'A', themeId: 'snow' }), raceSeed({ code: 'A', themeId: 'snow', song: null }));
});

test('the look always belongs to the stage that was chosen, and all three turn up', () => {
  for (const id of STAGE_IDS) {
    const seen = {};
    for (let i = 0; i < 300; i++) { const l = lookFor(room(id, `s${i % 10}`, `C${i}`)); assert.equal(l.id, id); seen[l.look] = (seen[l.look] ?? 0) + 1; }
    assert.equal(Object.keys(seen).length, 3);
    assert.ok(Object.values(seen).every((n) => n > 60), JSON.stringify(seen));
  }
});

test('another song in the same room makes another race', () => {
  assert.notEqual(raceSeed(room('coast', 's1')), raceSeed(room('coast', 's2')));
});

test('scenery of every look keeps off the road, unless it spans it', () => {
  for (const { look } of ALL) {
    const out = buildScenery(map, look, 5);
    assert.ok(out.length > 40, look.look);
    for (const t of [0, 1, 2]) for (const r of look.props[t]) assert.ok(out.some((p) => p.kind === r.kind), `${look.look} ${r.kind}`);
    for (const p of out) if (p.y < 1 && !OVERHEAD.has(p.kind)) assert.ok(near(p.x, p.z) >= 5.9, `${look.look} ${p.kind}`);
  }
});

test('fans line the start and the final stretch, boards mark the bends, all off the road', () => {
  const out = trackside(map, FINISH_RUN);
  const last = map.corners.at(-1).exitS;
  assert.ok(out.some((p) => p.kind === 'crowd' && p.s < 40) && out.some((p) => p.kind === 'crowd' && p.s > last));
  assert.ok(out.filter((p) => p.kind === 'crowd').every((p) => p.s < 45 || p.s > last));
  assert.ok(out.some((p) => p.kind === 'chevron'));
  assert.ok(out.every((p) => near(p.x, p.z) >= 5.9));
  for (let i = 1; i < out.length; i++) assert.ok(out[i].s >= out[i - 1].s);
  assert.ok(out.length < 90);
});

test('a slice of scenery can reach further ahead than behind', () => {
  const out = buildScenery(map, STAGES.coast, 2);
  const [a, b] = visibleRange(out, 300, 60, 150);
  assert.ok(a < b && out.slice(a, b).every((p) => p.s >= 240 && p.s <= 450));
});

test('obstacles are dealt like a pack: none twice running, and every one of them met', () => {
  for (const { id, look } of ALL) for (const t of [0, 1, 2]) for (const seed of [0, 7, -99, 123456]) {
    const list = obstacleList(id, t, look.look);
    assert.ok(list.length >= 3, `${look.look} ${t}`);
    assert.ok(list.length > obstacleList(id, t).length, `${look.look} ${t} has one of its own`);
    assert.equal(new Set(list.map((o) => o.kind)).size, list.length, `${look.look} ${t} lists none twice`);
    const dealt = Array.from({ length: list.length * 6 }, (_, c) => obstacleFor(id, t, c, seed, look.look).kind);
    for (let i = 1; i < dealt.length; i++) assert.notEqual(dealt[i], dealt[i - 1], `${look.look} ${t} ${seed} at ${i}`);
    for (let r = 0; r < 6; r++) assert.equal(new Set(dealt.slice(r * list.length, (r + 1) * list.length)).size, list.length);
  }
});

test('events change from straight to straight, end where they should and stay finite', () => {
  const out = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, scale: 1 };
  for (const { look } of ALL) for (const t of [0, 1, 2]) for (let c = 0; c < 8; c++) {
    const e = eventFor(look.look, t, c, 77);
    assert.deepEqual(e, eventFor(look.look, t, c, 77));
    assert.notEqual(e.kind, eventFor(look.look, t, c + 1, 77).kind);
    for (let i = 0; i < EVENT_COUNT[e.kind]; i++) for (const k of [0.01, 0.4, 0.99]) {
      eventPose(e.kind, i, k, e.side, out);
      assert.ok(Object.values(out).every(Number.isFinite));
    }
  }
  assert.equal(eventProgress(map, 0, 0), -1);
  assert.ok(eventProgress(map, 0, EVENT_RUN / 2) === 0.5);
  assert.equal(eventProgress(map, 0, EVENT_RUN + 1), -1);
  assert.equal(eventProgress(map, 14, 1e4), -1);
  assert.equal(eventProgress(map, -1, 10), -1);
});

test('the camera only leaves its place before the first word and after the last', () => {
  const lane = (corner, mode, entry = 'ok') => ({ corner, mode, entry, since: 1000, cruiseMs: 4500 });
  assert.equal(introAngle(lane(0, 'cruise', 'start'), 1000), INTRO_FROM);
  assert.equal(introAngle(lane(0, 'cruise', 'start'), 1000 + 4500 * 0.6), 0);
  for (const at of [1000, 2000, 5000]) for (let c = 0; c < 9; c++) {
    assert.equal(introAngle(lane(c, 'window', 'start'), at), 0);
    assert.equal(stretchAmount(9, lane(c, 'window'), at), 0);
    assert.equal(stretchAmount(9, lane(c, 'cruise'), at), 0);
    if (c > 0) assert.equal(introAngle(lane(c, 'cruise', 'ok'), at), 0);
  }
  assert.equal(stretchAmount(9, lane(9, 'cruise'), 1000), 0);
  assert.equal(stretchAmount(9, lane(9, 'cruise'), 2500), 1);
  assert.equal(introAngle(undefined, 5), 0);
  assert.equal(winAngle(0), 0);
  assert.ok(Math.abs(winAngle(1800) - Math.PI) < 1e-9);
});

test('a hero always drives the same body, and all three are in use', () => {
  const ids = ['thunder_ronin', 'azure_blade', 'flame_pillar', 'zoro', 'a', 'b', 'c', 'd', ''];
  assert.deepEqual(ids.map(bodyStyleFor), ids.map(bodyStyleFor));
  assert.equal(new Set(ids.map(bodyStyleFor)).size, 3);
});
