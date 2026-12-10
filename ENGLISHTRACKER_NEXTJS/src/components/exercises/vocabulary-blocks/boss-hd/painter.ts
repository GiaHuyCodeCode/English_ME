// A small pixel rasteriser for the 96x72 boss sprites: shapes go into a layer, and the layer is shaded by one
// rule for every boss (light from the upper left, shadow lower right, 1 px outline), so the art stays crisp
// and consistent. It writes into a plain pixel buffer, so a frame is painted once and can be tested in node.

export const HD_W = 96;
export const HD_H = 72;
/** Where the boss's feet stand. */
export const HD_FLOOR = 69;

/** One material in four tones: shadow, base, lit edge, brightest spot. */
export type Ramp = readonly [dark: string, base: string, light: string, hot: string];
export type Pt = readonly [number, number];

export const OUTLINE = '#06070d';

const cache = new Map<string, number>();
/** '#rrggbb' as the little-endian ABGR word of an ImageData buffer. */
export function rgb(hex: string): number {
  let v = cache.get(hex);
  if (v === undefined) {
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | ((n & 0xff) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    cache.set(hex, v);
  }
  return v;
}

/** The shapes of one layer, rasterised into a shared 1-bit mask. */
export class Mask {
  readonly bits = new Uint8Array(HD_W * HD_H);
  private value = 1;

  private set(x: number, y: number) {
    if (x >= 0 && x < HD_W && y >= 0 && y < HD_H) this.bits[y * HD_W + x] = this.value;
  }

  /** Shapes drawn inside `fn` are cut out of the layer instead of added. */
  cut(fn: () => void) {
    this.value = 0;
    fn();
    this.value = 1;
  }

  rect(x: number, y: number, w: number, h: number) {
    for (let j = Math.round(y); j < Math.round(y + h); j++) for (let i = Math.round(x); i < Math.round(x + w); i++) this.set(i, j);
  }

  ellipse(cx: number, cy: number, rx: number, ry: number) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const dx = (x + 0.5 - cx) / rx;
        const dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1) this.set(x, y);
      }
    }
  }

  poly(points: readonly Pt[]) {
    let y0 = Infinity, y1 = -Infinity;
    for (const [, y] of points) {
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
    const xs: number[] = [];
    for (let y = Math.floor(y0); y <= y1; y++) {
      const sy = y + 0.5;
      xs.length = 0;
      for (let i = 0; i < points.length; i++) {
        const [ax, ay] = points[i];
        const [bx, by] = points[(i + 1) % points.length];
        if ((ay <= sy && by > sy) || (by <= sy && ay > sy)) xs.push(ax + ((sy - ay) / (by - ay)) * (bx - ax));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i] - 0.5); x + 0.5 <= xs[i + 1]; x++) this.set(x, y);
      }
    }
  }

  /** A limb: a thick line whose radius tapers from r0 to r1. */
  limb(x0: number, y0: number, x1: number, y1: number, r0: number, r1 = r0) {
    const dx = x1 - x0, dy = y1 - y0;
    const len2 = dx * dx + dy * dy || 1;
    const r = Math.max(r0, r1);
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.max(y0, y1) + r; y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.max(x0, x1) + r; x++) {
        const t = Math.max(0, Math.min(1, ((x + 0.5 - x0) * dx + (y + 0.5 - y0) * dy) / len2));
        const ex = x + 0.5 - (x0 + dx * t), ey = y + 0.5 - (y0 + dy * t);
        const rr = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= rr * rr) this.set(x, y);
      }
    }
  }
}

export interface LayerOptions {
  /** No outline: for details that sit inside a body. */
  bare?: boolean;
  /** One flat tone, no shading: for shadows, glows and voids. */
  flat?: boolean;
}

export class Painter {
  readonly px = new Uint32Array(HD_W * HD_H);
  /** Pixels that are eyes: kept lit on the black shadow form. */
  readonly eyes = new Set<number>();

