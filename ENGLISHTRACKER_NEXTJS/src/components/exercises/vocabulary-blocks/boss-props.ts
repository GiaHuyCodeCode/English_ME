// The big silhouette of each boss on its 96x72 canvas: capes, wings, horns and the second-phase extras, in the
// same art pixels as the 64x48 body they stand behind (nothing is scaled up).
import type { BossArchetypeId } from './boss-stages';

type Rect = (color: string, x: number, y: number, w: number, h: number) => void;
interface Anchor {
  /** Body centre, top and bottom on the 96x72 canvas. */
  cx: number;
  top: number;
  foot: number;
  half: number;
  /** 0/1, flips every beat. */
  beat: number;
  phaseTwo: boolean;
}

/** The same shape on both sides of the body; dx counts outwards from the centre. */
const pair = (r: Rect, a: Anchor, color: string, dx: number, y: number, w: number, h: number) => {
  r(color, a.cx + dx, y, w, h);
  r(color, a.cx - dx - w, y, w, h);
};

/** Stepped wing or cape edge: rows that reach further out as they rise. */
const wing = (r: Rect, a: Anchor, color: string, y: number, rows: number, from: number, grow: number) => {
  for (let i = 0; i < rows; i++) pair(r, a, color, from, y - i * 3, 6 + i * grow, 3);
};

