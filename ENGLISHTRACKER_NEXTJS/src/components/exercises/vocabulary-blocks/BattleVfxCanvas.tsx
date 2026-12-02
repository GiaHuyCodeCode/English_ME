'use client';

import { useEffect, useRef } from 'react';
import type { VocabularyScenePhase } from './VocabularyScene';
import {
  computeCombatSnapshot,
  HERO_SKILL_MOTION,
  isRangedBossSkill,
  MELEE_DURATION_KEYBOARD_MS,
  MELEE_DURATION_NORMAL_MS,
  MELEE_DURATION_ULTIMATE_MS,
  type BossSkillId,
  type HeroSkillId,
  type HeroSkillSpec,
  type UltiId,
} from './combat-engine';

interface BattleVfxCanvasProps {
  phase: VocabularyScenePhase;
  eventKey: string;
  combo: boolean;
  keyboardOpen: boolean;
  reducedMotion: boolean;
  arenaSize: { width: number; height: number };
  heroSkill?: HeroSkillId;
  heroSkillSpec?: HeroSkillSpec;
  bossSkill?: BossSkillId;
  isStageClear?: boolean;
}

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
  colors: readonly [string, string, string]
) {
  const [c1, c2, c3] = colors;
  const fade = t < 0.8 ? 1 : Math.max(0, 1 - (t - 0.8) / 0.2);
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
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
        : skill === 'magmaClaw' || skill === 'infernoManeRoar' || skill === 'volcanicEruption'
          ? '#f97316'
          : '#ef4444';
    crispFillCircle(ctx, bossX - size * 0.15, cy, size * (0.12 + t * 0.25), chargeColor, '#ffffff', t);
    return;
  }

  const strikeT = Math.min(1, Math.max(0, (progress - 0.28) / 0.28));
  const fade = progress >= 0.48 ? Math.max(0, 1 - (progress - 0.48) / 0.52) : 1;

  switch (skill) {
    case 'soulReap': {
      crispStroke(ctx, '#0284c7', '#a5f3fc', size * 0.42, size * 0.15, () => {
        ctx.beginPath();
        ctx.arc(heroX + size * 0.18, cy, size * 0.88, Math.PI * 0.55, Math.PI * 1.45);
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
      drawPixelSparks(ctx, heroX, cy, 12, size * (0.35 + strikeT * 0.8), '#dc2626', '#fde047', fade);
      break;
    }
  }
}

export default function BattleVfxCanvas({
  phase,
  eventKey,
  combo,
  keyboardOpen,
  reducedMotion,
  arenaSize,
  heroSkill,
  heroSkillSpec,
  bossSkill,
  isStageClear = false,
}: BattleVfxCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sizeRef = useRef(arenaSize);
  sizeRef.current = arenaSize;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const clear = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
    clear();

    if (reducedMotion || !['first-correct', 'corrected', 'wrong'].includes(phase)) return;

    const wrong = phase === 'wrong';
    const resolvedHeroSkill: HeroSkillId = heroSkill ?? (combo ? 'cyberThrust' : 'slash');
    const resolvedBossSkill: BossSkillId = bossSkill ?? 'soulReap';
    const rangedBoss = wrong && isRangedBossSkill(resolvedBossSkill);
    const duration = isStageClear
      ? MELEE_DURATION_ULTIMATE_MS
      : keyboardOpen
        ? MELEE_DURATION_KEYBOARD_MS
        : MELEE_DURATION_NORMAL_MS;

    let started = performance.now();
    let frame = 0;
    const ultiActive = Boolean(heroSkillSpec?.isUlti || isStageClear) && !wrong;
    const skip = (e: Event) => {
      if (e instanceof KeyboardEvent && e.key !== 'Enter' && e.key !== ' ') return;
      if (e.type === 'pointerdown') e.preventDefault(); // keep iOS input focus
      started = -Infinity; // next frame reads progress = 1 and clears
    };
    if (ultiActive) {
      window.addEventListener('pointerdown', skip);
      window.addEventListener('keydown', skip);
    }

    const draw = (now: number) => {
      const progress = Math.min(1, (now - started) / duration);
      const width = sizeRef.current.width > 0 ? sizeRef.current.width : canvas.clientWidth;
      const height = sizeRef.current.height > 0 ? sizeRef.current.height : canvas.clientHeight;
      if (width <= 0 || height <= 0) {
        if (progress < 1) frame = requestAnimationFrame(draw);
        return;
      }

      const dpr = window.devicePixelRatio || 1;
      const pixelWidth = Math.max(1, Math.round(width * dpr));
      const pixelHeight = Math.max(1, Math.round(height * dpr));
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (progress >= 1) return;

      const snapshot = computeCombatSnapshot({
        progress,
        attacker: wrong ? 'boss' : 'hero',
        isStageClear: Boolean(isStageClear),
        isRangedBossSkill: rangedBoss,
        keyboardOpen,
        reducedMotion,
        heroMotion: HERO_SKILL_MOTION[resolvedHeroSkill],
        counter: combo,
        isUlti: ultiActive,
      });

      const heroPx = snapshot.heroX * width;
      const bossPx = snapshot.bossX * width;
      const centerY = height * (keyboardOpen ? 0.56 : 0.58);
      const heroCy = centerY + snapshot.heroYOffset * height;
      const size = Math.max(10, Math.min(width * 0.08, height * 0.25));

      if (wrong) {
        renderBossSkill(ctx, resolvedBossSkill, progress, heroPx, bossPx, centerY, size);
        if (progress >= 0.48) {
          // Red damage vignette pulsing in from the edges while the hero takes the hit
          const k = (progress - 0.48) / 0.52;
          const glow = ctx.createRadialGradient(width / 2, height / 2, Math.min(width, height) * 0.25, width / 2, height / 2, Math.max(width, height) * 0.7);
          glow.addColorStop(0, 'rgba(220, 38, 38, 0)');
          glow.addColorStop(1, `rgba(220, 38, 38, ${(0.55 * (1 - k) * (0.75 + 0.25 * Math.sin(k * 30))).toFixed(3)})`);
          ctx.fillStyle = glow;
          ctx.fillRect(0, 0, width, height);
        }
      } else {
        renderHeroSkill(
          ctx,
          resolvedHeroSkill,
          progress,
          heroPx,
          bossPx,
          centerY,
          size,
          Boolean(isStageClear),
          heroSkillSpec,
          heroCy
        );
        if (heroSkillSpec?.ultiId && progress >= 0.28) {
          // dpr-scaled canvas: ulti helpers read canvas.width, so draw in CSS px via full-size bounds
          renderUlti(ctx, heroSkillSpec.ultiId, (progress - 0.28) / 0.72, bossPx, centerY, size, heroSkillSpec.colors);
        }
      }

      frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointerdown', skip);
      window.removeEventListener('keydown', skip);
      clear();
    };
  }, [phase, eventKey, combo, keyboardOpen, reducedMotion, heroSkill, heroSkillSpec, bossSkill, isStageClear]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 4 }}
    />
  );
}
