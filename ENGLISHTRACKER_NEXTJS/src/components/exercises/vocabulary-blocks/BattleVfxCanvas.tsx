'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import {
  LAUNCH_MOVES,
  getWarriorDef,
  getWarriorKit,
  getWarriorTechnique,
  type BossSkillId,
  type CombatSnapshot,
  type ComboTimeline,
  type HeroMove,
  type HeroSkillId,
  type HeroSkillSpec,
  type TechniqueFx,
  type UltiId,
} from './combat-engine';

function crispStroke(
  ctx: CanvasRenderingContext2D,
  outerColor: string,
  coreColor: string,
  outerWidth: number,
  coreWidth: number,
  drawPath: () => void,
  alpha = 1
) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalAlpha = alpha * 0.34;
  ctx.strokeStyle = outerColor;
  ctx.lineWidth = outerWidth;
  drawPath();
  ctx.stroke();

  ctx.globalAlpha = alpha;
  ctx.strokeStyle = coreColor;
  ctx.lineWidth = coreWidth;
  drawPath();
  ctx.stroke();
  ctx.restore();
}

function crispFillCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  outerColor: string,
  coreColor: string,
  alpha = 1
) {
  ctx.save();
  ctx.globalAlpha = alpha * 0.32;
  ctx.fillStyle = outerColor;
  ctx.beginPath();
  ctx.arc(x, y, radius * 1.65, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = alpha;
  ctx.fillStyle = coreColor;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPixelSparks(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  count: number,
  radius: number,
  outerColor: string,
  coreColor: string,
  alpha: number,
  phaseOffset = 0
) {
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const angle = (i * Math.PI * 2) / count + phaseOffset;
    const px = Math.round(cx + Math.cos(angle) * radius);
    const py = Math.round(cy + Math.sin(angle) * radius);
    ctx.globalAlpha = alpha * 0.34;
    ctx.fillStyle = outerColor;
    ctx.fillRect(px - 2, py - 2, 6, 6);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = coreColor;
    ctx.fillRect(px - 1, py - 1, 3, 3);
  }
  ctx.restore();
}

function renderMultiSlashFan(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  strikeT: number,
  fade: number,
  hitCount: number,
  colors: readonly [string, string, string]
) {
  const [c1, c2, c3] = colors;
  const total = Math.max(2, Math.min(8, hitCount));
  for (let h = 0; h < total; h += 1) {
    const localT = Math.min(1, Math.max(0, strikeT * (1.25 + h * 0.14) - h * 0.08));
    if (localT <= 0) continue;
    const angle = -0.9 + (h / Math.max(1, total - 1)) * 1.8;
    const ox = Math.cos(angle) * size * 0.95;
    const oy = Math.sin(angle) * size * 0.72;
    const outer = h % 2 === 0 ? c1 : c2;
    const core = h % 3 === 2 ? c3 : '#ffffff';
    crispStroke(
      ctx,
      outer,
      core,
      size * (0.28 + (h % 2) * 0.08),
      size * 0.09,
      () => {
        ctx.beginPath();
        ctx.moveTo(cx - ox, cy - oy);
        ctx.quadraticCurveTo(
          cx + (h % 2 === 0 ? -size * 0.12 : size * 0.14),
          cy + (h % 2 === 0 ? size * 0.18 : -size * 0.18),
          cx - ox + ox * 2 * localT,
          cy - oy + oy * 2 * localT
        );
      },
      fade * (0.72 + (h / total) * 0.28)
    );
  }
}

/** One distinct ~2s finisher per warrior; t is 0..1 over the strike+retreat window. */
function renderUlti(
  ctx: CanvasRenderingContext2D,
  ulti: UltiId,
  t: number,
  bossX: number,
  cy: number,
  size: number,
  colors: readonly [string, string, string],
  w: number,
  h: number
) {
  const [c1, c2, c3] = colors;
  const fade = t < 0.8 ? 1 : Math.max(0, 1 - (t - 0.8) / 0.2);
  switch (ulti) {
    case 'tideBreaker': // expanding water rings
      for (let i = 0; i < 4; i += 1) {
        const rt = Math.min(1, Math.max(0, t * 1.4 - i * 0.18));
        if (rt <= 0) continue;
        crispStroke(ctx, c1, c3, size * 0.3, size * 0.08, () => {
          ctx.beginPath();
          ctx.arc(bossX, cy, size * (0.4 + rt * 2.2), 0, Math.PI * 2);
        }, fade * (1 - rt * 0.6));
      }
      break;
    case 'moonEclipse': // dark disc with crimson rim
      crispFillCircle(ctx, bossX, cy, size * (0.5 + t * 1.8), c1, '#0b0b12', fade * 0.9);
      break;
    case 'infernoRush': // rising fire columns
      for (let i = -2; i <= 2; i += 1) {
        const x = bossX + i * size * 0.5;
        crispStroke(ctx, c1, c2, size * 0.34, size * 0.12, () => {
          ctx.beginPath();
          ctx.moveTo(x, cy + size);
          ctx.lineTo(x, cy + size - size * 2.6 * Math.min(1, t * 1.6 - Math.abs(i) * 0.1));
        }, fade);
      }
      break;
    case 'ironTempest': // 8 radial blade lines
      for (let i = 0; i < 8; i += 1) {
        const a = (i * Math.PI) / 4 + t * 1.2;
        crispStroke(ctx, c2, '#ffffff', size * 0.26, size * 0.08, () => {
          ctx.beginPath();
          ctx.moveTo(bossX, cy);
          ctx.lineTo(bossX + Math.cos(a) * size * 2.4 * t, cy + Math.sin(a) * size * 2.4 * t);
        }, fade);
      }
      break;
    case 'lunarDawn': // wide horizontal light beam
      crispStroke(ctx, c1, c2, size * (0.9 * Math.sin(Math.min(1, t * 1.2) * Math.PI) + 0.1), size * 0.2, () => {
        ctx.beginPath();
        ctx.moveTo(0, cy);
        ctx.lineTo(w, cy);
      }, fade);
      break;
    case 'elementalConvergence': // orbs spiral into the boss
      for (let i = 0; i < 5; i += 1) {
        const a = (i * Math.PI * 2) / 5 + t * 6;
        const r = size * 2.4 * (1 - t);
        crispFillCircle(ctx, bossX + Math.cos(a) * r, cy + Math.sin(a) * r, size * 0.2, i % 2 ? c1 : c2, '#ffffff', fade);
      }
      break;
    case 'verdantRupture': // ground cracks + vertical beam
      crispStroke(ctx, c1, c3, size * 0.5, size * 0.16, () => {
        ctx.beginPath();
        ctx.moveTo(bossX, 0);
        ctx.lineTo(bossX, h);
      }, fade * Math.sin(Math.min(1, t * 1.3) * Math.PI));
      drawPixelSparks(ctx, bossX, cy + size * 0.8, 12, size * (0.4 + t * 1.6), c2, c3, fade, t * 2);
      break;
    case 'stormJudgement': // screen flash + forked lightning column
      ctx.save();
      ctx.globalAlpha = fade * 0.25 * (Math.floor(t * 12) % 2);
      ctx.fillStyle = c3;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      for (let i = -1; i <= 1; i += 1) drawBolt(ctx, bossX + i * size * 0.7, 0, bossX + i * size * 0.2, cy + size * 0.6, size, c1, '#ffffff', fade, Math.floor(t * 10) + i);
      break;
    case 'voidSingularity': { // black hole with a spinning rim pulling sparks in
      const r = size * (0.4 + Math.min(1, t * 1.5) * 1.3);
      crispFillCircle(ctx, bossX, cy, r, c1, '#05010d', fade * 0.92);
      crispStroke(ctx, c1, c3, size * 0.22, size * 0.07, () => {
        ctx.beginPath();
        ctx.ellipse(bossX, cy, r * 1.35, r * 0.45, t * 3, 0, Math.PI * 2);
      }, fade);
      drawPixelSparks(ctx, bossX, cy, 16, r * (2.6 - t * 1.4), c1, c3, fade, t * 8);
      break;
    }
    case 'valkyrieRagnarok': { // giant lance falls from the sky, then shock rings
      const drop = Math.min(1, t * 2.2);
      crispStroke(ctx, c2, '#ffffff', size * 0.42, size * 0.16, () => {
        ctx.beginPath();
        ctx.moveTo(bossX, -size + (cy + size) * drop - size * 2.4);
        ctx.lineTo(bossX, -size + (cy + size) * drop);
      }, fade);
      if (drop >= 1) {
        for (let i = 0; i < 3; i += 1) {
          const rt = Math.min(1, Math.max(0, (t - 0.45) * 2 - i * 0.2));
          if (rt <= 0) continue;
          crispStroke(ctx, c1, c3, size * 0.26, size * 0.08, () => {
            ctx.beginPath();
            ctx.ellipse(bossX, cy + size * 0.6, size * (0.4 + rt * 2.6), size * (0.15 + rt * 0.6), 0, 0, Math.PI * 2);
          }, fade * (1 - rt * 0.5));
        }
      }
      break;
    }
    case 'spiralShuriken': { // giant four-bladed wind shuriken grinding on the boss
      const rad = size * (0.6 + Math.min(1, t * 1.6) * 1.6);
      const spin = t * 22;
      for (let i = 0; i < 4; i += 1) {
        const a = spin + (i * Math.PI) / 2;
        crispStroke(ctx, c1, '#ffffff', size * 0.34, size * 0.1, () => {
          ctx.beginPath();
          ctx.moveTo(bossX, cy);
          ctx.quadraticCurveTo(bossX + Math.cos(a + 0.5) * rad * 0.7, cy + Math.sin(a + 0.5) * rad * 0.7, bossX + Math.cos(a) * rad, cy + Math.sin(a) * rad);
        }, fade);
      }
      crispFillCircle(ctx, bossX, cy, size * 0.45, c2, '#e0f2fe', fade);
      break;
    }
    case 'heavenWave': { // screen-wide ki wave from the hero's side into the boss
      const k = Math.sin(Math.min(1, t * 1.15) * Math.PI);
      crispStroke(ctx, c2, '#ffffff', size * (0.4 + 1.3 * k), size * (0.18 + 0.5 * k), () => {
        ctx.beginPath();
        ctx.moveTo(0, cy);
        ctx.lineTo(bossX + size * 0.4, cy);
      }, fade);
      crispFillCircle(ctx, bossX, cy, size * (0.5 + 1.1 * k), c1, '#ffffff', fade);
      break;
    }
    case 'waterDragon': { // a sinuous water dragon coils around the boss
      const len = Math.min(1, t * 1.4);
      crispStroke(ctx, c1, c3, size * 0.55, size * 0.2, () => {
        ctx.beginPath();
        for (let i = 0; i <= 40; i += 1) {
          const u = (i / 40) * len;
          const a = u * Math.PI * 4 + t * 3;
          const rr = size * (2.4 - u * 1.4);
          const x = bossX + Math.cos(a) * rr;
          const y = cy + Math.sin(a) * rr * 0.55 - (1 - u) * size * 0.8;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
      }, fade);
      break;
    }
    case 'asuraNineBlades': { // nine ghost blades in three waves
      ctx.save();
      ctx.globalAlpha = fade * 0.25;
      ctx.fillStyle = '#052e16';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      for (let i = 0; i < 9; i += 1) {
        const appear = Math.min(1, Math.max(0, t * 2.2 - Math.floor(i / 3) * 0.35));
        if (appear <= 0) continue;
        const a = -1 + (i % 3) * 0.6 + Math.floor(i / 3) * 0.25;
        const L2 = size * 2.8 * appear;
        crispStroke(ctx, i % 2 ? c1 : c2, '#ffffff', size * 0.22, size * 0.07, () => {
          ctx.beginPath();
          ctx.moveTo(bossX - Math.cos(a) * L2, cy - Math.sin(a) * L2);
          ctx.lineTo(bossX + Math.cos(a) * L2, cy + Math.sin(a) * L2);
        }, fade);
      }
      break;
    }
    case 'bladeStorm': { // a cyclone of crescent cuts closing in
      for (let i = 0; i < 12; i += 1) {
        const a = t * 14 + (i * Math.PI * 2) / 12;
        const rr = size * (2.6 - 1.9 * Math.min(1, t * 1.3));
        const x = bossX + Math.cos(a) * rr;
        const y = cy + Math.sin(a) * rr * 0.6;
        crispStroke(ctx, c1, '#ffffff', size * 0.16, size * 0.05, () => {
          ctx.beginPath();
          ctx.arc(x, y, size * 0.3, a, a + 2);
        }, fade);
      }
      break;
    }
    case 'infiniteVoid': { // starry domain floods the arena, one white ring stares at the boss
      ctx.save();
      ctx.globalAlpha = fade * 0.55 * Math.min(1, t * 3);
      ctx.fillStyle = '#0b1026';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      drawPixelSparks(ctx, w / 2, h / 2, 24, Math.min(w, h) * 0.45, c1, '#ffffff', fade, t * 0.6);
      drawPixelSparks(ctx, w / 2, h / 2, 16, Math.min(w, h) * 0.25, c3, '#ffffff', fade, -t * 0.9);
      crispStroke(ctx, c1, '#ffffff', size * 0.2, size * 0.06, () => {
        ctx.beginPath();
        ctx.arc(bossX, cy, size * (0.8 + t * 1.2), 0, Math.PI * 2);
      }, fade);
      break;
    }
    case 'transmutationCircle': { // array under the boss, then stone spears
      const k = Math.min(1, t * 2);
      const gy = cy + size * 0.9;
      crispStroke(ctx, c2, '#ffffff', size * 0.14, size * 0.05, () => {
        ctx.beginPath();
        ctx.ellipse(bossX, gy, size * 2 * k, size * 0.5 * k, 0, 0, Math.PI * 2);
        for (let tri = 0; tri < 2; tri += 1) {
          for (let i = 0; i <= 3; i += 1) {
            const a = tri * Math.PI + (i * Math.PI * 2) / 3 - Math.PI / 2;
            const x = bossX + Math.cos(a) * size * 1.8 * k;
            const y = gy + Math.sin(a) * size * 0.45 * k;
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
        }
      }, fade);
      if (t > 0.4) {
        const rise = Math.min(1, (t - 0.4) * 3);
        for (let i = -2; i <= 2; i += 1) {
          crispStroke(ctx, '#78716c', '#d6d3d1', size * 0.3, size * 0.1, () => {
            ctx.beginPath();
            ctx.moveTo(bossX + i * size * 0.5, gy);
            ctx.lineTo(bossX + i * size * 0.3, gy - size * (2.2 - Math.abs(i) * 0.4) * rise);
          }, fade);
        }
      }
      break;
    }
    case 'moonHealing': { // crescent moon rises, pink rays and sparkles rain down
      const mx = bossX;
      const my = cy - size * 2.2;
      crispFillCircle(ctx, mx, my, size * 0.8, c2, '#fef9c3', fade);
      crispFillCircle(ctx, mx + size * 0.35, my - size * 0.1, size * 0.7, '#090b12', '#090b12', fade * 0.85);
      for (let i = 0; i < 7; i += 1) {
        const a = Math.PI / 2 + (i - 3) * 0.18;
        crispStroke(ctx, c1, '#ffffff', size * 0.2, size * 0.06, () => {
          ctx.beginPath();
          ctx.moveTo(mx, my);
          ctx.lineTo(mx + Math.cos(a) * size * 3.4 * Math.min(1, t * 1.5), my + Math.sin(a) * size * 3.4 * Math.min(1, t * 1.5));
        }, fade * 0.8);
      }
      drawPixelSparks(ctx, bossX, cy, 10, size * (0.5 + t * 1.5), c1, c2, fade, t * 4);
      break;
    }
    case 'purgatoryBlaze': { // one blazing dash: a wall of fire sweeps the floor, the flame tiger roars over the boss
      const sweep = Math.min(1, t * 1.8);
      for (let i = 0; i < 9; i += 1) {
        const x = sweep * (bossX + size) * (i / 8);
        const tall = size * (1.2 + (i % 3) * 0.5) * Math.sin(Math.min(1, t * 2) * Math.PI * 0.5 + i);
        crispStroke(ctx, c1, c2, size * 0.5, size * 0.18, () => {
          ctx.beginPath();
          ctx.moveTo(x, cy + size);
          ctx.lineTo(x + size * 0.2, cy + size - Math.abs(tall) * 1.6);
        }, fade);
      }
      if (t > 0.35) {
        const k = Math.min(1, (t - 0.35) * 3);
        crispFillCircle(ctx, bossX, cy - size * 0.3, size * (0.6 + 1.2 * k), c1, c2, fade * 0.85);
        for (const side of [-1, 1]) { // tiger ears + fangs
          crispFillCircle(ctx, bossX + side * size * 1.1 * k, cy - size * 1.4 * k, size * 0.35 * k, c1, c3, fade);
          crispStroke(ctx, '#ffffff', c3, size * 0.12, size * 0.05, () => {
            ctx.beginPath();
            ctx.moveTo(bossX + side * size * 0.4 * k, cy + size * 0.1);
            ctx.lineTo(bossX + side * size * 0.25 * k, cy + size * 0.8 * k);
          }, fade);
        }
      }
      break;
    }
    case 'divineThunderbolt': { // electric cage closes on the boss, then a god's thunderbolt hammers down
      const cage = Math.min(1, t * 2);
      for (let i = 0; i < 6; i += 1) {
        const a = (i * Math.PI) / 3 + t * 5;
        const r = size * (2.4 - 1.4 * cage);
        drawBolt(ctx, bossX + Math.cos(a) * r, cy + Math.sin(a) * r * 0.7, bossX + Math.cos(a + 1) * r, cy + Math.sin(a + 1) * r * 0.7, size * 0.5, c1, '#ffffff', fade, Math.floor(t * 14) + i);
      }
      if (t > 0.45) {
        ctx.save();
        ctx.globalAlpha = fade * 0.35 * (Math.floor(t * 16) % 2);
        ctx.fillStyle = c2;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
        crispStroke(ctx, c1, '#ffffff', size * 1.1, size * 0.4, () => {
          ctx.beginPath();
          ctx.moveTo(bossX, 0);
          ctx.lineTo(bossX, cy + size);
        }, fade * Math.sin(Math.min(1, (t - 0.45) * 2.5) * Math.PI));
      }
      break;
    }
    case 'skyKirin': { // a lightning beast dives from the storm clouds, black flames linger
      ctx.save();
      ctx.globalAlpha = fade * 0.35;
      ctx.fillStyle = '#0f0a1e';
      ctx.fillRect(0, 0, w, h * 0.35);
      ctx.restore();
      const dive = Math.min(1, t * 1.6);
      const headX = bossX + size * 3 * (1 - dive);
      const headY = -size + (cy + size) * dive;
      crispStroke(ctx, c1, '#ffffff', size * 0.5, size * 0.18, () => {
        ctx.beginPath();
        for (let i = 0; i <= 16; i += 1) {
          const u = i / 16;
          const x = headX + u * size * 3 + Math.sin(u * 9 + t * 20) * size * 0.25;
          const y = headY - u * size * 2.5;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
      }, fade);
      crispFillCircle(ctx, headX, headY, size * 0.45, c1, '#ffffff', fade);
      if (dive >= 1) drawPixelSparks(ctx, bossX, cy + size * 0.6, 14, size * (0.6 + (t - 0.6) * 3), '#111827', c2, fade, t * 3);
      break;
    }
    case 'oneSeriousPunch': { // white-out, one huge fist, the shockwave splits the sky
      const hit = t > 0.3;
      ctx.save();
      ctx.globalAlpha = fade * (hit ? Math.max(0, 0.7 - (t - 0.3) * 1.4) : 0);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      if (!hit) {
        crispFillCircle(ctx, bossX - size * 1.6, cy, size * (0.3 + t * 1.2), c2, c1, fade);
        break;
      }
      const k = Math.min(1, (t - 0.3) * 2.2);
      crispStroke(ctx, c1, '#ffffff', size * (0.6 + 1.6 * (1 - k)), size * 0.3, () => {
        ctx.beginPath();
        ctx.moveTo(bossX - size * 0.5, cy);
        ctx.lineTo(w + size, cy - size * 2 * k);
      }, fade);
      for (let i = 0; i < 3; i += 1) {
        crispStroke(ctx, c3, '#ffffff', size * 0.18, size * 0.06, () => {
          ctx.beginPath();
          ctx.ellipse(bossX, cy, size * (0.8 + k * (2 + i)), size * (0.3 + k * (0.6 + i * 0.3)), -0.3, 0, Math.PI * 2);
        }, fade * (1 - k * 0.5));
      }
      break;
    }
    case 'glacialInferno': { // a glacier swallows the left, a fire blast the right, they meet on the boss
      const k = Math.min(1, t * 1.6);
      for (let i = 0; i < 6; i += 1) {
        crispStroke(ctx, '#a5f3fc', '#ffffff', size * 0.4, size * 0.14, () => {
          ctx.beginPath();
          ctx.moveTo(bossX - size * (3 - i * 0.5) * k, cy + size);
          ctx.lineTo(bossX - size * (2.6 - i * 0.45) * k, cy + size - size * (1 + (i % 3) * 0.7) * k);
        }, fade);
      }
      if (t > 0.4) {
        const f = Math.min(1, (t - 0.4) * 2.5);
        crispFillCircle(ctx, bossX + size * 0.4, cy, size * (0.5 + 1.8 * f), c2, '#fde047', fade * 0.85);
        drawPixelSparks(ctx, bossX, cy, 14, size * (0.6 + f * 2), c1, '#f97316', fade, t * 6);
      }
      break;
    }
    case 'shadowLegion': { // a shadow army rises row by row, then charges through the boss
      ctx.save();
      ctx.globalAlpha = fade * 0.35;
      ctx.fillStyle = '#0b0616';
      ctx.fillRect(0, cy + size * 0.6, w, h);
      ctx.restore();
      const rows = Math.min(3, Math.floor(t * 6));
      for (let row = 0; row < rows; row += 1) {
        const charge = t > 0.5 ? Math.min(1, (t - 0.5) * 2.5) : 0;
        for (let i = 0; i < 6; i += 1) {
          const x = bossX - size * (3.2 - i * 0.55) + charge * size * (2 + row);
          const y = cy + size * (1 - row * 0.35);
          crispFillCircle(ctx, x, y - size * 0.5, size * 0.22, c1, '#0b0616', fade);
          crispStroke(ctx, c1, '#111827', size * 0.3, size * 0.16, () => { ctx.beginPath(); ctx.moveTo(x, y - size * 0.3); ctx.lineTo(x, y + size * 0.4); }, fade);
          ctx.save();
          ctx.globalAlpha = fade;
          ctx.fillStyle = c3;
          ctx.fillRect(x - 1, y - size * 0.55, 2, 1);
          ctx.restore();
        }
      }
      break;
    }
    case 'towerAscent': { // floor after floor of light stacks up and the spear falls from the top
      const floors = Math.min(6, Math.floor(t * 10));
      for (let i = 0; i < floors; i += 1) {
        crispStroke(ctx, c1, c3, size * 0.3, size * 0.1, () => { ctx.beginPath(); ctx.rect(bossX - size * (1.2 - i * 0.1), cy + size - (i + 1) * size * 0.55, size * (2.4 - i * 0.2), size * 0.45); }, fade);
      }
      if (t > 0.6) {
        const k = Math.min(1, (t - 0.6) * 3);
        crispStroke(ctx, c1, '#ffffff', size * 0.8, size * 0.3, () => { ctx.beginPath(); ctx.moveTo(bossX, -size); ctx.lineTo(bossX, -size + (cy + size * 2) * k); }, fade);
      }
      break;
    }
    case 'goldenBuddhaPalm': { // a temple-sized golden palm descends from the sky
      const k = Math.min(1, t * 1.7);
      const py = -size * 3 + (cy + size * 2.5) * k;
      ctx.save();
      ctx.globalAlpha = fade * 0.75;
      ctx.fillStyle = c1;
      ctx.fillRect(bossX - size * 2, py - size * 1.4, size * 4, size * 2.6);
      for (let i = 0; i < 4; i += 1) ctx.fillRect(bossX - size * 1.9 + i * size * 1.05, py - size * 3.4, size * 0.8, size * 2.1);
      ctx.restore();
      crispStroke(ctx, c1, c3, size * 0.3, size * 0.1, () => { ctx.beginPath(); ctx.rect(bossX - size * 2, py - size * 1.4, size * 4, size * 2.6); }, fade);
      if (k >= 1) drawPixelSparks(ctx, bossX, cy + size, 16, size * (1 + (t - 0.6) * 4), c1, c3, fade, t * 3);
      break;
    }
    case 'plumStorm': { // a blizzard of plum petals; twenty-four sword glints cross the boss
      for (let i = 0; i < 40; i += 1) {
        const u = (t * 1.5 + rand(i * 3.3)) % 1;
        const x = bossX - size * 3 + u * size * 6;
        const y = cy - size * 2 + rand(i * 9.1) * size * 3.5 + Math.sin(u * 8 + i) * size * 0.3;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.fillStyle = i % 4 === 0 ? '#ffffff' : c1;
        ctx.fillRect(x, y, 3, 2);
        ctx.restore();
      }
      const cuts = Math.min(24, Math.floor(t * 40));
      for (let i = 0; i < cuts; i += 1) {
        const a = rand(i * 4.7) * Math.PI;
        crispStroke(ctx, c1, '#ffffff', size * 0.12, size * 0.04, () => { ctx.beginPath(); ctx.moveTo(bossX - Math.cos(a) * size * 1.4, cy - Math.sin(a) * size * 1.4); ctx.lineTo(bossX + Math.cos(a) * size * 1.4, cy + Math.sin(a) * size * 1.4); }, fade * 0.8);
      }
      break;
    }
    case 'royalFlush': { // five giant cards fan out over the boss, then slam shut on it
      const open = t < 0.5 ? Math.min(1, t * 3) : Math.max(0, 1 - (t - 0.5) * 3);
      for (let i = 0; i < 5; i += 1) {
        const a = (i - 2) * 0.35 * open;
        const x = bossX + Math.sin(a) * size * 1.6;
        const y = cy - size * 0.6 - Math.cos(a) * size * 1.2 * open;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(x, y);
        ctx.rotate(a);
        ctx.fillStyle = '#111827';
        ctx.fillRect(-size * 0.55, -size * 0.8, size * 1.1, size * 1.6);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-size * 0.48, -size * 0.72, size * 0.96, size * 1.44);
        ctx.fillStyle = i % 2 ? c1 : '#111827';
        ctx.fillRect(-size * 0.15, -size * 0.15, size * 0.3, size * 0.3);
        ctx.restore();
      }
      if (t > 0.5) drawPixelSparks(ctx, bossX, cy, 12, size * (0.6 + (t - 0.5) * 3), c1, '#ffffff', fade, t * 5);
      break;
    }
    case 'chainPrison': { // chains shoot in from every side and lock the boss in a cage
      const k = Math.min(1, t * 2);
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2;
        const sx = bossX + Math.cos(a) * size * 4;
        const sy = cy + Math.sin(a) * size * 3;
        crispStroke(ctx, c1, '#e2e8f0', size * 0.2, size * 0.08, () => { ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + (bossX - sx) * k, sy + (cy - sy) * k); }, fade);
      }
      if (k >= 1) {
        crispStroke(ctx, c2, '#ffffff', size * 0.3, size * 0.1, () => { ctx.beginPath(); ctx.rect(bossX - size * 1.1, cy - size * 1.2, size * 2.2, size * 2.4); }, fade);
        drawPixelSparks(ctx, bossX, cy, 8, size * 1.2, c2, '#ffffff', fade, t * 6);
      }
      break;
    }
    case 'spiritWolfPack': { // spirit wolves leap across the screen one after another
      for (let i = 0; i < 5; i += 1) {
        const u = Math.min(1, Math.max(0, t * 2 - i * 0.18));
        if (u <= 0 || u >= 1) continue;
        const x = -size + (w + size * 2) * u;
        const y = cy + size * 0.5 - Math.sin(u * Math.PI) * size * 1.8 + (i % 2) * size * 0.4;
        crispFillCircle(ctx, x, y, size * 0.45, c1, c3, fade);
        crispFillCircle(ctx, x + size * 0.5, y - size * 0.25, size * 0.25, c1, c3, fade);
        crispStroke(ctx, c1, c3, size * 0.2, size * 0.08, () => { ctx.beginPath(); ctx.moveTo(x - size * 0.4, y); ctx.lineTo(x - size * 1.1, y - size * 0.3); }, fade);
      }
      if (t > 0.5) drawPixelSparks(ctx, bossX, cy, 10, size * (0.5 + t * 1.2), c1, c3, fade, t * 4);
      break;
    }
    case 'orbitalCannon': { // a targeting reticle locks on, then a beam from orbit
      const lock = Math.min(1, t * 2.4);
      crispStroke(ctx, c1, '#ffffff', size * 0.16, size * 0.06, () => { ctx.beginPath(); ctx.arc(bossX, cy, size * (2.6 - 1.6 * lock), 0, Math.PI * 2); ctx.moveTo(bossX - size * 2, cy); ctx.lineTo(bossX + size * 2, cy); ctx.moveTo(bossX, cy - size * 2); ctx.lineTo(bossX, cy + size * 2); }, fade * (t < 0.45 ? 1 : 0.4));
      if (t > 0.45) {
        const k = Math.min(1, (t - 0.45) * 3);
        ctx.save();
        ctx.globalAlpha = fade * 0.3;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
        crispStroke(ctx, c1, '#ffffff', size * (1.6 * k + 0.4), size * 0.5 * k + 1, () => { ctx.beginPath(); ctx.moveTo(bossX, 0); ctx.lineTo(bossX, cy + size); }, fade);
      }
      break;
    }
    case 'starlightConcert': { // spotlights sweep, notes and stars rain on the boss
      for (const side of [-1, 1]) {
        const a = Math.sin(t * 6 + side) * 0.4;
        ctx.save();
        ctx.globalAlpha = fade * 0.25;
        ctx.fillStyle = side < 0 ? c1 : c2;
        ctx.beginPath();
        ctx.moveTo(bossX + side * size * 3, 0);
        ctx.lineTo(bossX + Math.sin(a) * size * 2 - size, cy + size);
        ctx.lineTo(bossX + Math.sin(a) * size * 2 + size, cy + size);
        ctx.fill();
        ctx.restore();
      }
      for (let i = 0; i < 14; i += 1) {
        const u = (t * 1.3 + rand(i * 2.9)) % 1;
        crispFillCircle(ctx, bossX - size * 2 + rand(i * 6.1) * size * 4, -size + u * (cy + size * 2), size * 0.16, i % 2 ? c1 : c2, '#ffffff', fade);
      }
      break;
    }
    case 'inkLandscape': { // ink mountains are painted across the arena and crash down
      const k = Math.min(1, t * 1.6);
      ctx.save();
      ctx.globalAlpha = fade * 0.8;
      ctx.fillStyle = c1;
      for (let i = 0; i < 5; i += 1) {
        const x = bossX - size * 3 + i * size * 1.5;
        if ((i + 1) / 5 > k + 0.2) break;
        ctx.beginPath();
        ctx.moveTo(x - size, cy + size);
        ctx.lineTo(x, cy + size - size * (1.6 + (i % 2)) );
        ctx.lineTo(x + size, cy + size);
        ctx.fill();
      }
      ctx.restore();
      crispStroke(ctx, c1, c2, size * 0.5, size * 0.2, () => { ctx.beginPath(); ctx.moveTo(bossX - size * 3, cy - size * 1.8); ctx.lineTo(bossX - size * 3 + size * 6 * k, cy - size * 1.8 + size * 0.6 * Math.sin(k * 6)); }, fade);
      if (t > 0.6) crispFillCircle(ctx, bossX + size * 1.6, cy - size * 1.6, size * 0.35, c2, c2, fade);
      break;
    }
    case 'livingGarden': {
      for (let i = 0; i < 6; i++) {
        const x = bossX + (i - 2.5) * size * 0.9;
        const grow = Math.max(0, Math.min(1, t * 2 - i * 0.12));
        crispStroke(ctx, c1, c2, size * 0.2, size * 0.08, () => {
          ctx.beginPath(); ctx.moveTo(x, cy + size); ctx.quadraticCurveTo(x + size * 0.5, cy, x, cy + size - grow * size * 3);
        }, fade);
        if (grow > 0.5) crispFillCircle(ctx, x, cy + size - grow * size * 3, size * 0.24, c2, c3, fade);
      }
      break;
    }
    case 'grandBanquet': {
      crispStroke(ctx, c1, c2, size * 0.32, size * 0.12, () => {
        ctx.beginPath(); ctx.ellipse(bossX, cy + size * 0.5, size * (0.3 + t * 2.4), size * (0.2 + t * 0.7), 0, 0, Math.PI * 2);
      }, fade);
      for (let i = 0; i < 5; i++) {
        const x = bossX + (i - 2) * size * 0.85;
        const y = cy - size * (0.4 + Math.sin(t * Math.PI) * (1 + i % 2));
        crispFillCircle(ctx, x, y, size * 0.28, c1, c3, fade);
        crispStroke(ctx, c2, '#ffffff', size * 0.1, size * 0.04, () => { ctx.beginPath(); ctx.moveTo(x, y - size * 0.4); ctx.lineTo(x, y - size * 0.9); }, fade);
      }
      break;
    }
    case 'fatePages': {
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + t * Math.PI * 2;
        const radius = size * (2.3 - t * 1.5);
        const x = bossX + Math.cos(a) * radius;
        const y = cy + Math.sin(a) * radius;
        crispStroke(ctx, c1, c2, size * 0.14, size * 0.06, () => { ctx.beginPath(); ctx.rect(x - size * 0.2, y - size * 0.3, size * 0.4, size * 0.6); }, fade);
      }
      if (t > 0.6) drawPixelSparks(ctx, bossX, cy, 12, size * (t - 0.4) * 3, c2, c3, fade, t);
      break;
    }
    case 'spiritSeal': {
      crispStroke(ctx, c1, c2, size * 0.28, size * 0.1, () => { ctx.beginPath(); ctx.arc(bossX, cy, size * (0.5 + t * 2), 0, Math.PI * 2); }, fade);
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 - t * 2;
        const x = bossX + Math.cos(a) * size * (0.5 + t * 2);
        const y = cy + Math.sin(a) * size * (0.5 + t * 2);
        crispFillCircle(ctx, x, y, size * 0.18, c1, c3, fade);
      }
      break;
    }
    case 'catStorm':
    case 'instantFortress':
    case 'swarmWings':
    case 'dreamCleave':
    case 'sawCyclone':
    case 'silentKnockout':
    case 'wildRampage':
    case 'nanoStorm':
    case 'hunterMark':
    case 'miracleHarvest': {
      const variants: readonly UltiId[] = ['catStorm', 'instantFortress', 'swarmWings', 'dreamCleave', 'sawCyclone', 'silentKnockout', 'wildRampage', 'nanoStorm', 'hunterMark', 'miracleHarvest'];
      const n = variants.indexOf(ulti);
      const rays = 5 + n;
      const radius = size * (0.4 + t * (1.5 + n * 0.08));
      for (let i = 0; i < rays; i++) {
        const a = i * Math.PI * 2 / rays + t * (n % 2 ? -3 : 3);
        const x = bossX + Math.cos(a) * radius;
        const y = cy + Math.sin(a) * radius;
        crispStroke(ctx, c1, c2, size * 0.18, size * 0.06, () => {
          ctx.beginPath();
          if (n === 1 || n === 7) {
            // Blueprint walls and nano circuits grow in square steps.
            ctx.moveTo(bossX, cy); ctx.lineTo(x, cy); ctx.lineTo(x, y);
          } else if (n === 2 || n === 3 || n === 9) {
            // Wings, dreams and sprouts bend around the target.
            ctx.moveTo(bossX, cy); ctx.quadraticCurveTo(x + size * 0.8, y - size, x, y);
          } else if (n === 4 || n === 6) {
            // Saw teeth and axe edges cut a hard zigzag.
            ctx.moveTo(bossX, cy); ctx.lineTo((bossX + x) / 2 + size * 0.4, (cy + y) / 2); ctx.lineTo(x, y);
          } else {
            ctx.moveTo(bossX, cy); ctx.lineTo(x, y);
          }
        }, fade);
        if (n === 1 || n === 7) {
          crispStroke(ctx, c2, c3, size * 0.12, size * 0.05, () => { ctx.beginPath(); ctx.rect(x - size * 0.2, y - size * 0.2, size * 0.4, size * 0.4); }, fade);
        } else {
          crispFillCircle(ctx, x, y, size * (0.12 + (n % 3) * 0.04), c2, c3, fade);
        }
      }
      if (t > 0.6) drawPixelSparks(ctx, bossX, cy, rays, radius * 1.3, c1, c3, fade, n);
      break;
    }
    case 'heavenDragon': { // a huge dragon coils around the arena and dives onto the boss
      const k = Math.min(1, t * 1.4);
      crispStroke(ctx, c2, c1, size * 0.9, size * 0.4, () => {
        ctx.beginPath();
        for (let i = 0; i <= 30; i += 1) {
          const u = (i / 30) * k;
          const a = u * Math.PI * 3;
          const x = bossX + Math.cos(a) * size * (2.6 - u * 2.2);
          const y = cy - size * 2.5 + u * size * 2.8 + Math.sin(a) * size * 0.8;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
      }, fade);
      const ha = k * Math.PI * 3;
      const hx = bossX + Math.cos(ha) * size * (2.6 - k * 2.2);
      const hy = cy - size * 2.5 + k * size * 2.8 + Math.sin(ha) * size * 0.8;
      crispFillCircle(ctx, hx, hy, size * 0.55, c2, c1, fade);
      if (k >= 1) drawPixelSparks(ctx, bossX, cy, 14, size * (0.8 + (t - 0.7) * 4), c1, c3, fade, t * 5);
      break;
    }
    case 'chronoStasis': { // the world greys out under a giant clock; it ticks back and shatters
      ctx.save();
      ctx.globalAlpha = fade * (t < 0.7 ? 0.35 : 0.1);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      crispStroke(ctx, c1, c2, size * 0.3, size * 0.1, () => { ctx.beginPath(); ctx.arc(bossX, cy, size * 2.2, 0, Math.PI * 2); }, fade);
      for (let i = 0; i < 12; i += 1) {
        const a = (i / 12) * Math.PI * 2;
        crispFillCircle(ctx, bossX + Math.cos(a) * size * 2.2, cy + Math.sin(a) * size * 2.2, size * 0.1, c1, c2, fade);
      }
      const hand = -t * Math.PI * 4;
      crispStroke(ctx, c1, '#ffffff', size * 0.2, size * 0.08, () => { ctx.beginPath(); ctx.moveTo(bossX, cy); ctx.lineTo(bossX + Math.sin(hand) * size * 1.9, cy - Math.cos(hand) * size * 1.9); }, fade);
      if (t > 0.7) drawPixelSparks(ctx, bossX, cy, 16, size * (2.2 + (t - 0.7) * 4), c1, c2, fade, t * 2);
      break;
    }
    case 'phoenixRebirth': { // a fire phoenix spreads its wings, burns, and rises again in gold
      const spread = Math.min(1, t * 2);
      for (const side of [-1, 1]) {
        for (let i = 0; i < 5; i += 1) {
          crispStroke(ctx, c1, c2, size * 0.35, size * 0.12, () => {
            ctx.beginPath();
            ctx.moveTo(bossX, cy - size * 0.4);
            ctx.lineTo(bossX + side * size * (1 + i * 0.5) * spread, cy - size * (1.6 - i * 0.25) * spread);
          }, fade);
        }
      }
      crispFillCircle(ctx, bossX, cy - size * 0.6, size * (0.5 + 0.3 * Math.sin(t * 20)), c1, c2, fade);
      if (t > 0.55) {
        const k = Math.min(1, (t - 0.55) * 3);
        drawPixelSparks(ctx, bossX, cy, 14, size * (0.4 + k * 2.4), c2, '#ffffff', fade, t * 3);
      }
      break;
    }
    case 'abyssGate': { // a hell gate opens under the boss; a crimson moon and claws drag it in
      const open = Math.min(1, t * 1.8);
      ctx.save();
      ctx.globalAlpha = fade * 0.5;
      ctx.fillStyle = '#0a0000';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      crispFillCircle(ctx, bossX + size * 2, cy - size * 2.2, size * 0.8, c1, '#450a0a', fade);
      crispStroke(ctx, c1, c3, size * 0.4, size * 0.14, () => { ctx.beginPath(); ctx.ellipse(bossX, cy + size, size * 2.4 * open, size * 0.6 * open, 0, 0, Math.PI * 2); }, fade);
      if (t > 0.35) {
        const k = Math.min(1, (t - 0.35) * 2.5);
        for (let i = 0; i < 6; i += 1) {
          const x = bossX - size * 1.8 + i * size * 0.72;
          crispStroke(ctx, c1, '#111827', size * 0.3, size * 0.14, () => { ctx.beginPath(); ctx.moveTo(x, cy + size); ctx.lineTo(x + (bossX - x) * 0.4 * k, cy + size - size * 2 * k); }, fade);
        }
      }
      break;
    }
    case 'constellationComet': { // constellation lines light up, then one comet fist crashes through
      const stars: readonly [number, number][] = [[-2.2, -2], [-1.2, -2.6], [0, -2.2], [1, -2.8], [1.8, -1.9], [0.6, -1.4]];
      const lit = Math.min(stars.length, Math.floor(t * 14));
      for (let i = 0; i < lit; i += 1) {
        const [sx, sy] = stars[i];
        crispFillCircle(ctx, bossX + sx * size, cy + sy * size, size * 0.16, c1, '#ffffff', fade);
        if (i > 0) {
          const [px0, py0] = stars[i - 1];
          crispStroke(ctx, c3, '#ffffff', size * 0.06, size * 0.03, () => {
            ctx.beginPath();
            ctx.moveTo(bossX + px0 * size, cy + py0 * size);
            ctx.lineTo(bossX + sx * size, cy + sy * size);
          }, fade * 0.8);
        }
      }
      if (t > 0.45) {
        const k = Math.min(1, (t - 0.45) * 3);
        const x = bossX - size * 3 * (1 - k);
        const y = cy - size * 2.4 * (1 - k);
        crispStroke(ctx, c2, '#ffffff', size * 0.4, size * 0.16, () => {
          ctx.beginPath();
          ctx.moveTo(x - size * 2, y - size * 1.6);
          ctx.lineTo(x, y);
        }, fade);
        crispFillCircle(ctx, x, y, size * (0.4 + 0.6 * k), c2, '#ffffff', fade);
      }
      break;
    }
    default: { // Character-specific geometry and palette reuse the Canvas rig without extra sprite downloads.
      const variant = (ulti.charCodeAt(0) + ulti.charCodeAt(ulti.length - 1) + ulti.length) % 4;
      const rays = 5 + (ulti.charCodeAt(0) + ulti.length) % 6;
      const radius = size * (0.3 + t * 2.3);
      for (let i = 0; i < rays; i++) {
        const angle = i * Math.PI * 2 / rays + t * (rays % 2 ? 4 : -4);
        const x = bossX + Math.cos(angle) * radius;
        const y = cy + Math.sin(angle) * radius;
        crispStroke(ctx, c1, c2, size * 0.2, size * 0.07, () => {
          ctx.beginPath(); ctx.moveTo(bossX, cy);
          if (variant === 0) ctx.lineTo(x, y);
          else if (variant === 1) ctx.quadraticCurveTo(x + size, y - size, x, y);
          else if (variant === 2) { ctx.lineTo((bossX + x) / 2 + size * 0.4, (cy + y) / 2); ctx.lineTo(x, y); }
          else { ctx.lineTo(x, cy); ctx.lineTo(x, y); }
        }, fade);
        crispFillCircle(ctx, x, y, size * 0.16, c2, c3, fade);
      }
      if (t > 0.6) drawPixelSparks(ctx, bossX, cy, rays, radius, c1, c3, fade, rays);
      break;
    }
  }
}

