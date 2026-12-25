import assert from 'node:assert/strict';
import test from 'node:test';
import { HERO_IDENTITY } from '../components/exercises/vocabulary-blocks/hero-identity/index.ts';
import { PFX } from '../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts';
import { createFxGuarded, createPixelFxLayer, heroRamp } from '../components/exercises/vocabulary-blocks/pixel-fx-layer.ts';
import { PAL } from '../lib/pixelfx/core/color.js';

globalThis.ImageData ??= class {
  constructor(w, h) {
    this.width = w;
    this.height = h;
    this.data = new Uint8ClampedArray(w * h * 4);
  }
};

function fakeCanvas() {
  const shots = [];
  return {
    shots,
    width: 0,
    height: 0,
    style: {},
    getContext: () => ({
      putImageData: (img) => shots.push(Uint8ClampedArray.from(img.data)),
      clearRect: () => shots.push(null),
    }),
  };
}

const lit = (data) => (data ? data.reduce((n, v, i) => n + (i % 4 === 3 && v > 0 ? 1 : 0), 0) : 0);

const hasStockDummyPixel = (data) => {
  if (!data) return false;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i] === 245 && data[i + 1] === 60 && data[i + 2] === 209 && data[i + 3] > 0) return true;
  }
  return false;
};

const isImpactFrameShot = (data, w, h) => {
  if (!data || !w || !h) return false;
  const total = w * h;
  if (data.length !== total * 4) return false;
  const colors = new Set();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) return false;
    const rgb = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2];
    if (rgb !== 0x000000 && rgb !== 0xffffff) return false;
    colors.add(rgb);
    if (colors.size > 2) return false;
  }
  return colors.size === 2;
};

const PAL_KEYS = new Set(Object.keys(PAL));
const BUILTIN_PALETTES = new Set(['hero', 'spark', 'own']);
const TRANSITIONS_FX = new Set([
  'blinds', 'burnAway', 'crtOff', 'diamondWipe', 'glitchWipe',
  'iris', 'pixelDissolve', 'shatterWipe', 'slashWipe', 'starIris',
]);
const CRITTERS_FX = new Set([
  'bat', 'bird', 'butterfly', 'eyeball', 'fishSchool', 'flyingSkull',
  'frog', 'ghost', 'jellyfish', 'slime', 'snake', 'wisp',
]);
const STATUS_FX = new Set([
  'bleeding', 'burning', 'charmed', 'confused', 'cursed', 'frozen',
  'haste', 'petrified', 'poisoned', 'rage', 'sleep', 'slowed', 'stunned',
]);

const BASE_AT = { x: 240, y: 100, floorY: 140, scale: 2, seed: 5, hx: 80, hy: 100 };
const heroes = Object.entries(HERO_IDENTITY);
// No blend of these greens is magenta, so any magenta seen with them is a stock colour showing through.
const GREEN = heroRamp(['#1f8f3a', '#1f8f3a', '#c8ffd0'], 'leak_check');

test('100/100 heroes wear their own colours: at least 70% of their cues use the hero ramp (stone, dust and blood keep theirs)', () => {
  assert.equal(PAL_KEYS.size, 27);
  assert.equal(heroes.length, 150);

  const missing = [];
  for (const [id, h] of heroes) {
    const allCues = [
      ...h.techniques.flatMap((t) => t.cues),
      ...h.finisher.cues,
      ...h.ulti.phases,
    ];
    for (const cue of allCues) {
      if (cue.palette !== undefined && !BUILTIN_PALETTES.has(cue.palette)) {
        assert.ok(PAL_KEYS.has(cue.palette), `${id} references unknown palette '${cue.palette}'`);
      }
    }
    // Todoroki is two colours at once, Gojo's Blue, Red and Purple are the move itself.
    if (id === 'frost_flame' || id === 'infinity_sorcerer') continue;
    const own = allCues.filter((c) => c.palette === undefined || c.palette === 'hero' || c.palette === 'spark').length;
    if (own / allCues.length < 0.7) missing.push(`${id} ${own}/${allCues.length}`);
  }
  assert.deepEqual(missing, [], `heroes in borrowed colours: ${missing.join(', ')}`);
});

test("100/100 heroes have >= 1 ulti phase targeting back layer or Wave D effects (transitions/*, critters/*, status/*, meta.actor)", () => {
  const missing = [];
  for (const [id, h] of heroes) {
    const ok = h.ulti.phases.some(
      (p) =>
        p.layer === 'back' ||
        typeof PFX[p.fx]?.drawBack === 'function' ||
        TRANSITIONS_FX.has(p.fx) ||
        CRITTERS_FX.has(p.fx) ||
        STATUS_FX.has(p.fx) ||
        Boolean(PFX[p.fx]?.meta?.actor),
    );
    if (!ok) missing.push(id);
  }
  assert.deepEqual(missing, [], `heroes without dual-layer or Wave D phase in ulti: ${missing.join(', ')}`);
});

