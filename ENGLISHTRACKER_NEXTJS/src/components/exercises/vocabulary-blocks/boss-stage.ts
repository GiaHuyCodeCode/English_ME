// The arena around a boss ultimate (its clock, shrine, army, swarm...) and the warning mark under the hero before
// any boss move lands. Flat fills and a few strokes per frame, drawn under the pixel effects.
import { band } from './ulti-stage';
import type { BossStageKind } from './boss-identity/index';

export interface BossStageView {
  width: number;
  height: number;
  /** Boss and hero centres, arena px. */
  bx: number;
  by: number;
  hx: number;
  hy: number;
  floorY: number;
  /** One art pixel in arena px. */
  scale: number;
  main: string;
  accent: string;
  seed: number;
}

const rand = (n: number) => {
  const x = Math.sin(n * 91.7 + 13.1) * 43758.5453;
  return x - Math.floor(x);
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** A rectangle snapped to the art-pixel grid. */
function block(ctx: CanvasRenderingContext2D, s: number, x: number, y: number, w: number, h: number) {
  ctx.fillRect(Math.round(x / s) * s, Math.round(y / s) * s, Math.max(1, Math.round(w / s)) * s, Math.max(1, Math.round(h / s)) * s);
}

function veil(ctx: CanvasRenderingContext2D, v: BossStageView, color: string, alpha: number) {
  if (alpha <= 0.01) return;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, v.width, v.height);
}

/** A pulsing, hatched mark on the floor under the hero: the blow is coming here. */
export function drawTelegraph(ctx: CanvasRenderingContext2D, v: BossStageView, progress: number, firstHit: number) {
  const alpha = band(progress, 0.04, firstHit, 0.05);
  if (alpha <= 0.01) return;
  const s = v.scale;
  const grow = clamp01((progress - 0.04) / Math.max(0.05, firstHit - 0.04));
  const half = (9 + 9 * grow) * s;
  ctx.save();
  ctx.globalAlpha = alpha * (Math.floor(progress * 26) % 2 ? 0.95 : 0.55);
  ctx.fillStyle = v.accent;
  for (let x = -half; x < half; x += 3 * s) block(ctx, s, v.hx + x, v.floorY, 2 * s, s);
  block(ctx, s, v.hx - half, v.floorY - 2 * s, s, 3 * s);
  block(ctx, s, v.hx + half - s, v.floorY - 2 * s, s, 3 * s);
  ctx.restore();
}

function crescent(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, turn: number, color: string, width: number) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, r, turn, turn + Math.PI * 1.15);
  ctx.stroke();
}

