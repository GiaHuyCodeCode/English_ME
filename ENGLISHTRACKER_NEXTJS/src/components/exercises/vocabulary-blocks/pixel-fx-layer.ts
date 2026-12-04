// Pixel-art effects from the vendored pixelfx library (src/lib/pixelfx, MIT), drawn on a low-res frame
// whose pixels match the 64x48 sprites, then scaled up with nearest-neighbour filtering.
import { createFrame, clearFrame, createFx, composite } from '../../../lib/pixelfx/core/index.js';
import { PFX } from './pixel-fx-catalog';
import { HERO_TECHNIQUE_FX, HERO_ULTIMATE_FX } from './hero-battle-fx';
import type { TechniqueFx, WarriorArchetypeId } from './combat-engine';

type Colors = readonly [string, string, string];
type Fx = ReturnType<typeof createFx>;
type FxModule = Parameters<typeof createFx>[0];

export interface PixelHit {
  /** Contact point and floor line, in CSS px of the arena. */
  x: number;
  y: number;
  floorY: number;
  /** CSS px per art pixel. */
  scale: number;
  colors: Colors;
  form: number;
  finisher: boolean;
  /** Only the first hit of a beat draws a slash, so multi-hit beats don't stack crescents. */
  firstOfBeat: boolean;
  seed: number;
  /** Seconds until the next blow: the hit's effects end by then instead of piling onto the next ones. */
  span?: number;
}

export interface PixelSpawn {
  /** Target point and floor line, in CSS px of the arena. */
  x: number;
  y: number;
  floorY: number;
  scale: number;
  seed: number;
  /** Ramp colors; omitted keeps the effect's own palette. */
  palette?: string[];
  /** Face left (pixelfx effects face right). */
  flip?: boolean;
  /** Play the whole effect within this many seconds (sped up, loops stopped), so it ends inside the exchange. */
  fit?: number;
  /** Horizontal nudge in art pixels. */
  dx?: number;
  still?: boolean;
}

const MAX_LIVE = 14;
const STILL_MS = 400;
const GLOW = 0.5; // pixelfx: glow 0.2-0.5 keeps colors from washing out

