// Simulates and paints the pixelfx battle effects off the main thread, into an OffscreenCanvas. A single
// explosion costs several ms per frame (tens of ms on its heaviest frames), and an ultimate stacks many of
// them: on the main thread that stalled the hero's dash and the boss's moves. Here it can only slow itself.
import { createPixelFxLayer, weatherTileSeed } from './pixel-fx-layer';
import { PFX } from './pixel-fx-catalog';
import { createFrame, clearFrame, createFx } from '../../../lib/pixelfx/core/index.js';
import type { PfxName, PixelFxCommand, PixelFxReply } from './pixel-fx-protocol';

const layer = createPixelFxLayer();
let canvas: OffscreenCanvas | null = null;
let backCanvas: OffscreenCanvas | null = null;
let size = { cssW: 0, cssH: 0, scale: 1 };
// Something changed since the last paint (a spawn or reset), so a frame that advances no time still paints.
let dirty = false;

// The first 1-3 draws of every effect cost 20-35 ms (cold JIT, first allocations): that was the freeze when an
// ultimate's orb or pillar first appeared. Draw each effect once into a scratch frame while the worker is idle,
// one per tick, so spawn calls interleave and real battle frames never meet a cold effect.
const MAX_WARMED = 64;
const warmed = new Set<PfxName>();
// One job is one draw (one effect at one point of its life), so a battle frame never waits behind more than one.
// The three draws of one effect share it (made by the first), so its setup, a noise bake for weather, runs once.
type WarmFx = { fx?: ReturnType<typeof createFx> };
const warmQueue: { mod: (typeof PFX)[PfxName]; seed: number; at: number; shared: WarmFx }[] = [];
const WARM_POINTS = [0.04, 0.3, 0.65];
const queueWarm = (mod: (typeof PFX)[PfxName], seed: number) => {
  const shared: WarmFx = {};
  for (const at of WARM_POINTS) warmQueue.push({ mod, seed, at, shared });
};
let warming = false;
let scratch: ReturnType<typeof createFrame> | null = null;
// Warming only ever runs while the battle is quiet: a cold draw costs 20-35 ms (more on a phone's Safari), and one
// landing between two frames of an ultimate was the freeze and the effects left hanging on screen after it.
const QUIET_MS = 400;
let lastBusyAt = 0;

function warmUp(names: PfxName[]) {
  for (const name of names) {
    const mod = PFX[name];
    if (!mod) continue;
    if (warmed.has(name)) {
      warmed.delete(name);
      warmed.add(name);
      continue;
    }
    if (warmed.size >= MAX_WARMED) {
      const oldest = warmed.values().next().value;
      if (oldest) warmed.delete(oldest);
    }
    warmed.add(name);
    // Full-screen weather is tiled with a second seed (its own noise bake): the final blast of an ultimate spawns it.
    if (mod.meta?.tags?.includes('weather')) {
      queueWarm(mod, weatherTileSeed(mod, 0, 0));
      queueWarm(mod, weatherTileSeed(mod, 1, 0));
    } else queueWarm(mod, Number(mod.meta?.options?.seed ?? 1));
  }
  if (warming) return;
  warming = true;
  const step = () => {
    if (!warmQueue.length) {
      warming = false;
      return;
    }
    if (layer.count > 0 || performance.now() - lastBusyAt < QUIET_MS) {
      setTimeout(step, 120);
      return;
    }
    const job = warmQueue.shift()!;
    const { mod, seed, at, shared } = job;
    scratch ??= createFrame(320, 180);
    try {
      const dur = mod.meta?.duration ?? 1;
      const fx = (shared.fx ??= createFx(mod, { x: 160, y: 140, seed, light: 0.5, height: 80 }));
      fx.update(Math.max(0.016, dur * at - fx.t));
      clearFrame(scratch);
      fx.draw(scratch, undefined);
    } catch {
      // a warm-up miss only costs the hitch it was meant to avoid
    }
    setTimeout(step, 30);
  };
  setTimeout(step, 50);
}

const reply = (msg: PixelFxReply) => (self as unknown as Worker).postMessage(msg);

self.onmessage = (e: MessageEvent<PixelFxCommand>) => {
  const m = e.data;
  if (m.t !== 'warm') lastBusyAt = performance.now();
  switch (m.t) {
    case 'init':
      canvas = m.canvas;
      backCanvas = m.backCanvas ?? null;
      if (!canvas.getContext('2d') || (backCanvas && !backCanvas.getContext('2d'))) reply({ t: 'fail' });
      return;
    case 'warm':
      warmUp(m.names);
      return;
    case 'spawn': {
      const mod = PFX[m.mod];
      if (mod) layer.spawn(mod, m.at, m.now, m.extra);
      dirty = true;
      return;
    }
    case 'technique':
      layer.technique(m.id, m.move, m.fallback, m.at, m.now, m.finisher, m.span);
      dirty = true;
      return;
    case 'cue':
      layer.cue(m.cue, m.at, m.now, m.fit);
      dirty = true;
      return;
    case 'ultimate':
      layer.ultimate(m.id, m.progress, m.at, m.now, m.still);
      dirty = true;
      return;
    case 'hit':
      layer.hit(m.h, m.now, m.still);
      dirty = true;
      return;
    case 'tune':
      layer.tune(m.tuning);
      return;
    case 'boss':
      layer.boss(m.body);
      return;
    case 'reset':
      layer.reset();
      // An empty layer wipes what it painted last.
      if (size.cssW > 0) layer.render(canvas, size.cssW, size.cssH, size.scale, 0, true, 0, backCanvas);
      dirty = false;
      return;
    case 'frame':
      size = { cssW: m.cssW, cssH: m.cssH, scale: m.scale };
      if (m.dt > 0 || dirty) layer.render(canvas, m.cssW, m.cssH, m.scale, m.dt, false, m.now, backCanvas);
      dirty = false;
      reply({ t: 'done', paintMs: layer.lastPaintMs });
      return;
  }
};
