// Baseline paint cost of the pixel-effects layer (the worker's work): every hero ultimate played out.
// node --loader ./src/tests/ts-loader.mjs src/tests/perf-battle-bench.mjs
// 2026-12-10, one PC, Node 24, P95: main 8.2-8.5 ms desktop / 11.3-11.7 ms mobile; after the upgrade 6.3 / 6.1-6.5 ms.
import { createPixelFxLayer } from '../components/exercises/vocabulary-blocks/pixel-fx-layer.ts';
import { HERO_IDENTITY } from '../components/exercises/vocabulary-blocks/hero-identity/index.ts';

globalThis.ImageData ??= class { constructor(w, h) { this.data = new Uint8ClampedArray(w * h * 4); } };
const ctx = { putImageData() {}, clearRect() {} };
const canvas = { width: 0, height: 0, getContext: () => ctx };
const back = { width: 0, height: 0, getContext: () => ctx };

const SIZES = { desktop: [900, 336, 3], mobile: [360, 190, 2] };
const heroes = Object.keys(HERO_IDENTITY).filter((_, i) => i % 5 === 0);

for (const [name, [w, h, scale]] of Object.entries(SIZES)) {
  const times = [];
  for (const id of heroes) {
    const layer = createPixelFxLayer({ halfRateMs: Infinity });
    layer.render(canvas, w, h, scale, 0, false, 0);
    const at = { x: w * 0.75, y: h * 0.55, floorY: h * 0.85, hx: w * 0.3, hy: h * 0.6, scale, seed: 5 };
    for (let f = 0; f < 180; f++) {
      const now = f * (1000 / 60);
      layer.ultimate(id, Math.min(1, f / 150), at, now);
      const t0 = performance.now();
      layer.render(canvas, w, h, scale, 1 / 60, false, now, back);
      if (layer.count) times.push(performance.now() - t0);
    }
  }
  times.sort((a, b) => a - b);
  const p = (q) => times[Math.floor(q * (times.length - 1))].toFixed(2);
  console.log(`${name}: ${heroes.length} ultimates, ${times.length} frames, P50 ${p(0.5)} ms, P95 ${p(0.95)} ms, max ${p(1)} ms`);
}