export function drawBossStage(ctx: CanvasRenderingContext2D, kind: BossStageKind, t: number, v: BossStageView) {
  if (t <= 0 || t >= 1) return;
  const s = v.scale;
  const reach = Math.abs(v.bx - v.hx);
  ctx.save();
  switch (kind) {
    case 'clock': {
      // Twelve notches behind the caster; the hand comes round as the last blow does.
      veil(ctx, v, '#02040a', 0.5 * band(t, 0.02, 0.92, 0.12));
      const on = band(t, 0.05, 0.9, 0.08);
      const r = Math.min(30 * s, v.height * 0.4);
      const cx = v.bx, cy = v.floorY - r - 4 * s;
      ctx.globalAlpha = on;
      ctx.fillStyle = v.accent;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const big = i % 3 === 0 ? 3 : 2;
        block(ctx, s, cx + Math.sin(a) * r - s, cy - Math.cos(a) * r - s, big * s, big * s);
      }
      const a = Math.PI * 2 * clamp01((t - 0.05) / 0.77);
      for (let i = 1; i <= 9; i++) block(ctx, s, cx + (Math.sin(a) * r * i) / 11, cy - (Math.cos(a) * r * i) / 11, 2 * s, 2 * s);
      break;
    }
    case 'pillar': {
      veil(ctx, v, '#0a0205', 0.45 * band(t, 0.02, 0.9, 0.1));
      const core = band(t, 0.04, 0.5, 0.1);
      ctx.globalAlpha = core;
      ctx.fillStyle = v.main;
      const beat = (4 + 2 * (Math.floor(t * 18) % 2)) * s;
      block(ctx, s, v.bx - beat, v.by - beat, beat * 2, beat * 2);
      const fall = band(t, 0.46, 0.86, 0.04);
      const w = 12 * s * (1 + 0.4 * Math.sin(t * 40));
      ctx.globalAlpha = 0.35 * fall;
      ctx.fillStyle = v.accent;
      block(ctx, s, v.hx - w, 0, w * 2, v.floorY);
      ctx.globalAlpha = 0.85 * fall;
      ctx.fillStyle = '#ffffff';
      block(ctx, s, v.hx - w * 0.35, 0, w * 0.7, v.floorY * clamp01((t - 0.46) / 0.08));
      break;
    }
    case 'melt': {
      // The floor turns to magma from the boss's side toward the hero.
      veil(ctx, v, '#1a0300', 0.35 * band(t, 0.05, 0.95, 0.1));
      const run = (reach + 24 * s) * clamp01((t - 0.1) / 0.55);
      ctx.globalAlpha = band(t, 0.08, 0.96, 0.05);
      ctx.fillStyle = v.main;
      block(ctx, s, v.bx - run, v.floorY - s, run + 20 * s, 4 * s);
      ctx.fillStyle = v.accent;
      for (let x = 0; x < run; x += 5 * s) {
        const hop = rand(v.seed + x) + t * 3;
        block(ctx, s, v.bx - x, v.floorY - 2 * s - (hop % 1) * 7 * s, 2 * s, 2 * s);
      }
      break;
    }
    case 'rain': {
      veil(ctx, v, '#180500', 0.4 * band(t, 0.05, 0.9, 0.1));
      ctx.globalAlpha = 0.8 * band(t, 0.3, 0.9, 0.06);
      ctx.fillStyle = v.accent;
      for (let i = 0; i < 16; i++) {
        const p = (rand(v.seed + i) + t * (2.2 + rand(i + 2))) % 1;
        const x = v.hx + (rand(i + 7) - 0.45) * v.width * 0.6 + (1 - p) * 30 * s;
        for (let k = 0; k < 4; k++) block(ctx, s, x + k * s * 1.4, p * v.floorY - k * 3 * s, 2 * s, 3 * s);
      }
      break;
    }
    case 'quake': {
      veil(ctx, v, '#0c0806', 0.28 * band(t, 0.1, 0.9, 0.08));
      const run = clamp01((t - 0.2) / 0.4);
      ctx.globalAlpha = band(t, 0.18, 0.96, 0.05);
      ctx.fillStyle = v.main;
      for (let b = 0; b < 3; b++) {
        for (let x = 0; x < reach * 1.2 * run; x += 3 * s) {
          block(ctx, s, v.bx - x, v.floorY - s + (b - 1) * 2 * s + (rand(v.seed + b * 31 + x) - 0.5) * 5 * s, 3 * s, s);
        }
      }
      ctx.fillStyle = '#d6c3a5';
      for (let i = 0; i < 14; i++) {
        const hop = (t * 5 + rand(i + 3)) % 1;
        block(ctx, s, v.hx + (rand(i + 11) - 0.3) * reach, v.floorY - Math.sin(hop * Math.PI) * 9 * s, s, s);
      }
      break;
    }
    case 'charge': {
      veil(ctx, v, '#07080c', 0.25 * band(t, 0.1, 0.85, 0.08));
      ctx.globalAlpha = 0.75 * band(t, 0.2, 0.72, 0.05);
      ctx.fillStyle = v.accent;
      for (let i = 0; i < 12; i++) {
        const len = (10 + rand(i + 3) * 30) * s;
        const x = v.width - ((rand(i + 5) + t * (3 + rand(i + 7) * 3)) % 1.3) * (v.width + len);
        block(ctx, s, x, v.height * (0.15 + rand(i + 1) * 0.72), len, s);
      }
      break;
    }
    case 'army': {
      // The dead stand up behind their monarch.
      veil(ctx, v, '#07031a', 0.45 * band(t, 0.02, 0.95, 0.1));
      const alpha = band(t, 0.1, 0.94, 0.06);
      for (let i = 0; i < 9; i++) {
        const rise = clamp01((t - 0.12 - rand(i + 4) * 0.2) / 0.25);
        if (rise <= 0) continue;
        const x = v.hx + reach * 0.3 + (v.width - v.hx - reach * 0.3) * (i / 9) + rand(i) * 5 * s;
        const h = (13 + rand(i + 8) * 9) * s * rise;
        ctx.globalAlpha = 0.8 * alpha;
        ctx.fillStyle = '#0b0620';
        block(ctx, s, x - 3 * s, v.floorY - h, 7 * s, h);
        block(ctx, s, x - 2 * s, v.floorY - h - 4 * s, 5 * s, 4 * s);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = v.accent;
        block(ctx, s, x - s, v.floorY - h - 3 * s, s, s);
        block(ctx, s, x + s, v.floorY - h - 3 * s, s, s);
      }
      break;
    }
    case 'drain':
      // The colour drains out of the world.
      veil(ctx, v, '#41465a', 0.55 * band(t, 0.1, 0.9, 0.1));
      veil(ctx, v, '#02030a', 0.3 * band(t, 0.4, 0.9, 0.05));
      break;
    case 'shrine': {
      veil(ctx, v, '#140206', 0.45 * band(t, 0.02, 0.95, 0.1));
      const rise = clamp01((t - 0.04) / 0.3);
      const alpha = 0.7 * band(t, 0.04, 0.94, 0.06);
      const h = Math.min(54 * s, v.floorY - 6 * s) * rise;
      const top = v.floorY - h;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#e7ddc4';
      for (const dx of [-30, -18, 18, 30]) block(ctx, s, v.bx + dx * s, top + 6 * s, 3 * s, Math.max(0, h - 6 * s));
      block(ctx, s, v.bx - 40 * s, top + 4 * s, 80 * s, 3 * s);
      block(ctx, s, v.bx - 30 * s, top - 2 * s, 60 * s, 3 * s);
      for (const side of [-1, 1]) for (let k = 0; k < 4; k++) block(ctx, s, v.bx + side * (40 + k * 2) * s, top + (3 - k * 2) * s, 3 * s, 3 * s);
      // Cuts stay hanging in the air where they fell.
      ctx.globalAlpha = 0.85 * band(t, 0.4, 0.96, 0.03);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = s;
      for (let i = 0; i < Math.floor(clamp01((t - 0.4) / 0.4) * 11); i++) {
        const x = rand(v.seed + i) * v.width, y = rand(v.seed + i + 40) * v.floorY * 0.9;
        const a = (rand(i + 9) - 0.5) * 2.4, len = (7 + rand(i + 5) * 12) * s;
        ctx.beginPath();
        ctx.moveTo(x - Math.cos(a) * len, y - Math.sin(a) * len);
        ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
        ctx.stroke();
      }
      break;
    }
    case 'worldcut': {
      veil(ctx, v, '#05030a', 0.55 * band(t, 0.04, 0.9, 0.12));
      const draw = clamp01((t - 0.46) / 0.1);
      if (draw > 0) {
        ctx.globalAlpha = band(t, 0.46, 0.9, 0.03);
        for (const [color, width] of [['#02030a', 9], [v.accent, 5], ['#ffffff', 2]] as const) {
          ctx.strokeStyle = color;
          ctx.lineWidth = width * s;
          ctx.beginPath();
          ctx.moveTo(v.width, v.height * 0.08);
          ctx.lineTo(v.width * (1 - draw), v.height * (0.08 + 0.84 * draw));
          ctx.stroke();
        }
      }
      break;
    }
    case 'moons': {
      veil(ctx, v, '#0b0418', 0.4 * band(t, 0.04, 0.9, 0.1));
      ctx.globalAlpha = band(t, 0.15, 0.92, 0.08);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + t * 7;
        const r = (15 + (i % 3) * 6) * s;
        crescent(ctx, v.hx + Math.cos(a) * r, v.hy + Math.sin(a) * r * 0.6, (2 + (i % 3)) * s, a + t * 9, i % 2 ? v.accent : '#ffffff', s);
      }
      break;
    }
    case 'eclipse': {
      veil(ctx, v, '#14020a', 0.5 * band(t, 0.04, 0.94, 0.1));
      const alpha = band(t, 0.08, 0.92, 0.08);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = v.main;
      const r = Math.min(13 * s, v.height * 0.18);
      ctx.beginPath();
      ctx.arc(v.width * 0.5, r + 5 * s, r, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 14; i++) {
        const p = (rand(v.seed + i) + t * (1.6 + rand(i))) % 1;
        crescent(ctx, rand(i + 3) * v.width, p * v.floorY, (2 + rand(i + 1) * 4) * s, i + t * 8, v.accent, s);
      }
      break;
    }
    case 'bite': {
      // Two rows of teeth close on the hero.
      veil(ctx, v, '#031004', 0.4 * band(t, 0.04, 0.9, 0.1));
      const shut = clamp01((t - 0.52) / 0.18);
      const alpha = band(t, 0.34, 0.86, 0.04);
      const gap = (30 * (1 - shut * shut) + 3) * s;
      ctx.globalAlpha = alpha;
      for (const dir of [-1, 1]) {
        for (let i = -3; i <= 3; i++) {
          const x = v.hx + i * 7 * s;
          const len = (i % 2 ? 7 : 11) * s;
          const edge = v.hy + dir * (gap + Math.abs(i) * 2 * s);
          ctx.fillStyle = '#f7fee7';
          ctx.beginPath();
          ctx.moveTo(x - 3 * s, edge);
          ctx.lineTo(x + 3 * s, edge);
          ctx.lineTo(x, edge - dir * len);
          ctx.fill();
          ctx.fillStyle = v.main;
          block(ctx, s, x - 4 * s, edge - (dir < 0 ? 4 * s : 0), 8 * s, 4 * s);
        }
      }
      break;
    }
    case 'swarm': {
      veil(ctx, v, '#040d02', 0.3 * band(t, 0.05, 0.9, 0.1));
      ctx.globalAlpha = band(t, 0.08, 0.96, 0.05);
      const run = clamp01((t - 0.08) / 0.55);
      for (let i = 0; i < 170; i++) {
        const start = rand(i + 1) * 0.5;
        const p = clamp01((run - start) / 0.5);
        if (p <= 0) continue;
        const x = v.width - p * (v.width - v.hx + 30 * s) * (0.75 + rand(i + 2) * 0.35);
        const y = v.floorY - rand(i + 3) * 9 * s + (Math.floor(t * 30 + i) % 2) * s;
        ctx.fillStyle = i % 9 ? '#0b1205' : v.accent;
        block(ctx, s, x, y, 2 * s, s);
      }
      break;
    }
    case 'haki': {
      // Black-red lightning across the top of the arena, over the health bars.
      veil(ctx, v, '#0b0202', 0.4 * band(t, 0.02, 0.94, 0.1));
      ctx.globalAlpha = band(t, 0.05, 0.9, 0.05);
      const beat = Math.floor(t * 14);
      for (let b = 0; b < 4; b++) {
        let x = rand(beat + b * 7) * v.width;
        let y = 0;
        for (let i = 1; i <= 5; i++) {
          const nx = x + (rand(beat * 3 + b * 17 + i) - 0.5) * 26 * s;
          const ny = y + (6 + rand(b + i) * 7) * s;
          const steps = Math.max(1, Math.round((ny - y) / (2 * s)));
          for (let k = 0; k < steps; k++) {
            const px = x + ((nx - x) * k) / steps, py = y + ((ny - y) * k) / steps;
            ctx.fillStyle = '#02030a';
            block(ctx, s, px - s, py, 3 * s, 2 * s);
            ctx.fillStyle = v.accent;
            block(ctx, s, px, py, s, 2 * s);
          }
          x = nx;
          y = ny;
        }
      }
      break;
    }
    case 'breath': {
      veil(ctx, v, '#120600', 0.4 * band(t, 0.04, 0.92, 0.1));
      const gather = band(t, 0.1, 0.46, 0.1);
      ctx.globalAlpha = gather;
      ctx.fillStyle = v.accent;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const r = (22 - ((t * 60 + i * 3) % 20)) * s;
        block(ctx, s, v.bx - 14 * s + Math.cos(a) * r, v.by + Math.sin(a) * r, 2 * s, 2 * s);
      }
      const fire = band(t, 0.48, 0.84, 0.04);
      if (fire > 0.01) {
        // The beam drops from high to the floor as it sweeps across the hero.
        const end = v.by + (v.floorY - v.by) * clamp01((t - 0.5) / 0.28);
        for (const [color, half, alpha] of [[v.main, 9, 0.7], [v.accent, 5, 0.9], ['#ffffff', 2, 1]] as const) {
          ctx.globalAlpha = alpha * fire;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.moveTo(v.bx - 14 * s, v.by - s);
          ctx.lineTo(0, end - half * s);
          ctx.lineTo(0, end + half * s);
          ctx.lineTo(v.bx - 14 * s, v.by + s);
          ctx.fill();
        }
      }
      break;
    }
  }
  ctx.restore();
}
