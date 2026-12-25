'use client';

import { touchFirstNow, tuneForDevice } from './device-tier';
import { forwardRef, useEffect, useImperativeHandle, useRef, type RefObject } from 'react';
import {
  BOSS_ULTIMATE_HITS,
  bossAttackHits,
  classicBossSkill,
  LAUNCH_MOVES,
  getWarriorKit,
  getWarriorTechnique,
  type BossSkillId,
  type BossUltimateId,
  type CombatSnapshot,
  type ComboTimeline,
  type HeroMove,
  type HeroSkillId,
  type HeroSkillSpec,
  type UltiId,
} from './combat-engine';
import { BOSS_MOVES, drawBossAttack } from './boss-attack-vfx';
import { killed } from './perf-flags';
import { BOSS_MOVE_DATA, BOSS_ULTI_DATA } from './boss-identity/index';
import { drawBossStage, drawTelegraph } from './boss-stage';
import { heroRamp, sparkRamp, ultiProgress, type BossBody, type PixelFxTuning } from './pixel-fx-layer';
import { HERO_IDENTITY, schoolOf } from './hero-identity/index';
import { heroUltiAt } from './hero-identity/ulti-evolution';
import { SCHOOLS } from './hero-schools';
import { drawUltiStage } from './ulti-stage';
import { drawDomain, SCHOOL_MOTIF } from './domain-stage';
import { warmEvolvedFor, warmListFor } from './fx-warmup';
import { HERO_PALETTE } from './hero-palettes';
import { HERO_WEAPON_FORGE } from '../../../lib/weapon-forge';
import { useBattleTuning } from './battle-tuning';
import { createPixelFxClient, type PixelFxClient } from './pixel-fx-client';
import { BOSS_FX, PFX, SKILL_BURST, SKILL_SLASH, elementOf } from './pixel-fx-catalog';
import type { BossArchetypeId } from './boss-stages';
import type { battleAccent } from './battle-presentation';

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
      ctx.globalAlpha = fade * 0.14 * (0.5 + 0.5 * Math.sin(t * Math.PI * 6)); // soft pulse, not an on/off strobe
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
    case 'miracleHarvest':
      // Drawn by the pixel layer: the element's payload (ULTI_PAYLOAD) instead of one shared ray template.
      break;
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

  // Anticipation is the pixel gather at the hero (finisher charge).
  if (progress < 0.28) return;

  const strikeT = Math.min(1, Math.max(0, (progress - 0.28) / 0.28));
  const fade = progress >= 0.48 ? Math.max(0, 1 - (progress - 0.48) / 0.52) : 1;


  switch (skill) {
    case 'slash':
    case 'octaTempest': {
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
      drawPixelSparks(ctx, bossX, cy, 10, size * (0.35 + strikeT * 0.8), '#4ade80', '#ffffff', fade, strikeT);
      break;
    }

    case 'dragonTail':
    case 'dragonImpact': {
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
      drawPixelSparks(ctx, bossX, cy, 14, span * (0.4 + strikeT * 0.8), '#ef4444', '#ffffff', fade, strikeT);
      break;
    }

    case 'starFlurry': {
      // 8-hit multi-color X flurry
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
      crispFillCircle(ctx, bossX, cy, size * 0.26, colors[0], '#ffffff', fade);
      drawPixelSparks(ctx, bossX, cy, 14, r * 1.05, colors[1], '#fde047', fade, strikeT);
      break;
    }

    case 'xCrossFinish': {
      const span = size * (isStageClear ? 1.25 : 1.0);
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
  /** The boss fires its rage ultimate instead of a normal move. */
  bossUltimate?: BossUltimateId | null;
  /** Second phase: the boss ultimate takes its stronger form. */
  bossPhaseTwo?: boolean;
  /** ?classic=1: the old vector boss attacks. */
  classic?: boolean;
  isStageClear: boolean;
  form: number;
  keyboardOpen: boolean;
  hero: VfxHeroInfo | null;
  /** Boss body center, arena-local CSS px. */
  bossCenter: Vec;
  bossId: BossArchetypeId;
  accent: ReturnType<typeof battleAccent>;
  reducedMotion: boolean;
  /** Right answers since the last ultimate (0-4): the third leaves denser afterimages, the fourth lights the weapon. */
  heat?: number;
  /** Real milliseconds that progress 0..1 spans, so effects can be fitted to their beat. */
  comboMs?: number;
  /** Outline drawn around the hero sprite (ultimate rim light, impact frame), or none. */
  heroOutline?: string | null;
}

/**
 * Full-arena ultimate overlays (anticipation dim, impact frame, shockwave ring, element tint), painted into this
 * canvas. As DOM overlays each was its own arena-sized compositor layer with will-change: at the ultimate's last blow
 * six of them stacked over the sprite and effect canvases, and Safari composited them all on every frame.
 */
export type UltiOverlayKind = 'dim' | 'burst' | 'ring' | 'tint';
export interface UltiOverlay {
  kind: UltiOverlayKind;
  color: string;
  /** performance.now() at which it starts. */
  at: number;
  ms: number;
  x?: number;
  y?: number;
}
const OVERLAY_MS: Record<UltiOverlayKind, number> = { dim: 1600, burst: 420, ring: 600, tint: 1000 };
/** The tint starts a beat after the blow, as the white/black impact frame clears. */
const TINT_DELAY_MS = 120;

/** Value of a keyframe track at t (0..1), linear between stops. */
function track(t: number, stops: readonly (readonly [number, number])[]): number {
  if (t <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) {
    const [t1, v1] = stops[i];
    if (t <= t1) {
      const [t0, v0] = stops[i - 1];
      return t1 === t0 ? v1 : v0 + ((v1 - v0) * (t - t0)) / (t1 - t0);
    }
  }
  return stops[stops.length - 1][1];
}

function farthestCorner(cx: number, cy: number, w: number, h: number) {
  return Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));
}

interface OverlayCaches {
  dim?: { w: number; h: number; color?: string; canvas: HTMLCanvasElement };
  tint?: { w: number; h: number; color?: string; canvas: HTMLCanvasElement };
}

