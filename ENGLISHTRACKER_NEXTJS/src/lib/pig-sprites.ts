import type { SpriteDirection } from './pixel-sprites';
import { comboAt, mascotSkin, type AccessoryId, type MascotIdentity } from './mascot-identity';

export interface DrawPigOptions {
  direction?: SpriteDirection;
  step?: number;
  identity?: MascotIdentity;
}

const OUT = '#261e32';
const EYE = '#2b2035';
const WHITE = '#ffffff';
const SHADOW = 'rgba(20, 16, 32, 0.55)';

type View = 'front' | 'back' | 'side';
type Paint = (color: string, x: number, y: number, w?: number, h?: number) => void;
type Shape = (x: number, y: number) => boolean;

const ellipse = (cx: number, cy: number, rx: number, ry: number): Shape => (x, y) =>
  ((x - cx) / (rx + 0.5)) ** 2 + ((y - cy) / (ry + 0.5)) ** 2 <= 1;

/** Fills a shape row by row, one rect per horizontal run. */
function fill(p: Paint, color: string, shape: Shape, x0: number, x1: number, y0: number, y1: number) {
  for (let y = y0; y <= y1; y++) {
    let start = -1;
    for (let x = x0; x <= x1 + 1; x++) {
      const on = x <= x1 && shape(x, y);
      if (on && start < 0) start = x;
      if (!on && start >= 0) { p(color, start, y, x - start, 1); start = -1; }
    }
  }
}

function blob(p: Paint, color: string, cx: number, cy: number, rx: number, ry: number) {
  fill(p, color, ellipse(cx, cy, rx, ry), cx - rx, cx + rx, cy - ry, cy + ry);
}

/** Dark outline first, colour on top. */
function outlined(p: Paint, color: string, cx: number, cy: number, rx: number, ry: number) {
  blob(p, OUT, cx, cy, rx + 1, ry + 1);
  blob(p, color, cx, cy, rx, ry);
}

type AccessoryPainter = (p: Paint, view: View, hx: number) => void;

const ACCESSORIES: Record<AccessoryId, AccessoryPainter> = {
  astro(p, _view, hx) {
    const outer = ellipse(hx, 11, 9, 8);
    const inner = ellipse(hx, 11, 8, 7);
    fill(p, '#bfe3ff', (x, y) => outer(x, y) && !inner(x, y), hx - 9, hx + 9, 3, 19);
    p(WHITE, hx - 6, 5, 2, 1);
    p(WHITE, hx - 7, 6, 1, 2);
  },
  ribbon(p, _view, hx) {
    p('#e0415a', hx + 2, 2, 2, 3);
    p('#e0415a', hx + 5, 2, 2, 3);
    p('#ff8da1', hx + 4, 3, 1, 2);
  },
  glasses(p, view, hx) {
    if (view === 'front') {
      for (const x of [5, 11]) {
        p(EYE, x, 9, 4, 1); p(EYE, x, 12, 4, 1); p(EYE, x, 9, 1, 4); p(EYE, x + 3, 9, 1, 4);
      }
      p(EYE, 9, 10, 2, 1);
    } else if (view === 'side') {
      p(EYE, hx + 1, 8, 4, 1); p(EYE, hx + 1, 11, 4, 1); p(EYE, hx + 1, 8, 1, 4); p(EYE, hx + 4, 8, 1, 4);
      p(EYE, hx - 5, 9, 6, 1);
    } else {
      p(EYE, 3, 10, 2, 1); p(EYE, 15, 10, 2, 1);
    }
  },
  phones(p, view, hx) {
    p('#4a4a6a', hx - 6, 3, 12, 1);
    if (view === 'side') {
      p('#4a4a6a', hx - 6, 4, 1, 5); p('#e0415a', hx - 4, 9, 4, 5);
    } else {
      p('#4a4a6a', 3, 4, 1, 5); p('#4a4a6a', 16, 4, 1, 5);
      p('#e0415a', 1, 9, 3, 5); p('#e0415a', 16, 9, 3, 5);
    }
  },
  cap(p, view, hx) {
    p('#3b82f6', hx - 4, 4, 8, 1);
    p('#3b82f6', hx - 6, 5, 12, 1);
    p('#3b82f6', hx - 7, 6, 14, 2);
    if (view === 'front') p('#1d4ed8', hx - 7, 8, 14, 1);
    else if (view === 'side') p('#1d4ed8', hx + 2, 8, 8, 1);
    else p('#1d4ed8', hx, 3, 1, 1);
  },
  crown(p, _view, hx) {
    p('#f6c945', hx - 4, 3, 9, 2);
    for (const x of [hx - 4, hx, hx + 4]) p('#f6c945', x, 1, 1, 2);
    p('#e0415a', hx, 3, 1, 1);
  },
  stache(p, view, hx) {
    if (view === 'front') {
      p('#4a2d1f', 4, 15, 6, 2); p('#4a2d1f', 10, 15, 6, 2);
      p('#4a2d1f', 3, 14, 1, 1); p('#4a2d1f', 16, 14, 1, 1);
    } else if (view === 'side') {
      p('#4a2d1f', hx + 2, 15, 7, 2); p('#4a2d1f', hx + 1, 14, 1, 1);
    }
  },
  bowtie(p, view, hx) {
    if (view === 'back') return;
    p('#4f6df5', hx - 4, 18, 3, 3); p('#4f6df5', hx + 2, 18, 3, 3);
    p('#9db0ff', hx - 1, 19, 3, 1);
  },
  leaf(p, _view, hx) {
    p('#2f7d3e', hx, 2, 1, 3);
    p('#58c46a', hx + 1, 1, 3, 2); p('#58c46a', hx - 3, 2, 3, 2);
    p('#8fe09d', hx + 2, 1, 1, 1); p('#8fe09d', hx - 2, 2, 1, 1);
  },
  star(p, view, hx) {
    if (view === 'back') return;
    const x = view === 'side' ? hx + 2 : hx;
    p('#ffd23f', x - 2, 7, 5, 1); p('#ffd23f', x - 1, 6, 3, 3); p('#ffd23f', x, 5, 1, 5);
    p('#fff3a8', x, 7, 1, 1);
  },
  scarf(p, _view, hx) {
    p('#e0415a', hx - 5, 17, 10, 2);
    p('#ff8da1', hx - 3, 17, 1, 2); p('#ff8da1', hx + 1, 17, 1, 2);
    p('#e0415a', hx - 5, 19, 2, 4);
  },
  horns(p, _view, hx) {
    p('#c62828', hx - 4, 3, 2, 2); p('#c62828', hx - 5, 2, 1, 1);
    p('#c62828', hx + 3, 3, 2, 2); p('#c62828', hx + 5, 2, 1, 1);
  },
};