/** Jagged lightning bolt; seed changes the zig-zag every few frames so it crackles. */
function drawBolt(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  size: number,
  outer: string,
  core: string,
  alpha: number,
  seed: number
) {
  const segs = 7;
  crispStroke(ctx, outer, core, size * 0.24, size * 0.07, () => {
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    for (let i = 1; i <= segs; i += 1) {
      const k = i / segs;
      const jitter = i === segs ? 0 : Math.sin((seed + 1) * 12.9898 * i) * size * 0.35;
      ctx.lineTo(x0 + (x1 - x0) * k + jitter, y0 + (y1 - y0) * k);
    }
  }, alpha);
}

function renderHeroSkill(
  ctx: CanvasRenderingContext2D,
  skill: HeroSkillId,
  progress: number,
  heroX: number,
  bossX: number,
  cy: number,
  size: number,
  isStageClear: boolean,
  spec?: HeroSkillSpec,
  heroCy = cy
) {
  const colors = spec?.colors ?? ['#38bdf8', '#fbbf24', '#ffffff'];
  const hitCount = spec?.hitCount ?? (isStageClear ? 6 : 3);
  const isUlti = Boolean(spec?.isUlti || isStageClear);

  // Approach dash trails
  if (progress < 0.28) {
    const t = progress / 0.28;
    crispStroke(
      ctx,
      colors[0],
      colors[2],
      4.5,
      1.8,
      () => {
        ctx.beginPath();
        ctx.moveTo(heroX - size * (0.8 + t * 0.6), heroCy - size * 0.24);
        ctx.lineTo(heroX - size * 0.05, heroCy - size * 0.24);
        ctx.moveTo(heroX - size * (1.0 + t * 0.45), heroCy + size * 0.16);
        ctx.lineTo(heroX - size * 0.1, heroCy + size * 0.16);
      },
      Math.sin(t * Math.PI)
    );
    return;
  }

  const strikeT = Math.min(1, Math.max(0, (progress - 0.28) / 0.28));
  const fade = progress >= 0.48 ? Math.max(0, 1 - (progress - 0.48) / 0.52) : 1;

  // Dramatic dark-eclipse flash behind Ultimate finishers
  if (isUlti && progress >= 0.28 && progress < 0.68) {
    ctx.save();
    ctx.globalAlpha = fade * 0.22;
    ctx.fillStyle = '#090b12';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.restore();
  }

  switch (skill) {
    case 'slash':
    case 'octaTempest': {
      renderMultiSlashFan(ctx, bossX, cy, size, strikeT, fade, Math.max(3, hitCount), colors);
      drawPixelSparks(ctx, bossX, cy, 6 + hitCount, size * (0.3 + strikeT * 0.75), colors[1], colors[2], fade, strikeT);
      break;
    }

    case 'palmStrike': {
      const coneR = size * (0.28 + strikeT * 1.0);
      crispStroke(ctx, colors[0], colors[2], size * 0.3, size * 0.1, () => {
        ctx.beginPath();
        ctx.arc(bossX, cy, coneR, -Math.PI * 0.45, Math.PI * 0.45);
      }, fade);
      crispStroke(ctx, colors[1], '#ffffff', size * 0.22, size * 0.08, () => {
        ctx.beginPath();
        ctx.arc(bossX, cy, coneR * 0.68, -Math.PI * 0.35, Math.PI * 0.35);
      }, fade);
      crispFillCircle(ctx, bossX - size * 0.12, cy, size * (0.24 * (1 - strikeT * 0.3)), colors[1], '#ffffff', fade);
      drawPixelSparks(ctx, bossX, cy, 8, size * (0.3 + strikeT * 0.75), colors[0], colors[2], fade, 0.3);
      break;
    }

    case 'dualCrescent':
    case 'lunarCrossSlash': {
      // Twin bright cyan & white-gold crescent arcs
      renderMultiSlashFan(ctx, bossX, cy, size * 1.05, strikeT, fade, Math.max(4, hitCount), ['#22d3ee', '#f8fafc', '#fde047']);
      crispStroke(ctx, '#22d3ee', '#ffffff', size * 0.34, size * 0.12, () => {
        ctx.beginPath();
        ctx.arc(bossX, cy, size * (0.45 + strikeT * 0.6), -Math.PI * 0.65, Math.PI * 0.25);
      }, fade);
      drawPixelSparks(ctx, bossX, cy, 10, size * (0.35 + strikeT * 0.75), '#22d3ee', '#ffffff', fade, strikeT * 1.5);
      break;
    }

    case 'cyberThrust': {
      const tipX = heroX + (bossX - heroX + size * 0.55) * Math.min(1, strikeT * 1.4);
      crispStroke(ctx, colors[0], '#e0f2fe', size * 0.44, size * 0.14, () => {
        ctx.beginPath();
        ctx.moveTo(heroX - size * 0.15, cy);
        ctx.lineTo(tipX, cy);
      }, fade);
      renderMultiSlashFan(ctx, bossX, cy, size * 0.85, strikeT, fade, Math.max(3, hitCount), colors);
      break;
    }

    case 'rapidBarrage': {
      const shots = Math.max(4, hitCount);
      for (let i = 0; i < shots; i += 1) {
        const localT = Math.min(1, Math.max(0, strikeT * 1.55 - i * 0.13));
        if (localT <= 0) continue;
        const bx = heroX + (bossX - heroX) * localT;
        const by = cy + (i % 2 === 0 ? -1 : 1) * size * (0.12 + (i % 3) * 0.11);
        crispStroke(ctx, i % 2 === 0 ? colors[0] : colors[1], '#ffffff', size * 0.24, size * 0.08, () => {
          ctx.beginPath();
          ctx.moveTo(bx - size * 0.35, by);
          ctx.lineTo(bx + size * 0.14, by);
        }, fade);
      }
      drawPixelSparks(ctx, bossX, cy, 10, size * (0.28 + strikeT * 0.7), colors[0], colors[2], fade, strikeT * 2);
      break;
    }

    case 'blazingFist': {
      // Blazing fire-trail punch + fiery explosion ring
      const fistX = heroX + (bossX - heroX) * Math.min(1, strikeT * 1.35);
      crispStroke(ctx, '#ea580c', '#fef08a', size * 0.46, size * 0.16, () => {
        ctx.beginPath();
        ctx.moveTo(heroX - size * 0.2, cy);
        ctx.lineTo(fistX, cy);
      }, fade);
      crispFillCircle(ctx, bossX, cy, size * (0.28 + strikeT * 0.35), '#dc2626', '#fde047', fade);
      drawPixelSparks(ctx, bossX, cy, 12, size * (0.3 + strikeT * 0.9), '#f97316', '#ffffff', fade, strikeT * 2);
      break;
    }

    case 'titanSmash': {
      // Giant black-Haki & gold shockwave impact
      const dropY = cy - size * 1.0 * (1 - Math.min(1, strikeT * 1.3));
      crispFillCircle(ctx, bossX, dropY, size * 0.46, '#facc15', '#18181b', fade);
      crispStroke(ctx, '#f97316', '#fef08a', size * 0.38, size * 0.14, () => {
        ctx.beginPath();
        ctx.ellipse(bossX, cy + size * 0.38, size * (0.38 + strikeT * 1.05), size * 0.28, 0, 0, Math.PI * 2);
      }, fade);
      drawPixelSparks(ctx, bossX, cy, 12, size * (0.4 + strikeT * 0.95), '#f59e0b', '#ffffff', fade, strikeT);
      break;
    }

    case 'triadSaber': {
      // Emerald Z-Saber triple crescent wave + gold shock
      renderMultiSlashFan(ctx, bossX, cy, size * 1.15, strikeT, fade, Math.max(3, hitCount), ['#22c55e', '#fde047', '#ffffff']);
      drawPixelSparks(ctx, bossX, cy, 10, size * (0.35 + strikeT * 0.8), '#4ade80', '#ffffff', fade, strikeT);
      break;
    }

    case 'dragonTail':
    case 'dragonImpact': {
      renderMultiSlashFan(ctx, bossX, cy, size * 1.1, strikeT, fade, Math.max(4, hitCount), colors);
      crispStroke(ctx, '#9333ea', '#fde047', size * 0.44, size * 0.16, () => {
        ctx.beginPath();
        ctx.ellipse(bossX, cy + size * 0.35, size * (0.3 + strikeT * 0.95), size * 0.24, 0, 0, Math.PI * 2);
      }, fade);
      drawPixelSparks(ctx, bossX, cy, 10, size * (0.35 + strikeT * 0.85), '#a855f7', '#fde047', fade);
      break;
    }

    case 'crescentWave': {
      // Giant black & crimson crescent waves
      const span = size * 1.25;
      for (let w = 0; w < 3; w += 1) {
        const lt = Math.min(1, Math.max(0, strikeT * 1.35 - w * 0.14));
        if (lt <= 0) continue;
        crispStroke(ctx, '#dc2626', '#090b12', size * 0.48, size * 0.2, () => {
          ctx.beginPath();
          ctx.arc(bossX - span * 0.25 + w * size * 0.16, cy, span * (0.45 + lt * 0.55), -Math.PI * 0.48, Math.PI * 0.48);
        }, fade);
      }
      renderMultiSlashFan(ctx, bossX, cy, size * 1.15, strikeT, fade, hitCount, ['#ef4444', '#facc15', '#ffffff']);
      drawPixelSparks(ctx, bossX, cy, 14, span * (0.4 + strikeT * 0.8), '#ef4444', '#ffffff', fade, strikeT);
      break;
    }

    case 'starFlurry': {
      // 8-hit multi-color X flurry
      renderMultiSlashFan(ctx, bossX, cy, size * 1.2, strikeT, fade, Math.max(6, hitCount), ['#38bdf8', '#facc15', '#ffffff']);
      crispStroke(ctx, '#22d3ee', '#ffffff', size * 0.32, size * 0.12, () => {
        ctx.beginPath();
        ctx.arc(bossX, cy, size * (0.35 + strikeT * 0.9), 0, Math.PI * 2);
      }, fade);
      drawPixelSparks(ctx, bossX, cy, 14, size * (0.4 + strikeT * 0.9), '#38bdf8', '#fde047', fade, strikeT * 2);
      break;
    }

    case 'cosmicNova': {
      const r = size * (0.24 + strikeT * 1.1);
      crispStroke(ctx, colors[0], colors[1], size * 0.32, size * 0.12, () => {
        ctx.beginPath();
        ctx.arc(bossX, cy, r, 0, Math.PI * 2);
      }, fade);
      renderMultiSlashFan(ctx, bossX, cy, size * 1.1, strikeT, fade, hitCount, colors);
      crispFillCircle(ctx, bossX, cy, size * 0.26, colors[0], '#ffffff', fade);
      drawPixelSparks(ctx, bossX, cy, 14, r * 1.05, colors[1], '#fde047', fade, strikeT);
      break;
    }

    case 'xCrossFinish': {
      const span = size * (isStageClear ? 1.25 : 1.0);
      renderMultiSlashFan(ctx, bossX, cy, span, strikeT, fade, Math.max(5, hitCount), colors);
      crispStroke(ctx, colors[0], '#ffffff', size * 0.44, size * 0.17, () => {
        ctx.beginPath();
        ctx.moveTo(bossX - span, cy - span * 0.85);
        ctx.lineTo(bossX + span, cy + span * 0.85);
        ctx.moveTo(bossX - span, cy + span * 0.85);
        ctx.lineTo(bossX + span, cy - span * 0.85);
      }, fade);
      crispStroke(ctx, colors[1], '#fef9c3', size * 0.26, size * 0.09, () => {
        ctx.beginPath();
        ctx.arc(bossX, cy, span * (0.32 + strikeT * 0.75), 0, Math.PI * 2);
      }, fade);
      drawPixelSparks(ctx, bossX, cy, 14, span * (0.42 + strikeT * 0.8), colors[1], '#ffffff', fade, 0.4);
      break;
    }

    case 'gigaBuster': {
      // Fully charged buster: plasma orb at the arm cannon, then a screen-wide beam
      const muzzleX = heroX + size * 0.7;
      const beam = Math.min(1, strikeT * 1.6);
      crispFillCircle(ctx, muzzleX, heroCy, size * (0.3 + 0.12 * Math.sin(progress * 60)), colors[0], '#ffffff', fade);
      crispStroke(ctx, colors[0], '#ffffff', size * (0.95 + 0.15 * Math.sin(progress * 50)), size * 0.38, () => {
        ctx.beginPath();
        ctx.moveTo(muzzleX, heroCy);
        ctx.lineTo(muzzleX + (bossX + size - muzzleX) * beam, cy);
      }, fade);
      crispStroke(ctx, colors[1], colors[2], size * 0.3, size * 0.1, () => {
        ctx.beginPath();
        ctx.arc(bossX, cy, size * (0.4 + strikeT * 1.1), 0, Math.PI * 2);
      }, fade * beam);
      drawPixelSparks(ctx, bossX, cy, 16, size * (0.5 + strikeT), colors[0], '#ffffff', fade * beam, progress * 6);
      break;
    }

    case 'thunderRain': {
      for (let i = 0; i < 5; i += 1) {
        const lt = strikeT * 1.6 - i * 0.12;
        if (lt <= 0 || lt > 1.2) continue;
        const x = bossX + (i - 2) * size * 0.45;
        drawBolt(ctx, x + size * 0.3, 0, x, cy + size * 0.5, size, colors[0], '#ffffff', fade, i + Math.floor(progress * 20));
      }
      drawPixelSparks(ctx, bossX, cy + size * 0.4, 14, size * (0.4 + strikeT), '#fde047', '#ffffff', fade, strikeT * 3);
      break;
    }

    case 'meteorStorm': {
      for (let i = 0; i < 6; i += 1) {
        const mt = Math.min(1, Math.max(0, strikeT * 1.5 - i * 0.1));
        if (mt <= 0) continue;
        const tx = bossX + ((i % 3) - 1) * size * 0.6;
        const ty = cy + ((i % 2) - 0.5) * size * 0.5;
        const mx = tx - size * 2.2 * (1 - mt);
        const my = ty - size * 3 * (1 - mt);
        crispStroke(ctx, '#ea580c', '#fde047', size * 0.34, size * 0.12, () => {
          ctx.beginPath();
          ctx.moveTo(mx - size * 0.7, my - size * 0.95);
          ctx.lineTo(mx, my);
        }, fade);
        crispFillCircle(ctx, mx, my, size * (mt >= 1 ? 0.45 : 0.2), '#dc2626', '#fef08a', fade);
      }
      drawPixelSparks(ctx, bossX, cy, 16, size * (0.5 + strikeT * 1.2), '#f97316', '#ffffff', fade, strikeT * 2);
      break;
    }
  }

  if (progress >= 0.48) {
    const impact = (progress - 0.48) / 0.52;
    drawPixelSparks(
      ctx,
      bossX,
      cy,
      isUlti ? 14 : 7,
      size * (0.35 + impact * 1.0),
      isUlti ? colors[1] : colors[0],
      '#ffffff',
      1 - impact,
      impact * 1.5
    );
  }
}

