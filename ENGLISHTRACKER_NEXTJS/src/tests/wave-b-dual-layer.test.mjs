import assert from 'node:assert/strict';
import test from 'node:test';
import { createPixelFxLayer } from '../components/exercises/vocabulary-blocks/pixel-fx-layer.ts';
import { PFX, BOSS_FX } from '../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts';
import { HERO_IDENTITY } from '../components/exercises/vocabulary-blocks/hero-identity/index.ts';
import { warmListFor } from '../components/exercises/vocabulary-blocks/fx-warmup.ts';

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

const BASE_AT = { x: 240, y: 100, floorY: 140, scale: 2, seed: 5, hx: 80, hy: 100 };

test('render() keeps backward compatibility when backCanvas is omitted', () => {
  const layer = createPixelFxLayer();
  const frontCanvas = fakeCanvas();
  layer.cue({ fx: 'hitSpark', palette: 'own' }, BASE_AT, 0, 0.5);
  assert.doesNotThrow(() => layer.render(frontCanvas, 360, 160, 2, 1 / 60, false, 16));
  assert.ok(lit(frontCanvas.shots.at(-1)) > 0, 'single-canvas mode still draws pixels onto frontCanvas');
});

test("dual-layer render routes layer='back' cues solely to backCanvas (including draw-only modules)", () => {
  for (const fx of ['butterfly', 'runeCircle']) {
    const layer = createPixelFxLayer();
    const frontCanvas = fakeCanvas();
    const backCanvas = fakeCanvas();
    layer.cue({ fx, layer: 'back', at: 'hero', palette: 'own' }, BASE_AT, 0, 0.8);
    layer.render(frontCanvas, 360, 160, 2, 1 / 60, false, 16, backCanvas);

    assert.ok(lit(backCanvas.shots.at(-1)) > 0, `${fx} with layer='back' must paint backCanvas`);
    assert.equal(lit(frontCanvas.shots.at(-1)), 0, `${fx} with layer='back' must leave 0 lit pixels on frontCanvas`);
  }
});

test("dual-layer render routes layer='front' cues solely to frontCanvas", () => {
  for (const fx of ['hitSpark', 'divineShield']) {
    const layer = createPixelFxLayer();
    const frontCanvas = fakeCanvas();
    const backCanvas = fakeCanvas();
    layer.cue({ fx, layer: 'front', palette: 'own' }, BASE_AT, 0, 0.6);
    layer.render(frontCanvas, 360, 160, 2, 1 / 60, false, 16, backCanvas);

    assert.ok(lit(frontCanvas.shots.at(-1)) > 0, `${fx} with layer='front' must paint frontCanvas`);
    assert.equal(lit(backCanvas.shots.at(-1)), 0, `${fx} with layer='front' must leave 0 lit pixels on backCanvas`);
  }
});

test('dual-layer render splits drawBack to backCanvas and draw to frontCanvas when cue.layer is omitted', () => {
  const dualEntry = Object.entries(PFX).find(
    ([name, mod]) => name === 'divineShield' && typeof mod.drawBack === 'function',
  ) ?? Object.entries(PFX).find(([, mod]) => typeof mod.drawBack === 'function' && !mod.meta?.tags?.includes('weather'));
  assert.ok(dualEntry, 'at least one non-weather PFX module defines drawBack');

  const [fxName] = dualEntry;
  const layer = createPixelFxLayer();
  const frontCanvas = fakeCanvas();
  const backCanvas = fakeCanvas();

  layer.cue({ fx: fxName, palette: 'own' }, BASE_AT, 0, 0.8);
  layer.render(frontCanvas, 360, 160, 2, 1 / 60, false, 16, backCanvas);

  assert.ok(lit(backCanvas.shots.at(-1)) > 0, `${fxName} drawBack must render onto backCanvas`);
  assert.ok(lit(frontCanvas.shots.at(-1)) > 0, `${fxName} draw must render onto frontCanvas`);
});

