// The battle's handle on the pixel effects: same calls as the layer, but the effects run in a worker
// (pixel-fx.worker.ts) whenever the browser can hand it the canvas. Without OffscreenCanvas, or if the
// worker fails, the layer runs here on the main thread as before.
import { createPixelFxLayer, type BossBody, type PixelFxTuning, type PixelHit, type PixelSpawn } from './pixel-fx-layer';
import { PFX, type PixelFxModule } from './pixel-fx-catalog';
import { perfSignals } from './perf-stats';
import { killed } from './perf-flags';
import { createFrameGate } from './frame-gate';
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
  /** The battle mode's effect budget and staggering (kept across a fall-back to the main thread). */
  tune(tuning: PixelFxTuning): void;
  /** The boss on stage, so burning, frost or stone take its real shape. */
  boss(body: BossBody | null): void;
  /** Prepares the effects a match will use (worker only: on the main thread warming would be the hitch itself). */
  warm(names: PfxName[]): void;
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

export function createPixelFxClient(host: HTMLElement, backHost?: HTMLElement): PixelFxClient {
  let canvas = makeCanvas(host);
  let backCanvas: HTMLCanvasElement | null = backHost ? makeCanvas(backHost) : null;
  let local: ReturnType<typeof createPixelFxLayer> | null = null;
  let worker: Worker | null = null;
  const gate = createFrameGate();
  let pending = 0;
  let styled = '';
  let hidden = false;
  // Frames sent to / acknowledged by the worker (one in flight at a time, so the n-th reply answers the n-th frame).
  let sentFrames = 0;
  let doneFrames = 0;
  let revealAt = 0;
  // The worker may be mid-frame (or warming) when an exchange ends: its clear then lands late, and the last picture
  // hung on screen. So the canvas is hidden at once on reset, and shown again only once the worker has painted after
  // it. Showing it on the next spawn (as before) let Safari put the placeholder's old buffer, the last frame of the
  // ultimate, back on screen for a frame or two under the new effects: frames stacked on each other. The extra frame
  // covers Safari committing a worker canvas a little after the worker's reply arrives.
  // Hidden with opacity, not visibility: WebKit drops the layer of a visibility:hidden canvas and rebuilds it (a
  // hitch) when it comes back; an opacity-0 layer stays where it is.
  const setShown = (on: boolean) => {
    canvas.style.opacity = on ? '' : '0';
    if (backCanvas) backCanvas.style.opacity = on ? '' : '0';
  };
  const show = () => {
    if (!hidden || revealAt) return;
    if (local || !worker) {
      hidden = false;
      setShown(true);
      return;
    }
    revealAt = sentFrames + 2;
  };
  const frameAnswered = () => {
    doneFrames += 1;
    if (revealAt && doneFrames >= revealAt) {
      revealAt = 0;
      hidden = false;
      setShown(true);
    }
  };

  const goLocal = () => {
    worker?.terminate();
    worker = null;
    gate.done();
    if (local) return;
    // A canvas handed to a worker cannot be drawn on here any more: start a fresh one.
    canvas.remove();
    canvas = makeCanvas(host);
    if (backHost && backCanvas) {
      backCanvas.remove();
      backCanvas = makeCanvas(backHost);
    }
    styled = '';
    hidden = false;
    revealAt = 0;
    local = createPixelFxLayer(tuning ?? {});
    local.boss(bossBody);
  };

  // A hung worker: stop it and leave the effects off for this battle. Moving their painting onto the main thread
  // instead (what happened before) put the heaviest frames of every later ultimate on the thread that moves the
  // fighters, and a phone stuttered through each of them.
  let off = false;
  let tuning: PixelFxTuning | null = null;
  let bossBody: BossBody | null = null;
  const retire = () => {
    worker?.terminate();
    worker = null;
    gate.done();
    off = true;
    revealAt = 0;
    setShown(false);
  };

  const canOffscreen =
    typeof Worker !== 'undefined' &&
    typeof canvas.transferControlToOffscreen === 'function' &&
    (!backCanvas || typeof backCanvas.transferControlToOffscreen === 'function');

  if (canOffscreen) {
    try {
      worker = new Worker(new URL('./pixel-fx.worker.ts', import.meta.url), { type: 'module' });
      worker.onmessage = (e: MessageEvent<PixelFxReply>) => {
        if (e.data.t === 'done') {
          gate.done();
          frameAnswered();
          if (e.data.paintMs) perfSignals.onPaint?.(e.data.paintMs);
        } else goLocal();
      };
      worker.onerror = (e) => {
        e.preventDefault();
        goLocal();
      };
      const offFront = canvas.transferControlToOffscreen();
      const offBack = backCanvas ? backCanvas.transferControlToOffscreen() : undefined;
      const transfer: Transferable[] = offBack ? [offFront, offBack] : [offFront];
      worker.postMessage(
        offBack
          ? ({ t: 'init', canvas: offFront, backCanvas: offBack } satisfies PixelFxCommand)
          : ({ t: 'init', canvas: offFront } satisfies PixelFxCommand),
        transfer,
      );
    } catch {
      goLocal();
    }
  } else {
    local = createPixelFxLayer();
  }

  const send = (msg: PixelFxCommand) => worker?.postMessage(msg);

  return {
    spawn(mod, at, nowMs, extra) {
      if (off || killed('px')) return;
      show();
      if (local) return local.spawn(mod, at, nowMs, extra);
      const name = NAME_OF.get(mod);
      if (name) send({ t: 'spawn', mod: name, at, now: nowMs, extra });
    },
    technique(id, move, fallback, at, nowMs, finisher = false, span) {
      if (off || killed('px')) return;
      show();
      if (local) return local.technique(id, move, fallback, at, nowMs, finisher, span);
      send({ t: 'technique', id: id ?? undefined, move, fallback, at, now: nowMs, finisher, span });
    },
    cue(cue, at, nowMs, fit) {
      if (off || killed('px')) return;
      show();
      if (local) return local.cue(cue, at, nowMs, fit);
      send({ t: 'cue', cue, at, now: nowMs, fit });
    },
    ultimate(id, progress, at, nowMs, still = false) {
      if (off || killed('px')) return;
      show();
      if (local) return local.ultimate(id, progress, at, nowMs, still);
      send({ t: 'ultimate', id, progress, at, now: nowMs, still });
    },
    hit(h, nowMs, still = false) {
      if (off || killed('px')) return;
      show();
      if (local) return local.hit(h, nowMs, still);
      send({ t: 'hit', h, now: nowMs, still });
    },
    reset() {
      pending = 0;
      if (worker) {
        // A reveal still waiting is cancelled too: the frames it waited for may hold the effects just reset.
        hidden = true;
        revealAt = 0;
        setShown(false);
      }
      // The frame gate stays as it is: the worker may still be painting, and a frame sent on top of it would queue.
      if (local) {
        local.reset();
        canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
        if (backCanvas) backCanvas.getContext('2d')?.clearRect(0, 0, backCanvas.width, backCanvas.height);
        return;
      }
      send({ t: 'reset' });
    },
    tune(next) {
      tuning = { ...tuning, ...next };
      if (local) local.tune(next);
      else send({ t: 'tune', tuning: next });
    },
    boss(body) {
      bossBody = body;
      if (local) local.boss(body);
      else send({ t: 'boss', body });
    },
    warm(names) {
      send({ t: 'warm', names });
    },
    frame(cssW, cssH, scale, dt, frozen, nowMs) {
      if (off || killed('px')) return;
      if (local) {
        local.render(canvas, cssW, cssH, scale, dt, frozen, nowMs, backCanvas);
        if (local.lastPaintMs) perfSignals.onPaint?.(local.lastPaintMs);
        return;
      }
      if (!worker || cssW <= 0 || cssH <= 0) return;
      // The worker sizes its own pixels; the page element showing them is sized here.
      const s = Math.max(1, scale);
      const css = `${Math.ceil(cssW / s) * s}x${Math.ceil(cssH / s) * s}`;
      if (css !== styled) {
        styled = css;
        const [w, h] = css.split('x');
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
        if (backCanvas) {
          backCanvas.style.width = `${w}px`;
          backCanvas.style.height = `${h}px`;
        }
      }
      if (!frozen) pending += dt;
      const now = performance.now();
      if (!gate.tryStart(now)) {
        // Busy: skip this frame (its time is caught up in the next one). Never reopen the gate early: frames sent
        // over a busy worker queue and are then painted back to back.
        if (gate.isStale(now)) retire();
        return;
      }
      sentFrames += 1;
      send({ t: 'frame', cssW, cssH, scale, dt: Math.min(pending, MAX_STEP), now: nowMs });
      pending = 0;
    },
    dispose() {
      worker?.terminate();
      worker = null;
      local = null;
      canvas.remove();
      backCanvas?.remove();
    },
  };
}
