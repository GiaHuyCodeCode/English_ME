// Pixel-art hit effects from the vendored pixelfx library (src/lib/pixelfx, MIT), drawn on a low-res frame
// whose pixels match the 64x48 sprites, then scaled up with nearest-neighbour filtering.
import { createFrame, clearFrame, createFx, composite } from '../../../lib/pixelfx/core/index.js';
import * as hitSpark from '../../../lib/pixelfx/fx/impacts/hit-spark.js';
import * as critHit from '../../../lib/pixelfx/fx/impacts/crit-hit.js';
import * as swordSlash from '../../../lib/pixelfx/fx/melee/sword-slash.js';
import * as doubleSlash from '../../../lib/pixelfx/fx/melee/double-slash.js';
import * as spinSlash from '../../../lib/pixelfx/fx/melee/spin-slash.js';

type Colors = readonly [string, string, string];
type Fx = ReturnType<typeof createFx>;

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
}

const MAX_LIVE = 14;
const STILL_MS = 400;
const GLOW = 0.5; // pixelfx: glow 0.2-0.5 keeps colors from washing out

const isHex6 = (c: string) => /^#[0-9a-f]{6}$/i.test(c);
const shade = (c: string, k: number) =>
  '#' + [1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(c.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('');

/** Dark-to-bright ramp from the hero's primary into their glow color, white at the hottest step. */
export function heroRamp([primary, , glow]: Colors): string[] | undefined {
  if (!isHex6(primary) || !isHex6(glow)) return undefined;
  return [shade(primary, 0.3), shade(primary, 0.6), primary, glow, '#ffffff'];
}

/** Spark ramp, brightest first (pixelfx order), from the hero's secondary color. */
export function sparkRamp([, secondary]: Colors): string[] | undefined {
  if (!isHex6(secondary)) return undefined;
  return ['#ffffff', shade(secondary, 1.35), secondary, shade(secondary, 0.6)];
}

export function createPixelFxLayer() {
  const live: { fx: Fx; still: boolean; born: number }[] = [];
  let frame: ReturnType<typeof createFrame> | null = null;
  let img: ImageData | null = null;
  let painted = false;

  const add = (fx: Fx, still: boolean, nowMs: number) => {
    if (still) fx.update(0.12); // the frame right after the white core: shape without motion
    live.push({ fx, still, born: nowMs });
    if (live.length > MAX_LIVE) live.shift();
  };

  return {
    get count() {
      return live.length;
    },
    reset() {
      live.length = 0;
    },
    /** Spawns the effects of one landed hit. `still` (reduced motion) keeps one held frame and no motion. */
    hit(h: PixelHit, nowMs: number, still = false) {
      const s = Math.max(1, h.scale);
      const x = h.x / s;
      const floor = h.floorY / s;
      const base = { y: floor, seed: h.seed, palette: heroRamp(h.colors), light: GLOW };
      const impact = {
        ...base,
        x,
        height: Math.max(4, (h.floorY - h.y) / s),
        aim: ((h.seed % 7) - 3) * 0.05,
      };
      add(createFx(h.finisher ? critHit : hitSpark, impact), still, nowMs);
      if (still || h.finisher || !h.firstOfBeat || h.form < 1) return;
      const sparks = sparkRamp(h.colors);
      // Sword and double slash sit at the attacker's feet with the arc reaching ~48 px forward to the contact.
      if (h.form >= 3) add(createFx(spinSlash, { ...base, x, sparks }), false, nowMs);
      else add(createFx(h.form === 2 ? doubleSlash : swordSlash, { ...base, x: x - 48, sparks }), false, nowMs);
    },
    /** Steps (unless frozen by hit-stop) and paints every live effect onto the pixel canvas. */
    render(canvas: HTMLCanvasElement | null, cssW: number, cssH: number, scale: number, dt: number, frozen: boolean, nowMs: number) {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      for (let i = live.length - 1; i >= 0; i--) {
        const e = live[i];
        if (e.still ? nowMs - e.born > STILL_MS : e.fx.done()) live.splice(i, 1);
        else if (!frozen && !e.still) e.fx.update(dt);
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
        canvas.style.width = `${fw * s}px`;
        canvas.style.height = `${fh * s}px`;
      }
      clearFrame(frame);
      for (const e of live) e.fx.draw(frame, undefined);
      composite(frame, img!.data, null, 1);
      ctx.putImageData(img!, 0, 0);
      painted = true;
    },
  };
}