/**
 * Draws the Mê pig onto a 20x28 grid, anchored like drawChibiSprite
 * (feet end on row 25, shadow on rows 26-27, `left` direction mirrors `right`).
 */
export function drawPigSprite(
  ctx: CanvasRenderingContext2D,
  left: number,
  top: number,
  options: DrawPigOptions = {},
): void {
  const { direction = 'down', step = 0, identity = comboAt(0) } = options;
  const skin = mascotSkin(identity.skin);
  const s = ((step % 4) + 4) % 4;
  const bob = s === 1 || s === 3 ? -1 : 0;
  const view: View = direction === 'up' ? 'back' : direction === 'down' ? 'front' : 'side';

  const paint = (dy: number): Paint => (color, x, y, w = 1, h = 1) => {
    const drawX = direction === 'left' ? 20 - x - w : x;
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(left + drawX), Math.round(top + y + dy), w, h);
  };
  const p = paint(0); // ground-level parts (shadow, feet)
  const u = paint(bob); // parts that bob with the stride

  p(SHADOW, 4, 26, 12, 2);

  // Legs
  if (view === 'side') {
    const front = s === 1 ? -1 : s === 3 ? 1 : 0;
    const back = s === 3 ? -1 : s === 1 ? 1 : 0;
    for (const [x, shade] of [[5 + back, true], [9 + front, false]] as const) {
      p(OUT, x, 23, 4, 3);
      p(shade ? skin.shade : skin.base, x + 1, 23, 2, 2);
    }
  } else {
    const liftLeft = s === 1 ? 1 : 0;
    const liftRight = s === 3 ? 1 : 0;
    p(OUT, 6, 23 - liftLeft, 4, 3 - liftLeft); p(skin.shade, 7, 23 - liftLeft, 2, 2 - liftLeft);
    p(OUT, 10, 23 - liftRight, 4, 3 - liftRight); p(skin.shade, 11, 23 - liftRight, 2, 2 - liftRight);
  }

  const hx = view === 'side' ? 9 : 10;

  // Body
  outlined(u, skin.base, hx - (view === 'side' ? 1 : 0), 20, 4, 3);
  if (view === 'back') u(skin.shade, 10, 20, 1, 1); // curly tail
  if (view === 'side') { u(OUT, 2, 18, 2, 1); u(skin.shade, 3, 19, 1, 1); u(OUT, 2, 20, 1, 1); }

  // Ears, then head
  const earY = 5;
  if (view === 'side') {
    outlined(u, skin.base, 7, earY, 2, 2);
  } else {
    outlined(u, skin.base, 5, earY, 2, 2);
    outlined(u, skin.base, 15, earY, 2, 2);
  }
  outlined(u, skin.base, hx, 11, view === 'side' ? 6 : 7, 6);
  const headShape = ellipse(hx, 11, view === 'side' ? 6 : 7, 6);
  fill(u, skin.shade, (x, y) => headShape(x, y) && y === 17, hx - 7, hx + 7, 17, 17);
  u(skin.light, hx - 4, 7, 2, 1); u(skin.light, hx - 5, 8, 1, 1);
  if (view !== 'back') u(skin.shade, view === 'side' ? 7 : 5, earY, 1, 1);

  // Face
  if (view === 'front') {
    u(EYE, 6, 10, 2, 2); u(EYE, 12, 10, 2, 2);
    u(WHITE, 6, 10); u(WHITE, 12, 10);
    blob(u, skin.shade, 10, 14, 3, 2);
    blob(u, skin.light, 10, 14, 2, 1);
    u(EYE, 9, 14); u(EYE, 11, 14);
  } else if (view === 'side') {
    u(EYE, 11, 9, 2, 2); u(WHITE, 11, 9);
    blob(u, OUT, 15, 13, 3, 2);
    blob(u, skin.light, 15, 13, 2, 1);
    u(EYE, 16, 13);
  }

  ACCESSORIES[identity.accessory](u, view, hx);
}

/** Head-and-accessories area of the front-facing sprite, used by the small round badges. */
export const MASCOT_BADGE_CROP = { x: 0, y: 1, w: 20, h: 19 } as const;