function renderBossSkill(
  ctx: CanvasRenderingContext2D,
  skill: BossSkillId,
  progress: number,
  heroX: number,
  bossX: number,
  cy: number,
  size: number
) {
  if (progress < 0.28) {
    const t = progress / 0.28;
    const chargeColor =
      skill === 'soulReap' || skill === 'azurePhantomBolt' || skill === 'necroticNova'
        ? '#22d3ee'
        : skill === 'shadowLegion' || skill === 'moonCrescent' ? '#a855f7'
          : skill === 'antRush' ? '#84cc16'
            : skill === 'dragonThunder' ? '#38bdf8'
              : skill === 'curseCleave' ? '#f43f5e'
        : skill === 'magmaClaw' || skill === 'infernoManeRoar' || skill === 'volcanicEruption'
          ? '#f97316'
          : '#ef4444';
    crispFillCircle(ctx, bossX - size * 0.15, cy, size * (0.12 + t * 0.25), chargeColor, '#ffffff', t);
    return;
  }

  const comboBeat = Math.min(2, Math.floor((progress - 0.28) / 0.16));
  const strikeT = Math.min(1, ((progress - 0.28) % 0.16) / 0.16);
  const fade = progress >= 0.76 ? Math.max(0, 1 - (progress - 0.76) / 0.24) : 1;

  switch (skill) {
    case 'soulReap': {
      crispStroke(ctx, '#0284c7', '#a5f3fc', size * 0.42, size * 0.15, () => {
        ctx.beginPath();
        ctx.arc(heroX + size * 0.18, cy, size * 0.88, Math.PI * 0.55, Math.PI * 1.45);
      }, fade);
      crispStroke(ctx, '#1e293b', '#67e8f9', size * 0.22, size * 0.07, () => {
        ctx.beginPath();
        ctx.moveTo(heroX + size * 0.65, cy + size * 0.65);
        ctx.lineTo(heroX - size * 0.35, cy - size * 0.5);
      }, fade);
      drawPixelSparks(ctx, heroX, cy, 8, size * (0.3 + strikeT * 0.7), '#22d3ee', '#ffffff', fade);
      break;
    }

    case 'azurePhantomBolt': {
      const boltX = bossX + (heroX - bossX) * Math.min(1, strikeT * 1.35);
      crispStroke(ctx, '#0284c7', '#e0f2fe', size * 0.36, size * 0.13, () => {
        ctx.beginPath();
        ctx.moveTo(bossX, cy - size * 0.08);
        ctx.quadraticCurveTo((bossX + boltX) * 0.5, cy - size * 0.45, boltX, cy);
      }, fade);
      crispFillCircle(ctx, boltX, cy, size * 0.22, '#22d3ee', '#ffffff', fade);
      drawPixelSparks(ctx, heroX, cy, 8, size * (0.25 + strikeT * 0.65), '#38bdf8', '#ffffff', fade);
      break;
    }

    case 'necroticNova': {
      for (let i = 0; i < 2; i += 1) {
        const r = size * (0.25 + strikeT * (0.55 + i * 0.38));
        crispStroke(ctx, '#0ea5e9', '#a5f3fc', size * 0.26, size * 0.09, () => {
          ctx.beginPath();
          ctx.arc(heroX, cy, r, 0, Math.PI * 2);
        }, fade * (1 - i * 0.25));
      }
      drawPixelSparks(ctx, heroX, cy, 10, size * (0.35 + strikeT * 0.75), '#22d3ee', '#ffffff', fade);
      break;
    }

    case 'magmaClaw': {
      crispStroke(ctx, '#ea580c', '#fef08a', size * 0.42, size * 0.15, () => {
        ctx.beginPath();
        ctx.moveTo(heroX + size * 0.65, cy - size * 0.65);
        ctx.lineTo(heroX - size * 0.55, cy + size * 0.55);
        ctx.moveTo(heroX + size * 0.65, cy - size * 0.15);
        ctx.lineTo(heroX - size * 0.55, cy + size * 0.85);
      }, fade);
      drawPixelSparks(ctx, heroX, cy, 9, size * (0.3 + strikeT * 0.7), '#f97316', '#fde047', fade);
      break;
    }

    case 'infernoManeRoar': {
      const waveX = bossX + (heroX - bossX) * Math.min(1, strikeT * 1.35);
      crispStroke(ctx, '#dc2626', '#fde047', size * 0.46, size * 0.16, () => {
        ctx.beginPath();
        ctx.moveTo(bossX, cy);
        ctx.lineTo(waveX, cy);
      }, fade);
      crispFillCircle(ctx, heroX, cy, size * 0.26, '#f97316', '#fef08a', fade);
      crispStroke(ctx, '#7f1d1d', '#fde047', size * 0.2, size * 0.06, () => {
        ctx.beginPath();
        ctx.moveTo(waveX, cy - size * 0.4);
        ctx.lineTo(waveX - size * 0.25, cy);
        ctx.lineTo(waveX, cy + size * 0.4);
      }, fade);
      drawPixelSparks(ctx, heroX, cy, 10, size * (0.3 + strikeT * 0.75), '#facc15', '#ffffff', fade);
      break;
    }

    case 'volcanicEruption': {
      for (const offset of [-0.42, 0, 0.42]) {
        const sx = heroX + offset * size;
        const tipY = cy - size * (0.72 - Math.abs(offset) * 0.3) * Math.min(1, strikeT * 1.3);
        crispStroke(ctx, '#dc2626', '#fde047', size * 0.3, size * 0.11, () => {
          ctx.beginPath();
          ctx.moveTo(sx - size * 0.15, cy + size * 0.52);
          ctx.lineTo(sx, tipY);
          ctx.lineTo(sx + size * 0.15, cy + size * 0.52);
        }, fade);
      }
      drawPixelSparks(ctx, heroX, cy, 8, size * (0.25 + strikeT * 0.7), '#f97316', '#ffffff', fade);
      break;
    }

    case 'shieldRam': {
      crispStroke(ctx, '#dc2626', '#fca5a5', size * 0.42, size * 0.15, () => {
        ctx.beginPath();
        ctx.arc(heroX, cy, size * (0.35 + strikeT * 0.65), -Math.PI * 0.55, Math.PI * 0.55);
      }, fade);
      drawPixelSparks(ctx, heroX, cy, 8, size * (0.3 + strikeT * 0.7), '#ef4444', '#ffffff', fade);
      break;
    }

    case 'runeGauntletSmash': {
      crispStroke(ctx, '#dc2626', '#fde047', size * 0.46, size * 0.16, () => {
        ctx.beginPath();
        ctx.ellipse(heroX, cy + size * 0.38, size * (0.32 + strikeT * 0.9), size * 0.26, 0, 0, Math.PI * 2);
      }, fade);
      crispFillCircle(ctx, heroX, cy, size * 0.28, '#b91c1c', '#f97316', fade);
      drawPixelSparks(ctx, heroX, cy, 10, size * (0.35 + strikeT * 0.8), '#ef4444', '#fef08a', fade);
      break;
    }

    case 'crimsonOverdrive': {
      const rayX = bossX + (heroX - bossX) * Math.min(1, strikeT * 1.35);
      crispStroke(ctx, '#b91c1c', '#fecaca', size * 0.44, size * 0.16, () => {
        ctx.beginPath();
        ctx.moveTo(bossX, cy - size * 0.1);
        ctx.lineTo(rayX, cy);
      }, fade);
      crispFillCircle(ctx, heroX, cy, size * 0.24, '#ef4444', '#ffffff', fade);
      crispStroke(ctx, '#7f1d1d', '#fecaca', size * 0.24, size * 0.08, () => {
        ctx.beginPath();
        ctx.moveTo(heroX - size * 0.5, cy - size * 0.5);
        ctx.lineTo(heroX + size * 0.5, cy + size * 0.5);
        ctx.moveTo(heroX + size * 0.5, cy - size * 0.5);
        ctx.lineTo(heroX - size * 0.5, cy + size * 0.5);
      }, fade);
      drawPixelSparks(ctx, heroX, cy, 12, size * (0.35 + strikeT * 0.8), '#dc2626', '#fde047', fade);
      break;
    }
    case 'shadowLegion': {
      for (const offset of [-0.5, 0, 0.5]) {
        crispStroke(ctx, '#3b0764', '#c4b5fd', size * 0.24, size * 0.07, () => {
          ctx.beginPath();
          ctx.moveTo(heroX + offset * size, cy + size * 0.65);
          ctx.lineTo(heroX + offset * size * 0.5, cy - size * (0.2 + strikeT * 0.65));
        }, fade);
      }
      drawPixelSparks(ctx, heroX, cy, 9, size * (0.3 + strikeT * 0.6), '#a855f7', '#e9d5ff', fade);
      break;
    }
    case 'curseCleave': {
      crispStroke(ctx, '#9f1239', '#fda4af', size * 0.37, size * 0.1, () => {
        ctx.beginPath();
        ctx.moveTo(heroX + size * 0.55, cy - size * (0.7 - comboBeat * 0.2));
        ctx.lineTo(heroX - size * 0.55, cy + size * (0.35 + comboBeat * 0.2));
      }, fade);
      drawPixelSparks(ctx, heroX, cy, 8, size * (0.3 + strikeT * 0.6), '#f43f5e', '#fff1f2', fade);
      break;
    }
    case 'moonCrescent': {
      crispStroke(ctx, '#6b21a8', '#f5d0fe', size * 0.32, size * 0.09, () => {
        ctx.beginPath();
        ctx.arc(heroX, cy, size * (0.4 + strikeT * 0.5), Math.PI * (0.45 + comboBeat * 0.15), Math.PI * (1.55 + comboBeat * 0.15));
      }, fade);
      drawPixelSparks(ctx, heroX, cy, 7, size * (0.3 + strikeT * 0.6), '#c084fc', '#ffffff', fade);
      break;
    }
    case 'antRush': {
      crispStroke(ctx, '#365314', '#d9f99d', size * 0.34, size * 0.1, () => {
        ctx.beginPath();
        ctx.moveTo(bossX, cy - size * 0.4);
        ctx.lineTo(heroX + size * 0.25, cy + size * 0.2);
        ctx.lineTo(heroX - size * 0.45, cy - size * 0.25);
      }, fade);
      drawPixelSparks(ctx, heroX, cy, 11, size * (0.25 + strikeT * 0.65), '#84cc16', '#ecfccb', fade);
      break;
    }
    case 'dragonThunder': {
      crispStroke(ctx, '#0369a1', '#fef08a', size * 0.32, size * 0.11, () => {
        ctx.beginPath();
        ctx.moveTo(bossX, cy - size * 0.55);
        ctx.lineTo(heroX + size * 0.25, cy - size * 0.35);
        ctx.lineTo(heroX - size * 0.1, cy + size * 0.1);
        ctx.lineTo(heroX + size * 0.15, cy + size * 0.4);
      }, fade);
      drawPixelSparks(ctx, heroX, cy, 10, size * (0.25 + strikeT * 0.75), '#38bdf8', '#fde047', fade);
      break;
    }
  }
}