  /** Shapes added by `draw`, shaded as one piece of one material and stacked over what is already there. */
  layer(ramp: Ramp, draw: (m: Mask) => void, opts: LayerOptions = {}) {
    const mask = new Mask();
    draw(mask);
    const bits = mask.bits;
    let minX = HD_W, maxX = 0, minY = HD_H, maxY = 0;
    for (let y = 0; y < HD_H; y++) {
      for (let x = 0; x < HD_W; x++) {
        if (!bits[y * HD_W + x]) continue;
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
      }
    }
    if (maxX < minX) return;
    const inside = (x: number, y: number) => x >= 0 && x < HD_W && y >= 0 && y < HD_H && bits[y * HD_W + x] === 1;
    const [dark, base, light] = ramp.map(rgb);
    const w = maxX - minX + 1, h = maxY - minY + 1;
    for (let y = Math.max(0, minY - 1); y <= Math.min(HD_H - 1, maxY + 1); y++) {
      for (let x = Math.max(0, minX - 1); x <= Math.min(HD_W - 1, maxX + 1); x++) {
        const i = y * HD_W + x;
        if (!bits[i]) {
          if (!opts.bare && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) this.set(i, rgb(OUTLINE));
          continue;
        }
        let color = base;
        if (!opts.flat) {
          if (!inside(x + 1, y) || !inside(x, y + 1)) color = dark;
          else if (!inside(x - 1, y) || !inside(x, y - 1)) color = light;
          else if ((x - minX) / w + (y - minY) / h > 1.3 || !inside(x + 2, y + 2)) color = dark;
          // A second lit row along the top, broken up so it reads as texture rather than a stripe.
          else if (!inside(x - 2, y - 2) && ((x + y) & 1) === 0) color = light;
        }
        this.set(i, color);
      }
    }
  }

  private set(i: number, color: number) {
    this.px[i] = color;
    this.eyes.delete(i);
  }

  dot(color: string, x: number, y: number, w = 1, h = 1) {
    const c = rgb(color);
    for (let j = Math.round(y); j < Math.round(y) + h; j++) {
      for (let i = Math.round(x); i < Math.round(x) + w; i++) {
        if (i >= 0 && i < HD_W && j >= 0 && j < HD_H) this.set(j * HD_W + i, c);
      }
    }
  }

  /** A 1 px line of one colour (seams, scars, strings, cracks). */
  line(color: string, ...points: Pt[]) {
    for (let s = 1; s < points.length; s++) {
      let x = Math.round(points[s - 1][0]), y = Math.round(points[s - 1][1]);
      const tx = Math.round(points[s][0]), ty = Math.round(points[s][1]);
      const dx = Math.abs(tx - x), dy = -Math.abs(ty - y);
      const sx = x < tx ? 1 : -1, sy = y < ty ? 1 : -1;
      let err = dx + dy;
      for (let guard = 0; guard < 300; guard++) {
        this.dot(color, x, y);
        if (x === tx && y === ty) break;
        const e2 = 2 * err;
        if (e2 >= dy) { err += dy; x += sx; }
        if (e2 <= dx) { err += dx; y += sy; }
      }
    }
  }

  /** A glowing eye: bright core, a darker rim under it so it reads against any face. */
  eye(color: string, x: number, y: number, w = 2, h = 2) {
    this.dot(OUTLINE, x - 1, y - 1, w + 2, h + 2);
    this.dot(color, x, y, w, h);
    this.dot('#ffffff', x, y, 1, 1);
    for (let j = Math.round(y); j < Math.round(y) + h; j++) {
      for (let i = Math.round(x); i < Math.round(x) + w; i++) {
        if (i >= 0 && i < HD_W && j >= 0 && j < HD_H) this.eyes.add(j * HD_W + i);
      }
    }
  }

  /** The hidden boss: the whole body drowned in black, only red eyes left. */
  shadowForm() {
    const body = rgb('#0d0710'), edge = rgb('#3b0d16'), glow = rgb('#ff2d2d');
    const out = rgb(OUTLINE);
    for (let i = 0; i < this.px.length; i++) {
      const c = this.px[i];
      if (!c) continue;
      if (this.eyes.has(i)) this.px[i] = glow;
      else if (c === out) this.px[i] = edge;
      else this.px[i] = body;
    }
  }
}