// Painted with destination-over: what is listed first ends up in front.
const PROPS: Record<BossArchetypeId, (r: Rect, a: Anchor) => void> = {
  spectral_lich(r, a) {
    if (a.phaseTwo) for (const [dx, dy] of [[-40, 6], [34, 2], [-34, 26], [38, 28]]) {
      r('#0c4a6e', a.cx + dx, a.top + dy + a.beat + 3, 2, 3);
      r('#e0f2fe', a.cx + dx - 1, a.top + dy + a.beat, 5, 4);
    }
    pair(r, a, '#67e8f9', 7, a.top - 7, 2, 7);
    pair(r, a, '#fbbf24', 2, a.top - 10, 2, 10);
    wing(r, a, '#1e1b4b', a.top + 20, 5, a.half - 6, 3);
    for (let i = 0; i < 6; i++) pair(r, a, '#172554', a.half - 8 + i * 2, a.top + 20 + i * 5, 8, 6);
  },
  magma_demon(r, a) {
    for (let i = 0; i < (a.phaseTwo ? 7 : 4); i++) {
      pair(r, a, i % 2 ? '#f97316' : '#44403c', a.half - 6 + ((i + a.beat) % 3) * 3, a.top + 6 - i * 5, 5, 5);
    }
    pair(r, a, '#fde047', a.half, a.top + 22 + a.beat * 2, 2, 6);
    pair(r, a, '#7f1d1d', a.half - 4, a.top + 10, 12, 20);
    for (let i = 0; i < 4; i++) pair(r, a, '#e7e5e4', a.half - 8 + i * 3, a.top + 26 + i * 5, 8, 6);
  },
  crimson_juggernaut(r, a) {
    if (a.phaseTwo) for (let i = 0; i < 4; i++) pair(r, a, '#e7e5e4', a.half - 4 + i * 5, a.top + 2 - i * 4 - a.beat * 2, 4, 4);
    pair(r, a, '#fecaca', a.half + 6, a.top + 6, 3, 7);
    pair(r, a, '#d6d3d1', a.half - 2, a.top + 12, 14, 5);
    pair(r, a, '#991b1b', a.half - 4, a.top + 17, 17, 10);
    pair(r, a, '#7f1d1d', a.half - 2, a.top + 27, 10, 8);
  },
  shadow_monarch(r, a) {
    if (a.phaseTwo) {
      wing(r, a, '#a855f7', a.top + 14 - a.beat, 8, a.half - 4, 3);
      wing(r, a, '#3b0764', a.top + 20 - a.beat, 8, a.half - 4, 3);
    }
    r('#e9d5ff', a.cx + a.half + 3, a.top - 12, 3, 30);
    r('#7c3aed', a.cx + a.half - 1, a.top + 18, 11, 3);
    for (let i = 0; i < 7; i++) pair(r, a, i % 2 ? '#2e1065' : '#1e1b4b', a.half - 8 + i * 2, a.top + 8 + i * 6, 9, 7);
    for (let i = 0; i < 4; i++) r('#6d28d9', a.cx - 3 - i * 4 - a.beat, a.top - 4 - i * 2, 5, 3);
  },
  curse_king(r, a) {
    // The second pair of arms.
    pair(r, a, '#fda4af', a.half + 8, a.top + 2 + a.beat, 6, 8);
    pair(r, a, '#111827', a.half + 8, a.top + 8 + a.beat, 6, 2);
    pair(r, a, '#e11d48', a.half, a.top + 10 + a.beat, 12, 6);
    pair(r, a, '#9f1239', a.half - 6, a.top + 14, 10, 7);
    if (a.phaseTwo) {
      // The shrine behind him.
      for (let i = 0; i < 4; i++) r('#450a0a', a.cx - 40 + i * 4, a.top - 12 + i * 3, 80 - i * 8, 3);
      pair(r, a, '#7f1d1d', 30, a.top - 3, 5, a.foot - a.top + 3);
    }
  },
  six_eyed_swordsman(r, a) {
    r('#fbbf24', a.cx - a.half - 8, a.top + 4, 3, 3);
    r('#c084fc', a.cx - a.half - 8, a.top + 7, 3, 28);
    for (let i = 0; i < 6; i++) pair(r, a, '#7f1d1d', 5 + i * 3, a.top - 6 + i * 5 + a.beat, 4, 9);
    for (let i = 0; i < 5; i++) pair(r, a, i % 2 ? '#3b0764' : '#581c87', a.half - 8 + i * 2, a.top + 18 + i * 5, 8, 6);
    if (a.phaseTwo) {
      // A blood moon hung at his back.
      const moon: readonly (readonly [number, number])[] = [[10, 12], [16, 22], [20, 28], [20, 30], [22, 30], [20, 28], [16, 22], [10, 12]];
      moon.forEach(([x, w], i) => r('#9f1239', a.cx - x + 4, a.top - 16 + i * 4, w, 4));
    }
  },
  ant_emperor(r, a) {
    const lift = a.beat * 3;
    wing(r, a, '#a7f3d0', a.top + 18 - lift, a.phaseTwo ? 9 : 6, a.half - 6, a.phaseTwo ? 3 : 2);
    wing(r, a, '#065f46', a.top + 24 - lift, a.phaseTwo ? 9 : 6, a.half - 6, a.phaseTwo ? 3 : 2);
    pair(r, a, '#84cc16', 6, a.top - 8, 2, 4);
    pair(r, a, '#365314', 3, a.top - 5, 3, 6);
    for (let i = 0; i < 4; i++) r('#1f2937', a.cx + a.half - 4 + i * 4, a.top + 28 + i * 3, 7, 5);
  },
  storm_dragon(r, a) {
    if (a.phaseTwo) for (let i = 0; i < 6; i++) pair(r, a, i % 2 ? '#fde047' : '#38bdf8', a.half + 6 + ((i + a.beat) % 2) * 4, a.top - 10 + i * 8, 3, 8);
    pair(r, a, '#fef9c3', 17, a.top - 14, 3, 4);
    pair(r, a, '#eab308', 13, a.top - 11, 5, 4);
    pair(r, a, '#ca8a04', 8, a.top - 7, 7, 5);
    for (let i = 0; i < 8; i++) r(i % 2 ? '#0e7490' : '#155e75', a.cx + a.half - 6 + i * 4, a.foot - 8 - i * 3 + a.beat * (i % 2), 8, 7);
    wing(r, a, '#6d28d9', a.top + 26, 5, a.half - 8, 2);
  },
};

export function drawBossProps(
  ctx: CanvasRenderingContext2D, boss: BossArchetypeId,
  body: readonly [number, number, number, number], offsetX: number, offsetY: number, clockMs: number, phaseTwo: boolean,
): void {
  const [bx, by, bw, bh] = body;
  const anchor = { cx: offsetX + bx + Math.round(bw / 2), top: offsetY + by, foot: offsetY + by + bh, half: Math.round(bw / 2), beat: Math.floor(clockMs / 260) % 2, phaseTwo };
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // Behind whatever the body already painted.
  ctx.globalCompositeOperation = 'destination-over';
  ctx.globalAlpha = 1;
  PROPS[boss]((color, x, y, w, h) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }, anchor);
  ctx.restore();
}