type Vec = readonly [number, number];

export interface VfxHeroInfo {
  /** Hero sprite canvas box, arena-local CSS px. */
  rect: { x: number; y: number; w: number; h: number };
  canvas: HTMLCanvasElement | null;
  hand: Vec;
  tip: Vec;
  swinging: boolean;
  jab: boolean;
  charge: number;
}

export interface VfxFrame {
  progress: number;
  nowMs: number;
  width: number;
  height: number;
  wrong: boolean;
  snapshot: CombatSnapshot;
  timeline: ComboTimeline | null;
  heroSkill: HeroSkillId;
  heroSkillSpec?: HeroSkillSpec;
  bossSkill: BossSkillId;
  isStageClear: boolean;
  form: number;
  keyboardOpen: boolean;
  hero: VfxHeroInfo | null;
  /** Boss body center, arena-local CSS px. */
  bossCenter: Vec;
}

export interface BattleVfxHandle {
  begin: () => void;
  draw: (frame: VfxFrame) => void;
  clear: () => void;
}

type Particle =
  | { kind: 'spark'; x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; len: number }
  | { kind: 'shard'; x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; size: number }
  | { kind: 'ember'; x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; size: number }
  | { kind: 'ring'; x: number; y: number; r0: number; r1: number; squash: number; life: number; max: number; color: string; core: string; width: number }
  | { kind: 'star'; x: number; y: number; size: number; life: number; max: number; color: string; rot: number }
  | { kind: 'slash'; x: number; y: number; angle: number; len: number; life: number; max: number; color: string; core: string; width: number }
  | { kind: 'dust'; x: number; y: number; r: number; vx: number; life: number; max: number }
  /** Energy column erupting from the floor (quake stomp, launcher). */
  | { kind: 'pillar'; x: number; y: number; w: number; h: number; life: number; max: number; color: string; core: string }
  /** Vertical speed line rising past a launched boss. */
  | { kind: 'streak'; x: number; y: number; vy: number; len: number; life: number; max: number; color: string }
  /** Technique name popping over the boss. */
  | { kind: 'text'; x: number; y: number; text: string; life: number; max: number; color: string; size: number }
  | { kind: 'bolt'; x0: number; y0: number; x1: number; y1: number; seed: number; life: number; max: number; color: string }
  /** Leaves, feathers, sakura-like sparkles: spinning flakes that drift down. */
  | { kind: 'petal'; x: number; y: number; vx: number; vy: number; rot: number; spin: number; size: number; life: number; max: number; color: string }
  /** Rotating polygon rune (hexagon frost seal, square/triangle cursed glyph). */
  | { kind: 'glyph'; x: number; y: number; r: number; rot: number; sides: number; life: number; max: number; color: string }
  | { kind: 'orb'; x: number; y: number; vx: number; vy: number; r: number; life: number; max: number; color: string; hollow: boolean }
  | { kind: 'crescent'; x: number; y: number; r: number; a: number; spin: number; life: number; max: number; color: string; width: number }
  /** Stone spear erupting from the floor. */
  | { kind: 'spike'; x: number; y: number; w: number; h: number; life: number; max: number; color: string };

interface TrailSample { hand: Vec; tip: Vec; t: number }
interface Afterimage { img: HTMLCanvasElement; x: number; y: number; w: number; h: number; t: number }

const SLASH_ANGLE: Partial<Record<HeroMove, number>> = {
  spiralOrb: 0,
  kiBeam: 0,
  flowingDance: 0.5,
  tripleTornado: -Math.PI * 0.4,
  grappleSpin: 0.9,
  hollowOrb: 0,
  earthSpikes: -Math.PI * 0.5,
  tiaraDisc: 0.2,
  flameTiger: -Math.PI * 0.42,
  godspeedBlink: 0.3,
  chidoriLance: 0,
  seriousPunch: 0,
  glacierWall: -Math.PI * 0.5,
  meteorFist: 0.1,
  shadowRise: -Math.PI * 0.5,
  plumBlossom: 0.05,
  cardStorm: -0.15,
  chainLash: -Math.PI * 0.38,
  giantPalm: 0,
  rocketPunch: 0,
  dragonCoil: -Math.PI * 0.45,
  chronoSlash: 0.5,
  slashDown: Math.PI * 0.32,
  slashUp: -Math.PI * 0.3,
  slashFlat: 0.06,
  thrust: 0,
  uppercut: -Math.PI * 0.44,
  diveSlam: Math.PI * 0.48,
  roundKick: -0.2,
  launcher: -Math.PI * 0.42,
  quakeStomp: Math.PI * 0.5,
  heelDrop: Math.PI * 0.46,
  drillSpin: 0,
};

