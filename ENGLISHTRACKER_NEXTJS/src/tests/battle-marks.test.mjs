import assert from 'node:assert/strict';
import test from 'node:test';
import { MARK_CANVAS, MARK_SPOTS, NO_MARKS, drawMarks, markGlyph, marksAt, markInk, marksMoving } from '../components/exercises/vocabulary-blocks/battle-marks.ts';
import { defeatCells } from '../components/exercises/vocabulary-blocks/boss-defeat.ts';
import { elementOf } from '../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts';
import { AFTERSHOCK } from '../components/exercises/vocabulary-blocks/hero-identity/ulti-aftershock.ts';
import { HERO_IDENTITY, schoolOf } from '../components/exercises/vocabulary-blocks/hero-identity/index.ts';
import { heroUltiAt } from '../components/exercises/vocabulary-blocks/hero-identity/ulti-evolution.ts';
import { getWarriorKit } from '../components/exercises/vocabulary-blocks/combat-engine.ts';
import { ultiPeakMs, ULTI_PEAK_BUDGET_MS } from '../components/exercises/vocabulary-blocks/fx-budget.ts';

const COLORS = ['#101010', '#ff0000', '#ffff00'];
/** Pixels the brands paint, as x,y -> colour. */
function paint(state, now, still) {
  const px = new Map();
  const ctx = {
    fillStyle: '',
    clearRect: () => px.clear(),
    fillRect(x, y, w, h) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px.set(`${x + i},${y + j}`, this.fillStyle); },
  };
  drawMarks(ctx, 'flame', COLORS, { ...NO_MARKS, ...state }, now, still);
  return px;
}

test('one brand per right answer, four at most, none left after the ultimate', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 9, 10].map(marksAt), [0, 1, 2, 3, 4, 0, 1, 4, 0]);
  assert.equal(MARK_SPOTS.length, 4);
});

test('brands stay on the boss, below its face, and never touch each other', () => {
  const px = paint({ count: 4 }, 9999);
  for (const key of px.keys()) {
    const [x, y] = key.split(',').map(Number);
    assert.ok(x >= 18 && x < MARK_CANVAS.w - 18 && y >= 28 && y < MARK_CANVAS.h, `pixel at ${key}`);
  }
  for (let i = 0; i < 4; i++) for (let j = 0; j < i; j++) {
    const [a, b] = [MARK_SPOTS[i], MARK_SPOTS[j]];
    assert.ok(Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) > 9, `brands ${i} and ${j} overlap`);
  }
});

test('a stamp flashes then rests, the ultimate sets the brands off one by one, a mistake dissolves them', () => {
  const stamp = { count: 2, stampedAt: 1000 };
  assert.ok([...paint(stamp, 1010).values()].includes('#ffffff'));
  assert.ok(marksMoving({ ...NO_MARKS, ...stamp }, 1010) && !marksMoving({ ...NO_MARKS, ...stamp }, 1400));
  assert.ok(![...paint(stamp, 1400).values()].includes('#ffffff'));

  const burst = { ...NO_MARKS, count: 4, burstAt: 1000 };
  assert.ok(paint(burst, 1050).size > 0, 'the last brand still waits while the first one bursts');
  assert.ok(marksMoving(burst, 1300) && !marksMoving(burst, 1500), 'the chain lasts under half a second');
  assert.equal(paint(burst, 1500).size, 0);

  const fade = { count: 3, fadeAt: 1000 };
  assert.ok(paint(fade, 1160).size < paint(fade, 1000).size && paint(fade, 1160).size > 0);
  assert.equal(paint(fade, 1330).size, 0);
});

test('reduced motion: brands appear and go without playing', () => {
  assert.deepEqual(paint({ count: 2, stampedAt: 1000 }, 1001, true), paint({ count: 2 }, 9999));
  assert.equal(paint({ count: 2, burstAt: 1000 }, 1001, true).size, 0);
  assert.equal(paint({ count: 2, fadeAt: 1000 }, 1001, true).size, 0);
});