const isHex6 = (c: string) => /^#[0-9a-f]{6}$/i.test(c);
const shade = (c: string, k: number) =>
  '#' + [1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(c.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('');

/** Dark-to-bright ramp from a main color into its glow color, white at the hottest step. */
export function heroRamp([primary, , glow]: Colors): string[] | undefined {
  if (!isHex6(primary) || !isHex6(glow)) return undefined;
  return [shade(primary, 0.3), shade(primary, 0.6), primary, glow, '#ffffff'];
}

/** Spark ramp, brightest first (pixelfx order), from the secondary color. */
export function sparkRamp([, secondary]: Colors): string[] | undefined {
  if (!isHex6(secondary)) return undefined;
  return ['#ffffff', shade(secondary, 1.35), secondary, shade(secondary, 0.6)];
}

/** An effect's play time: its usual length, cut to the time left before the next blow (never a blink). */
const fitWithin = (usual: number, span?: number) => (span && span > 0 ? Math.max(0.16, Math.min(usual, span)) : usual);

/** Ground effects have their origin near the bottom of their box: they stand on the floor, others sit on the target. */
function standsOnFloor(mod: FxModule) {
  const m = mod.meta;
  return !!m?.origin && !!m?.size && m.origin[1] / m.size[1] >= 0.7;
}

export function createPixelFxLayer() {
  const live: { fx: Fx; still: boolean; born: number; speed: number; stopAt: number; age: number }[] = [];
  let frame: ReturnType<typeof createFrame> | null = null;
  let img: ImageData | null = null;
  let painted = false;
  let ultimateKey = '';
  let ultimatePhase = 0;
  let lastUltimateProgress = 0;

  const spawn = (mod: FxModule, at: PixelSpawn, nowMs: number, extra: Record<string, unknown> = {}) => {
    const s = Math.max(1, at.scale);
    const floor = at.floorY / s;
    const hasHeight = 'height' in (mod.meta?.options ?? {});
    const onFloor = hasHeight || standsOnFloor(mod);
    const fx = createFx(mod, {
      x: at.x / s + (at.dx ?? 0),
      y: onFloor ? floor : at.y / s,
      flip: !!at.flip,
      seed: at.seed,
      light: GLOW,
      ...(at.palette ? { palette: at.palette } : {}),
      ...(hasHeight ? { height: Math.max(4, (at.floorY - at.y) / s) } : {}),
      ...extra,
    });
    const duration = mod.meta?.duration ?? 1;
    const loop = !!mod.meta?.loop;
    const speed = at.fit && !loop ? Math.max(1, duration / at.fit) : 1;
    if (at.still) fx.update(Math.min(0.12, duration * 0.3)); // a held frame just after the white core
    live.push({ fx, still: !!at.still, born: nowMs, speed, stopAt: loop ? (at.fit ?? duration) : Infinity, age: 0 });
    if (live.length > MAX_LIVE) live.shift();
  };

  return {
    get count() {
      return live.length;
    },
    reset() {
      live.length = 0;
      ultimateKey = '';
      ultimatePhase = 0;
      lastUltimateProgress = 0;
    },
    spawn,
    /**
     * Plays the assigned pixel sequence once per beat; only finishers get the second signature layer.
     * span: the beat's length in seconds, so the effect is over before the next beat's starts.
     */
    technique(fx: TechniqueFx, at: PixelSpawn, nowMs: number, finisher = false, span?: number) {
      const [first, second] = HERO_TECHNIQUE_FX[fx];
      spawn(first, { ...at, fit: fitWithin(finisher ? 0.72 : 0.38, span) }, nowMs);
      if (finisher && second) spawn(second, { ...at, dx: (at.dx ?? 0) + 12, fit: fitWithin(0.65, span) }, nowMs);
    },
    /** Plays a distinct, timed two-part Pixelfx ultimate for every roster entry. */
    ultimate(id: WarriorArchetypeId, progress: number, at: PixelSpawn, nowMs: number, still = false) {
      const key = `${id}:${at.seed}`;
      if (key !== ultimateKey || progress < lastUltimateProgress - 0.2) {
        ultimateKey = key;
        ultimatePhase = 0;
      }
      lastUltimateProgress = progress;
      const [first, second] = HERO_ULTIMATE_FX[id];
      if (still) {
        if (progress >= 0.42 && ultimatePhase < 3) {
          spawn(first, { ...at, fit: 0.86, still: true }, nowMs);
          ultimatePhase = 3;
        }
        return;
      }
      if (progress >= 0.38 && ultimatePhase < 1) {
        spawn(PFX.impactFrame, { ...at, fit: 0.14 }, nowMs);
        ultimatePhase = 1;
      }
      if (progress >= 0.42 && ultimatePhase < 2) {
        spawn(first, { ...at, fit: 0.86 }, nowMs);
        ultimatePhase = 2;
      }
      if (progress >= 0.68 && ultimatePhase < 3) {
        spawn(second, { ...at, dx: (at.dx ?? 0) + 10, fit: 0.72 }, nowMs);
        ultimatePhase = 3;
      }
    },
    /** Spawns the effects of one landed hero hit. `still` (reduced motion) keeps one held frame and no motion. */
    hit(h: PixelHit, nowMs: number, still = false) {
      const at = { x: h.x, y: h.y, floorY: h.floorY, scale: h.scale, seed: h.seed, palette: heroRamp(h.colors), still };
      spawn(h.finisher ? PFX.critHit : PFX.hitSpark, { ...at, fit: fitWithin(h.finisher ? 0.6 : 0.3, h.span) }, nowMs, { aim: ((h.seed % 7) - 3) * 0.05 });
      if (still || h.finisher || !h.firstOfBeat || h.form < 1) return;
      const sparks = sparkRamp(h.colors);
      const cut = { ...at, fit: fitWithin(0.42, h.span) };
      // Sword and double slash sit at the attacker's feet with the arc reaching ~48 px forward to the contact.
      if (h.form >= 3) spawn(PFX.spinSlash, cut, nowMs, { sparks });
      else spawn(h.form === 2 ? PFX.doubleSlash : PFX.swordSlash, { ...cut, dx: -48 }, nowMs, { sparks });
    },
    /** Steps (unless frozen by hit-stop) and paints every live effect onto the pixel canvas. */
    render(canvas: HTMLCanvasElement | OffscreenCanvas | null, cssW: number, cssH: number, scale: number, dt: number, frozen: boolean, nowMs: number) {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      for (let i = live.length - 1; i >= 0; i--) {
        const e = live[i];
        if (e.still ? nowMs - e.born > STILL_MS : e.fx.done()) {
          live.splice(i, 1);
          continue;
        }
        if (frozen || e.still) continue;
        e.age += dt;
        if (e.age >= e.stopAt) e.fx.stop();
        e.fx.update(dt * e.speed);
      }
      if (!live.length) {
        if (painted) ctx.clearRect(0, 0, canvas.width, canvas.height);
        painted = false;
        return;
      }
      const s = Math.max(1, scale);
      const fw = Math.ceil(cssW / s);
      const fh = Math.ceil(cssH / s);
      if (!frame || frame.w !== fw || frame.h !== fh) {
        frame = createFrame(fw, fh);
        img = new ImageData(fw, fh);
        canvas.width = fw;
        canvas.height = fh;
        // An OffscreenCanvas (worker) has no style: its placeholder element is sized on the main thread.
        if ('style' in canvas) {
          canvas.style.width = `${fw * s}px`;
          canvas.style.height = `${fh * s}px`;
        }
      }
      clearFrame(frame);
      for (const e of live) e.fx.draw(frame, undefined);
      composite(frame, img!.data, null, 1);
      ctx.putImageData(img!, 0, 0);
      painted = true;
    },
  };
}