test('split MAX_LIVE_BACK (6) + MAX_LIVE_FRONT (12) allows 6 back + 10 front cues with zero drops', () => {
  const layer = createPixelFxLayer();
  const frontCanvas = fakeCanvas();
  const backCanvas = fakeCanvas();

  for (let i = 0; i < 6; i++) {
    layer.cue({ fx: 'runeCircle', layer: 'back', palette: 'own' }, { ...BASE_AT, seed: i + 1 }, 0, 0.8);
  }
  for (let i = 0; i < 10; i++) {
    layer.cue({ fx: 'hitSpark', layer: 'front', palette: 'own' }, { ...BASE_AT, seed: i + 20 }, 0, 0.8);
  }

  assert.equal(layer.droppedCount, 0, '6 back + 10 front (total 16) must not drop under split 6/12 caps');
  assert.equal(layer.count, 16);

  layer.render(frontCanvas, 360, 160, 2, 1 / 60, false, 16, backCanvas);
  assert.ok(lit(backCanvas.shots.at(-1)) > 0, 'backCanvas renders live back cues');
  assert.ok(lit(frontCanvas.shots.at(-1)) > 0, 'frontCanvas renders live front cues');
});

test('Enter-skip reset() clears backCanvas, frontCanvas and queued cues within <= 16 ms', () => {
  const layer = createPixelFxLayer();
  const frontCanvas = fakeCanvas();
  const backCanvas = fakeCanvas();

  layer.cue({ fx: 'butterfly', layer: 'back', at: 'hero', palette: 'own' }, BASE_AT, 0, 1.0);
  layer.cue({ fx: 'hitSpark', layer: 'front', palette: 'own' }, BASE_AT, 0, 1.0);
  layer.cue({ fx: 'critHit', layer: 'front', delay: 0.4, palette: 'own' }, BASE_AT, 0, 0.6);

  layer.render(frontCanvas, 360, 160, 2, 1 / 60, false, 16, backCanvas);
  assert.ok(lit(backCanvas.shots.at(-1)) > 0, 'backCanvas was painted before reset');
  assert.ok(lit(frontCanvas.shots.at(-1)) > 0, 'frontCanvas was painted before reset');

  const t0 = performance.now();
  layer.reset();
  layer.render(frontCanvas, 360, 160, 2, 1 / 60, false, 32, backCanvas);
  const elapsedMs = performance.now() - t0;

  assert.ok(elapsedMs < 16, `reset() + render() took ${elapsedMs.toFixed(2)}ms, expected < 16ms`);
  assert.equal(layer.count, 0, 'all live effects are cleared immediately');
  assert.equal(layer.waitingCount, 0, 'all waiting effects are cleared immediately');
  assert.equal(frontCanvas.shots.at(-1), null, 'frontCanvas received clearRect');
  assert.equal(backCanvas.shots.at(-1), null, 'backCanvas received clearRect');

  // Advancing past the queued cue delay must not respawn cancelled cues.
  layer.render(frontCanvas, 360, 160, 2, 1 / 60, false, 1000, backCanvas);
  assert.equal(layer.count, 0, 'delayed queued cues were cancelled by reset()');
});

test("warmListFor('water_breather', ...) honors Option A scoped warmup (<= 15 hero-only, <= 36 with spectral_lich) and skips unused SKILL_SLASH entries", () => {
  const heroOnly = warmListFor('water_breather', undefined);
  assert.ok(heroOnly.length <= 15, `expected <= 15 hero-only warmed effects, got ${heroOnly.length}: ${heroOnly.join(', ')}`);

  const names = warmListFor('water_breather', 'spectral_lich');
  assert.ok(names.length <= 36, `expected <= 36 warmed effects with spectral_lich, got ${names.length}: ${names.join(', ')}`);

  const hero = HERO_IDENTITY.water_breather;
  for (const cue of [...hero.techniques.flatMap((t) => t.cues), ...hero.finisher.cues, ...hero.ulti.phases]) {
    assert.ok(heroOnly.includes(cue.fx), `hero cue ${cue.fx} must be warmed in hero-only list`);
    assert.ok(names.includes(cue.fx), `hero cue ${cue.fx} must be warmed in hero+boss list`);
  }
  for (const mod of Object.values(BOSS_FX.spectral_lich)) {
    const bossFxName = Object.entries(PFX).find(([, m]) => m === mod)?.[0];
    if (bossFxName) assert.ok(names.includes(bossFxName), `spectral_lich core fx ${bossFxName} must be warmed`);
  }

  assert.equal(heroOnly.includes('spinSlash'), false, 'unused SKILL_SLASH spinSlash must not be warmed for water_breather');
  assert.equal(heroOnly.includes('doubleSlash'), false, 'unused SKILL_SLASH doubleSlash must not be warmed for water_breather');
  assert.equal(names.includes('spinSlash'), false, 'unused SKILL_SLASH spinSlash must not be warmed for water_breather');
  assert.equal(names.includes('doubleSlash'), false, 'unused SKILL_SLASH doubleSlash must not be warmed for water_breather');
});
