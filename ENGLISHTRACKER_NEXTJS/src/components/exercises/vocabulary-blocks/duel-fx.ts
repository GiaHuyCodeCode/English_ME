// Sparks, shards, dust and light where two weapons meet, on one small canvas that is moved to the spot. Everything is worked
// out from the time since it began, so nothing is kept between frames but a short list.
import type { HurtStyle } from '@/lib/hero-3d/hero-hurt-3d';

export const DUEL_FX = { w: 240, h: 180 } as const;
export type DuelFxKind = 'key' | 'clash' | 'lock' | 'ring' | 'arc' | 'shards' | 'rise' | 'dust' | 'skid' | 'shield' | `echo-${HurtStyle}`;

/** How long each lasts, ms. The echoes are the weapon styles' own mark after a last blow: under half a second. */
export const DUEL_FX_MS: Record<DuelFxKind, number> = {
  key: 200, clash: 320, lock: 260, ring: 460, arc: 420, shards: 560, rise: 460, dust: 700, skid: 420, shield: 340,
  'echo-blade': 340, 'echo-brawler': 300, 'echo-mage': 440, 'echo-agile': 320, 'echo-heavy': 460, 'echo-polearm': 400,
};
const MAX_LIVE = 6;

interface Live { kind: DuelFxKind; at: number; color: string; seed: number }

/** Repeatable scatter: the same seed always throws the same sparks. */
const scatter = (seed: number, i: number) => {
  const n = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
  return n - Math.floor(n);
};

export function createDuelFx() {
  let live: Live[] = [];
  let seed = 0;
  let dirty = false;
  return {
    add(kind: DuelFxKind, now: number, color: string) {
      live = [...live.slice(1 - MAX_LIVE), { kind, at: now, color, seed: ++seed }];
    },
    clear() {
      live = [];
      dirty = true;
    },
    /** Paints what is alive; false when there was nothing to paint, so the canvas is left alone. */
    draw(ctx: CanvasRenderingContext2D, now: number): boolean {
      live = live.filter((f) => now - f.at < DUEL_FX_MS[f.kind]);
      if (live.length === 0 && !dirty) return false;
      ctx.clearRect(0, 0, DUEL_FX.w, DUEL_FX.h);
      dirty = live.length > 0;
      for (const f of live) paint(ctx, f, Math.max(0, now - f.at) / DUEL_FX_MS[f.kind]);
      ctx.globalAlpha = 1;
      return true;
    },
  };
}

const CX = DUEL_FX.w / 2;
const CY = DUEL_FX.h / 2;

function sparks(ctx: CanvasRenderingContext2D, f: Live, u: number, n: number, reach: number, size: number) {
  for (let i = 0; i < n; i++) {
    const angle = scatter(f.seed, i) * Math.PI * 2;
    const far = reach * (0.4 + 0.6 * scatter(f.seed, i + 40)) * (1 - (1 - u) ** 2);
    ctx.globalAlpha = 1 - u;
    ctx.fillStyle = i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#fde68a' : f.color;
    const s = Math.max(1, Math.round(size * (1 - u * 0.6)));
    ctx.fillRect(Math.round(CX + Math.cos(angle) * far), Math.round(CY + Math.sin(angle) * far + 26 * u * u), s, s);
  }
}

function star(ctx: CanvasRenderingContext2D, u: number, size: number, color: string) {
  if (u > 0.4) return;
  const r = size * (1 - u / 0.4);
  ctx.globalAlpha = 1 - u / 0.4;
  ctx.fillStyle = color;
  ctx.fillRect(CX - r, CY - 2, r * 2, 4);
  ctx.fillRect(CX - 2, CY - r, 4, r * 2);
}

function ring(ctx: CanvasRenderingContext2D, u: number, r: number, color: string, flat = 1) {
  ctx.globalAlpha = 1 - u;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1 + 5 * (1 - u);
  ctx.beginPath();
  ctx.ellipse(CX, CY, r * (0.2 + 0.8 * u), r * (0.2 + 0.8 * u) * flat, 0, 0, Math.PI * 2);
  ctx.stroke();
}

/** A blade's path: a crescent that opens and thins out. */
function crescent(ctx: CanvasRenderingContext2D, u: number, r: number, tilt: number, color: string) {
  const from = -1.3 + 1.6 * Math.max(0, u - 0.35), to = -1.3 + 2.6 * Math.min(1, u / 0.45);
  if (to <= from) return;
  ctx.save();
  ctx.translate(CX, CY);
  ctx.rotate(tilt);
  for (const [w, c] of [[9, color], [3, '#ffffff']] as const) {
    ctx.globalAlpha = 1 - u;
    ctx.strokeStyle = c;
    ctx.lineWidth = w * (1 - u) + 0.5;
    ctx.beginPath();
    ctx.ellipse(-r * 0.4, 0, r, r * 0.8, 0, from, to);
    ctx.stroke();
  }
  ctx.restore();
}

