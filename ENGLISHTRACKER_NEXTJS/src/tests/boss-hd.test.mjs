import assert from 'node:assert/strict';
import test from 'node:test';
import { paintBossPixels, HD_BOSSES } from '../components/exercises/vocabulary-blocks/boss-hd/pixels.ts';
import { drawHdBoss } from '../components/exercises/vocabulary-blocks/boss-hd/index.ts';
import { POSE_FRAMES } from '../components/exercises/vocabulary-blocks/boss-hd/rig.ts';
import { BOSS_FALL_MS } from '../components/exercises/vocabulary-blocks/boss-art.ts';
import { DEFAULT_BOSS_ORDER } from '../components/exercises/vocabulary-blocks/boss-stages.ts';
import { classicBattle } from '../components/exercises/vocabulary-blocks/battle-flags.ts';

const W = 96, H = 72;
const look = { phase: 1, damage: 0 };
const paint = (id, pose = 'idle', frame = 0, more = {}) => paintBossPixels(id, pose, frame, { ...look, ...more });
const differ = (a, b) => a.reduce((n, v, i) => n + (v !== b[i] ? 1 : 0), 0);
function bounds(px) {
  let x0 = W, x1 = 0, y0 = H, y1 = 0, n = 0;
  for (let i = 0; i < px.length; i++) {
    if (!px[i]) continue;
    n++;
    const x = i % W, y = (i / W) | 0;
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  return { n, width: x1 - x0 + 1, top: y0, bottom: y1 };
}

test('all eight bosses are drawn big: twice a hero wide, tall, feet on the floor', () => {
  assert.deepEqual(Object.keys(HD_BOSSES).sort(), [...DEFAULT_BOSS_ORDER].sort());
  for (const id of DEFAULT_BOSS_ORDER) {
    const b = bounds(paint(id));
    assert.ok(b.n > 1600, `${id} has ${b.n} pixels`);
    assert.ok(b.width >= 48, `${id} is only ${b.width} wide`);
    assert.ok(b.top <= 14, `${id} starts at ${b.top}`);
    assert.ok(b.bottom >= 68, `${id} stands at ${b.bottom}`);
  }
});

test('every pose has its own silhouette and the idle breathes', () => {
  for (const id of DEFAULT_BOSS_ORDER) {
    const idle = paint(id);
    for (const pose of ['windup', 'attack', 'hit', 'stunned', 'laugh', 'flex', 'dash']) {
      const moved = differ(idle, paint(id, pose));
      assert.ok(moved > 250, `${id} ${pose} changes only ${moved} pixels`);
    }
    const frames = new Set(Array.from({ length: POSE_FRAMES.idle }, (_, f) => paint(id, 'idle', f).join()));
    assert.ok(frames.size >= 4, `${id} idle has ${frames.size} distinct frames`);
  }
});

test('phase two changes shape, wear strips armour, the hidden boss is black with lit eyes', () => {
  for (const id of DEFAULT_BOSS_ORDER) {
    const one = paint(id);
    assert.ok(differ(one, paint(id, 'idle', 0, { phase: 2 })) > 120, `${id} phase 2`);
    assert.ok(differ(one, paint(id, 'idle', 0, { damage: 2 })) > 25, `${id} damage`);
    const colors = new Set(paint(id, 'idle', 0, { shadow: true }).filter(Boolean));
    assert.ok(colors.size <= 3, `${id} shadow uses ${colors.size} colours`);
    assert.ok(colors.has(0xff2d2dff), `${id} shadow eyes are lit red`);
  }
});

test('a pose frame is cheap enough to paint during idle time', () => {
  for (const id of DEFAULT_BOSS_ORDER) paint(id);
  const t0 = performance.now();
  for (const id of DEFAULT_BOSS_ORDER) for (let f = 0; f < 8; f++) paint(id, 'idle', f, { phase: 2 });
  const each = (performance.now() - t0) / 64;
  assert.ok(each < 25, `a frame takes ${each.toFixed(1)} ms`);
});

function fakeCanvas() {
  const ops = [];
  const ctx = new Proxy({ canvas: null }, {
    get: (target, name) => {
      if (name === 'canvas') return target.canvas;
      if (name === 'createImageData') return (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) });
      return (...args) => {
        ops.push(name);
        for (const v of args) if (typeof v === 'number') assert.ok(Number.isFinite(v), `${String(name)} ${v}`);
      };
    },
    set: (target, name, value) => { if (name === 'canvas') target.canvas = value; return true; },
  });
  const canvas = { width: 0, height: 0, getContext: () => ctx };
  ctx.canvas = canvas;
  return { canvas, ops };
}

test('drawing covers every pose and the whole knockdown, and skips frames that did not change', () => {
  globalThis.document = { createElement: () => fakeCanvas().canvas };
  try {
    for (const id of DEFAULT_BOSS_ORDER) {
      const { canvas, ops } = fakeCanvas();
      for (const pose of ['idle', 'dash', 'windup', 'attack', 'hit', 'stunned', 'laugh', 'flex', 'fall', 'defeated']) {
        for (let t = 0; t <= BOSS_FALL_MS + 200; t += 55) drawHdBoss(canvas, id, pose, 1, { poseMs: t, clockMs: 5000 + t, damage: 2, enraged: pose !== 'idle' });
      }
      assert.deepEqual([canvas.width, canvas.height], [W, H]);
      assert.ok(ops.includes('drawImage') && ops.includes('fillRect'));
      const still = fakeCanvas();
      drawHdBoss(still.canvas, id, 'idle', 0, { poseMs: 0, clockMs: 1000 });
      const first = still.ops.length;
      drawHdBoss(still.canvas, id, 'idle', 0, { poseMs: 10, clockMs: 1010 });
      assert.equal(still.ops.length, first, `${id} repaints an unchanged idle frame`);
    }
  } finally {
    delete globalThis.document;
  }
});

test('the aura thickens with each pip of rage', () => {
  globalThis.document = { createElement: () => fakeCanvas().canvas };
  try {
    const rects = (rage) => {
      const { canvas, ops } = fakeCanvas();
      drawHdBoss(canvas, 'curse_king', 'idle', 0, { poseMs: 0, clockMs: 1000, rage });
      return ops.filter((op) => op === 'fillRect').length;
    };
    assert.ok(rects(1) > rects(0) + 20, 'no flames at one pip');
    assert.ok(rects(2) >= rects(1));
  } finally {
    delete globalThis.document;
  }
});

test('?classic=1 is remembered for the tab and ?classic=0 turns it off', () => {
  const store = new Map();
  const win = { location: { search: '?classic=1' }, sessionStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) } };
  globalThis.window = win;
  try {
    assert.equal(classicBattle(), true);
    win.location.search = '';
    assert.equal(classicBattle(), true);
    win.location.search = '?classic=0';
    assert.equal(classicBattle(), false);
  } finally {
    delete globalThis.window;
  }
});