test('the brands of the heroes are varied, and every element takes the whole boss apart in its own order', () => {
  const used = new Set();
  for (const id of Object.keys(HERO_IDENTITY)) {
    const element = elementOf(getWarriorKit(id)?.finisherFx);
    used.add(markGlyph(element, schoolOf(id)));
  }
  assert.ok(used.size >= 10, `only ${used.size} different brands`);
  const alpha = new Uint8Array(64 * 48);
  for (let y = 10; y < 44; y++) for (let x = 20; x < 46; x++) alpha[y * 64 + x] = 255;
  const orders = new Set();
  for (const element of ['fire', 'water', 'wind', 'shadow', 'arcane', 'earth', 'ice', 'tech', 'holy', 'nature', 'lightning']) {
    const cells = defeatCells(alpha, element);
    assert.equal(cells.length, 34 * 26, element);
    assert.ok(cells.every((c) => c.at >= 0 && c.at < 0.7), `${element} leaves part of the boss standing`);
    orders.add(cells.map((c) => c.at.toFixed(2)).join());
  }
  assert.equal(orders.size, 11);
});

test('every evolved ultimate leaves an aftershock behind its payoff, longest at four stars, inside the budget', () => {
  for (const id of Object.keys(HERO_IDENTITY)) {
    assert.ok(AFTERSHOCK[id], `${id} has no aftershock`);
    assert.ok(!heroUltiAt(id, 1).phases.some((p) => p.aftershock), `${id} ★1 is a single beat`);
    const after = heroUltiAt(id, 4).phases.at(-1);
    assert.ok(after.aftershock, `${id} ★4 has no second beat`);
    for (const star of [2, 3, 4]) {
      const { phases } = heroUltiAt(id, star);
      const last = phases.at(-1);
      if (!last.aftershock) continue;
      const payoff = phases.at(-2);
      assert.ok(last.start > payoff.start, `${id} ★${star}`);
      assert.ok(last.fit <= after.fit, `${id} ★${star} is longer than ★4`);
      assert.ok(ultiPeakMs({ ulti: { phases } }) <= ULTI_PEAK_BUDGET_MS, `${id} ★${star} over budget`);
    }
  }
});

test('no effect worn by the boss paints a second, standing boss over the one being struck', async () => {
  const { createPixelFxLayer } = await import('../components/exercises/vocabulary-blocks/pixel-fx-layer.ts');
  const { PFX } = await import('../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts');
  const { probeCanvas } = await import('./contact-probe.mjs');
  const W = 240, H = 110, w = 30, h = 44, X = 150, FLOOR = 90;
  // Two bosses of the same shape and brightness but another colour: whatever differs between the two pictures is a copy of the body.
  const bodyOf = (r, g, b) => {
    const rgba = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < w * h; i++) rgba.set([r, g, b, 255], i * 4);
    return { w, h, rgba, dx: 0, dy: 30 };
  };
  const film = (fx, at, body) => {
    const layer = createPixelFxLayer();
    layer.boss(body);
    const front = probeCanvas(), back = probeCanvas();
    layer.render(front, W, H, 1, 0, false, 0, back);
    layer.cue({ fx, at }, { x: X, y: 60, floorY: FLOOR, scale: 1, seed: 7 }, 0, 1.2);
    const frames = [];
    for (let k = 1; k <= 36; k++) {
      layer.render(front, W, H, 1, 1 / 30, false, k * 33, back);
      frames.push(front.last ? Uint8ClampedArray.from(front.last) : null);
    }
    return frames;
  };
  const worn = Object.entries(PFX).filter(([, m]) => m.meta?.actor && m.meta.tags?.some((t) => t === 'status' || t === 'spawn'));
  assert.ok(worn.length > 20);
  for (const [fx] of worn) for (const at of ['boss', 'floor']) {
    const a = film(fx, at, bodyOf(150, 60, 60)), b = film(fx, at, bodyOf(60, 88, 150));
    let copied = 0;
    a.forEach((f, n) => {
      if (!f || !b[n]) return;
      let same = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = ((FLOOR - h + y) * W + X - w / 2 + x) * 4;
        if (f[i + 3] > 60 && (f[i] !== b[n][i] || f[i + 1] !== b[n][i + 1] || f[i + 2] !== b[n][i + 2])) same++;
      }
      copied = Math.max(copied, same);
    });
    assert.ok(copied < w * h * 0.03, `${fx}@${at} repaints the boss (${copied} px)`);
  }
});