/** Name callouts for the flashy moves (shown on their first hit). */
/** Fallback callouts when no warrior kit names the move. */
const MOVE_CALLOUT: Partial<Record<HeroMove, string>> = {
  uppercut: 'HẤT TUNG!',
  launcher: 'THĂNG LONG TRẢM!',
  quakeStomp: 'ĐỊA CHẤN!',
  aerialRave: 'KHÔNG TRUNG LOẠN VŨ!',
  phantomDash: 'ẢO ẢNH TRẢM!',
  drillSpin: 'TOÀN PHONG KHOAN!',
  heelDrop: 'THIÊN CƯỚC!',
  diveSlam: 'GIÁNG LONG!',
};

const CALLOUT_FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

function rand(seed: number): number {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

function drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, rot: number) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? size : size * 0.22;
    const a = rot + (i * Math.PI) / 4;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}


type Rng = (k: number) => number;

/** Element colors each effect family always carries, mixed with the warrior's own palette. */
const FX_TINT: Record<TechniqueFx, readonly [string, string]> = {
  tide: ['#3b82f6', '#bfdbfe'],
  bubble: ['#7dd3fc', '#f0f9ff'],
  gale: ['#86efac', '#f0fdf4'],
  fang: ['#dc2626', '#fecaca'],
  shadow: ['#1e1033', '#a855f7'],
  crescent: ['#e0f2fe', '#ffffff'],
  flame: ['#f97316', '#fde047'],
  stone: ['#78716c', '#d6d3d1'],
  shock: ['#e2e8f0', '#ffffff'],
  frost: ['#67e8f9', '#ecfeff'],
  prism: ['#a855f7', '#fde047'],
  radiant: ['#fbbf24', '#fef9c3'],
  leaf: ['#22c55e', '#bbf7d0'],
  bolt: ['#facc15', '#ffffff'],
  void: ['#581c87', '#e9d5ff'],
  feather: ['#f8fafc', '#5eead4'],
  smoke: ['#cbd5e1', '#ffffff'],
  chakra: ['#fb923c', '#93c5fd'],
  rune: ['#818cf8', '#e0e7ff'],
  sparkle: ['#f472b6', '#fde047'],
  soul: ['#4c1d95', '#c4b5fd'],
  gold: ['#eab308', '#fef9c3'],
  petal: ['#f472b6', '#fdf2f8'],
  card: ['#dc2626', '#f8fafc'],
  chain: ['#64748b', '#f1f5f9'],
  howl: ['#16a34a', '#fef3c7'],
  laser: ['#ef4444', '#fef2f2'],
  note: ['#38bdf8', '#fdf4ff'],
  ink: ['#111827', '#78716c'],
  scale: ['#16a34a', '#facc15'],
  clock: ['#a78bfa', '#fef08a'],
  inferno: ['#ea580c', '#fef3c7'],
  blood: ['#991b1b', '#fca5a5'],
  vine: ['#16a34a', '#bbf7d0'],
  steam: ['#fbbf24', '#fff7ed'],
  page: ['#a78bfa', '#fef3c7'],
  spirit: ['#fb7185', '#cffafe'],
  static: ['#facc15', '#fef9c3'],
  mortar: ['#38bdf8', '#e0f2fe'],
  chitin: ['#84cc16', '#ecfccb'],
  dream: ['#c4b5fd', '#f5f3ff'],
  saw: ['#f97316', '#ffedd5'],
  impact: ['#e2e8f0', '#ffffff'],
  wildfire: ['#f59e0b', '#fef3c7'],
  circuit: ['#22d3ee', '#cffafe'],
  hunt: ['#fb7185', '#ffe4e6'],
  harvest: ['#4ade80', '#dcfce7'],
};

const PRISM = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7'] as const;

/** Spawns one technique's signature hit effect; `scale` grows it for finishers. */
function spawnTechniqueFx(
  out: Particle[],
  fx: TechniqueFx,
  x: number,
  y: number,
  size: number,
  colors: readonly [string, string, string],
  r: Rng,
  scale = 1,
) {
  const [e1, e2] = FX_TINT[fx];
  const S = size * scale;
  switch (fx) {
    case 'tide':
      out.push({ kind: 'ring', x, y, r0: 4, r1: S * 1.6, squash: 0.55, life: 0, max: 0.32, color: e1, core: e2, width: 4 });
      for (let i = 0; i < 8; i++) {
        const a = -Math.PI / 2 + (r(600 + i) - 0.5) * 2.4;
        out.push({ kind: 'shard', x, y, vx: Math.cos(a) * 200, vy: Math.sin(a) * 240, life: 0, max: 0.6, color: i % 2 ? e1 : e2, size: 2 });
      }
      break;
    case 'bubble':
      for (let i = 0; i < 7; i++) {
        out.push({ kind: 'orb', x: x + (r(610 + i) - 0.5) * S, y: y + (r(620 + i) - 0.5) * S * 0.6, vx: (r(630 + i) - 0.5) * 40, vy: -60 - r(640 + i) * 80, r: 2 + r(650 + i) * 4 * scale, life: 0, max: 0.7, color: i % 2 ? e1 : colors[0], hollow: true });
      }
      break;
    case 'gale':
      for (let i = 0; i < 3; i++) {
        out.push({ kind: 'crescent', x, y, r: S * (0.6 + i * 0.35), a: r(660 + i) * Math.PI * 2, spin: 9 + i * 3, life: 0, max: 0.36, color: i % 2 ? e2 : e1, width: 3 });
      }
      break;
    case 'saw':
    case 'fang':
      for (let i = -1; i <= 1; i++) {
        out.push({ kind: 'slash', x: x + i * S * 0.22, y: y + i * S * 0.1, angle: 1.15, len: S * 2.2, life: 0, max: 0.24, color: e1, core: e2, width: 4 });
      }
      break;
    case 'shadow':
      for (const a of [0.7, -0.7]) out.push({ kind: 'slash', x, y, angle: a, len: S * 2.4, life: 0, max: 0.3, color: e1, core: e2, width: 6 });
      for (let i = 0; i < 4; i++) {
        out.push({ kind: 'orb', x: x + (r(670 + i) - 0.5) * S, y: y + (r(680 + i) - 0.5) * S, vx: 0, vy: -30, r: 4 + r(690 + i) * 4, life: 0, max: 0.5, color: e1, hollow: false });
      }
      break;
    case 'dream':
    case 'crescent':
      out.push({ kind: 'crescent', x, y, r: S * 1.3, a: -2.4, spin: 3, life: 0, max: 0.42, color: colors[0], width: 5 });
      for (let i = 0; i < 4; i++) {
        out.push({ kind: 'star', x: x + (r(700 + i) - 0.5) * S * 2, y: y + (r(710 + i) - 0.5) * S * 1.4, size: 5, life: 0, max: 0.3, color: e2, rot: r(720 + i) * Math.PI });
      }
      break;
    case 'wildfire':
    case 'flame':
      out.push({ kind: 'ring', x, y, r0: 3, r1: S * 1.3, squash: 0.8, life: 0, max: 0.26, color: e1, core: e2, width: 3 });
      for (let i = 0; i < 12; i++) {
        out.push({ kind: 'ember', x: x + (r(730 + i) - 0.5) * S, y, vx: (r(740 + i) - 0.5) * 90, vy: -90 - r(750 + i) * 160, life: 0, max: 0.6, color: i % 3 === 0 ? e2 : e1, size: 3 });
      }
      break;
    case 'mortar':
    case 'stone':
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI / 2 + (r(760 + i) - 0.5) * 2.6;
        out.push({ kind: 'shard', x, y, vx: Math.cos(a) * 230, vy: Math.sin(a) * 260, life: 0, max: 0.7, color: i % 2 ? e1 : e2, size: 3 + Math.round(r(770 + i) * 2) });
      }
      out.push({ kind: 'dust', x, y: y + S * 0.4, r: 6 * scale, vx: 0, life: 0, max: 0.5 });
      break;
    case 'impact':
    case 'shock':
      for (let i = 0; i < 3; i++) {
        out.push({ kind: 'ring', x, y, r0: 2 + i * 4, r1: S * (0.9 + i * 0.5), squash: 1, life: 0, max: 0.18 + i * 0.06, color: e1, core: e2, width: 2 });
      }
      break;
    case 'frost':
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        out.push({ kind: 'spark', x, y, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260 - 40, life: 0, max: 0.3, color: i % 2 ? e1 : e2, len: 6 });
      }
      out.push({ kind: 'glyph', x, y, r: S * 0.7, rot: r(780), sides: 6, life: 0, max: 0.34, color: e1 });
      break;
    case 'circuit':
    case 'prism':
      for (let i = 0; i < 6; i++) {
        out.push({ kind: 'slash', x, y, angle: (i / 6) * Math.PI, len: S * 1.8, life: 0, max: 0.22, color: PRISM[i], core: '#ffffff', width: 3 });
      }
      break;
    case 'radiant':
      out.push({ kind: 'star', x, y, size: S * 0.9, life: 0, max: 0.26, color: e1, rot: r(790) });
      out.push({ kind: 'ring', x, y, r0: 4, r1: S * 1.5, squash: 1, life: 0, max: 0.28, color: e1, core: e2, width: 3 });
      for (let i = 0; i < 8; i++) {
        const a = r(800 + i) * Math.PI * 2;
        out.push({ kind: 'spark', x, y, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, life: 0, max: 0.28, color: e2, len: 7 });
      }
      break;
    case 'chitin':
    case 'harvest':
    case 'leaf':
    case 'vine':
    case 'page':
    case 'spirit':
    case 'feather':
    case 'sparkle':
      for (let i = 0; i < 8; i++) {
        const a = r(810 + i) * Math.PI * 2;
        out.push({ kind: 'petal', x, y, vx: Math.cos(a) * 140, vy: Math.sin(a) * 110 - 40, rot: r(820 + i) * 6, spin: (r(830 + i) - 0.5) * 18, size: (fx === 'feather' ? 5 : 3) * scale, life: 0, max: 0.8, color: i % 2 ? e1 : fx === 'sparkle' ? e2 : colors[0] });
      }
      if (fx === 'sparkle') {
        for (let i = 0; i < 4; i++) out.push({ kind: 'star', x: x + (r(840 + i) - 0.5) * S * 2, y: y + (r(850 + i) - 0.5) * S * 1.6, size: 6, life: 0, max: 0.34, color: i % 2 ? e1 : e2, rot: r(860 + i) });
      }
      break;
    case 'static':
    case 'bolt':
      for (let i = 0; i < 2; i++) {
        out.push({ kind: 'bolt', x0: x + (r(870 + i) - 0.5) * S * 2, y0: y - S * 3, x1: x, y1: y, seed: Math.floor(r(880 + i) * 100), life: 0, max: 0.2, color: e1 });
      }
      break;
    case 'void':
      out.push({ kind: 'ring', x, y, r0: S * 1.8, r1: 2, squash: 1, life: 0, max: 0.3, color: e1, core: e2, width: 4 });
      out.push({ kind: 'orb', x, y, vx: 0, vy: 0, r: S * 0.5, life: 0, max: 0.3, color: '#05010d', hollow: false });
      break;
    case 'smoke':
    case 'steam':
      for (let i = 0; i < 5; i++) {
        out.push({ kind: 'dust', x: x + (r(890 + i) - 0.5) * S * 1.4, y: y + (r(900 + i) - 0.5) * S, r: 5 + i, vx: (r(910 + i) - 0.5) * 80, life: 0, max: 0.55 });
      }
      out.push({ kind: 'star', x, y, size: S * 0.5, life: 0, max: 0.18, color: '#ffffff', rot: 0 });
      break;
    case 'chakra':
      for (let i = 0; i < 2; i++) {
        out.push({ kind: 'crescent', x, y, r: S * (0.7 + i * 0.4), a: i * Math.PI, spin: 14, life: 0, max: 0.34, color: i ? e2 : e1, width: 4 });
      }
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        out.push({ kind: 'spark', x, y, vx: Math.cos(a + 0.6) * 280, vy: Math.sin(a + 0.6) * 280, life: 0, max: 0.26, color: i % 2 ? e1 : e2, len: 6 });
      }
      break;
    case 'rune':
      out.push({ kind: 'glyph', x, y, r: S * 0.9, rot: r(920), sides: 4, life: 0, max: 0.4, color: e1 });
      out.push({ kind: 'glyph', x, y, r: S * 0.55, rot: r(930) + 0.78, sides: 3, life: 0, max: 0.4, color: e2 });
      break;
    case 'soul':
      // Shadow wisps drift up out of the cut.
      for (const a of [0.8, -0.8]) out.push({ kind: 'slash', x, y, angle: a, len: S * 2, life: 0, max: 0.26, color: e1, core: e2, width: 5 });
      for (let i = 0; i < 6; i++) {
        out.push({ kind: 'orb', x: x + (r(940 + i) - 0.5) * S * 1.4, y: y + (r(950 + i) - 0.5) * S, vx: (r(960 + i) - 0.5) * 30, vy: -50 - r(970 + i) * 60, r: 3 + r(980 + i) * 4, life: 0, max: 0.7, color: i % 2 ? e1 : '#0b0616', hollow: false });
      }
      break;
    case 'gold':
      // A golden seal: eight-sided glyph and a bright ring.
      out.push({ kind: 'glyph', x, y, r: S * 1.1, rot: r(990), sides: 8, life: 0, max: 0.36, color: e1 });
      out.push({ kind: 'ring', x, y, r0: 4, r1: S * 1.4, squash: 1, life: 0, max: 0.3, color: e1, core: e2, width: 3 });
      out.push({ kind: 'star', x, y, size: S * 0.6, life: 0, max: 0.22, color: e2, rot: 0 });
      break;
    case 'petal':
      for (let i = 0; i < 12; i++) {
        const a = r(1000 + i) * Math.PI * 2;
        out.push({ kind: 'petal', x, y, vx: Math.cos(a) * 120, vy: Math.sin(a) * 90 - 20, rot: r(1010 + i) * 6, spin: (r(1020 + i) - 0.5) * 14, size: 3 * scale, life: 0, max: 0.9, color: i % 3 === 0 ? e2 : e1 });
      }
      out.push({ kind: 'slash', x, y, angle: 0.2, len: S * 2, life: 0, max: 0.2, color: e1, core: '#ffffff', width: 2 });
      break;
    case 'hunt':
    case 'card':
      // Cards scatter like thrown blades.
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + r(1030);
        out.push({ kind: 'shard', x, y, vx: Math.cos(a) * 220, vy: Math.sin(a) * 200 - 30, life: 0, max: 0.55, color: i % 2 ? e1 : e2, size: 4 });
      }
      out.push({ kind: 'slash', x, y, angle: -0.3, len: S * 1.8, life: 0, max: 0.2, color: e1, core: e2, width: 2 });
      break;
    case 'chain':
      out.push({ kind: 'ring', x, y, r0: 2, r1: S * 1.1, squash: 0.7, life: 0, max: 0.24, color: e1, core: e2, width: 2 });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        out.push({ kind: 'spark', x, y, vx: Math.cos(a) * 240, vy: Math.sin(a) * 240, life: 0, max: 0.24, color: i % 2 ? e1 : e2, len: 5 });
      }
      break;
    case 'howl':
      // Beast claw marks plus a roar ring.
      for (let i = -1; i <= 1; i++) {
        out.push({ kind: 'slash', x: x + i * S * 0.25, y: y - i * S * 0.08, angle: 0.95, len: S * 2, life: 0, max: 0.24, color: e1, core: e2, width: 3 });
      }
      out.push({ kind: 'crescent', x, y, r: S * 1.2, a: -0.8, spin: 4, life: 0, max: 0.34, color: e2, width: 3 });
      break;
    case 'laser':
      out.push({ kind: 'slash', x, y, angle: 0, len: S * 3.2, life: 0, max: 0.18, color: e1, core: e2, width: 5 });
      out.push({ kind: 'ring', x, y, r0: 2, r1: S * 1.2, squash: 1, life: 0, max: 0.2, color: e1, core: e2, width: 2 });
      for (let i = 0; i < 6; i++) out.push({ kind: 'spark', x, y, vx: 200 + r(1040 + i) * 160, vy: (r(1050 + i) - 0.5) * 200, life: 0, max: 0.22, color: e1, len: 6 });
      break;
    case 'note':
      // Musical notes bob up from the hit.
      for (let i = 0; i < 6; i++) {
        out.push({ kind: 'orb', x: x + (r(1060 + i) - 0.5) * S * 1.6, y, vx: (r(1070 + i) - 0.5) * 50, vy: -70 - r(1080 + i) * 70, r: 3, life: 0, max: 0.8, color: i % 2 ? e1 : colors[0], hollow: false });
        out.push({ kind: 'star', x: x + (r(1090 + i) - 0.5) * S * 2, y: y + (r(1100 + i) - 0.5) * S, size: 4, life: 0, max: 0.4, color: e2, rot: r(1110 + i) });
      }
      break;
    case 'ink':
      // Splash of ink, brush stroke on top.
      for (let i = 0; i < 7; i++) {
        out.push({ kind: 'orb', x: x + (r(1120 + i) - 0.5) * S * 1.6, y: y + (r(1130 + i) - 0.5) * S, vx: (r(1140 + i) - 0.5) * 120, vy: (r(1150 + i) - 0.5) * 120, r: 2 + r(1160 + i) * 4, life: 0, max: 0.6, color: i % 3 ? e1 : colors[1], hollow: false });
      }
      out.push({ kind: 'slash', x, y, angle: 0.5, len: S * 2.4, life: 0, max: 0.28, color: e1, core: e2, width: 6 });
      break;
    case 'scale':
      out.push({ kind: 'crescent', x, y, r: S * 1.3, a: -2, spin: 6, life: 0, max: 0.36, color: e2, width: 4 });
      for (let i = 0; i < 8; i++) {
        const a = r(1170 + i) * Math.PI * 2;
        out.push({ kind: 'shard', x, y, vx: Math.cos(a) * 200, vy: Math.sin(a) * 200, life: 0, max: 0.5, color: i % 2 ? e1 : e2, size: 3 });
      }
      break;
    case 'clock':
      // A clock face flashes over the hit.
      out.push({ kind: 'glyph', x, y, r: S * 1.1, rot: 0, sides: 12, life: 0, max: 0.4, color: e1 });
      out.push({ kind: 'slash', x, y, angle: -Math.PI / 2, len: S * 0.9, life: 0, max: 0.4, color: e2, core: '#ffffff', width: 2 });
      out.push({ kind: 'slash', x, y, angle: 0.3, len: S * 0.6, life: 0, max: 0.4, color: e2, core: '#ffffff', width: 2 });
      break;
    case 'inferno':
      out.push({ kind: 'ring', x, y, r0: 3, r1: S * 1.6, squash: 0.7, life: 0, max: 0.3, color: e1, core: e2, width: 4 });
      for (let i = 0; i < 10; i++) {
        out.push({ kind: 'ember', x: x + (r(1180 + i) - 0.5) * S * 1.2, y, vx: (r(1190 + i) - 0.5) * 120, vy: -120 - r(1200 + i) * 160, life: 0, max: 0.6, color: i % 2 ? e1 : '#facc15', size: 3 });
      }
      out.push({ kind: 'petal', x, y, vx: 0, vy: -60, rot: 0, spin: 4, size: 5 * scale, life: 0, max: 0.6, color: '#facc15' });
      break;
    case 'blood':
      for (const a of [1.0, -1.0]) out.push({ kind: 'slash', x, y, angle: a, len: S * 2.4, life: 0, max: 0.28, color: e1, core: e2, width: 5 });
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI / 2 + (r(1210 + i) - 0.5) * 2.6;
        out.push({ kind: 'shard', x, y, vx: Math.cos(a) * 200, vy: Math.sin(a) * 220, life: 0, max: 0.6, color: i % 2 ? e1 : '#450a0a', size: 3 });
      }
      break;
  }
}

