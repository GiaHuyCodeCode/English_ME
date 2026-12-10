import assert from 'node:assert/strict';
import test from 'node:test';
import { createPixelFxLayer, frameSize, heroRamp, warmList } from '../components/exercises/vocabulary-blocks/pixel-fx-layer.ts';
import { HERO_IDENTITY } from '../components/exercises/vocabulary-blocks/hero-identity/index.ts';
import { PFX, BOSS_FX } from '../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts';

globalThis.ImageData ??= class { constructor(w, h) { this.width = w; this.height = h; this.data = new Uint8ClampedArray(w * h * 4); } };
const fakeCanvas = () => {
  const shots = [];
  return { shots, width: 0, height: 0, style: {}, getContext: () => ({ putImageData: (img) => shots.push(Uint8ClampedArray.from(img.data)), clearRect: () => shots.push(null) }) };
};
const at = { x: 280, y: 90, floorY: 170, hx: 100, hy: 100, scale: 2, seed: 5 };
const run = (layer, front, back, seconds) => { for (let i = 0; i < seconds * 60; i++) layer.render(front, 360, 192, 2, 1 / 60, false, i * 16, back); };

test('weather is painted behind the fighters, combat on the front', () => {
  const layer = createPixelFxLayer();
  const front = fakeCanvas();
  const back = fakeCanvas();
  layer.render(front, 360, 192, 2, 0, false, 0, back);
  layer.cue({ fx: 'rain', at: 'screen' }, at, 0, 1);
  run(layer, front, back, 0.5);
  assert.ok(back.shots.some(Boolean), 'the weather reaches the back canvas');
  assert.equal(front.shots.filter(Boolean).length, 0, 'nothing of it covers the actors');
});

test('the back layer repaints at most 15 times a second', () => {
  const layer = createPixelFxLayer();
  const front = fakeCanvas();
  const back = fakeCanvas();
  layer.render(front, 360, 192, 2, 0, false, 0, back);
  layer.cue({ fx: 'rain', at: 'screen' }, at, 0, 1);
  run(layer, front, back, 0.5);
  assert.ok(back.shots.filter(Boolean).length <= 9, String(back.shots.length));
});

test('reduced motion spawns no weather', () => {
  const layer = createPixelFxLayer();
  layer.render(fakeCanvas(), 360, 192, 2, 0, false, 0);
  layer.cue({ fx: 'rain', at: 'screen' }, { ...at, still: true }, 0, 1);
  assert.equal(layer.count, 0);
});

test('hero ramps are hue shifted and keep pure white for impact effects only', () => {
  const ramp = heroRamp(['#22aa44', '#000000', '#ccffdd']);
  assert.equal(ramp.length, 5);
  assert.ok(!ramp.includes('#ffffff'));
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(ramp[0].slice(i, i + 2), 16));
  const [r0, g0, b0] = [0x22, 0xaa, 0x44];
  assert.ok(b / g > b0 / g0, `the shadow leans cold: ${ramp[0]}`);
  assert.ok(r + g + b < r0 + g0 + b0);
});

test('the pixel frame is quantized, so a sliding keyboard does not reallocate it every pixel', () => {
  assert.equal(frameSize(360, 2), 184);
  assert.equal(frameSize(353, 2), 184);
  assert.ok(frameSize(361, 2) * 2 >= 361);
});

test('warm-up covers what this fight can spawn, not the whole catalog', () => {
  const list = warmList('thunder_ronin', 'magma_demon');
  const id = HERO_IDENTITY.thunder_ronin;
  for (const cue of [...id.techniques.flatMap((t) => t.cues), ...id.finisher.cues, ...id.ulti.phases]) assert.ok(list.includes(cue.fx), cue.fx);
  assert.ok(list.includes('impactFrame'));
  assert.ok(list.some((n) => PFX[n] === BOSS_FX.magma_demon.ulti));
  assert.ok(list.length < Object.keys(PFX).length / 2, `${list.length}`);
  assert.equal(new Set(list).size, list.length);
});