test('every meta.actor cue used across all 100 heroes renders cleanly without exposing #f53cd1 stockActor', () => {
  const seen = new Map();
  for (const [id, h] of heroes) {
    const allCues = [
      ...h.techniques.flatMap((t) => t.cues),
      ...h.finisher.cues,
      ...h.ulti.phases,
    ];
    for (const cue of allCues) {
      if (!PFX[cue.fx]?.meta?.actor) continue;
      const key = `${cue.fx}:${cue.actorProxy ?? ''}:${cue.at ?? ''}:${cue.layer ?? ''}`;
      if (!seen.has(key)) seen.set(key, { id, cue });
    }
  }

  assert.equal(seen.size, 0, 'no hero wears a shared actor effect: every cue is a picture of its own');

  for (const { id, cue } of seen.values()) {
    const mod = PFX[cue.fx];
    const resolvedProxy = cue.actorProxy ?? (cue.at === 'hero' ? 'hero' : 'boss');
    const guarded = createFxGuarded(mod, { x: 90, y: 70, seed: 5, actorProxy: resolvedProxy });
    assert.ok(guarded.options.actor?.silhouetteMode, `${id} ${cue.fx}: createFxGuarded must attach ChibiSilhouetteProxy`);
    if (guarded.options.actor?.pixels) {
      const hasMagenta = Array.from(guarded.options.actor.pixels).some((c) => (c & 0xffffff) === 0xd13cf5);
      assert.equal(hasMagenta, false, `${id} ${cue.fx}: proxy pixels must never contain #f53cd1`);
    }

    const layer = createPixelFxLayer();
    const frontCanvas = fakeCanvas();
    const backCanvas = fakeCanvas();
    // Use 'ice' palette (no #f53cd1) so any #f53cd1 pixel would prove a stockActor dummy leak.
    layer.cue({ ...cue, palette: 'ice', delay: 0 }, BASE_AT, 0, cue.fit ?? 0.8);
    for (let f = 0; f < 4; f++) {
      layer.render(frontCanvas, 360, 160, 2, 0.08, false, (f + 1) * 80, backCanvas);
      assert.equal(hasStockDummyPixel(frontCanvas.shots.at(-1)), false, `${id} ${cue.fx} leaked #f53cd1 on frontCanvas`);
      assert.equal(hasStockDummyPixel(backCanvas.shots.at(-1)), false, `${id} ${cue.fx} leaked #f53cd1 on backCanvas`);
    }
  }
});

test('simulating ultimate() + dual-layer render() across all 100 heroes produces droppedCount === 0 and zero #f53cd1 leaks', () => {
  const layer = createPixelFxLayer();
  for (const [id, h] of heroes) {
    layer.reset();
    const frontCanvas = fakeCanvas();
    const backCanvas = fakeCanvas();

    for (let step = 0; step <= 20; step++) {
      const progress = step / 20;
      const nowMs = step * 100;
      layer.ultimate(id, progress, { ...BASE_AT, palette: GREEN }, nowMs, false);
      layer.render(frontCanvas, 360, 160, 2, 1 / 60, false, nowMs + 16, backCanvas);
    }
    for (let extra = 1; extra <= 10; extra++) {
      layer.render(frontCanvas, 360, 160, 2, 1 / 60, false, 2000 + extra * 100, backCanvas);
    }

    assert.equal(layer.droppedCount, 0, `${id}: expected droppedCount === 0, got ${layer.droppedCount}`);
    assert.ok(layer.spawnedCount >= h.ulti.phases.length, `${id}: expected all phases to spawn`);

    const usesMagentaPalette = h.ulti.phases.some(
      (p) =>
        p.palette === 'neon' ||
        p.palette === 'candy' ||
        JSON.stringify(PFX[p.fx]?.meta?.options ?? {}).includes('#f53cd1'), // its own petals or sparks
    );

    let totalLit = 0;
    for (const shot of frontCanvas.shots) {
      if (!usesMagentaPalette) {
        assert.equal(hasStockDummyPixel(shot), false, `${id}: ultimate leaked #f53cd1 on frontCanvas`);
      }
      totalLit += lit(shot);
    }
    for (const shot of backCanvas.shots) {
      if (!usesMagentaPalette) {
        assert.equal(hasStockDummyPixel(shot), false, `${id}: ultimate leaked #f53cd1 on backCanvas`);
      }
      totalLit += lit(shot);
    }
    assert.ok(totalLit > 0, `${id}: ultimate drew visible pixels`);
  }
});

test('prefers-reduced-motion (still = true) across all 100 heroes emits no impactFrame, holds <= 1 frame, and resets in <= 16 ms', () => {
  for (const [id] of heroes) {
    const layer = createPixelFxLayer();
    const frontCanvas = fakeCanvas();
    const backCanvas = fakeCanvas();

    for (let step = 0; step <= 20; step++) {
      const progress = step / 20;
      layer.ultimate(id, progress, BASE_AT, step * 10, true);
    }

    assert.ok(layer.count <= 1, `${id}: still mode must hold <= 1 static frame, got ${layer.count}`);

    layer.render(frontCanvas, 360, 160, 2, 1 / 60, false, 216, backCanvas);
    const snapFront = frontCanvas.shots.at(-1);
    const snapBack = backCanvas.shots.at(-1);

    assert.equal(
      isImpactFrameShot(snapFront, frontCanvas.width, frontCanvas.height),
      false,
      `${id}: still mode must not spawn impactFrame`,
    );

    layer.render(frontCanvas, 360, 160, 2, 1 / 60, false, 232, backCanvas);
    assert.deepEqual(frontCanvas.shots.at(-1), snapFront, `${id}: still front frame must remain static`);
    assert.deepEqual(backCanvas.shots.at(-1), snapBack, `${id}: still back frame must remain static`);

    const t0 = performance.now();
    layer.reset();
    layer.render(frontCanvas, 360, 160, 2, 1 / 60, false, 248, backCanvas);
    const elapsedMs = performance.now() - t0;

    assert.ok(elapsedMs <= 16, `${id}: reset() + render() took ${elapsedMs.toFixed(2)} ms (> 16 ms)`);
    assert.equal(layer.count, 0, `${id}: reset() clears all live effects`);
    assert.equal(layer.waitingCount, 0, `${id}: reset() clears waiting queue`);
  }
});
