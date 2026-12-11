// The arena around a staged ultimate: dimming, a domain's backdrop, a falling shadow, cracks, a cut line.
// A few flat fills and strokes per frame, drawn under the pixel effects.
import type { StagingId } from './hero-identity/stagings';

export interface UltiStageView {
  width: number;
  height: number;
  /** Boss centre and the floor line, arena px. */
  bx: number;
  by: number;
  floorY: number;
  /** Hero centre, arena px. */
  hx: number;
  /** One art pixel in arena px. */
  scale: number;
  dark: string;
  main: string;
  seed: number;
}

/** 0 outside [from, to], ramping over `edge` at both ends. */
export function band(u: number, from: number, to: number, edge = 0.06): number {
  if (u <= from || u >= to) return 0;
  return Math.min(1, (u - from) / edge, (to - u) / edge);
}

const rand = (n: number) => {
  const x = Math.sin(n * 91.7 + 13.1) * 43758.5453;
  return x - Math.floor(x);
};

function veil(ctx: CanvasRenderingContext2D, v: UltiStageView, color: string, alpha: number) {
  if (alpha <= 0.01) return;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, v.width, v.height);
}

function floorShadow(ctx: CanvasRenderingContext2D, v: UltiStageView, x: number, radius: number, alpha: number) {
  if (alpha <= 0.01 || radius <= 0) return;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#02030a';
  ctx.beginPath();
  ctx.ellipse(x, v.floorY, radius, radius * 0.18, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Flat streaks across the arena (speed, a beam's wind, a sweep). */
function streaks(ctx: CanvasRenderingContext2D, v: UltiStageView, u: number, alpha: number) {
  if (alpha <= 0.01) return;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = v.main;
  const s = v.scale;
  for (let i = 0; i < 9; i++) {
    const y = Math.round((v.height * (0.12 + rand(i + 1) * 0.7)) / s) * s;
    const len = (12 + rand(i + 3) * 36) * s;
    const x = ((rand(i + 5) + u * (3 + rand(i + 7) * 3)) % 1.3) * (v.width + len) - len;
    ctx.fillRect(Math.round(x / s) * s, y, len, s);
  }
}

/** Jagged cracks running along the floor from the hero's side to the boss, as far as `reach` (0..1). */
function cracks(ctx: CanvasRenderingContext2D, v: UltiStageView, reach: number, alpha: number) {
  if (alpha <= 0.01 || reach <= 0) return;
  const s = v.scale;
  for (const [color, width] of [['#02030a', 3 * s], [v.main, s]] as const) {
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    for (let branch = 0; branch < 3; branch++) {
      ctx.beginPath();
      let x = v.hx;
      let y = v.floorY - s;
      ctx.moveTo(x, y);
      const steps = Math.ceil(10 * Math.min(1, reach));
      for (let i = 1; i <= steps; i++) {
        x = v.hx + ((v.bx - v.hx) * 1.12 * i) / 10;
        y = v.floorY - s + (rand(v.seed + branch * 17 + i) - 0.5) * 7 * s + (branch - 1) * 2 * s;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }
}

export function drawUltiStage(ctx: CanvasRenderingContext2D, staging: StagingId, u: number, v: UltiStageView) {
  if (u <= 0 || u >= 1) return;
  const s = v.scale;
  ctx.save();
  switch (staging) {
    case 'K1': {
      // The world darkens, holds its breath, then one line crosses the boss.
      veil(ctx, v, '#04050c', 0.5 * band(u, 0.02, 0.8, 0.15) + 0.28 * band(u, 0.44, 0.54, 0.02));
      const cut = band(u, 0.52, 0.72, 0.02);
      if (cut > 0.01) {
        ctx.globalAlpha = cut;
        ctx.fillStyle = v.main;
        ctx.fillRect(0, Math.round(v.by / s) * s - s, v.width, 3 * s);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, Math.round(v.by / s) * s, v.width, s);
      }
      break;
    }
    case 'K2': {
      // A domain: its own sky and a ring of pillars around the boss until it breaks.
      const on = band(u, 0.05, 0.9, 0.08);
      veil(ctx, v, v.dark, 0.66 * on);
      ctx.globalAlpha = 0.55 * on;
      ctx.fillStyle = v.main;
      for (let i = -4; i <= 4; i++) {
        if (i === 0) continue;
        const x = v.bx + i * 16 * s;
        const h = (14 + (4 - Math.abs(i)) * 7) * s * Math.min(1, u / 0.35);
        ctx.fillRect(Math.round(x), v.floorY - h, 2 * s, h);
      }
      break;
    }
    case 'K3':
      veil(ctx, v, '#04050c', 0.3 * band(u, 0.05, 0.7, 0.1));
      break;
    case 'K4':
      veil(ctx, v, '#04050c', 0.35 * band(u, 0.4, 0.9));
      streaks(ctx, v, u, 0.6 * band(u, 0.5, 0.86, 0.03));
      break;
    case 'K5':
      floorShadow(ctx, v, (v.hx + v.bx) / 2, Math.abs(v.bx - v.hx) * 0.75 * Math.min(1, u / 0.3), 0.6 * band(u, 0.02, 0.8));
      veil(ctx, v, '#04050c', 0.25 * band(u, 0.05, 0.75, 0.1));
      break;
    case 'K6':
      streaks(ctx, v, u * 1.6, 0.45 * band(u, 0.3, 0.9, 0.05));
      break;
    case 'K7':
      // Something is coming down: its shadow grows under the boss.
      floorShadow(ctx, v, v.bx, 40 * s * Math.min(1, Math.max(0, (u - 0.08) / 0.5)), 0.7 * band(u, 0.08, 0.66, 0.04));
      veil(ctx, v, '#04050c', 0.28 * band(u, 0.2, 0.66, 0.1));
      break;
    case 'K8':
      cracks(ctx, v, (u - 0.05) / 0.5, band(u, 0.05, 0.95, 0.05));
      break;
    case 'K9': {
      // The transformation: a column of the hero's colour, then stillness before the one blow.
      const rise = band(u, 0.02, 0.5, 0.08);
      ctx.globalAlpha = 0.28 * rise;
      ctx.fillStyle = v.main;
      ctx.fillRect(Math.round(v.hx - 9 * s), 0, 18 * s, v.floorY);
      veil(ctx, v, '#04050c', 0.55 * band(u, 0.35, 0.57, 0.04));
      break;
    }
    case 'K10':
      // Time stops: the colour drains until everything placed goes off at once.
      veil(ctx, v, '#6d7387', 0.5 * band(u, 0.2, 0.66, 0.03));
      break;
    case 'K11': {
      const bind = band(u, 0.35, 0.7, 0.05);
      if (bind > 0.01) {
        ctx.globalAlpha = bind;
        ctx.strokeStyle = v.main;
        ctx.lineWidth = 2 * s;
        ctx.beginPath();
        ctx.ellipse(v.bx, v.floorY, 30 * s * (1.4 - 0.4 * bind), 6 * s, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      veil(ctx, v, '#04050c', 0.35 * band(u, 0.4, 0.76));
      break;
    }
    case 'K12':
      streaks(ctx, v, u, 0.55 * band(u, 0.46, 0.76, 0.04));
      veil(ctx, v, '#04050c', 0.22 * band(u, 0.1, 0.76, 0.1));
      break;
  }
  ctx.restore();
}
