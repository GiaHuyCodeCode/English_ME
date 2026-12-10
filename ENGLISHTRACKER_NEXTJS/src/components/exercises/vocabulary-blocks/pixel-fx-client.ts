// The battle's handle on the pixel effects: same calls as the layer, but the effects run in a worker
// (pixel-fx.worker.ts) whenever the browser can hand it the canvas. Without OffscreenCanvas, or if the
// worker fails, the layer runs here on the main thread as before.
import { createPixelFxLayer, frameSize, type PixelHit, type PixelSpawn } from './pixel-fx-layer';
import { PFX, type PixelFxModule } from './pixel-fx-catalog';
import type { PfxName, PixelFxCommand, PixelFxReply } from './pixel-fx-protocol';
import type { HeroMove, TechniqueFx } from './combat-engine';
import type { FxCue } from './hero-identity/types';

const NAME_OF = new Map<unknown, PfxName>(Object.entries(PFX).map(([name, mod]) => [mod, name as PfxName]));
/** Longest catch-up a slow worker frame may take in one step, in seconds. */
const MAX_STEP = 0.1;

export interface PixelFxClient {
  spawn(mod: PixelFxModule, at: PixelSpawn, nowMs: number, extra?: Record<string, unknown>): void;
  /** The hero's own cues for a move (or its finisher); fallback: the old effect family for unknown heroes. */
  technique(id: string | null | undefined, move: HeroMove, fallback: TechniqueFx | undefined, at: PixelSpawn, nowMs: number, finisher?: boolean, span?: number): void;
  cue(cue: FxCue, at: PixelSpawn, nowMs: number, fit: number): void;
  ultimate(id: string, progress: number, at: PixelSpawn, nowMs: number, still?: boolean): void;
  hit(h: PixelHit, nowMs: number, still?: boolean): void;
  reset(): void;
  /** Gets the effects of this fight ready ahead of their first use. */
  warm(ids: PfxName[]): void;
  /** One animation frame: advances by dt (nothing while frozen by hit-stop) and paints. */
  frame(cssW: number, cssH: number, scale: number, dt: number, frozen: boolean, nowMs: number): void;
  dispose(): void;
}

function makeCanvas(host: HTMLElement) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.display = 'block';
  canvas.style.imageRendering = 'pixelated';
  host.appendChild(canvas);
  return canvas;
}

export function createPixelFxClient(host: HTMLElement, backHost: HTMLElement): PixelFxClient {
  let canvas = makeCanvas(host);
  let backCanvas = makeCanvas(backHost);
  let warmIds: PfxName[] = [];
  let local: ReturnType<typeof createPixelFxLayer> | null = null;
  let worker: Worker | null = null;
  let inFlight = false;
  let pending = 0;
  let styled = '';

  const goLocal = () => {
    worker?.terminate();
    worker = null;
    inFlight = false;
    if (local) return;
    // A canvas handed to a worker cannot be drawn on here any more: start a fresh one.
    canvas.remove();
    canvas = makeCanvas(host);
    backCanvas.remove();
    backCanvas = makeCanvas(backHost);
    styled = '';
    local = createPixelFxLayer();
  };

  if (typeof Worker !== 'undefined' && typeof canvas.transferControlToOffscreen === 'function') {
    try {
      worker = new Worker(new URL('./pixel-fx.worker.ts', import.meta.url), { type: 'module' });
      worker.onmessage = (e: MessageEvent<PixelFxReply>) => {
        if (e.data.t === 'done') inFlight = false;
        else goLocal();
      };
      worker.onerror = (e) => {
        e.preventDefault();
        goLocal();
      };
      const off = canvas.transferControlToOffscreen();
      const offBack = backCanvas.transferControlToOffscreen();
      worker.postMessage({ t: 'init', canvas: off, back: offBack } satisfies PixelFxCommand, [off, offBack]);
    } catch {
      goLocal();
    }
  } else {
    local = createPixelFxLayer();
  }

  const send = (msg: PixelFxCommand) => worker?.postMessage(msg);

  return {
    spawn(mod, at, nowMs, extra) {
      if (local) return local.spawn(mod, at, nowMs, extra);
      const name = NAME_OF.get(mod);
      if (name) send({ t: 'spawn', mod: name, at, now: nowMs, extra });
    },
    technique(id, move, fallback, at, nowMs, finisher = false, span) {
      if (local) return local.technique(id, move, fallback, at, nowMs, finisher, span);
      send({ t: 'technique', id: id ?? undefined, move, fallback, at, now: nowMs, finisher, span });
    },
    cue(cue, at, nowMs, fit) {
      if (local) return local.cue(cue, at, nowMs, fit);
      send({ t: 'cue', cue, at, now: nowMs, fit });
    },
    ultimate(id, progress, at, nowMs, still = false) {
      if (local) return local.ultimate(id, progress, at, nowMs, still);
      send({ t: 'ultimate', id, progress, at, now: nowMs, still });
    },
    hit(h, nowMs, still = false) {
      if (local) return local.hit(h, nowMs, still);
      send({ t: 'hit', h, now: nowMs, still });
    },
    reset() {
      pending = 0;
      if (local) {
        local.reset();
        for (const c of [canvas, backCanvas]) c.getContext('2d')?.clearRect(0, 0, c.width, c.height);
        return;
      }
      send({ t: 'reset' });
    },
    warm(ids) {
      // The main-thread fallback warms nothing: running them there would be the very hitch this avoids.
      if (ids.join() === warmIds.join()) return;
      warmIds = ids;
      send({ t: 'warm', ids });
    },
    frame(cssW, cssH, scale, dt, frozen, nowMs) {
      if (local) return local.render(canvas, cssW, cssH, scale, dt, frozen, nowMs, backCanvas);
      if (!worker || cssW <= 0 || cssH <= 0) return;
      // The worker sizes its own pixels; the page element showing them is sized here.
      const s = Math.max(1, scale);
      const css = `${frameSize(cssW, s) * s}x${frameSize(cssH, s) * s}`;
      if (css !== styled) {
        styled = css;
        const [w, h] = css.split('x');
        for (const c of [canvas, backCanvas]) {
          c.style.width = `${w}px`;
          c.style.height = `${h}px`;
        }
      }
      if (!frozen) pending += dt;
      // One frame in flight at a time: a busy worker skips frames and catches up on the time instead of
      // building a queue that would play the effects ever later.
      if (inFlight) return;
      inFlight = true;
      send({ t: 'frame', cssW, cssH, scale, dt: Math.min(pending, MAX_STEP), now: nowMs });
      pending = 0;
    },
    dispose() {
      worker?.terminate();
      worker = null;
      local = null;
      canvas.remove();
      backCanvas.remove();
    },
  };
}
