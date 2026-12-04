import assert from 'node:assert/strict';
import test from 'node:test';
import { createPixelFxLayer, heroRamp, sparkRamp } from '../components/exercises/vocabulary-blocks/pixel-fx-layer.ts';

globalThis.ImageData ??= class { constructor(w, h) { this.width = w; this.height = h; this.data = new Uint8ClampedArray(w * h * 4); } };

function fakeCanvas() {
  const shots = [];
  return {
    shots,
    width: 0, height: 0, style: {},
    getContext: () => ({ putImageData: (img) => shots.push(Uint8ClampedArray.from(img.data)), clearRect: () => shots.push(null) }),
  };
}
const lit = (data) => data.reduce((n, v, i) => n + (i % 4 === 3 && v > 0 ? 1 : 0), 0);
const hit = (over = {}) => ({ x: 280, y: 90, floorY: 140, scale: 2, colors: ['#22d3ee', '#3b82f6', '#e0f2fe'], form: 2, finisher: false, firstOfBeat: true, seed: 5, ...over });

test('hero colors become dark-to-bright ramps; odd colors fall back to the effect palette', () => {
  assert.deepEqual(heroRamp(['#204060', '#000000', '#e0f2fe']), ['#0a131d', '#13263a', '#204060', '#e0f2fe', '#ffffff']);
  assert.equal(heroRamp(['red', '#000000', '#ffffff']), undefined);
  assert.equal(sparkRamp(['#000000', '#3b82f6', '#fff'])[0], '#ffffff');
});

test('a hit paints pixels, holds still during hit-stop and clears itself once finished', () => {
  const layer = createPixelFxLayer();
  const canvas = fakeCanvas();
  layer.hit(hit(), 0);
  assert.equal(layer.count, 2, 'form 2 first hit: impact plus double slash');
  layer.render(canvas, 360, 160, 2, 1 / 60, false, 16);
  assert.equal(canvas.width, 180);
  assert.ok(lit(canvas.shots.at(-1)) > 10, 'the hit draws visible pixels');

  layer.render(canvas, 360, 160, 2, 1 / 60, true, 32);
  layer.render(canvas, 360, 160, 2, 1 / 60, true, 48);
  assert.deepEqual(canvas.shots.at(-1), canvas.shots.at(-2), 'frozen frames are identical');

  for (let i = 0; i < 80; i++) layer.render(canvas, 360, 160, 2, 1 / 60, false, 64 + i * 16);
  assert.equal(layer.count, 0);
  assert.equal(canvas.shots.at(-1), null, 'the canvas is cleared when nothing is left');
});

test('only the first hit of a beat draws a slash; finishers use the critical hit alone; still hits expire', () => {
  const layer = createPixelFxLayer();
  layer.hit(hit({ firstOfBeat: false }), 0);
  assert.equal(layer.count, 1);
  layer.hit(hit({ finisher: true }), 0);
  assert.equal(layer.count, 2);
  layer.reset();
  layer.hit(hit({ form: 3 }), 0, true);
  assert.equal(layer.count, 1, 'reduced motion: no slash');
  const canvas = fakeCanvas();
  layer.render(canvas, 360, 160, 2, 1 / 60, false, 100);
  assert.ok(lit(canvas.shots.at(-1)) > 0);
  layer.render(canvas, 360, 160, 2, 1 / 60, false, 500);
  assert.equal(layer.count, 0);
});

test('fit squeezes a long effect into the exchange and stops loops in time', async () => {
  const { PFX } = await import('../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts');
  const layer = createPixelFxLayer();
  const canvas = fakeCanvas();
  const at = { x: 200, y: 80, floorY: 140, scale: 2, seed: 3 };
  layer.spawn(PFX.meteor, { ...at, fit: 1 }, 0); // 5 s effect
  layer.spawn(PFX.tornado, { ...at, fit: 0.5 }, 0); // loop
  for (let i = 0; i < 90; i++) layer.render(canvas, 360, 160, 2, 1 / 60, false, i * 16);
  assert.equal(layer.count, 0, 'both end within 1.5 s');
});

test('every boss has its own effects and every move keeps three blows inside the strike window', async () => {
  const { BOSS_FX, SKILL_BURST, ULTI_PAYLOAD, elementOf } = await import('../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts');
  const combat = await import('../components/exercises/vocabulary-blocks/combat-engine.ts');
  const { DEFAULT_BOSS_ORDER } = await import('../components/exercises/vocabulary-blocks/boss-stages.ts');
  for (const id of DEFAULT_BOSS_ORDER) {
    const fx = BOSS_FX[id];
    assert.ok(fx.charge?.meta && fx.hit?.meta && fx.ulti?.meta && fx.death?.meta, id);
    for (const k of [0, 1, 2]) {
      const hits = combat.bossAttackHits(combat.selectBossSkill(id, k));
      assert.equal(hits.length, 3);
      assert.ok(hits.every((h, i) => h > 0.28 && h < 0.74 && (i === 0 || h > hits[i - 1])), `${id} ${hits}`);
    }
  }
  assert.notDeepEqual(combat.bossAttackHits('shieldRam'), combat.bossAttackHits('clawFrenzy'));
  assert.equal(elementOf(undefined), 'arcane');
  for (const table of [SKILL_BURST, ULTI_PAYLOAD]) for (const mod of Object.values(table)) assert.ok(mod.meta?.duration, 'real effect');
});