function paint(ctx: CanvasRenderingContext2D, f: Live, u: number) {
  switch (f.kind) {
    case 'key': sparks(ctx, f, u, 5, 26, 3); break;
    case 'lock': star(ctx, u, 14, '#ffffff'); sparks(ctx, f, u, 7, 30, 3); break;
    case 'clash': star(ctx, u, 20, '#ffffff'); sparks(ctx, f, u, 10, 44, 4); break;
    case 'ring': star(ctx, u, 46, '#ffffff'); ring(ctx, u, 80, f.color); sparks(ctx, f, u, 16, 74, 5); break;
    case 'arc': crescent(ctx, u, 66, Math.PI - 0.4, f.color); sparks(ctx, f, u, 8, 50, 4); break;
    case 'shards':
      star(ctx, u, 40, '#ffffff');
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + scatter(f.seed, i) * 0.4;
        const far = 78 * (1 - (1 - u) ** 3) * (0.55 + 0.45 * scatter(f.seed, i + 9));
        ctx.save();
        ctx.globalAlpha = 1 - u * u;
        ctx.fillStyle = i % 2 ? f.color : '#fff7ed';
        ctx.translate(CX + Math.cos(a) * far, CY + Math.sin(a) * far + 30 * u * u);
        ctx.rotate(a + u * 6);
        ctx.fillRect(-5, -2, 10, 4);
        ctx.restore();
      }
      break;
    case 'rise': ring(ctx, u, 70, f.color, 0.3); for (let i = 0; i < 9; i++) {
      ctx.globalAlpha = 1 - u;
      ctx.fillStyle = i % 2 ? f.color : '#ffffff';
      ctx.fillRect(Math.round(CX - 40 + i * 10), Math.round(CY + 20 - u * (50 + 40 * scatter(f.seed, i))), 3, 16);
    } break;
    case 'dust': ring(ctx, u, 110, '#e7e5e4', 0.16); for (let i = 0; i < 14; i++) {
      const side = i % 2 ? 1 : -1;
      ctx.globalAlpha = 0.8 * (1 - u);
      ctx.fillStyle = i % 3 ? '#a8a29e' : f.color;
      const s = 4 + 6 * scatter(f.seed, i) * (1 - u);
      ctx.fillRect(CX + side * (10 + 95 * scatter(f.seed, i + 20) * (1 - (1 - u) ** 2)), CY - 26 * scatter(f.seed, i + 5) * Math.sin(u * Math.PI), s, s);
    } break;
    // Heels dragged over the floor: a few low puffs, no wave.
    case 'skid': for (let i = 0; i < 8; i++) {
      ctx.globalAlpha = 0.7 * (1 - u);
      ctx.fillStyle = i % 3 ? '#a8a29e' : '#e7e5e4';
      const s = 2 + 4 * scatter(f.seed, i) * (1 - u * 0.5);
      ctx.fillRect(CX + 60 * (scatter(f.seed, i + 20) - 0.5) * (0.5 + u), CY - 14 * u * scatter(f.seed, i + 5), s, s);
    } break;
    case 'shield':
      ctx.globalAlpha = 0.75 * (1 - u);
      ctx.strokeStyle = f.color;
      ctx.lineWidth = 3;
      for (const r of [22, 30 + 8 * u]) {
        ctx.beginPath();
        for (let i = 0; i <= 6; i++) ctx.lineTo(CX + Math.cos((i * Math.PI) / 3) * r * 0.55, CY + Math.sin((i * Math.PI) / 3) * r);
        ctx.stroke();
      }
      break;
    // One more cut where the first one passed.
    case 'echo-blade': crescent(ctx, u, 72, -0.5, f.color); break;
    // One more fist.
    case 'echo-brawler': star(ctx, u, 34, f.color); ring(ctx, u, 46, '#ffffff'); break;
    // A breath of frost.
    case 'echo-mage': ring(ctx, u, 58, '#bae6fd'); for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.globalAlpha = 1 - u;
      ctx.fillStyle = i % 2 ? '#e0f2fe' : '#7dd3fc';
      ctx.fillRect(CX + Math.cos(a) * 44 - 2, CY + Math.sin(a) * 44 - 6, 4, 12);
    } break;
    case 'echo-agile': for (const side of [1, -1]) {
      const k = Math.min(1, u / 0.5);
      ctx.globalAlpha = 1 - u;
      ctx.strokeStyle = side > 0 ? '#ffffff' : f.color;
      ctx.lineWidth = 4 * (1 - u) + 0.5;
      ctx.beginPath();
      ctx.moveTo(CX - 48 * side, CY - 40);
      ctx.lineTo(CX + side * (-48 + 96 * k), CY - 40 + 80 * k);
      ctx.stroke();
    } break;
    case 'echo-heavy': ring(ctx, u, 92, f.color, 0.3); sparks(ctx, f, u, 10, 70, 6); break;
    case 'echo-polearm': ctx.globalAlpha = 1 - u; ctx.strokeStyle = f.color; ctx.lineWidth = 5 * (1 - u) + 0.5; for (const half of [0, Math.PI]) {
      ctx.beginPath();
      ctx.arc(CX, CY, 56, half + u * 7, half + u * 7 + 1.7 * (1 - u));
      ctx.stroke();
    } break;
  }
}