/** Draws the always-on visuals of the exclusive moves while their beat plays. */
function drawExclusiveMove(
  ctx: CanvasRenderingContext2D,
  move: HeroMove,
  t: number,
  hero: VfxHeroInfo,
  bx: number,
  by: number,
  size: number,
  colors: readonly [string, string, string],
  nowMs: number,
  groundY: number,
) {
  const [hx, hy] = hero.hand;
  ctx.save();
  switch (move) {
    case 'cloneRush': {
      if (!hero.canvas) break;
      // Three shadow clones join from behind, above and the far side of the boss.
      const spots: readonly [number, number, boolean][] = [[-0.2, -1.25, false], [1.25, -0.25, true], [0.45, -0.75, true]];
      spots.forEach(([ox, oy, flipX], i) => {
        const appear = Math.min(1, Math.max(0, (t - i * 0.08) / 0.1));
        const leave = t > 0.88 ? 1 - (t - 0.88) / 0.12 : 1;
        const a = appear * leave;
        if (a <= 0) return;
        const bob = Math.sin(nowMs / 45 + i * 2) * 3;
        const w = hero.rect.w;
        const h = hero.rect.h;
        const x = bx + ox * size * 1.6 - w * 0.45;
        const y = by + oy * size * 1.2 - h * 0.6 + bob;
        ctx.globalAlpha = 0.78 * a;
        ctx.imageSmoothingEnabled = false;
        if (flipX) {
          ctx.save();
          ctx.translate(x + w, y);
          ctx.scale(-1, 1);
          ctx.drawImage(hero.canvas!, 0, 0, w, h);
          ctx.restore();
        } else {
          ctx.drawImage(hero.canvas!, x, y, w, h);
        }
      });
      break;
    }
    case 'spiralOrb': {
      const grow = Math.min(1, t / 0.38);
      const atBoss = t >= 0.42;
      const ox = atBoss ? bx - size * 0.45 : hx + size * 0.1;
      const oy = atBoss ? by : hy - size * 0.1;
      const rad = size * (0.15 + 0.4 * grow) * (t > 0.62 ? Math.max(0, 1 - (t - 0.62) / 0.15) : 1);
      if (rad <= 0.5) break;
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = '#93c5fd';
      ctx.beginPath(); ctx.arc(ox, oy, rad * 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath(); ctx.arc(ox, oy, rad, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const a0 = nowMs / 60 + (i * Math.PI * 2) / 3;
        ctx.beginPath(); ctx.arc(ox, oy, rad * (0.5 + i * 0.2), a0, a0 + 2.2); ctx.stroke();
      }
      break;
    }
    case 'kiBeam': {
      if (t < 0.4) {
        // Charging sphere between the palms.
        const rad = size * 0.12 + size * 0.3 * (t / 0.4);
        ctx.globalAlpha = 0.4;
        ctx.fillStyle = colors[1];
        ctx.beginPath(); ctx.arc(hx, hy, rad * 1.7, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(hx, hy, rad * 0.7, 0, Math.PI * 2); ctx.fill();
        break;
      }
      const k = t < 0.48 ? (t - 0.4) / 0.08 : t > 0.84 ? Math.max(0, 1 - (t - 0.84) / 0.12) : 1;
      const endX = hx + (bx + size * 0.4 - hx) * Math.min(1, (t - 0.4) / 0.06);
      const thick = size * 0.55 * k * (1 + 0.08 * Math.sin(nowMs / 25));
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.45 * k;
      ctx.strokeStyle = colors[1];
      ctx.lineWidth = thick * 1.7;
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(endX, by); ctx.stroke();
      ctx.globalAlpha = 0.95 * k;
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = thick;
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1, thick * 0.4);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(endX, by, thick * 0.9, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'flowingDance': {
      // A water ribbon that flows from the blade toward the boss.
      const a = Math.sin(Math.PI * t);
      ctx.globalAlpha = 0.75 * a;
      ctx.lineCap = 'round';
      for (const [col, wdt, ph] of [['#3b82f6', 6, 0], ['#bfdbfe', 2.5, 0.4]] as const) {
        ctx.strokeStyle = col;
        ctx.lineWidth = wdt;
        ctx.beginPath();
        for (let i = 0; i <= 24; i++) {
          const u = i / 24;
          const x = hero.tip[0] + (bx + size * 0.6 - hero.tip[0]) * u;
          const y = hero.tip[1] + (by - hero.tip[1]) * u + Math.sin(u * Math.PI * 3 - nowMs / 70 + ph) * size * 0.35 * (1 - u * 0.4);
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      break;
    }
    case 'tripleTornado': {
      const k = Math.min(1, t / 0.3) * (t > 0.85 ? Math.max(0, 1 - (t - 0.85) / 0.15) : 1);
      const cx = (hero.rect.x + hero.rect.w * 0.5 + bx) / 2;
      for (let i = 0; i < 7; i++) {
        const u = i / 6;
        const y = groundY - u * (groundY - by + size * 1.6);
        const w = size * (0.5 + u * 1.5);
        ctx.globalAlpha = 0.5 * k;
        ctx.strokeStyle = i % 2 ? '#86efac' : '#f0fdf4';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(cx + Math.sin(nowMs / 90 + i) * 4, y, w, w * 0.22, 0, nowMs / 50 + i, nowMs / 50 + i + 4.4);
        ctx.stroke();
      }
      break;
    }
    case 'grappleSpin': {
      // Two cables from the hips to anchors on the boss.
      const k = t < 0.1 ? t / 0.1 : t > 0.9 ? Math.max(0, (1 - t) / 0.1) : 1;
      const sx = hero.rect.x + hero.rect.w * 0.33;
      const sy = hero.rect.y + hero.rect.h * 0.7;
      ctx.globalAlpha = 0.9 * k;
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      for (const [ax, ay] of [[bx - size * 0.3, by - size * 0.9], [bx + size * 0.4, by - size * 0.6]] as const) {
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + (ax - sx) * k, sy + (ay - sy) * k); ctx.stroke();
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(ax - 1.5, ay - 1.5, 3, 3);
      }
      // gas puffs
      ctx.globalAlpha = 0.35 * k;
      ctx.fillStyle = '#f1f5f9';
      ctx.beginPath(); ctx.arc(sx - 6, sy + 2, 4 + Math.sin(nowMs / 40) * 1.5, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'hollowOrb': {
      if (t < 0.5) {
        // Red and blue orbs circle in and fuse at the fingertip.
        const k = t / 0.5;
        const rad = size * 0.9 * (1 - k);
        for (const [col, off] of [['#ef4444', 0], ['#3b82f6', Math.PI]] as const) {
          const a = nowMs / 120 + off;
          ctx.globalAlpha = 0.9;
          ctx.fillStyle = col;
          ctx.beginPath(); ctx.arc(hx + Math.cos(a) * rad, hy + Math.sin(a) * rad * 0.6, size * 0.16, 0, Math.PI * 2); ctx.fill();
        }
      } else if (t < 0.78) {
        const k = Math.min(1, (t - 0.5) / 0.08);
        const travel = Math.min(1, (t - 0.52) / 0.06);
        const ox = hx + (bx - hx) * Math.max(0, travel);
        const rad = size * (0.25 + 0.45 * k);
        ctx.globalAlpha = 0.4;
        ctx.fillStyle = '#a855f7';
        ctx.beginPath(); ctx.arc(ox, by, rad * 1.6, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = '#7c3aed';
        ctx.beginPath(); ctx.arc(ox, by, rad, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f5f3ff';
        ctx.beginPath(); ctx.arc(ox, by, rad * 0.45, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'earthSpikes': {
      if (t < 0.62) {
        // Transmutation line racing along the floor to the boss.
        const k = Math.min(1, Math.max(0, (t - 0.26) / 0.16));
        const sx = hero.rect.x + hero.rect.w * 0.6;
        ctx.globalAlpha = 0.9;
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(sx, groundY); ctx.lineTo(sx + (bx - sx) * k, groundY); ctx.stroke();
        if (k > 0) {
          ctx.globalAlpha = 0.6;
          ctx.beginPath(); ctx.ellipse(sx, groundY, size * 0.6, size * 0.16, 0, 0, Math.PI * 2); ctx.stroke();
        }
      }
      break;
    }
    case 'tiaraDisc': {
      if (t < 0.3 || t > 0.8) break;
      const u = Math.sin(Math.PI * Math.min(1, (t - 0.3) / 0.48));
      const x = hx + (bx - hx) * u;
      const y = hy + (by - hy) * u - Math.sin(Math.PI * u) * size * 0.4;
      const spin = nowMs / 30;
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = colors[0];
      ctx.beginPath(); ctx.ellipse(x, y, size * 0.6, size * 0.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(x, y, size * 0.4, size * 0.13, 0, spin, spin + Math.PI * 1.6); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - 1.5, y - 1.5, 3, 3);
      break;
    }
    case 'flameTiger': {
      // Flame tiger head leaping up with the rising cut.
      if (t < 0.28 || t > 0.85) break;
      const k = Math.min(1, (t - 0.28) / 0.2);
      const tx = bx - size * 0.2;
      const ty = by + size * 0.8 - size * 1.6 * k;
      const rad = size * (0.4 + 0.5 * k);
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = '#f97316';
      ctx.beginPath(); ctx.arc(tx, ty, rad * 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(tx, ty, rad, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(tx - rad * 0.5, ty - rad * 0.2, rad * 0.25, rad * 0.15); // eyes
      ctx.fillRect(tx + rad * 0.25, ty - rad * 0.2, rad * 0.25, rad * 0.15);
      ctx.fillStyle = '#f97316';
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(tx + side * rad * 0.4, ty - rad * 0.7);
        ctx.lineTo(tx + side * rad * 0.9, ty - rad * 1.4);
        ctx.lineTo(tx + side * rad * 0.9, ty - rad * 0.4);
        ctx.fill();
      }
      break;
    }
    case 'godspeedBlink': {
      if (!hero.canvas) break;
      // Blue afterimages left at the previous blink spots, crackling.
      const n = 4;
      const k = Math.min(n - 1, Math.floor(t * n));
      for (let i = 0; i < k; i++) {
        const ox = [0, 0.9, -0.4, 1.4][i];
        const oy = [0, -0.8, -0.4, -0.2][i];
        ctx.globalAlpha = 0.35 * (1 - (k - i) * 0.25);
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(hero.canvas, bx + ox * size - hero.rect.w * 0.6, by + oy * size - hero.rect.h * 0.6, hero.rect.w, hero.rect.h);
      }
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = '#93c5fd';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i <= 6; i++) {
        const x = hx + (bx - hx) * (i / 6);
        const y = hy + (by - hy) * (i / 6) + (i % 2 ? -1 : 1) * size * 0.2 * Math.sin(nowMs / 30 + i);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      break;
    }
    case 'chidoriLance': {
      // Crackling ball of lightning in the hand, chirping sparks trail along the floor.
      if (t > 0.86) break;
      const rad = size * (0.25 + 0.2 * Math.min(1, t / 0.36));
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = '#818cf8';
      ctx.beginPath(); ctx.arc(hx, hy, rad * 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#e0e7ff';
      ctx.beginPath(); ctx.arc(hx, hy, rad * 0.7, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 5; i++) {
        const a = nowMs / 25 + i * 1.3;
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.lineTo(hx + Math.cos(a) * rad * 1.3, hy + Math.sin(a) * rad * 1.3);
        ctx.lineTo(hx + Math.cos(a + 0.5) * rad * 2, hy + Math.sin(a + 0.5) * rad * 2);
        ctx.stroke();
      }
      if (t < 0.36) {
        ctx.globalAlpha = 0.6;
        ctx.fillStyle = '#c7d2fe';
        for (let i = 0; i < 4; i++) ctx.fillRect(hx - 6 - i * 6, groundY - 2 - ((nowMs / 40 + i) % 3), 3, 2);
      }
      break;
    }
    case 'seriousPunch': {
      // Before: dead calm, a single sweat drop. After: a huge fist-shaped shockwave.
      if (t < 0.46) break;
      const k = Math.min(1, (t - 0.46) / 0.3);
      const fade = t > 0.8 ? Math.max(0, 1 - (t - 0.8) / 0.2) : 1;
      ctx.globalAlpha = 0.55 * fade;
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath(); ctx.ellipse(bx + size * 1.5 * k, by, size * (0.6 + 2.4 * k), size * (0.5 + 1.2 * k), 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.9 * fade;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(bx + size * 1.5 * k, by, size * (0.6 + 2.4 * k), size * (0.5 + 1.2 * k), 0, 0, Math.PI * 2); ctx.stroke();
      break;
    }
    case 'glacierWall': {
      // Frost line racing along the floor, then the glacier itself.
      const sx = hero.rect.x + hero.rect.w * 0.6;
      const k = Math.min(1, Math.max(0, (t - 0.3) / 0.12));
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = '#a5f3fc';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(sx, groundY); ctx.lineTo(sx + (bx - sx) * k, groundY); ctx.stroke();
      if (t > 0.42) {
        const rise = Math.min(1, (t - 0.42) / 0.15) * (t > 0.85 ? Math.max(0, 1 - (t - 0.85) / 0.15) : 1);
        ctx.globalAlpha = 0.8;
        for (let i = 0; i < 5; i++) {
          const x = bx - size * 1.2 + i * size * 0.6;
          const hgt = size * (1.6 + (i % 2) * 0.9) * rise;
          ctx.fillStyle = i % 2 ? '#67e8f9' : '#ecfeff';
          ctx.beginPath(); ctx.moveTo(x - size * 0.35, groundY); ctx.lineTo(x, groundY - hgt); ctx.lineTo(x + size * 0.35, groundY); ctx.fill();
        }
      }
      break;
    }
    case 'shadowRise': {
      // Shadow hands claw up out of a dark pool under the boss.
      const pool = Math.min(1, t / 0.3);
      ctx.globalAlpha = 0.55 * (t > 0.85 ? Math.max(0, 1 - (t - 0.85) / 0.15) : 1);
      ctx.fillStyle = '#0b0616';
      ctx.beginPath(); ctx.ellipse(bx, groundY, size * 1.4 * pool, size * 0.25 * pool, 0, 0, Math.PI * 2); ctx.fill();
      if (t > 0.3) {
        const rise = Math.min(1, (t - 0.3) / 0.2);
        for (let i = 0; i < 5; i++) {
          const x = bx - size + i * size * 0.5;
          const hgt = size * (1.2 + (i % 2) * 0.7) * rise;
          ctx.globalAlpha = 0.85;
          ctx.fillStyle = i % 2 ? '#2e1065' : '#111827';
          ctx.fillRect(x - 2, groundY - hgt, 4, hgt);
          ctx.fillStyle = '#a78bfa';
          ctx.fillRect(x - 3, groundY - hgt - 2, 2, 2);
          ctx.fillRect(x + 1, groundY - hgt - 3, 2, 2);
        }
      }
      break;
    }
    case 'plumBlossom': {
      // Pink petals swirl around the boss with every thrust.
      for (let i = 0; i < 8; i++) {
        const a = nowMs / 300 + i * 0.8;
        const rr = size * (0.6 + 0.5 * rand(i * 5.3));
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = i % 3 === 0 ? '#ffffff' : '#f472b6';
        ctx.fillRect(bx + Math.cos(a) * rr - 1, by + Math.sin(a) * rr * 0.7 - 1, 3, 2);
      }
      break;
    }
    case 'cardStorm': {
      // Cards streak from the hand to the boss.
      if (t > 0.9) break;
      for (let i = 0; i < 6; i++) {
        const u = ((nowMs / 160 + i * 0.29) % 1);
        const oy = (rand(i * 2.7) - 0.5) * size;
        const x = hx + (bx - hx) * u;
        const y = hy + (by + oy - hy) * u;
        ctx.globalAlpha = 0.95;
        ctx.fillStyle = '#111827';
        ctx.fillRect(x - 3, y - 4, 6, 8);
        ctx.fillStyle = i % 2 ? '#f8fafc' : '#fee2e2';
        ctx.fillRect(x - 2, y - 3, 4, 6);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
      break;
    }
    case 'chainLash': {
      // A chain from the hand hooks the boss and yanks it up.
      if (t < 0.2 || t > 0.8) break;
      ctx.globalAlpha = 0.95;
      for (let i = 0; i <= 10; i++) {
        const u = i / 10;
        const x = hx + (bx - hx) * u;
        const y = hy + (by - hy) * u + Math.sin(u * Math.PI) * size * 0.3;
        ctx.fillStyle = i % 2 ? '#cbd5e1' : '#475569';
        ctx.fillRect(x - 1.5, y - 1, 3, 2);
      }
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(bx - 2, by - 2, 4, 4);
      break;
    }
    case 'giantPalm': {
      // A huge golden palm print presses down on the boss.
      if (t < 0.36) break;
      const k = Math.min(1, (t - 0.36) / 0.14);
      const fade = t > 0.8 ? Math.max(0, 1 - (t - 0.8) / 0.2) : 1;
      const px0 = bx;
      const py0 = by - size * 2.2 * (1 - k);
      ctx.globalAlpha = 0.7 * fade;
      ctx.fillStyle = '#facc15';
      ctx.fillRect(px0 - size * 0.8, py0 - size * 0.5, size * 1.6, size * 1.2);
      for (let i = 0; i < 4; i++) ctx.fillRect(px0 - size * 0.75 + i * size * 0.42, py0 - size * 1.3, size * 0.3, size * 0.85);
      ctx.fillRect(px0 + size * 0.8, py0 - size * 0.2, size * 0.5, size * 0.3);
      ctx.globalAlpha = 0.9 * fade;
      ctx.strokeStyle = '#fef9c3';
      ctx.lineWidth = 2;
      ctx.strokeRect(px0 - size * 0.8, py0 - size * 0.5, size * 1.6, size * 1.2);
      break;
    }
    case 'rocketPunch': {
      // The fist flies on a rocket trail and comes back.
      if (t < 0.4 || t > 0.92) break;
      const out = t < 0.66 ? Math.min(1, (t - 0.4) / 0.18) : Math.max(0, 1 - (t - 0.66) / 0.26);
      const x = hx + (bx - hx) * out;
      const y = hy + (by - hy) * out;
      ctx.globalAlpha = 0.8;
      ctx.fillStyle = '#f97316';
      ctx.fillRect(x - size * 0.9, y - 2, size * 0.8, 4);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(x - size * 0.5, y - 1, size * 0.4, 2);
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(x - 4, y - 4, 8, 8);
      ctx.fillStyle = '#fca5a5';
      ctx.fillRect(x - 3, y - 3, 3, 3);
      break;
    }
    case 'dragonCoil': {
      // A green-gold dragon spirals up around the boss.
      if (t < 0.24 || t > 0.9) break;
      const k = Math.min(1, (t - 0.24) / 0.4);
      ctx.globalAlpha = 0.85;
      for (let i = 0; i < 18; i++) {
        const u = i / 17;
        if (u > k) break;
        const a = u * Math.PI * 4 + nowMs / 120;
        const x = bx + Math.cos(a) * size * 0.9;
        const y = groundY - u * size * 3;
        ctx.fillStyle = i % 3 === 0 ? '#facc15' : '#16a34a';
        ctx.fillRect(x - 2, y - 2, 4, 4);
      }
      const ha = k * Math.PI * 4 + nowMs / 120;
      ctx.fillStyle = '#facc15';
      ctx.fillRect(bx + Math.cos(ha) * size * 0.9 - 4, groundY - k * size * 3 - 4, 8, 6);
      break;
    }
    case 'chronoSlash': {
      // Clock face stands over the frozen boss; at the release, a dozen cuts at once.
      const fade = t > 0.86 ? Math.max(0, 1 - (t - 0.86) / 0.14) : 1;
      ctx.globalAlpha = 0.7 * fade;
      ctx.strokeStyle = '#a78bfa';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(bx, by, size * 1.2, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(bx + Math.cos(a) * size * 1.2 - 1, by + Math.sin(a) * size * 1.2 - 1, 2, 2);
      }
      const hand = t < 0.56 ? (t / 0.56) * Math.PI * 2 : Math.PI * 2;
      ctx.strokeStyle = '#fef08a';
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.sin(hand) * size, by - Math.cos(hand) * size); ctx.stroke();
      if (t > 0.58) {
        ctx.globalAlpha = 0.9 * fade;
        ctx.strokeStyle = '#ffffff';
        for (let i = 0; i < 8; i++) {
          const a = rand(i * 7.1) * Math.PI;
          ctx.beginPath();
          ctx.moveTo(bx - Math.cos(a) * size * 1.3, by - Math.sin(a) * size * 1.3);
          ctx.lineTo(bx + Math.cos(a) * size * 1.3, by + Math.sin(a) * size * 1.3);
          ctx.stroke();
        }
      }
      break;
    }
    case 'meteorFist': {
      // Star streaks pour from the fists into the boss.
      const k = t > 0.88 ? Math.max(0, 1 - (t - 0.88) / 0.12) : Math.min(1, t / 0.15);
      ctx.globalAlpha = 0.85 * k;
      for (let i = 0; i < 10; i++) {
        const u = ((nowMs / 120 + i * 0.37) % 1);
        const oy = (rand(i * 3.1) - 0.5) * size * 1.6;
        const x = hx + (bx + size * 0.4 - hx) * u;
        const y = hy + (by + oy - hy) * u;
        ctx.fillStyle = i % 3 === 0 ? '#fef08a' : '#ffffff';
        ctx.fillRect(x - 6, y - 1, 8, 2);
        ctx.fillRect(x + 1, y - 2, 2, 4);
      }
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

const BattleVfxCanvas = forwardRef<BattleVfxHandle, { className?: string }>(function BattleVfxCanvas(_props, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const state = useRef({
    particles: [] as Particle[],
    trail: [] as TrailSample[],
    after: [] as Afterimage[],
    pool: [] as HTMLCanvasElement[],
    lastHit: 0,
    lastNow: 0,
    lastAfterAt: 0,
    flash: 0,
    flashColor: '#ffffff',
    lastHeroX: 0,
    seed: 1,
    approachDust: false,
    lastHitAt: 0,
  });

  const clear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  useImperativeHandle(ref, () => ({
    begin() {
      const s = state.current;
      s.pool.push(...s.after.map((a) => a.img));
      s.particles = [];
      s.trail = [];
      s.after = [];
      s.lastHit = 0;
      s.lastNow = 0;
      s.lastAfterAt = 0;
      s.flash = 0;
      s.seed = (s.seed * 9301 + 49297) % 233280;
      s.approachDust = false;
      s.lastHitAt = 0;
      clear();
    },
    clear,
    draw(frame) {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;
      const { width, height } = frame;
      if (width <= 0 || height <= 0) return;
      const dpr = window.devicePixelRatio || 1;
      const pw = Math.max(1, Math.round(width * dpr));
      const ph = Math.max(1, Math.round(height * dpr));
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const s = state.current;
      const dt = s.lastNow ? Math.min(0.05, (frame.nowMs - s.lastNow) / 1000) : 1 / 60;
      s.lastNow = frame.nowMs;
      if (frame.progress >= 1) return;

      const snap = frame.snapshot;
      const centerY = height * (frame.keyboardOpen ? 0.56 : 0.58);
      const size = Math.max(10, Math.min(width * 0.08, height * 0.25));

      if (frame.wrong) {
        const heroPx = snap.heroX * width;
        const bossPx = snap.bossX * width;
        renderBossSkill(ctx, frame.bossSkill, frame.progress, heroPx, bossPx, centerY, size);
        if (frame.progress >= 0.48) {
          const k = (frame.progress - 0.48) / 0.52;
          const glow = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * 0.25, width / 2, height / 2, Math.max(width, height) * 0.7);
          glow.addColorStop(0, 'rgba(220, 38, 38, 0)');
          glow.addColorStop(1, `rgba(220, 38, 38, ${(0.55 * (1 - k) * (0.75 + 0.25 * Math.sin(k * 30))).toFixed(3)})`);
          ctx.fillStyle = glow;
          ctx.fillRect(0, 0, width, height);
        }
        return;
      }

      const spec = frame.heroSkillSpec;
      const colors = spec?.colors ?? (['#38bdf8', '#fbbf24', '#ffffff'] as const);
      const tl = frame.timeline;
      const hero = frame.hero;
      const [bx, by] = frame.bossCenter;
      const form = frame.form;
      const big = Boolean(spec?.isUlti || frame.isStageClear);
      const finBeat = tl ? tl.beats[tl.beats.length - 1] : null;
      const curBeat = tl && snap.beatIndex >= 0 ? tl.beats[snap.beatIndex] : null;
      const inFinisher = curBeat?.move === 'finisher';

      // 1. Finisher charge: the arena darkens and lines rush toward the hero.
      if (inFinisher && hero) {
        const charge = hero.charge;
        const dim = (big ? 0.42 : 0.28) * Math.min(1, charge * 1.4) * (snap.heroMoveT < 0.7 ? 1 : 1 - (snap.heroMoveT - 0.7) / 0.3);
        if (dim > 0.01) {
          ctx.fillStyle = `rgba(5, 6, 12, ${dim.toFixed(3)})`;
          ctx.fillRect(0, 0, width, height);
          const hx = hero.rect.x + hero.rect.w * 0.35;
          const hy = hero.rect.y + hero.rect.h * 0.55;
          ctx.save();
          ctx.strokeStyle = colors[0];
          ctx.globalAlpha = dim * 1.6;
          ctx.lineWidth = 1.5;
          for (let i = 0; i < 14; i++) {
            const a = rand(s.seed + i) * Math.PI * 2;
            const r0 = 18 + ((frame.nowMs / 4 + i * 37) % 60);
            ctx.beginPath();
            ctx.moveTo(hx + Math.cos(a) * (r0 + 22), hy + Math.sin(a) * (r0 + 22));
            ctx.lineTo(hx + Math.cos(a) * r0, hy + Math.sin(a) * r0);
            ctx.stroke();
          }
          ctx.restore();
        }
      }

      // 1b. Iaido: after the hero flashes through, the world holds its breath on a single cut line.
      if (curBeat?.move === 'phantomDash' && hero) {
        const t = snap.heroMoveT;
        if (t >= 0.3 && t < 0.62) {
          const k = t < 0.34 ? (t - 0.3) / 0.04 : 1 - Math.max(0, (t - 0.52) / 0.1);
          ctx.save();
          ctx.globalAlpha = 0.32 * k;
          ctx.fillStyle = '#05060c';
          ctx.fillRect(0, 0, width, height);
          ctx.globalAlpha = Math.min(1, k * 1.2);
          ctx.strokeStyle = colors[0];
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(bx - size * 2.6, by - 4);
          ctx.lineTo(bx + size * 2.6, by + 4);
          ctx.stroke();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.restore();
        }
      }

      // 2. Approach: speed lines + launch dust.
      if (snap.beat === 'approach' && hero) {
        const hy = hero.rect.y + hero.rect.h * 0.62;
        const tail = hero.rect.x + hero.rect.w * 0.2;
        ctx.save();
        ctx.strokeStyle = colors[2];
        ctx.lineWidth = 2;
        for (let i = 0; i < 4; i++) {
          const y = hy + (i - 1.5) * 7;
          const len = 26 + rand(s.seed + i * 3) * 30;
          ctx.globalAlpha = 0.55 - i * 0.08;
          ctx.beginPath();
          ctx.moveTo(tail - len, y);
          ctx.lineTo(tail - 4, y);
          ctx.stroke();
        }
        ctx.restore();
        if (!s.approachDust) {
          s.approachDust = true;
          for (let i = 0; i < 5; i++) {
            s.particles.push({ kind: 'dust', x: tail + i * 3, y: hero.rect.y + hero.rect.h * 0.92, r: 3 + i, vx: -40 - i * 18, life: 0, max: 0.45 });
          }
        }
      }

      // 3. Afterimages while dashing, airborne, or flipping.
      if (hero?.canvas) {
        const moving = Math.abs(hero.rect.x - s.lastHeroX) > 2.5 || snap.heroYOffset < -0.08 || snap.heroFlip > 0
          || snap.heroMove === 'spinSlash' || snap.heroMove === 'drillSpin' || snap.heroMove === 'aerialRave' || snap.heroMove === 'phantomDash'
          || snap.heroMove === 'grappleSpin' || snap.heroMove === 'tripleTornado' || snap.heroMove === 'flowingDance';
        s.lastHeroX = hero.rect.x;
        if (moving && frame.nowMs - s.lastAfterAt > 38) {
          s.lastAfterAt = frame.nowMs;
          const img = s.pool.pop() ?? document.createElement('canvas');
          img.width = hero.canvas.width;
          img.height = hero.canvas.height;
          const ictx = img.getContext('2d');
          if (ictx) {
            ictx.clearRect(0, 0, img.width, img.height);
            ictx.drawImage(hero.canvas, 0, 0);
            ictx.globalCompositeOperation = 'source-atop';
            ictx.fillStyle = colors[0];
            ictx.globalAlpha = 0.65;
            ictx.fillRect(0, 0, img.width, img.height);
            ictx.globalCompositeOperation = 'source-over';
            ictx.globalAlpha = 1;
          }
          s.after.push({ img, ...hero.rect, t: frame.nowMs });
        }
      }
      s.after = s.after.filter((a) => {
        if (frame.nowMs - a.t < 200) return true;
        s.pool.push(a.img);
        return false;
      });
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      for (const a of s.after) {
        ctx.globalAlpha = 0.42 * (1 - (frame.nowMs - a.t) / 200);
        ctx.drawImage(a.img, a.x, a.y, a.w, a.h);
      }
      ctx.restore();

      // 3b. Exclusive moves: clones, orbs, beams, cables, discs drawn while their beat plays.
      const floorY = height * (frame.keyboardOpen ? 0.9 : 0.87);
      if (hero && curBeat && snap.heroMove) {
        drawExclusiveMove(ctx, snap.heroMove, snap.heroMoveT, hero, bx, by, size, colors, frame.nowMs, floorY);
      }

      // 4. Weapon trail ribbon that follows the real blade.
      if (hero && hero.swinging) {
        s.trail.push({ hand: hero.hand, tip: hero.tip, t: frame.nowMs });
      }
      s.trail = s.trail.filter((smp) => frame.nowMs - smp.t < 110);
      if (s.trail.length >= 2) {
        ctx.save();
        for (let i = 1; i < s.trail.length; i++) {
          const a = s.trail[i - 1];
          const b = s.trail[i];
          const age = 1 - (frame.nowMs - b.t) / 110;
          ctx.globalAlpha = Math.max(0, age) * 0.6;
          ctx.fillStyle = i % 2 === 0 ? colors[0] : colors[1];
          ctx.beginPath();
          ctx.moveTo(a.hand[0] + (a.tip[0] - a.hand[0]) * 0.35, a.hand[1] + (a.tip[1] - a.hand[1]) * 0.35);
          ctx.lineTo(a.tip[0], a.tip[1]);
          ctx.lineTo(b.tip[0], b.tip[1]);
          ctx.lineTo(b.hand[0] + (b.tip[0] - b.hand[0]) * 0.35, b.hand[1] + (b.tip[1] - b.hand[1]) * 0.35);
          ctx.closePath();
          ctx.fill();
        }
        ctx.globalAlpha = 0.95;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        s.trail.forEach((smp, i) => (i === 0 ? ctx.moveTo(smp.tip[0], smp.tip[1]) : ctx.lineTo(smp.tip[0], smp.tip[1])));
        ctx.stroke();
        ctx.restore();
      }

      // 5. New hits: impact star, slash mark, sparks, shards, rings, flashes.
      if (tl && snap.hitIndex > s.lastHit) {
        for (let h = s.lastHit; h < snap.hitIndex; h++) {
          let acc = 0;
          let beat = tl.beats[0];
          for (const b of tl.beats) {
            if (h < acc + b.hits) { beat = b; break; }
            acc += b.hits;
          }
          const move = beat.move;
          const isFin = move === 'finisher';
          const r = (k: number) => rand(s.seed + h * 17 + k);
          const yOff = LAUNCH_MOVES.has(move) ? -6 : move === 'diveSlam' || move === 'heelDrop' ? 8 : move === 'roundKick' ? -4 : 0;
          const x = bx - 8 + r(1) * 10;
          const y = by + yOff + (r(2) - 0.5) * 10;
          const scale = (isFin ? 1.8 : 1) * (1 + form * 0.12);
          s.particles.push({ kind: 'star', x, y, size: 12 * scale, life: 0, max: isFin ? 0.22 : 0.13, color: colors[2], rot: r(3) * Math.PI });
          const angle = move === 'spinSlash' || move === 'rushJab' || move === 'aerialRave' ? (r(4) - 0.5) * 2.4 : SLASH_ANGLE[move] ?? 0.4;
          if (isFin) {
            for (const a of [Math.PI * 0.25, -Math.PI * 0.25]) {
              s.particles.push({ kind: 'slash', x: bx, y: by, angle: a + (h - acc) * 0.3, len: size * 3.2, life: 0, max: 0.32, color: colors[0], core: '#ffffff', width: 9 });
            }
          } else {
            s.particles.push({ kind: 'slash', x, y, angle, len: size * (move === 'thrust' ? 2.6 : 2) * (1 + form * 0.1), life: 0, max: 0.2, color: colors[h % 2], core: '#ffffff', width: 5 + form });
          }
          const sparkCount = Math.round((8 + form * 3) * (isFin ? 2 : 1));
          for (let i = 0; i < sparkCount; i++) {
            const a = r(10 + i) * Math.PI * 2;
            const sp = 120 + r(40 + i) * 260 * (isFin ? 1.4 : 1);
            s.particles.push({ kind: 'spark', x, y, vx: Math.cos(a) * sp + 60, vy: Math.sin(a) * sp - 60, life: 0, max: 0.3 + r(70 + i) * 0.25, color: i % 3 === 0 ? '#ffffff' : colors[i % 2], len: 5 + r(90 + i) * 6 });
          }
          for (let i = 0; i < (isFin ? 8 : 3 + form); i++) {
            const a = -Math.PI / 2 + (r(120 + i) - 0.5) * 2.2;
            const sp = 80 + r(130 + i) * 150;
            s.particles.push({ kind: 'shard', x, y, vx: Math.cos(a) * sp + 40, vy: Math.sin(a) * sp, life: 0, max: 0.55, color: i % 2 ? colors[1] : colors[0], size: 2 + Math.round(r(140 + i) * 2) });
          }
          if (isFin || move === 'uppercut' || form >= 3) {
            s.particles.push({ kind: 'ring', x: bx, y: by, r0: 4, r1: size * (isFin ? 2.6 : 1.4), squash: 1, life: 0, max: isFin ? 0.42 : 0.26, color: colors[0], core: colors[2], width: isFin ? 6 : 3 });
          }
          if (move === 'diveSlam' || (isFin && h === acc)) {
            const gy = (hero ? hero.rect.y + hero.rect.h * 0.94 : by + size);
            s.particles.push({ kind: 'ring', x: bx - 6, y: gy, r0: 6, r1: size * 2.8, squash: 0.28, life: 0, max: 0.4, color: colors[1], core: '#ffffff', width: 4 });
            for (let i = 0; i < 6; i++) {
              s.particles.push({ kind: 'dust', x: bx - 20 + i * 8, y: gy, r: 4, vx: (i - 2.5) * 40, life: 0, max: 0.5 });
            }
          }
          // Move signatures.
          const firstOfBeat = h === acc;
          const lastOfBeat = h === acc + beat.hits - 1;
          const groundY = height * (frame.keyboardOpen ? 0.9 : 0.87);
          // Every beat calls out the warrior's own technique name; the finisher shouts the warrior's title.
          const tech = getWarriorTechnique(spec?.warriorId, move);
          const callout = isFin
            ? (spec?.warriorId ? getWarriorDef(spec.warriorId).title.toUpperCase() + '!' : undefined)
            : tech?.name ?? MOVE_CALLOUT[move];
          if (callout && firstOfBeat) {
            s.particles = s.particles.filter((pt) => pt.kind !== 'text');
            s.particles.push({ kind: 'text', x: bx, y: by - size * 1.5, text: callout, life: 0, max: isFin ? 0.9 : 0.7, color: colors[0], size: Math.max(10, Math.min(isFin ? 20 : 16, size * (isFin ? 0.6 : 0.5))) });
          }
          const fx = isFin ? getWarriorKit(spec?.warriorId)?.finisherFx : tech?.fx;
          if (fx) spawnTechniqueFx(s.particles, fx, x, y, size, colors, r, isFin ? 1.7 : 1 + form * 0.08);
          if (move === 'earthSpikes') {
            for (let i = 0; i < 5; i++) {
              s.particles.push({ kind: 'spike', x: bx - size + i * size * 0.5, y: groundY, w: size * 0.4, h: size * (1.4 + (i % 2) * 0.8 + (lastOfBeat ? 0.6 : 0)), life: 0, max: 0.55, color: '#78716c' });
            }
          }
          if (move === 'hollowOrb' && lastOfBeat) {
            s.flash = Math.max(s.flash, 0.4);
            s.flashColor = '#a855f7';
          }
          if (move === 'seriousPunch' && firstOfBeat) {
            s.flash = Math.max(s.flash, 0.6);
            s.flashColor = '#ffffff';
          }
          if (move === 'chidoriLance' && firstOfBeat) {
            s.flash = Math.max(s.flash, 0.3);
            s.flashColor = '#818cf8';
          }
          const launches = move === 'uppercut' || (LAUNCH_MOVES.has(move) && (move === 'quakeStomp' || move === 'spiralOrb' || move === 'earthSpikes' || move === 'glacierWall' || move === 'shadowRise' ? lastOfBeat : firstOfBeat));
          if (launches) {
            // Boss thrown up: rising speed lines + a burst ring.
            for (let i = 0; i < 10; i++) {
              s.particles.push({ kind: 'streak', x: bx - size * 1.2 + r(200 + i) * size * 2.4, y: by + size * (0.4 + r(210 + i)), vy: -(420 + r(220 + i) * 380), len: 14 + r(230 + i) * 22, life: 0, max: 0.38, color: i % 3 === 0 ? '#ffffff' : colors[i % 2] });
            }
            s.particles.push({ kind: 'ring', x: bx, y: by, r0: 6, r1: size * 2, squash: 0.55, life: 0, max: 0.32, color: colors[1], core: '#ffffff', width: 4 });
            s.flash = Math.max(s.flash, 0.2);
            s.flashColor = colors[2];
          }
          if (move === 'quakeStomp') {
            if (firstOfBeat) {
              // Stomp: shock ring along the floor between the fighters.
              const sx = hero ? hero.rect.x + hero.rect.w * 0.62 : bx - size * 2;
              s.particles.push({ kind: 'ring', x: sx, y: groundY, r0: 4, r1: size * 3.2, squash: 0.22, life: 0, max: 0.42, color: colors[1], core: '#ffffff', width: 4 });
              for (let i = 0; i < 8; i++) s.particles.push({ kind: 'dust', x: sx - 24 + i * 7, y: groundY, r: 4, vx: (i - 3.5) * 55, life: 0, max: 0.55 });
            }
            if (lastOfBeat) {
              s.particles.push({ kind: 'pillar', x: bx, y: groundY, w: size * 1.3, h: groundY - by + size * 2.2, life: 0, max: 0.5, color: colors[0], core: colors[2] });
            }
          }
          if (move === 'launcher' && firstOfBeat) {
            s.particles.push({ kind: 'pillar', x: bx - size * 0.2, y: groundY, w: size * 0.7, h: groundY - by + size * 1.6, life: 0, max: 0.34, color: colors[1], core: '#ffffff' });
          }
          if (move === 'phantomDash') {
            // Delayed cuts: big X marks, the last one a long horizontal sever.
            for (const a of [0.62, -0.62]) {
              s.particles.push({ kind: 'slash', x: bx + (r(300) - 0.5) * 10, y: by + (r(301) - 0.5) * 10, angle: a + (r(302) - 0.5) * 0.3, len: size * 3, life: 0, max: 0.26, color: colors[h % 2], core: '#ffffff', width: 6 + form });
            }
            if (lastOfBeat) {
              s.particles.push({ kind: 'slash', x: bx, y: by, angle: 0.04, len: size * 6, life: 0, max: 0.36, color: colors[0], core: '#ffffff', width: 8 });
              s.flash = Math.max(s.flash, 0.35);
              s.flashColor = '#ffffff';
            }
          }
          if (move === 'drillSpin') {
            // Corkscrew cone at the contact point.
            const tx = hero ? hero.tip[0] : bx - size;
            const ty = hero ? hero.tip[1] : by;
            s.particles.push({ kind: 'ring', x: tx, y: ty, r0: 2, r1: size * 0.9, squash: 1.9, life: 0, max: 0.18, color: colors[h % 2], core: '#ffffff', width: 2 });
            for (let i = 0; i < 6; i++) {
              const a = (r(400 + i) - 0.5) * 1.4;
              s.particles.push({ kind: 'spark', x: tx, y: ty, vx: Math.cos(a) * 320, vy: Math.sin(a) * 320, life: 0, max: 0.22, color: i % 2 ? colors[0] : '#ffffff', len: 7 });
            }
          }
          if (move === 'heelDrop' && lastOfBeat) {
            // Spiked into the floor: ground ring, dust and a short bounce pillar.
            s.particles.push({ kind: 'ring', x: bx, y: groundY, r0: 6, r1: size * 3, squash: 0.25, life: 0, max: 0.45, color: colors[1], core: '#ffffff', width: 5 });
            for (let i = 0; i < 8; i++) s.particles.push({ kind: 'dust', x: bx - 26 + i * 7, y: groundY, r: 5, vx: (i - 3.5) * 60, life: 0, max: 0.55 });
            s.flash = Math.max(s.flash, 0.22);
            s.flashColor = colors[2];
          }
          if (move === 'aerialRave') {
            s.particles.push({ kind: 'star', x: bx + (r(500) - 0.5) * size * 1.6, y: by + (r(501) - 0.5) * size * 1.4, size: 8 + form * 2, life: 0, max: 0.16, color: colors[1], rot: r(502) * Math.PI });
          }

          if (isFin) {
            s.flash = big ? 0.75 : 0.5;
            s.flashColor = h % 2 === 0 ? '#ffffff' : colors[2];
          } else if (form >= 3) {
            s.flash = Math.max(s.flash, 0.12);
            s.flashColor = colors[2];
          }
        }
        s.lastHit = snap.hitIndex;
        s.lastHitAt = frame.nowMs;
      }

      // Ambient embers around a form 3+ hero.
      if (hero && form >= 3 && rand(frame.nowMs) < 0.55) {
        s.particles.push({
          kind: 'ember',
          x: hero.rect.x + hero.rect.w * (0.15 + rand(frame.nowMs + 1) * 0.45),
          y: hero.rect.y + hero.rect.h * (0.45 + rand(frame.nowMs + 2) * 0.45),
          vx: (rand(frame.nowMs + 3) - 0.5) * 20,
          vy: -40 - rand(frame.nowMs + 4) * 50,
          life: 0,
          max: 0.5,
          color: rand(frame.nowMs + 5) < 0.3 ? '#ffffff' : colors[0],
          size: 2,
        });
      }

      // 6. Finisher signature (the skill's own look) + warrior ultimate overlay.
      if (finBeat && frame.progress >= finBeat.start && hero) {
        const f = (frame.progress - finBeat.start) / (1 - finBeat.start);
        if (f >= 0.3) {
          const local = 0.28 + 0.72 * Math.min(1, (f - 0.3) / 0.7);
          const heroCx = hero.rect.x + hero.rect.w * 0.5;
          const heroCy = hero.rect.y + hero.rect.h * 0.6;
          renderHeroSkill(ctx, frame.heroSkill, local, heroCx, bx, by, size, frame.isStageClear, spec, heroCy);
          if (spec?.ultiId) renderUlti(ctx, spec.ultiId, Math.min(1, (f - 0.3) / 0.7), bx, by, size, spec.colors, width, height);
        }
      }

      // 7. Particle update + draw.
      const alive: Particle[] = [];
      ctx.save();
      for (const pt of s.particles) {
        pt.life += dt;
        if (pt.life >= pt.max) continue;
        alive.push(pt);
        const k = pt.life / pt.max;
        switch (pt.kind) {
          case 'spark': {
            pt.vy += 520 * dt;
            pt.vx *= 0.96;
            pt.x += pt.vx * dt;
            pt.y += pt.vy * dt;
            const sp = Math.hypot(pt.vx, pt.vy) || 1;
            ctx.globalAlpha = 1 - k;
            ctx.strokeStyle = pt.color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(pt.x, pt.y);
            ctx.lineTo(pt.x - (pt.vx / sp) * pt.len, pt.y - (pt.vy / sp) * pt.len);
            ctx.stroke();
            break;
          }
          case 'shard':
          case 'ember':
            if (pt.kind === 'shard') pt.vy += 600 * dt;
            pt.x += pt.vx * dt;
            pt.y += pt.vy * dt;
            ctx.globalAlpha = 1 - k * k;
            ctx.fillStyle = pt.color;
            ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
            break;
          case 'ring': {
            const rr = pt.r0 + (pt.r1 - pt.r0) * (1 - (1 - k) ** 3);
            ctx.globalAlpha = (1 - k) * 0.5;
            ctx.strokeStyle = pt.color;
            ctx.lineWidth = pt.width * 2;
            ctx.beginPath();
            ctx.ellipse(pt.x, pt.y, rr, rr * pt.squash, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 1 - k;
            ctx.strokeStyle = pt.core;
            ctx.lineWidth = Math.max(1, pt.width * 0.5 * (1 - k));
            ctx.stroke();
            break;
          }
          case 'star':
            ctx.globalAlpha = 1 - k;
            ctx.fillStyle = pt.color;
            drawStar(ctx, pt.x, pt.y, pt.size * (0.6 + k * 0.8), pt.rot);
            ctx.fillStyle = '#ffffff';
            drawStar(ctx, pt.x, pt.y, pt.size * 0.5 * (1 - k * 0.5), pt.rot + Math.PI / 4);
            break;
          case 'slash': {
            const grow = Math.min(1, k * 4);
            const thin = 1 - k;
            const dx = Math.cos(pt.angle) * pt.len * 0.5;
            const dy = Math.sin(pt.angle) * pt.len * 0.5;
            ctx.lineCap = 'round';
            ctx.globalAlpha = thin * 0.6;
            ctx.strokeStyle = pt.color;
            ctx.lineWidth = pt.width * 1.8 * thin;
            ctx.beginPath();
            ctx.moveTo(pt.x - dx, pt.y - dy);
            ctx.lineTo(pt.x - dx + dx * 2 * grow, pt.y - dy + dy * 2 * grow);
            ctx.stroke();
            ctx.globalAlpha = thin;
            ctx.strokeStyle = pt.core;
            ctx.lineWidth = Math.max(1, pt.width * 0.6 * thin);
            ctx.stroke();
            break;
          }
          case 'pillar': {
            const grow = Math.min(1, k * 5);
            const fade = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4;
            const w = pt.w * (k < 0.2 ? 0.4 + k * 3 : 1 - (k - 0.2) * 0.6);
            const top = pt.y - pt.h * grow;
            ctx.globalAlpha = 0.55 * fade;
            ctx.fillStyle = pt.color;
            ctx.fillRect(pt.x - w / 2, top, w, pt.y - top);
            ctx.globalAlpha = 0.9 * fade;
            ctx.fillStyle = pt.core;
            ctx.fillRect(pt.x - w / 6, top, w / 3, pt.y - top);
            ctx.globalAlpha = 0.8 * fade;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(pt.x - w * 0.7, pt.y - 3, w * 1.4, 3);
            break;
          }
          case 'streak':
            pt.y += pt.vy * dt;
            ctx.globalAlpha = (1 - k) * 0.9;
            ctx.strokeStyle = pt.color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(pt.x, pt.y);
            ctx.lineTo(pt.x, pt.y + pt.len);
            ctx.stroke();
            break;
          case 'text': {
            const pop = k < 0.15 ? 1.6 - (k / 0.15) * 0.6 : 1;
            ctx.font = `900 italic ${Math.round(pt.size)}px ${CALLOUT_FONT}`;
            // Long technique names: shrink to fit the arena, then keep the whole word on screen.
            const fit = Math.min(1, (width - 12) / Math.max(1, ctx.measureText(pt.text).width));
            const fs = Math.max(8, Math.round(pt.size * pop * fit));
            ctx.font = `900 italic ${fs}px ${CALLOUT_FONT}`;
            const half = ctx.measureText(pt.text).width / 2;
            pt.x = Math.min(width - half - 6, Math.max(half + 6, pt.x));
            const ty = Math.max(fs * 0.7 + 2, pt.y - k * 14);
            ctx.globalAlpha = k < 0.75 ? 1 : 1 - (k - 0.75) / 0.25;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.lineJoin = 'round';
            ctx.lineWidth = 4;
            ctx.strokeStyle = '#090b12';
            ctx.strokeText(pt.text, pt.x, ty);
            ctx.fillStyle = '#ffffff';
            ctx.fillText(pt.text, pt.x, ty);
            ctx.globalAlpha *= 0.55;
            ctx.fillStyle = pt.color;
            ctx.fillText(pt.text, pt.x, ty + 1);
            break;
          }
          case 'bolt': {
            ctx.globalAlpha = (1 - k) * (Math.floor(k * 8) % 2 ? 0.6 : 1);
            ctx.strokeStyle = pt.color;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(pt.x0, pt.y0);
            for (let i = 1; i <= 6; i++) {
              const u = i / 6;
              const j = i === 6 ? 0 : Math.sin((pt.seed + 1) * 12.9898 * i) * 10;
              ctx.lineTo(pt.x0 + (pt.x1 - pt.x0) * u + j, pt.y0 + (pt.y1 - pt.y0) * u);
            }
            ctx.stroke();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1;
            ctx.stroke();
            break;
          }
          case 'petal':
            pt.vy += 90 * dt;
            pt.vx *= 0.97;
            pt.x += pt.vx * dt;
            pt.y += pt.vy * dt;
            pt.rot += pt.spin * dt;
            ctx.globalAlpha = 1 - k * k;
            ctx.fillStyle = pt.color;
            ctx.save();
            ctx.translate(pt.x, pt.y);
            ctx.rotate(pt.rot);
            ctx.beginPath();
            ctx.ellipse(0, 0, pt.size, pt.size * 0.45, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            break;
          case 'glyph': {
            const rr = pt.r * (0.6 + 0.4 * Math.min(1, k * 4));
            ctx.globalAlpha = 1 - k;
            ctx.strokeStyle = pt.color;
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (let i = 0; i <= pt.sides; i++) {
              const a = pt.rot + k * 2 + (i * Math.PI * 2) / pt.sides;
              if (i === 0) ctx.moveTo(pt.x + Math.cos(a) * rr, pt.y + Math.sin(a) * rr);
              else ctx.lineTo(pt.x + Math.cos(a) * rr, pt.y + Math.sin(a) * rr);
            }
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, rr * 1.15, 0, Math.PI * 2);
            ctx.stroke();
            break;
          }
          case 'orb':
            pt.x += pt.vx * dt;
            pt.y += pt.vy * dt;
            ctx.globalAlpha = 1 - k;
            if (pt.hollow) {
              ctx.strokeStyle = pt.color;
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
              ctx.stroke();
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(pt.x - pt.r * 0.5, pt.y - pt.r * 0.5, 1.5, 1.5);
            } else {
              ctx.fillStyle = pt.color;
              ctx.beginPath();
              ctx.arc(pt.x, pt.y, pt.r * (1 - k * 0.6), 0, Math.PI * 2);
              ctx.fill();
            }
            break;
          case 'crescent': {
            const a = pt.a + pt.spin * pt.life;
            ctx.globalAlpha = 1 - k;
            ctx.strokeStyle = pt.color;
            ctx.lineCap = 'round';
            ctx.lineWidth = pt.width * (1 - k * 0.6);
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, pt.r * (0.8 + k * 0.4), a, a + 2.3);
            ctx.stroke();
            break;
          }
          case 'spike': {
            const grow = Math.min(1, k * 6);
            const fade = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
            ctx.globalAlpha = fade;
            ctx.fillStyle = pt.color;
            ctx.beginPath();
            ctx.moveTo(pt.x - pt.w / 2, pt.y);
            ctx.lineTo(pt.x, pt.y - pt.h * grow);
            ctx.lineTo(pt.x + pt.w / 2, pt.y);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#d6d3d1';
            ctx.beginPath();
            ctx.moveTo(pt.x - pt.w / 6, pt.y);
            ctx.lineTo(pt.x, pt.y - pt.h * grow);
            ctx.lineTo(pt.x, pt.y);
            ctx.closePath();
            ctx.fill();
            break;
          }
          case 'dust':
            pt.x += pt.vx * dt;
            ctx.globalAlpha = (1 - k) * 0.5;
            ctx.fillStyle = '#cbd5e1';
            ctx.beginPath();
            ctx.arc(pt.x, pt.y - k * 6, pt.r * (1 + k * 1.6), 0, Math.PI * 2);
            ctx.fill();
            break;
        }
      }
      ctx.restore();
      s.particles = alive.length > 400 ? alive.slice(-400) : alive;

      // 7b. Live combo counter: pops on every hit.
      if (s.lastHit >= 2) {
        const since = (frame.nowMs - s.lastHitAt) / 1000;
        const pop = since < 0.12 ? 1.35 - (since / 0.12) * 0.35 : 1;
        const fs = Math.max(14, Math.min(30, size * 0.85)) * pop;
        const x = 12;
        const y = height * (frame.keyboardOpen ? 0.3 : 0.34);
        ctx.save();
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        ctx.lineJoin = 'round';
        ctx.font = `900 italic ${Math.round(fs)}px ${CALLOUT_FONT}`;
        const num = String(s.lastHit);
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#090b12';
        ctx.strokeText(num, x, y);
        ctx.fillStyle = s.lastHit >= 15 ? '#f472b6' : s.lastHit >= 8 ? '#fde047' : '#ffffff';
        ctx.fillText(num, x, y);
        const nw = ctx.measureText(num).width;
        ctx.font = `900 italic ${Math.round(fs * 0.45)}px ${CALLOUT_FONT}`;
        ctx.lineWidth = 3;
        ctx.strokeText('HITS', x + nw + 4, y);
        ctx.fillStyle = colors[0];
        ctx.fillText('HITS', x + nw + 4, y);
        ctx.restore();
      }

      // 8. Screen flash.
      if (s.flash > 0.01) {
        ctx.save();
        ctx.globalAlpha = s.flash;
        ctx.fillStyle = s.flashColor;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
        s.flash *= Math.pow(0.0009, dt);
      }
    },
  }), []);

  useEffect(() => clear, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 4 }}
    />
  );
});

export default BattleVfxCanvas;
