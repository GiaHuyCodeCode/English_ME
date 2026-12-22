// The brand a hero leaves on the boss: one small pixel glyph per right answer, up to four, in the hero's own colours.
// They sit on the boss itself, so the next ultimate is counted without a bar or a word; the ultimate sets them off one
// after the other. Drawn on a 72x54 canvas over the boss, never over its face.
import type { Element } from './pixel-fx-catalog';
import type { SchoolId } from './hero-schools';

export const MARK_CANVAS = { w: 72, h: 54 } as const;
/** Right answers between two ultimates: the fifth one is the ultimate, so four brands can stand at once. */
export const MARKS_MAX = 4;

type GlyphId = 'flame' | 'drop' | 'gust' | 'moon' | 'rune' | 'rock' | 'snow' | 'chip' | 'star' | 'leaf' | 'bolt' | 'cut' | 'fist' | 'seal' | 'claw';

/** 7x7 bitmaps, '#' body and '+' light. */
const GLYPHS: Record<GlyphId, readonly string[]> = {
  flame: ['...#...', '..##...', '..###.#', '.##+###', '##+++##', '##+++##', '.#####.'],
  drop: ['...#...', '..###..', '..###..', '.##+##.', '##+####', '#######', '.#####.'],
  gust: ['.####..', '#...##.', '...+##.', '######.', '....+##', '.#...##', '..####.'],
  moon: ['..####.', '.##+...', '##+....', '##+....', '##+...#', '.##+###', '..####.'],
  rune: ['...#...', '..#+#..', '.#+++#.', '#++#++#', '.#+++#.', '..#+#..', '...#...'],
  rock: ['..###..', '.##+##.', '##++###', '#++####', '###+###', '#######', '.##.##.'],
  snow: ['#..#..#', '.#.#.#.', '..+++..', '###+###', '..+++..', '.#.#.#.', '#..#..#'],
  chip: ['.#.#.#.', '#######', '.#+++#.', '##+.+##', '.#+++#.', '#######', '.#.#.#.'],
  star: ['...#...', '...#...', '..#+#..', '##+++##', '..#+#..', '...#...', '...#...'],
  leaf: ['....###', '..####+', '.###+##', '###+##.', '##+###.', '#+###..', '##.....'],
  bolt: ['...####', '..###..', '.###...', '.#####.', '...+##.', '..+#...', '.#.....'],
  cut: ['.....##', '#...#+.', '.#.#+..', '..#+...', '.#+.#..', '#+...#.', '.......'],
  fist: ['.#.#.#.', '#######', '#+#+#+#', '#######', '.######', '.#####.', '..###..'],
  seal: ['..###..', '.#...#.', '#.+#+.#', '#.###.#', '#.+#+.#', '.#...#.', '..###..'],
  claw: ['#..#..#', '#..#..#', '##.##.#', '.#..#.#', '.##.#+#', '..#.##.', '.....#.'],
};

const BY_ELEMENT: Record<Element, GlyphId> = {
  fire: 'flame', water: 'drop', wind: 'gust', shadow: 'moon', arcane: 'rune', earth: 'rock',
  ice: 'snow', tech: 'chip', holy: 'star', nature: 'leaf', lightning: 'bolt',
};
/** Schools whose brand is how they fight rather than what they cast. */
const BY_SCHOOL: Partial<Record<SchoolId, GlyphId>> = {
  blades: 'cut', pirate: 'cut', berserker: 'claw', clan: 'claw', brawler: 'fist', onepunch: 'fist', academy: 'fist',
  domain: 'seal', exorcist: 'seal', machina: 'chip',
};
/** An arcane or missing element says little: only then does the school speak for it. */
export function markGlyph(element: Element, school: SchoolId | null | undefined): GlyphId {
  return (element === 'arcane' || element === 'wind' || element === 'earth') && school && BY_SCHOOL[school] || BY_ELEMENT[element];
}

/** Glyph centres on the boss's body, in canvas pixels: hips and flanks, clear of the head. */
export const MARK_SPOTS: readonly (readonly [number, number])[] = [[26, 35], [48, 33], [28, 47], [47, 46]];

const STAMP_MS = 220;
const FADE_MS = 320;
const CHAIN_MS = 45;
const BURST_MS = 240;

export interface MarkState {
  count: number;
  /** When the newest brand was stamped, the brands started to fade, or the ultimate set them off (0: none). */
  stampedAt: number;
  fadeAt: number;
  burstAt: number;
}
export const NO_MARKS: Readonly<MarkState> = { count: 0, stampedAt: 0, fadeAt: 0, burstAt: 0 };