function getRadialCache(
  slot: { w: number; h: number; color?: string; canvas: HTMLCanvasElement } | undefined,
  w: number,
  h: number,
  cx: number,
  cy: number,
  r: number,
  stop0: [number, string],
  stop1: [number, string],
  colorKey?: string,
): { slot: { w: number; h: number; color?: string; canvas: HTMLCanvasElement }; canvas: HTMLCanvasElement } | null {
  if (typeof document === 'undefined' || w <= 0 || h <= 0) return null;
  if (slot && slot.w === w && slot.h === h && slot.color === colorKey) return { slot, canvas: slot.canvas };
  const c = slot?.canvas ?? document.createElement('canvas');
  c.width = w;
  c.height = h;
  const gctx = c.getContext('2d');
  if (!gctx || typeof gctx.createRadialGradient !== 'function') return null;
  gctx.clearRect(0, 0, w, h);
  const g = gctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(stop0[0], stop0[1]);
  g.addColorStop(stop1[0], stop1[1]);
  gctx.fillStyle = g;
  gctx.fillRect(0, 0, w, h);
  const next = { w, h, color: colorKey, canvas: c };
  return { slot: next, canvas: c };
}

/** Paints the live overlays; `dim` paints onto `backCtx` (domainCanvas behind fighters & ulti FX) when available. */
function drawUltiOverlays(
  ctx: CanvasRenderingContext2D,
  list: UltiOverlay[],
  now: number,
  w: number,
  h: number,
  caches?: OverlayCaches,
  hero?: { x: number; y: number; w: number; h: number } | null,
  backCtx?: CanvasRenderingContext2D | null,
  onDomainPaint?: () => void,
): UltiOverlay[] {
  const live: UltiOverlay[] = [];
  const cx = w * 0.66;
  const cy = h * 0.6;
  for (const o of list) {
    const delay = o.kind === 'tint' ? TINT_DELAY_MS : 0;
    const t = (now - o.at - delay) / o.ms;
    if (t >= 1) continue;
    live.push(o);
    if (t < 0) continue;
    if (o.kind === 'dim') {
      const target = backCtx ?? ctx;
      if (backCtx) onDomainPaint?.();
      target.save();
      target.globalAlpha = track(t, [[0, 0], [0.15, 0.35], [0.88, 0.75], [1, 0]]);
      const r = farthestCorner(cx, cy, w, h);
      const cached = caches ? getRadialCache(caches.dim, w, h, cx, cy, r, [0.28, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.78)']) : null;
      if (cached && caches) {
        caches.dim = cached.slot;
        target.drawImage(cached.canvas, 0, 0);
      } else {
        const g = target.createRadialGradient(cx, cy, 0, cx, cy, r);
        g.addColorStop(0.28, 'rgba(0,0,0,0)');
        g.addColorStop(1, 'rgba(0,0,0,0.78)');
        target.fillStyle = g;
        target.fillRect(0, 0, w, h);
      }
      if (!backCtx && hero && hero.w > 0 && hero.h > 0) {
        const hx = hero.x + hero.w / 2;
        const hy = hero.y + hero.h / 2;
        const hr = Math.max(hero.w, hero.h) * 1.15;
        const hole = target.createRadialGradient(hx, hy, hr * 0.5, hx, hy, hr);
        hole.addColorStop(0, 'rgba(0,0,0,1)');
        hole.addColorStop(1, 'rgba(0,0,0,0)');
        target.globalAlpha = 1;
        target.globalCompositeOperation = 'destination-out';
        target.fillStyle = hole;
        target.fillRect(hx - hr, hy - hr, hr * 2, hr * 2);
      }
      target.restore();
      continue;
    }
    ctx.save();
    if (o.kind === 'burst') {
      // Manga impact frame: white, black, then the element colour fading out.
      if (t < 0.14) {
        ctx.fillStyle = '#fff';
      } else if (t < 0.28) {
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = '#000';
      } else {
        ctx.globalAlpha = 0.5 * (1 - (t - 0.28) / 0.72);
        ctx.fillStyle = o.color;
      }
      ctx.fillRect(0, 0, w, h);
    } else if (o.kind === 'ring') {
      const e = 1 - (1 - t) ** 3;
      const scale = 0.15 + (5 - 0.15) * e;
      const r = 60 * scale;
      ctx.globalAlpha = 1 - e;
      ctx.lineWidth = 4 * scale;
      ctx.strokeStyle = o.color;
      ctx.beginPath();
      ctx.arc(o.x ?? cx, o.y ?? cy, Math.max(1, r - 2 * scale), 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 2 * scale;
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.arc(o.x ?? cx, o.y ?? cy, r + scale, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.globalAlpha = track(t, [[0, 0], [0.15, 0.3], [1, 0]]);
      const r = farthestCorner(cx, cy, w, h) * 0.7;
      const cached = caches ? getRadialCache(caches.tint, w, h, cx, cy, r, [0, o.color], [1, 'rgba(0,0,0,0)'], o.color) : null;
      if (cached && caches) {
        caches.tint = cached.slot;
        ctx.drawImage(cached.canvas, 0, 0);
      } else {
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        g.addColorStop(0, o.color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }
    }
    ctx.restore();
  }
  return live;
}

/**
 * One-pixel outline around the hero sprite, cut from its own canvas (shifted four ways, filled, the sprite punched
 * out). This used to be a CSS drop-shadow filter on the hero, switched on and off mid-ultimate: Safari rebuilt the
 * hero's layer each time and re-ran the filter on every redraw of its canvas.
 */
function drawHeroOutline(ctx: CanvasRenderingContext2D, scratch: HTMLCanvasElement, hero: VfxHeroInfo, color: string, recut = true) {
  const src = hero.canvas;
  if (!src || !src.width || !src.height) return;
  const w = src.width + 2;
  const h = src.height + 2;
  if (scratch.width !== w) scratch.width = w;
  if (scratch.height !== h) scratch.height = h;
  const sctx = scratch.getContext('2d');
  if (!sctx) return;
  if (recut) {
    sctx.globalCompositeOperation = 'source-over';
    sctx.clearRect(0, 0, w, h);
    sctx.drawImage(src, 0, 1);
    sctx.drawImage(src, 2, 1);
    sctx.drawImage(src, 1, 0);
    sctx.drawImage(src, 1, 2);
    sctx.globalCompositeOperation = 'source-in';
    sctx.fillStyle = color;
    sctx.fillRect(0, 0, w, h);
    sctx.globalCompositeOperation = 'destination-out';
    sctx.drawImage(src, 1, 1);
    sctx.globalCompositeOperation = 'source-over';
  }
  const sx = hero.rect.w / src.width;
  const sy = hero.rect.h / src.height;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(scratch, hero.rect.x - sx, hero.rect.y - sy, hero.rect.w + 2 * sx, hero.rect.h + 2 * sy);
  ctx.restore();
}

/** The boss's solid pixels on the effects' grid, and where its feet are from the point blows aim at (45% / 55% of its box). */
function bossBodyOf(sprite: HTMLCanvasElement, cssW: number, cssH: number, scale: number): BossBody | null {
  const W = Math.max(1, Math.round(cssW / scale));
  const H = Math.max(1, Math.round(cssH / scale));
  const small = document.createElement('canvas');
  small.width = W;
  small.height = H;
  const ctx = small.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(sprite, 0, 0, W, H);
  const px = ctx.getImageData(0, 0, W, H).data;
  let x0 = W, x1 = -1, y0 = H, y1 = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (px[(y * W + x) * 4 + 3] >= 128) {
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  if (x1 - x0 < 8 || y1 - y0 < 8) return null;
  const w = x1 - x0 + 1;
  const h = y1 - y0 + 1;
  const rgba = ctx.getImageData(x0, y0, w, h).data;
  return { w, h, rgba, dx: x0 + Math.floor(w / 2) - W * 0.45, dy: y1 + 1 - H * 0.55 };
}

export interface BattleVfxHandle {
  begin: () => void;
  draw: (frame: VfxFrame) => void;
  clear: () => void;
  /** Shows the effects the boss's real body: its sprite canvas, drawn cssW x cssH px. */
  boss: (sprite: HTMLCanvasElement | null, cssW: number, cssH: number, scale: number) => void;
  /** Adds a full-arena ultimate overlay, painted on the next draws until it has played. */
  overlay: (kind: UltiOverlayKind, color: string, ms?: number, x?: number, y?: number) => void;
}

export type Particle =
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
      ctx.fillStyle = colors[0];
      ctx.beginPath(); ctx.arc(ox, oy, rad * 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.95;
      ctx.fillStyle = colors[2];
      ctx.beginPath(); ctx.arc(ox, oy, rad, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = colors[1];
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
      ctx.fillStyle = colors[0];
      ctx.beginPath(); ctx.arc(hx, hy, rad * 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = colors[2];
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
        ctx.fillStyle = colors[2];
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

/** Steps and draws the shared particle list (hero combos and boss attacks alike). */
function stepParticles(ctx: CanvasRenderingContext2D, s: { particles: Particle[] }, dt: number, width: number) {
  const alive: Particle[] = [];
  ctx.save();
  for (const pt of s.particles.slice(width < 640 ? -96 : -180)) {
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
  s.particles = alive;
}

const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** A pixel border that thickens toward the screen edge by a 4x4 Bayer threshold: no gradient, no blur. */
function drawDitherEdge(ctx: CanvasRenderingContext2D, w: number, h: number, cell: number, strength: number, color: string) {
  if (strength <= 0.01) return;
  const c = Math.max(2, cell);
  const cols = Math.ceil(w / c);
  const rows = Math.ceil(h / c);
  const band = 6;
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let y = 0; y < rows; y++) {
    const edgeRow = y < band || y >= rows - band;
    for (let x = 0; x < cols; x++) {
      if (!edgeRow && x === band) x = Math.max(band, cols - band);
      const d = Math.min(x, y, cols - 1 - x, rows - 1 - y);
      if (d >= band) continue;
      if (strength * (1 - d / band) * 16 > BAYER4[(y & 3) * 4 + (x & 3)]) ctx.rect(x * c, y * c, c, c);
    }
  }
  ctx.fill();
  ctx.restore();
}

function drawFlash(ctx: CanvasRenderingContext2D, s: { flash: number; flashColor: string }, dt: number, x: number, y: number, radius: number) {
  if (s.flash > 0.01) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.28, s.flash);
    ctx.fillStyle = s.flashColor;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    s.flash *= Math.pow(0.0009, dt);
  }
}

const BattleVfxCanvas = forwardRef<BattleVfxHandle, { className?: string; warriorId?: string; bossId?: BossArchetypeId; fx?: PixelFxTuning; domainCanvas?: RefObject<HTMLCanvasElement | null> }>(function BattleVfxCanvas({ warriorId, bossId, fx, domainCanvas }, ref) {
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
    accentStarted: false,
    pxScale: 3,
    pxNow: 0,
    pxCharged: false,
    companionSpawned: false,
    /** Next cue of the boss move being played. */
    bossCue: 0,
    pxStruck: false,
    /** How far the warrior's staged ultimate has played (0..1), for its screen flashes. */
    ultiU: 0,
    overlays: [] as UltiOverlay[],
    overlayCaches: {} as OverlayCaches,
    outline: null as HTMLCanvasElement | null,
    outlineAt: -Infinity,
    outlineColor: '',
    /** The hero's domain is painted on the canvas behind the fighters (see domainCanvas). */
    domainOn: false,
  });
  const backHostRef = useRef<HTMLDivElement>(null);
  const pxHostRef = useRef<HTMLDivElement>(null);
  const pxLayer = useRef<PixelFxClient | null>(null);
  const setBackUlti = (active: boolean) => {
    const el = backHostRef.current;
    if (!el?.style) return;
    const next = active ? '0.9' : '0.5';
    if (el.style.opacity !== next) el.style.opacity = next;
  };
  // The pixel effects get their own canvases (back + front) and, where supported, their own worker thread per mount.
  useEffect(() => {
    if (!pxHostRef.current) return;
    const client = createPixelFxClient(pxHostRef.current, backHostRef.current ?? undefined);
    pxLayer.current = client;
    return () => {
      client.dispose();
      if (pxLayer.current === client) pxLayer.current = null;
    };
  }, []);
  // The battle mode's effect budget (teacher-tunable): sent to the worker whenever it changes.
  useEffect(() => {
    if (fx) pxLayer.current?.tune(tuneForDevice(fx, touchFirstNow()));
  }, [fx?.budgetMs, fx?.staggerMaxMs]); // eslint-disable-line react-hooks/exhaustive-deps
  // The teacher's switch for the hero's logo, read here so every screen with a battle follows it.
  const { heroMark } = useBattleTuning();
  useEffect(() => {
    pxLayer.current?.tune({ heroMark });
  }, [heroMark]);
  // Only this match's effects are drawn ahead; a new hero or the next boss adds its own.
  useEffect(() => {
    pxLayer.current?.warm(warmListFor(warriorId, bossId));
  }, [warriorId, bossId]);
  // The evolved ultimates warm a little later, off the first-answer path (setTimeout: Safari has no requestIdleCallback).
  useEffect(() => {
    const id = setTimeout(() => pxLayer.current?.warm(warmEvolvedFor(warriorId)), 2500);
    return () => clearTimeout(id);
  }, [warriorId]);

  /** The afterimages' canvases and the outline's, at the hero sprite's own size and already backed by memory. */
  const fillPool = () => {
    const s = state.current;
    const ready = (w: number, h: number) => {
      const img = document.createElement('canvas');
      img.width = w;
      img.height = h;
      // The memory comes with the first thing drawn, not with the canvas.
      img.getContext('2d')?.clearRect(0, 0, w, h);
      return img;
    };
    while (s.pool.length + s.after.length < 10) s.pool.push(ready(256, 192));
    s.outline ??= ready(258, 194);
  };
  // Made while the first word is being read: ten new canvases on an ultimate's first frame were part of its hitch.
  useEffect(() => {
    const id = setTimeout(fillPool, 1200);
    return () => clearTimeout(id);
  }, []);

  const clear = () => {
    state.current.overlays = [];
    setBackUlti(false);
    pxLayer.current?.reset();
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const dcanvas = domainCanvas?.current;
    if (dcanvas && state.current.domainOn) dcanvas.getContext('2d')?.clearRect(0, 0, dcanvas.width, dcanvas.height);
    state.current.domainOn = false;
  };

  /**
   * Pixel layer runs after the vector pass on every exit path. It keeps flowing through hit-stop: orbs and
   * blasts that stopped and restarted on every blow read as dropped frames.
   */
  const renderPixels = (frame: VfxFrame) => {
    const s = state.current;
    const dt = s.pxNow ? Math.min(0.05, Math.max(0, (frame.nowMs - s.pxNow) / 1000)) : 1 / 60;
    s.pxNow = frame.nowMs;
    pxLayer.current?.frame(frame.width, frame.height, s.pxScale, dt, false, frame.nowMs);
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
      s.accentStarted = false;
      s.pxNow = 0;
      s.pxCharged = false;
      s.companionSpawned = false;
      s.bossCue = 0;
      s.pxStruck = false;
      s.ultiU = 0;
      s.overlays = [];
      // The backflip after the finisher leaves an afterimage every ~40 ms: allocating those canvases (and their 2d
      // contexts) on the spot, mid-flip, was a hitch on phones. They are made here, once, at the start of the exchange.
      fillPool();
      clear();
    },
    clear,
    boss(sprite, cssW, cssH, scale) {
      pxLayer.current?.boss(sprite && cssW > 0 && cssH > 0 ? bossBodyOf(sprite, cssW, cssH, scale) : null);
    },
    draw(frame) {
      try {
        drawVector(frame);
      } finally {
        renderPixels(frame);
      }
    },
    overlay(kind, color, ms, x, y) {
      const s = state.current;
      s.overlays.push({ kind, color, at: performance.now(), ms: ms ?? OVERLAY_MS[kind], x, y });
      if (s.overlays.length > 6) s.overlays.shift();
    },
  }), []);

  function drawVector(frame: VfxFrame) {
      if (killed('vec')) return;
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) return;
      const { width, height } = frame;
      if (width <= 0 || height <= 0) return;
      // One resolution for every move (pixel art): switching it for ultimates reallocated the canvas mid-battle.
      const dpr = Math.min(window.devicePixelRatio || 1, 1);
      const pw = Math.max(1, Math.round(width * dpr));
      const ph = Math.max(1, Math.round(height * dpr));
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      const s = state.current;
      // The domain is drawn on its own canvas behind the hero and the boss, so it never hides the fight. Wiped here,
      // painted again below on the frames that need it (only when it was up, so quiet frames cost nothing).
      const dcanvas = domainCanvas?.current ?? null;
      const dctx = dcanvas?.getContext('2d') ?? null;
      if (dcanvas && dctx) {
        if (dcanvas.width !== pw || dcanvas.height !== ph) {
          dcanvas.width = pw;
          dcanvas.height = ph;
        } else if (s.domainOn) {
          dctx.setTransform(1, 0, 0, 1, 0, 0);
          dctx.clearRect(0, 0, dcanvas.width, dcanvas.height);
        }
        s.domainOn = false;
        dctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      // Dim vignette paints on dctx (domainCanvas behind fighters & ulti FX); burst/ring/tint flashes stay on front ctx.
      if (s.overlays.length) {
        s.overlays = drawUltiOverlays(ctx, s.overlays, frame.nowMs, width, height, s.overlayCaches, frame.hero?.rect, dctx, () => {
          s.domainOn = true;
        });
      }
      if (frame.heroOutline && frame.hero) {
        s.outline ??= document.createElement('canvas');
        // The rim is cut anew every third frame at most: five full-sprite copies on each frame of the wind-up were too
        // much for a phone. In between it is the last cut, drawn where the hero is now.
        const recut = frame.nowMs - s.outlineAt > 45 || frame.heroOutline !== s.outlineColor;
        if (recut) {
          s.outlineAt = frame.nowMs;
          s.outlineColor = frame.heroOutline;
        }
        drawHeroOutline(ctx, s.outline, frame.hero, frame.heroOutline, recut);
      }
      const dt = s.lastNow ? Math.min(0.05, (frame.nowMs - s.lastNow) / 1000) : 1 / 60;
      s.lastNow = frame.nowMs;
      if (frame.progress >= 1) {
        setBackUlti(false);
        return;
      }

      const snap = frame.snapshot;
      const centerY = height * (frame.keyboardOpen ? 0.56 : 0.58);
      const size = Math.max(10, Math.min(width * 0.08, height * 0.25));
      if (frame.reducedMotion) {
        // One held pixel contact frame per hit instead of particles, camera flashes or speed lines.
        if (snap.hitIndex > s.lastHit) {
          s.lastHit = snap.hitIndex;
          pxLayer.current?.hit({
            x: frame.wrong ? snap.heroX * width : frame.bossCenter[0],
            y: frame.wrong ? centerY : frame.bossCenter[1],
            floorY: height * (frame.keyboardOpen ? 0.9 : 0.87),
            scale: s.pxScale,
            colors: frame.wrong ? (['#7f1d1d', '#f87171', '#fecaca'] as const) : frame.heroSkillSpec?.colors ?? (['#38bdf8', '#fbbf24', '#ffffff'] as const),
            form: 0,
            finisher: false,
            firstOfBeat: false,
            seed: s.seed + snap.hitIndex,
          }, frame.nowMs, true);
        }
        const spec = frame.heroSkillSpec;
        const finBeat = frame.timeline?.beats.at(-1);
        if (spec?.ultiId && spec.warriorId && finBeat) {
          pxLayer.current?.ultimate(spec.warriorId, ultiProgress(frame.progress, finBeat.start), {
            x: frame.bossCenter[0], y: frame.bossCenter[1], floorY: height * (frame.keyboardOpen ? 0.9 : 0.87),
            scale: s.pxScale, seed: s.seed + 7, palette: heroRamp(spec.colors, spec.warriorId), still: true, ultiForm: spec.paletteTier,
            hx: frame.hero ? frame.hero.rect.x + frame.hero.rect.w * 0.7 : undefined, hy: frame.hero ? frame.hero.rect.y + frame.hero.rect.h * 0.5 : undefined,
          }, frame.nowMs, true);
        }
        return;
      }

      if (frame.wrong && !frame.classic) {
        setBackUlti(false);
        const heroPx = snap.heroX * width;
        const heroPy = centerY + snap.heroYOffset * height;
        const [bossCx, bossCy] = frame.bossCenter;
        const floorY = height * (frame.keyboardOpen ? 0.9 : 0.87);
        const ult = frame.bossUltimate;
        const act = ult ? BOSS_ULTI_DATA[ult][frame.bossPhaseTwo ? 1 : 0] : BOSS_MOVE_DATA[frame.bossSkill];
        const at = {
          x: heroPx, y: heroPy, floorY, scale: s.pxScale, seed: s.seed,
          palette: heroRamp(act.colors), sparks: sparkRamp(act.colors), flip: true, hx: bossCx, hy: bossCy,
        };
        const view = {
          width, height, bx: bossCx, by: bossCy, hx: heroPx, hy: heroPy, floorY,
          scale: s.pxScale, main: act.colors[0], accent: act.colors[1], seed: s.seed % 997,
        };
        const hits = ult ? BOSS_ULTIMATE_HITS : bossAttackHits(frame.bossSkill);
        if (ult) drawBossStage(ctx, BOSS_ULTI_DATA[ult][frame.bossPhaseTwo ? 1 : 0].stage, frame.progress, view);
        drawTelegraph(ctx, view, frame.progress, hits[0]);
        const seconds = (frame.comboMs ?? (ult ? 2100 : 950)) / 1000;
        while (s.bossCue < act.cast.length && act.cast[s.bossCue].start <= frame.progress) {
          const index = s.bossCue++;
          const cue = act.cast[index];
          // Cut to the time left, so a short keyboard-open exchange does not end mid-effect.
          const fit = Math.max(0.2, Math.min(cue.fit ?? (ult ? 0.8 : 0.45), (1 - cue.start) * seconds + 0.12));
          pxLayer.current?.cue({ ...cue, fit }, { ...at, seed: s.seed + index * 17 }, frame.nowMs, fit);
        }
        for (let h = s.lastHit; h < snap.hitIndex; h++) {
          const last = h === hits.length - 1;
          pxLayer.current?.cue({ fx: act.hit, dy: (h % 3 - 1) * 5, dx: (h % 2) * 6 - 3 }, { ...at, seed: s.seed + h * 31 }, frame.nowMs, last ? 0.4 : 0.28);
          if (ult && last) pxLayer.current?.spawn(PFX.impactFrame, { ...at, seed: s.seed + h }, frame.nowMs);
          s.flash = Math.max(s.flash, last ? (ult ? 0.6 : 0.4) : 0.22);
          s.flashColor = last ? '#ffffff' : act.colors[1];
        }
        s.lastHit = Math.max(s.lastHit, snap.hitIndex);
        stepParticles(ctx, s, dt, width);
        if (frame.progress >= 0.48) {
          const k = (frame.progress - 0.48) / 0.52;
          drawDitherEdge(ctx, width, height, s.pxScale, 0.55 * (1 - k) * (0.75 + 0.25 * Math.sin(k * 30)), '#dc2626');
        }
        drawFlash(ctx, s, dt, heroPx, heroPy, size * 1.4);
        return;
      }

      if (frame.wrong) {
        setBackUlti(false);
        const heroPx = snap.heroX * width;
        const heroPy = centerY + snap.heroYOffset * height;
        const [bossCx, bossCy] = frame.bossCenter;
        const floorY = height * (frame.keyboardOpen ? 0.9 : 0.87);
        const bossFx = BOSS_FX[frame.bossId] ?? BOSS_FX.spectral_lich;
        const classicSkill = classicBossSkill(frame.bossSkill);
        const bossPalette = heroRamp(BOSS_MOVES[classicSkill]?.colors ?? ['#7f1d1d', '#f87171', '#fecaca']);
        const ult = Boolean(frame.bossUltimate);
        if (!s.pxCharged) {
          // The boss gathers its own power (replaces the shared vector charge).
          s.pxCharged = true;
          pxLayer.current?.spawn(bossFx.charge, { x: bossCx, y: bossCy, floorY, scale: s.pxScale, seed: s.seed, palette: bossPalette, flip: true, fit: ult ? 0.8 : 0.3 }, frame.nowMs);
        }
        const prevHit = s.lastHit;
        drawBossAttack(ctx, s, {
          progress: frame.progress,
          nowMs: frame.nowMs,
          width,
          height,
          size,
          hitIndex: snap.hitIndex,
          hx: heroPx,
          hy: heroPy,
          bx: bossCx,
          by: bossCy,
          floorY: height * (frame.keyboardOpen ? 0.9 : 0.87),
          skill: classicSkill,
          ultimate: frame.bossUltimate ?? null,
          phaseTwo: frame.bossPhaseTwo,
        });
        const total = ult ? BOSS_ULTIMATE_HITS.length : 3;
        for (let h = prevHit; h < snap.hitIndex; h++) {
          const at = { x: heroPx, y: heroPy, floorY, scale: s.pxScale, seed: s.seed + h * 31, palette: bossPalette, flip: true };
          pxLayer.current?.spawn(bossFx.hit, at, frame.nowMs);
          if (ult && h === total - 1) {
            pxLayer.current?.spawn(PFX.impactFrame, at, frame.nowMs);
            pxLayer.current?.spawn(bossFx.ulti, { ...at, palette: undefined, fit: 1 }, frame.nowMs); // native palette: real smoke, stone, fire
          }
        }
        stepParticles(ctx, s, dt, width);
        if (frame.progress >= 0.48) {
          const k = (frame.progress - 0.48) / 0.52;
          drawDitherEdge(ctx, width, height, s.pxScale, 0.55 * (1 - k) * (0.75 + 0.25 * Math.sin(k * 30)), '#dc2626');
        }
        drawFlash(ctx, s, dt, snap.heroX * width, centerY + snap.heroYOffset * height, size * 1.4);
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
      const heat = big ? 0 : frame.heat ?? 0;
      // One art pixel of the 64-px-wide hero sprite; the boss turn reuses the last measured value.
      if (hero) s.pxScale = Math.max(1, Math.round(hero.rect.w / 64));

      // Arm ultimate phases BEFORE hit()/technique() so ultiActive (budgeting, 30Hz step, single weather tile) is active on the very first blow.
      const stagedUlti = Boolean(spec?.ultiId && spec.warriorId && HERO_IDENTITY[spec.warriorId]);
      setBackUlti(stagedUlti);
      const ultiU = stagedUlti && finBeat && hero ? ultiProgress(frame.progress, finBeat.start) : 0;
      if (stagedUlti && finBeat && hero) {
        for (const phase of heroUltiAt(spec!.warriorId!, spec!.paletteTier)!.phases) {
          if (phase.shake && phase.start > s.ultiU && phase.start <= ultiU) {
            s.flash = Math.max(s.flash, Math.min(0.6, phase.shake * 0.08));
            s.flashColor = colors[2];
          }
        }
        s.ultiU = ultiU;
        pxLayer.current?.ultimate(spec!.warriorId!, ultiU, {
          x: bx, y: by, floorY: height * (frame.keyboardOpen ? 0.9 : 0.87), scale: s.pxScale,
          seed: s.seed + 7, palette: heroRamp(colors, spec!.warriorId), sparks: sparkRamp(colors), ultiForm: spec!.paletteTier,
          hx: hero.rect.x + hero.rect.w * 0.7, hy: hero.rect.y + hero.rect.h * 0.5,
        }, frame.nowMs, false);
      }

      // Revival rises from the hero's feet while the ordinary combo keeps its original timing.
      if (frame.accent === 'revive' && hero && !s.accentStarted) {
        s.accentStarted = true;
        const x = hero.rect.x + hero.rect.w / 2;
        const y = hero.rect.y + hero.rect.h;
        s.particles.push({ kind: 'pillar', x, y, w: size * 0.8, h: size * 3, life: 0, max: 0.5, color: '#fbbf24', core: '#ffffff' });
        s.particles.push({ kind: 'ring', x, y, r0: 4, r1: size * 2, squash: 0.3, life: 0, max: 0.45, color: '#fbbf24', core: '#fff7ed', width: 3 });
        for (let i = 0; i < 6; i++) s.particles.push({ kind: 'ember', x: x + (i - 2.5) * 7, y, vx: (i - 2.5) * 10, vy: -120 - i * 12, life: 0, max: 0.6, color: '#fef3c7', size: 3 });
      }
      if (frame.accent === 'parry' && snap.hitIndex === 0) {
        const r = size * (1.2 - frame.progress);
        ctx.save();
        ctx.strokeStyle = '#7dd3fc';
        ctx.globalAlpha = 0.6;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(bx, by, r, 0, Math.PI * 1.7);
        ctx.stroke();
        ctx.restore();
      }

      // 1. Finisher charge: the arena darkens (behind the fighters, see 6) and a pixel implosion gathers at the hero.
      let chargeDim = 0;
      if (inFinisher && hero) {
        const charge = hero.charge;
        const dim = (big ? 0.42 : 0.28) * Math.min(1, charge * 1.4) * (snap.heroMoveT < 0.7 ? 1 : 1 - (snap.heroMoveT - 0.7) / 0.3);
        if (dim > 0.01) {
          chargeDim = dim;
          if (!s.pxCharged) {
            s.pxCharged = true;
            pxLayer.current?.spawn(PFX.implosion, {
              x: hero.rect.x + hero.rect.w * 0.35, y: hero.rect.y + hero.rect.h * 0.55,
              floorY: height * (frame.keyboardOpen ? 0.9 : 0.87), scale: s.pxScale, seed: s.seed, palette: heroRamp(colors, frame.heroSkillSpec?.warriorId), fit: big ? 0.6 : 0.4,
              // over the hero like every blow, but without the dark sphere that swallowed both fighters
            }, frame.nowMs, { hollow: true });
          }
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
          const school = schoolOf(frame.heroSkillSpec?.warriorId);
          const entry = school && SCHOOLS[school].entry;
          if (entry) {
            pxLayer.current?.spawn(PFX[entry], {
              x: hero.rect.x + hero.rect.w * 0.5, y: hero.rect.y + hero.rect.h * 0.6,
              floorY: height * (frame.keyboardOpen ? 0.9 : 0.87), scale: s.pxScale, seed: s.seed + 3,
              palette: heroRamp(frame.heroSkillSpec?.colors ?? colors, frame.heroSkillSpec?.warriorId), fit: 0.45,
            }, frame.nowMs);
          }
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
        if (moving && frame.nowMs - s.lastAfterAt > (big ? 40 : heat >= 3 ? 30 : 38)) {
          s.lastAfterAt = frame.nowMs;
          const img = s.pool.pop() ?? document.createElement('canvas');
          // Resizing a canvas reallocates it even at the same size; pooled ones already match.
          if (img.width !== hero.canvas.width) img.width = hero.canvas.width;
          if (img.height !== hero.canvas.height) img.height = hero.canvas.height;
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
      const afterMs = big ? 320 : heat >= 3 ? 280 : 200;
      s.after = s.after.filter((a) => {
        if (frame.nowMs - a.t < afterMs) return true;
        s.pool.push(a.img);
        return false;
      });
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      for (const a of s.after) {
        // An echo shows only where the hero no longer stands: piled on the spot they washed the hero out.
        const away = hero ? Math.min(1, Math.hypot(a.x - hero.rect.x, a.y - hero.rect.y) / (hero.rect.w * 0.6)) : 1;
        ctx.globalAlpha = (big ? 0.55 : 0.42) * away * (1 - (frame.nowMs - a.t) / afterMs);
        ctx.drawImage(a.img, a.x, a.y, a.w, a.h);
      }
      ctx.restore();

      // 3b. Exclusive moves: clones, orbs, beams, cables, discs drawn while their beat plays.
      const floorY = height * (frame.keyboardOpen ? 0.9 : 0.87);
      if (hero && curBeat && snap.heroMove) {
        drawExclusiveMove(ctx, snap.heroMove, snap.heroMoveT, hero, bx, by, size, colors, frame.nowMs, floorY);
      }

      // One answer before the ultimate the weapon burns in the hero's colour through the whole exchange.
      if (hero && heat >= 4) {
        const steps = 5;
        ctx.save();
        for (let i = 0; i < steps; i++) {
          const k = 0.35 + (0.65 * i) / (steps - 1);
          const flick = rand(Math.floor(frame.nowMs / 60) * 7 + i);
          const u = s.pxScale * (i === steps - 1 ? 3 : 2);
          const gx = hero.hand[0] + (hero.tip[0] - hero.hand[0]) * k;
          const gy = hero.hand[1] + (hero.tip[1] - hero.hand[1]) * k - flick * s.pxScale * 2;
          ctx.globalAlpha = 0.4 + flick * 0.35;
          ctx.fillStyle = colors[0];
          ctx.fillRect(Math.round(gx - u), Math.round(gy - u), u * 2, u * 2);
          ctx.globalAlpha = 0.9;
          ctx.fillStyle = colors[2];
          ctx.fillRect(Math.round(gx - s.pxScale / 2), Math.round(gy - s.pxScale / 2), s.pxScale, s.pxScale);
        }
        ctx.restore();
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
          // Seconds this beat lasts, and roughly between two of its blows: effects end inside them.
          const beatSec = frame.comboMs ? ((beat.end - beat.start) * frame.comboMs) / 1000 : undefined;
          const hitSec = beatSec && beat.hits > 1 ? Math.max(0.16, (beatSec / beat.hits) * 1.6) : beatSec;
          // Impact, slash, sparks and chips come from pixelfx on the sprite pixel grid.
          pxLayer.current?.hit({
            x, y,
            floorY: height * (frame.keyboardOpen ? 0.9 : 0.87),
            scale: s.pxScale,
            colors,
            form,
            finisher: isFin,
            firstOfBeat: h === acc,
            seed: (s.seed + h * 17) | 0,
            span: hitSec,
            warriorId: spec?.warriorId,
          }, frame.nowMs);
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
          if (h === 0 && frame.accent === 'parry') {
            const hx = hero ? hero.rect.x + hero.rect.w * 0.6 : width * 0.3;
            // Broken spell pieces and the reflected energy travel toward the boss.
            s.particles.push({ kind: 'bolt', x0: hx, y0: by, x1: bx, y1: by, seed: s.seed, life: 0, max: 0.18, color: '#7dd3fc' });
            s.particles.push({ kind: 'ring', x: bx, y: by, r0: size, r1: size * 2, squash: 1, life: 0, max: 0.18, color: '#7dd3fc', core: '#fff', width: 3 });
            for (let i = 0; i < 8; i++) {
              const a = i * Math.PI / 4;
              s.particles.push({ kind: 'shard', x: bx + Math.cos(a) * size, y: by + Math.sin(a) * size, vx: Math.cos(a) * 160, vy: Math.sin(a) * 160, life: 0, max: 0.35, color: '#bae6fd', size: 3 });
            }
          }
          if (h === 0 && frame.accent === 'mastered') {
            s.particles.push({ kind: 'glyph', x: bx, y: by, r: size * 0.8, rot: Math.PI / 4, sides: 4, life: 0, max: 0.3, color: '#fbbf24' });
            for (const angle of [-0.6, 0.6]) s.particles.push({ kind: 'slash', x: bx, y: by, angle, len: size * 2, life: 0, max: 0.25, color: '#fbbf24', core: '#fff', width: 3 });
          }

          // Move signatures.
          const firstOfBeat = h === acc;
          const lastOfBeat = h === acc + beat.hits - 1;
          const groundY = height * (frame.keyboardOpen ? 0.9 : 0.87);
          const tech = getWarriorTechnique(spec?.warriorId, move, spec?.paletteTier);
          const fallback = isFin ? getWarriorKit(spec?.warriorId)?.finisherFx : tech?.fx;
          // Ultimates stage their finisher through the identity ulti phases instead; suppress full-screen transitions on normal beats/finishers.
          if (firstOfBeat && !(isFin && spec?.isUlti)) pxLayer.current?.technique(spec?.warriorId, move, fallback, {
            x, y, floorY: groundY, scale: s.pxScale, seed: s.seed + h, palette: heroRamp(colors, spec?.warriorId), sparks: sparkRamp(colors),
            hx: hero ? hero.rect.x + hero.rect.w * 0.7 : undefined, hy: hero ? hero.rect.y + hero.rect.h * 0.5 : undefined,
            suppressTransitions: true, ultiForm: spec?.paletteTier,
          }, frame.nowMs, isFin, beatSec);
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

      // Ambient embers around a form 3+ hero (suppressed during ultimates so they do not add particles on opening blows).
      if (hero && form >= 3 && !spec?.isUlti && rand(frame.nowMs) < 0.55) {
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

      // 6. Warrior ultimate: its identity phases run across the whole exchange (charge and backdrop during the
      // combo, the payload on the finisher), each phase landing with a flash.
      if (form === 4 && hero && !s.companionSpawned && spec?.warriorId && (spec.isUlti || inFinisher || snap.hitIndex > 0)) {
        const bp = HERO_WEAPON_FORGE[spec.warriorId];
        if (bp?.form4Companion) {
          s.companionSpawned = true;
          pxLayer.current?.cue(
            {
              fx: bp.form4Companion,
              at: 'hero',
              dx: -12,
              dy: -16,
              layer: 'back',
              palette: 'hero',
              fit: spec.isUlti ? 1.8 : 0.9,
            },
            {
              x: bx,
              y: by,
              floorY: height * (frame.keyboardOpen ? 0.9 : 0.87),
              scale: s.pxScale,
              seed: s.seed + 13,
              palette: heroRamp(colors, spec.warriorId),
              hx: hero.rect.x + hero.rect.w * 0.5,
              hy: hero.rect.y + hero.rect.h * 0.5,
            },
            frame.nowMs,
            spec.isUlti ? 1.8 : 0.9,
          );
        }
      }
      if (stagedUlti && finBeat && hero) {
        const stageView = {
          width, height, bx, by,
          floorY: height * (frame.keyboardOpen ? 0.9 : 0.87),
          hx: hero.rect.x + hero.rect.w * 0.5,
          scale: s.pxScale,
          dark: HERO_PALETTE[spec!.warriorId!]?.[0] ?? colors[0],
          main: colors[0],
          seed: s.seed,
        };
        // Both the hero's domain motif and the ultimate's stage veil/pillars/cracks sit on domainCanvas (the backmost
        // layer above the backdrop), keeping the hero, boss, and all ulti effects completely unobstructed.
        const school = schoolOf(spec!.warriorId);
        if (school) {
          drawDomain(dctx ?? ctx, SCHOOL_MOTIF[school], ultiU, stageView);
          if (dctx) s.domainOn = true;
        }
        drawUltiStage(dctx ?? ctx, heroUltiAt(spec!.warriorId!, spec!.paletteTier)!.staging, ultiU, stageView);
        if (dctx) s.domainOn = true;
      }

      if (chargeDim > 0) {
        const under = dctx ?? ctx;
        under.globalAlpha = 1;
        under.fillStyle = `rgba(5, 6, 12, ${chargeDim.toFixed(3)})`;
        under.fillRect(0, 0, width, height);
        if (dctx) s.domainOn = true;
      }

      // Finisher signature (the skill's own look) for warriors without a staged ultimate.
      if (finBeat && frame.progress >= finBeat.start && hero) {
        const f = (frame.progress - finBeat.start) / (1 - finBeat.start);
        if (f >= 0.3 && !s.pxStruck) {
          s.pxStruck = true;
          const at = { x: bx, y: by, floorY: height * (frame.keyboardOpen ? 0.9 : 0.87), scale: s.pxScale, seed: s.seed + 7 };
          const cut = SKILL_SLASH[frame.heroSkill];
          if (!spec?.ultiId && !(spec?.warriorId && HERO_IDENTITY[spec.warriorId])) {
            if (cut) pxLayer.current?.spawn(cut, { ...at, palette: heroRamp(colors, spec?.warriorId), dx: cut === PFX.spinSlash ? 0 : -48 }, frame.nowMs);
            const element = elementOf(getWarriorKit(spec?.warriorId)?.finisherFx);
            pxLayer.current?.spawn(SKILL_BURST[element], { ...at, fit: 0.9 }, frame.nowMs);
          }
        }
        if (f >= 0.3) {
          const local = 0.28 + 0.72 * Math.min(1, (f - 0.3) / 0.7);
          const heroCx = hero.rect.x + hero.rect.w * 0.5;
          const heroCy = hero.rect.y + hero.rect.h * 0.6;
          if (!stagedUlti) {
            renderHeroSkill(ctx, frame.heroSkill, local, heroCx, bx, by, size, frame.isStageClear, spec, heroCy);
            if (spec?.ultiId) renderUlti(ctx, spec.ultiId, local, bx, by, size, spec.colors, width, height);
          }
        }
      }

      // 7. Particle update + draw.
      stepParticles(ctx, s, dt, width);

      // 8. Screen flash.
      drawFlash(ctx, s, dt, bx, by, size * 1.4);
  }

  useEffect(() => clear, []);

  return (
    <>
      <div
        ref={backHostRef}
        aria-hidden="true"
        style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', zIndex: 2, opacity: 0.5 }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 4 }}
      />
      <div
        ref={pxHostRef}
        aria-hidden="true"
        style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', zIndex: 4 }}
      />
    </>
  );
});

export default BattleVfxCanvas;