test('screen covers reach every edge of a wide arena, and none is pinned to a fighter', async () => {
  const { createPixelFxLayer } = await import('../components/exercises/vocabulary-blocks/pixel-fx-layer.ts');
  const { probeCanvas } = await import('./contact-probe.mjs');
  const W = 373, H = 117;
  for (const [fx, at] of [['slashWipe', 'sky'], ['iris', 'screen'], ['pixelDissolve', 'screen'], ['impactFrame', 'boss']]) {
    const layer = createPixelFxLayer();
    const front = probeCanvas(), back = probeCanvas();
    layer.render(front, W, H, 1, 0, false, 0, back);
    layer.cue({ fx, at }, { x: 310, y: 70, floorY: 105, scale: 1, seed: 7 }, 0, 1);
    // At its fullest moment.
    let solid = 0;
    for (let k = 1; k <= 30; k++) {
      layer.render(front, W, H, 1, 1 / 30, false, k * 33, back);
      for (const c of [front, back]) {
        let n = 0;
        for (let i = 3; c.last && i < c.last.length; i += 4) if (c.last[i] > 90) n++; // softened: the stage darkens, it is never blacked out
        solid = Math.max(solid, n);
      }
    }
    assert.ok(solid > W * H * 0.97, `${fx} covers the whole arena (${Math.round((solid / (W * H)) * 100)}%)`);
  }
});

test('the sky of an ultimate spans the whole arena, stays behind the fighters and never hides the stage', async () => {
  const { createPixelFxLayer } = await import('../components/exercises/vocabulary-blocks/pixel-fx-layer.ts');
  const { probeCanvas } = await import('./contact-probe.mjs');
  const W = 373, H = 117;
  // However a cue asks for it: hung on the hero, on the floor, or with no layer at all.
  for (const cue of [{ fx: 'storm', at: 'hero', layer: 'back' }, { fx: 'rain', at: 'floor' }, { fx: 'blizzard', at: 'screen', layer: 'front' }, { fx: 'slashWipe' }]) {
    const layer = createPixelFxLayer();
    const front = probeCanvas(), back = probeCanvas();
    layer.render(front, W, H, 1, 0, false, 0, back);
    layer.cue(cue, { x: 310, y: 70, floorY: 105, scale: 1, seed: 7, hx: 70, hy: 80 }, 0, 2);
    let left = 0, right = 0, strongest = 0;
    for (let k = 1; k <= 24; k++) {
      layer.render(front, W, H, 1, 1 / 30, false, k * 33, back);
      assert.ok(!front.last || !front.last.some((v) => v), `${cue.fx} paints nothing over the fighters`);
      for (let i = 3; i < back.last.length; i += 4) if (back.last[i]) {
        const x = ((i - 3) / 4) % W;
        if (x < 20) left++;
        if (x >= W - 20) right++;
        strongest = Math.max(strongest, back.last[i]);
      }
    }
    assert.ok(left > 50 && right > 50, `${cue.fx} reaches both sides (${left}, ${right})`);
    assert.ok(strongest < 200, `${cue.fx} lets the stage show through (${strongest})`);
  }
});

test('what falls onto its own ground keeps that ground on the arena floor', async () => {
  const { createPixelFxLayer } = await import('../components/exercises/vocabulary-blocks/pixel-fx-layer.ts');
  const { probeCanvas } = await import('./contact-probe.mjs');
  const W = 240, H = 117;
  // Dropped from the sky or simply standing on the floor: the same picture, frame for frame.
  const shots = [{ fx: 'meteor', at: 'sky', motion: 'drop' }, { fx: 'meteor', at: 'floor' }].map((cue) => {
    const layer = createPixelFxLayer();
    const front = probeCanvas(), back = probeCanvas();
    layer.render(front, W, H, 1, 0, false, 0, back);
    layer.cue(cue, { x: 170, y: 70, floorY: 105, scale: 1, seed: 7 }, 0, 0.75);
    return Array.from({ length: 20 }, (_, k) => {
      layer.render(front, W, H, 1, 1 / 30, false, (k + 1) * 33, back);
      return front.last ? Buffer.from(front.last).toString('base64') : '';
    });
  });
  assert.ok(shots[0].some(Boolean), 'the meteor shows');
  assert.ok(shots[0].every((s, i) => s === shots[1][i]), 'its crater never hangs in the air');
});

test('every hero colour reads on a dark boss once it is mark ink', () => {
  const light = (hex) => [0.2126, 0.7152, 0.0722].reduce((sum, k, i) => sum + k * (parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255) ** 2.2, 0);
  for (const hex of ['#7f1d1d', '#15803d', '#1e3a8a', '#000000', '#fbbf24']) assert.ok(light(markInk(hex)) >= 0.31, `${hex} -> ${markInk(hex)}`);
  assert.equal(markInk('#fbbf24'), '#fbbf24', 'a bright colour is left alone');
});