/** Brands on the boss at a streak. */
export const marksAt = (streak: number) => (streak > 0 ? Math.min(MARKS_MAX, Math.floor(streak) % (MARKS_MAX + 1)) : 0);

/** Whether the brands still have something to play. */
export function marksMoving(m: MarkState, now: number): boolean {
  if (m.count === 0) return false;
  if (m.burstAt) return now - m.burstAt < CHAIN_MS * m.count + BURST_MS;
  if (m.fadeAt) return now - m.fadeAt < FADE_MS;
  return now - m.stampedAt < STAMP_MS;
}

type Colors = readonly [dark: string, main: string, light: string];

function glyph(ctx: CanvasRenderingContext2D, g: readonly string[], cx: number, cy: number, c: Colors, keep = 1, px = 1) {
  const x0 = Math.round(cx - 3.5 * px);
  const y0 = Math.round(cy - 3.5 * px);
  const cell = (fill: string, dx: number, dy: number, only?: string) => {
    ctx.fillStyle = fill;
    for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) {
      const k = g[y][x];
      // Ordered dither: a fading brand loses its pixels one by one instead of turning see-through.
      if (k === '.' || (only && k !== only) || ((x * 3 + y * 5) % 8) / 8 >= keep) continue;
      ctx.fillRect(x0 + (x + dx) * px, y0 + (y + dy) * px, px, px);
    }
  };
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) cell(c[0], dx, dy);
  cell(c[1], 0, 0);
  cell(c[2], 0, 0, '+');
}

const WHITE: Colors = ['#ffffff', '#ffffff', '#ffffff'];

export function drawMarks(ctx: CanvasRenderingContext2D, id: GlyphId, colors: Colors, m: MarkState, now: number, still = false) {
  ctx.clearRect(0, 0, MARK_CANVAS.w, MARK_CANVAS.h);
  const g = GLYPHS[id];
  for (let i = 0; i < m.count; i++) {
    const [x, y] = MARK_SPOTS[i];
    if (m.burstAt) {
      if (still) continue;
      const t = now - m.burstAt - i * CHAIN_MS;
      if (t < 0) glyph(ctx, g, x, y, colors);
      else if (t < 60) glyph(ctx, g, x, y, WHITE, 1, 2);
      else if (t < BURST_MS) {
        const k = (t - 60) / (BURST_MS - 60);
        const r = 4 + 9 * (1 - (1 - k) ** 2);
        for (let n = 0; n < 12; n++) {
          if (k > 0.55 && n % 2) continue;
          const a = (n * Math.PI) / 6;
          const s = k < 0.4 ? 2 : 1;
          ctx.fillStyle = n % 3 ? colors[1] : colors[2];
          ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), s, s);
        }
      }
      continue;
    }
    if (m.fadeAt) {
      const keep = still ? 0 : 1 - (now - m.fadeAt) / FADE_MS;
      if (keep > 0) glyph(ctx, g, x, y, colors, keep);
      continue;
    }
    const t = i === m.count - 1 && !still ? now - m.stampedAt : STAMP_MS;
    if (t < 70) glyph(ctx, g, x, y, WHITE, 1, 2);
    else {
      glyph(ctx, g, x, y, colors);
      if (t < STAMP_MS) {
        const r = 6 + Math.round(((t - 70) / (STAMP_MS - 70)) * 5);
        ctx.fillStyle = colors[2];
        for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) ctx.fillRect(x + dx * r, y + dy * r, 1, 1);
      }
    }
  }
}

/** The hero's main colour, light enough to read on a boss's dark clothes (about 4:1 on near-black): green, blue and blood sink. */
export function markInk(hex: string): string {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const light = (c: number[]) => 0.2126 * (c[0] / 255) ** 2.2 + 0.7152 * (c[1] / 255) ** 2.2 + 0.0722 * (c[2] / 255) ** 2.2;
  // Full strength first, so the colour stays itself; white only when that is still too dark.
  const full = 255 / Math.max(1, ...rgb);
  const vivid = light(rgb) < 0.32 ? rgb.map((v) => v * full) : rgb;
  let out = vivid;
  for (let k = 0.08; light(out) < 0.32 && k < 1; k += 0.08) out = vivid.map((v) => v + (255 - v) * k);
  return '#' + out.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
}
