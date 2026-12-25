// How a cleared boss leaves: its own sprite comes apart, cell by cell, the way the hero's element would do it (burnt from
// the feet up, blown off sideways, cracked into blocks...). Played on the boss's own canvas in the pause after the clear.
import type { Element } from './pixel-fx-catalog';

export const DEFEAT_MS = 780;
/** Struck down, the boss first falls flat: this long after it starts to fall, its body on the floor, it comes apart. */
export const DEFEAT_FALL_MS = 480;
/** The sprite is taken apart on this grid whatever the canvas resolution. */
const COLS = 64;
const ROWS = 48;
/** Share of the time by which the last cell has let go; the rest is for the pieces still in the air. */
const GONE_AT = 0.62;
const EDGE = 0.07;

interface Break {
  /** When a cell lets go, 0..1, from its place in the sprite (0..1 each way) and its own noise. */
  when: (x: number, y: number, n: number) => number;
  /** Piece size in cells: whole blocks let go together. */
  block: number;
  /** Drift, spread and gravity of the pieces, cells per second. */
  vx: number;
  vy: number;
  spread: number;
  g: number;
}

const BREAKS: Record<Element, Break> = {
  fire: { when: (_x, y, n) => (1 - y) * 0.8 + n * 0.2, block: 1, vx: 0, vy: -34, spread: 10, g: -20 },
  water: { when: (_x, y, n) => y * 0.75 + n * 0.25, block: 1, vx: 0, vy: 14, spread: 5, g: 90 },
  wind: { when: (x, _y, n) => x * 0.75 + n * 0.25, block: 1, vx: 58, vy: -10, spread: 12, g: -10 },
  shadow: { when: (_x, y, n) => (1 - y) * 0.6 + n * 0.4, block: 2, vx: 0, vy: 20, spread: 8, g: 40 },
  arcane: { when: (x, y, n) => Math.min(1, Math.hypot(x - 0.5, y - 0.5) * 1.3) * 0.75 + n * 0.25, block: 1, vx: 0, vy: -22, spread: 26, g: 0 },
  earth: { when: (_x, y, n) => y * 0.35 + n * 0.65, block: 4, vx: 0, vy: -8, spread: 16, g: 130 },
  ice: { when: (x, y, n) => Math.abs(x - y) * 0.4 + n * 0.45, block: 3, vx: 0, vy: -16, spread: 38, g: 90 },
  tech: { when: (_x, y, n) => ((Math.floor(y * 16) * 7) % 16) / 16 * 0.85 + n * 0.15, block: 2, vx: 0, vy: 0, spread: 46, g: 0 },
  holy: { when: (_x, y, n) => y * 0.8 + n * 0.2, block: 1, vx: 0, vy: -46, spread: 4, g: 0 },
  nature: { when: (x, y, n) => (x + y) * 0.2 + n * 0.6, block: 2, vx: 20, vy: -14, spread: 18, g: 26 },
  lightning: { when: (x, y, n) => Math.abs(x - 0.5 - (((Math.floor(y * 8) * 5) % 8) / 8 - 0.5) * 0.4) * 0.9 + n * 0.2, block: 2, vx: 0, vy: -10, spread: 64, g: 20 },
};

const noise = (a: number, b: number) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

interface Cell { x: number; y: number; at: number; vx: number; vy: number; g: number; flies: boolean; light: boolean }

/** Cells of a sprite (alpha of a COLS x ROWS copy) with the moment each lets go. */
export function defeatCells(alpha: ArrayLike<number>, element: Element): Cell[] {
  const b = BREAKS[element];
  let x0 = COLS, x1 = 0, y0 = ROWS, y1 = 0;
  const solid = (x: number, y: number) => alpha[y * COLS + x] > 40;
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (solid(x, y)) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  const cells: Cell[] = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (!solid(x, y)) continue;
    const bx = Math.floor(x / b.block);
    const by = Math.floor(y / b.block);
    const n = noise(bx, by);
    const u = Math.min(1, ((bx + 0.5) * b.block - x0) / Math.max(1, x1 - x0));
    const v = Math.min(1, ((by + 0.5) * b.block - y0) / Math.max(1, y1 - y0));
    cells.push({
      x, y,
      at: Math.min(1, Math.max(0, b.when(u, v, n))) * GONE_AT,
      vx: b.vx + (noise(by + 9, bx) - 0.5) * 2 * b.spread,
      vy: b.vy + (noise(bx + 5, by + 3) - 0.5) * b.spread,
      g: b.g,
      // Blocks fly whole; loose grains thin out so the air does not fill up.
      flies: b.block > 1 || n > 0.45,
      light: noise(x + 3, y + 1) > 0.7,
    });
  }
  return cells;
}

/** Plays the defeat on the boss's canvas and leaves it empty; returns a stop function. */
export function playBossDefeat(canvas: HTMLCanvasElement, element: Element, colors: readonly [dark: string, main: string, light: string]): () => void {
  const ctx = canvas.getContext('2d');
  const small = document.createElement('canvas');
  small.width = COLS;
  small.height = ROWS;
  const sctx = small.getContext('2d', { willReadFrequently: true });
  if (!ctx || !sctx) return () => {};
  sctx.drawImage(canvas, 0, 0, COLS, ROWS);
  const data = sctx.getImageData(0, 0, COLS, ROWS).data;
  const alpha = new Uint8Array(COLS * ROWS);
  for (let i = 0; i < alpha.length; i++) alpha[i] = data[i * 4 + 3];
  const cells = defeatCells(alpha, element);
  const body = document.createElement('canvas');
  body.width = canvas.width;
  body.height = canvas.height;
  body.getContext('2d')?.drawImage(canvas, 0, 0);
  const c = canvas.width / COLS;
  const start = performance.now();
  let raf = 0;
  const step = (now: number) => {
    const t = Math.min(1, Math.max(0, now - start) / DEFEAT_MS);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (t < 1) {
      ctx.drawImage(body, 0, 0);
      for (const q of cells) if (t >= q.at) ctx.clearRect(q.x * c, q.y * c, c, c);
      for (const q of cells) {
        if (t < q.at) {
          // The breaking edge glows in the hero's colours.
          if (q.at - t > EDGE || t === 0) continue;
          ctx.fillStyle = q.at - t < EDGE / 2 ? colors[2] : colors[1];
          ctx.fillRect(q.x * c, q.y * c, c, c);
          continue;
        }
        const s = ((t - q.at) * DEFEAT_MS) / 1000;
        const life = (1 - GONE_AT) * (DEFEAT_MS / 1000);
        if (!q.flies || s > life) continue;
        // Pieces shrink on the pixel grid rather than fade.
        const size = s < life * 0.6 ? c : c / 2;
        ctx.fillStyle = q.light ? colors[2] : s < life * 0.4 ? colors[1] : colors[0];
        ctx.fillRect(Math.round(q.x + q.vx * s) * c, Math.round(q.y + q.vy * s + (q.g * s * s) / 2) * c, size, size);
      }
      raf = requestAnimationFrame(step);
    }
  };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}
