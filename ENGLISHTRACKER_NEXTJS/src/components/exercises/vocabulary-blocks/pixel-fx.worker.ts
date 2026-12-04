// Simulates and paints the pixelfx battle effects off the main thread, into an OffscreenCanvas. A single
// explosion costs several ms per frame (tens of ms on its heaviest frames), and an ultimate stacks many of
// them: on the main thread that stalled the hero's dash and the boss's moves. Here it can only slow itself.
import { createPixelFxLayer } from './pixel-fx-layer';
import { PFX } from './pixel-fx-catalog';
import type { PixelFxCommand, PixelFxReply } from './pixel-fx-protocol';

const layer = createPixelFxLayer();
let canvas: OffscreenCanvas | null = null;
let size = { cssW: 0, cssH: 0, scale: 1 };
// Something changed since the last paint (a spawn or reset), so a frame that advances no time still paints.
let dirty = false;

const reply = (msg: PixelFxReply) => (self as unknown as Worker).postMessage(msg);

self.onmessage = (e: MessageEvent<PixelFxCommand>) => {
  const m = e.data;
  switch (m.t) {
    case 'init':
      canvas = m.canvas;
      if (!canvas.getContext('2d')) reply({ t: 'fail' });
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
    case 'reset':
      layer.reset();
      // An empty layer wipes what it painted last.
      if (size.cssW > 0) layer.render(canvas, size.cssW, size.cssH, size.scale, 0, true, 0);
      dirty = false;
      return;
    case 'frame':
      size = { cssW: m.cssW, cssH: m.cssH, scale: m.scale };
      if (m.dt > 0 || dirty) layer.render(canvas, m.cssW, m.cssH, m.scale, m.dt, false, m.now);
      dirty = false;
      reply({ t: 'done' });
      return;
  }
};
