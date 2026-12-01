'use client';

import { useEffect, useRef } from 'react';
import type { VocabularyScenePhase } from './VocabularyScene';
import {
  computeCombatSnapshot,
  isRangedBossSkill,
  MELEE_DURATION_KEYBOARD_MS,
  MELEE_DURATION_NORMAL_MS,
  MELEE_DURATION_ULTIMATE_MS,
  type BossSkillId,
  type HeroSkillId,
} from './combat-engine';

interface BattleVfxCanvasProps {
  phase: VocabularyScenePhase;
  eventKey: string;
  combo: boolean;
  keyboardOpen: boolean;
  reducedMotion: boolean;
  arenaSize: { width: number; height: number };
  heroSkill?: HeroSkillId;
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
  ctx.globalAlpha = alpha * 0.28;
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
  ctx.globalAlpha = alpha * 0.28;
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
    ctx.globalAlpha = alpha * 0.28;
    ctx.fillStyle = outerColor;
    ctx.fillRect(px - 2, py - 2, 6, 6);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = coreColor;
    ctx.fillRect(px - 1, py - 1, 3, 3);
  }
  ctx.restore();
}

function renderHeroSkill(
  ctx: CanvasRenderingContext2D,
  skill: HeroSkillId,
  progress: number,
  heroX: number,
  bossX: number,
  cy: number,
  size: number,
  isStageClear: boolean
) {
  // Approach wind trails
  if (progress < 0.28) {
    const t = progress / 0.28;
    const trailColor =
      skill === 'dragonTail' || skill === 'dragonImpact'
        ? '#c084fc'
        : skill === 'cosmicNova' || skill === 'xCrossFinish'
          ? '#fde047'
          : '#38bdf8';
    crispStroke(
      ctx,
      trailColor,
      '#ffffff',
      4,
      1.5,
      () => {
        ctx.beginPath();
        ctx.moveTo(heroX - size * (0.7 + t * 0.5), cy - size * 0.22);
        ctx.lineTo(heroX - size * 0.1, cy - size * 0.22);
        ctx.moveTo(heroX - size * (0.9 + t * 0.4), cy + size * 0.14);
        ctx.lineTo(heroX - size * 0.15, cy + size * 0.14);
      },
      Math.sin(t * Math.PI)
    );
    return;
  }

  const strikeT = Math.min(1, Math.max(0, (progress - 0.28) / 0.28));
  const fade = progress >= 0.48 ? Math.max(0, 1 - (progress - 0.48) / 0.52) : 1;

  switch (skill) {
    case 'slash': {
      crispStroke(
        ctx,
        '#38bdf8',
        '#ffffff',
        size * 0.34,
        size * 0.12,
        () => {
          ctx.beginPath();
          ctx.moveTo(bossX - size * 0.75, cy + size * 0.65);
          ctx.quadraticCurveTo(bossX - size * 0.05, cy - size * 0.15, bossX + size * 0.75, cy - size * 0.75);
        },
        fade
      );
      crispStroke(
        ctx,
        '#fbbf24',
        '#fef9c3',
        size * 0.22,
        size * 0.08,
        () => {
          ctx.beginPath();
          ctx.moveTo(bossX - size * 0.55, cy + size * 0.85);
          ctx.quadraticCurveTo(bossX + size * 0.1, cy + size * 0.1, bossX + size * 0.8, cy - size * 0.45);
        },
        fade * 0.85
      );
      break;
    }

    case 'palmStrike': {
      const coneR = size * (0.25 + strikeT * 0.95);
      crispStroke(
        ctx,
        '#f59e0b',
        '#fef08a',
        size * 0.28,
        size * 0.1,
        () => {
          ctx.beginPath();
          ctx.arc(bossX, cy, coneR, -Math.PI * 0.42, Math.PI * 0.42);
        },
        fade
      );
      crispFillCircle(ctx, bossX - size * 0.15, cy, size * (0.24 * (1 - strikeT * 0.4)), '#fbbf24', '#ffffff', fade);
      drawPixelSparks(ctx, bossX, cy, 6, size * (0.3 + strikeT * 0.7), '#f59e0b', '#fef08a', fade, 0.3);
      break;
    }

    case 'cyberThrust': {
      const tipX = heroX + (bossX - heroX + size * 0.45) * Math.min(1, strikeT * 1.4);
      crispStroke(
        ctx,
        '#06b6d4',
        '#e0f2fe',
        size * 0.42,
        size * 0.14,
        () => {
          ctx.beginPath();
          ctx.moveTo(heroX - size * 0.15, cy);
          ctx.lineTo(tipX, cy);
        },
        fade
      );
      crispStroke(
        ctx,
        '#22d3ee',
        '#ffffff',
        size * 0.18,
        size * 0.07,
        () => {
          ctx.beginPath();
          ctx.moveTo(bossX - size * 0.35, cy - size * 0.42);
          ctx.lineTo(bossX + size * 0.05, cy);
          ctx.lineTo(bossX - size * 0.35, cy + size * 0.42);
        },
        fade
      );
      break;
    }

    case 'gearGatling': {
      for (let i = 0; i < 4; i += 1) {
        const localT = Math.min(1, Math.max(0, strikeT * 1.5 - i * 0.18));
        if (localT <= 0) continue;
        const bx = heroX + (bossX - heroX) * localT;
        const by = cy + (i % 2 === 0 ? -1 : 1) * size * (0.14 + (i % 3) * 0.1);
        crispStroke(
          ctx,
          '#38bdf8',
          '#ffffff',
          size * 0.22,
          size * 0.08,
          () => {
            ctx.beginPath();
            ctx.moveTo(bx - size * 0.35, by);
            ctx.lineTo(bx + size * 0.12, by);
          },
          fade
        );
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(Math.round(bx - 2), Math.round(by - 2), 5, 5);
        ctx.restore();
      }
      drawPixelSparks(ctx, bossX, cy, 8, size * (0.25 + strikeT * 0.65), '#22d3ee', '#f8fafc', fade, strikeT * 2);
      break;
    }

    case 'dragonTail': {
      crispStroke(
        ctx,
        '#a855f7',
        '#fde047',
        size * 0.44,
        size * 0.15,
        () => {
          ctx.beginPath();
          ctx.moveTo(heroX - size * 0.2, cy + size * 0.55);
          ctx.bezierCurveTo(
            bossX - size * 0.6,
            cy - size * 0.9,
            bossX + size * 0.2,
            cy + size * 0.85,
            bossX + size * 0.75,
            cy - size * 0.5
          );
        },
        fade
      );
      drawPixelSparks(ctx, bossX, cy, 8, size * (0.35 + strikeT * 0.75), '#a855f7', '#facc15', fade, 0.5);
      break;
    }

    case 'dragonImpact': {
      const dropY = cy - size * 1.15 * (1 - Math.min(1, strikeT * 1.25));
      crispStroke(
        ctx,
        '#9333ea',
        '#fef08a',
        size * 0.5,
        size * 0.18,
        () => {
          ctx.beginPath();
          ctx.moveTo(bossX, dropY - size * 0.75);
          ctx.lineTo(bossX, cy + size * 0.55);
        },
        fade
      );
      crispStroke(
        ctx,
        '#a855f7',
        '#facc15',
        size * 0.3,
        size * 0.1,
        () => {
          ctx.beginPath();
          ctx.ellipse(bossX, cy + size * 0.42, size * (0.3 + strikeT * 0.95), size * 0.24, 0, 0, Math.PI * 2);
        },
        fade
      );
      drawPixelSparks(ctx, bossX, cy + size * 0.25, 10, size * (0.35 + strikeT * 0.85), '#9333ea', '#fde047', fade);
      break;
    }

    case 'cosmicNova': {
      const r = size * (0.2 + strikeT * 1.05);
      crispStroke(
        ctx,
        '#c084fc',
        '#38bdf8',
        size * 0.28,
        size * 0.1,
        () => {
          ctx.beginPath();
          ctx.arc(bossX, cy, r, 0, Math.PI * 2);
        },
        fade
      );
      crispStroke(
        ctx,
        '#a855f7',
        '#ffffff',
        size * 0.24,
        size * 0.08,
        () => {
          ctx.beginPath();
          for (let i = 0; i < 8; i += 1) {
            const ang = (i * Math.PI) / 4 + strikeT * 0.3;
            ctx.moveTo(bossX + Math.cos(ang) * size * 0.15, cy + Math.sin(ang) * size * 0.15);
            ctx.lineTo(bossX + Math.cos(ang) * r * 1.18, cy + Math.sin(ang) * r * 1.18);
          }
        },
        fade
      );
      crispFillCircle(ctx, bossX, cy, size * 0.24, '#c084fc', '#ffffff', fade);
      drawPixelSparks(ctx, bossX, cy, 12, r * 1.05, '#38bdf8', '#fde047', fade, strikeT);
      break;
    }

    case 'xCrossFinish': {
      const span = size * (isStageClear ? 1.15 : 0.95);
      crispStroke(
        ctx,
        '#a855f7',
        '#ffffff',
        size * 0.42,
        size * 0.16,
        () => {
          ctx.beginPath();
          ctx.moveTo(bossX - span, cy - span * 0.82);
          ctx.lineTo(bossX + span, cy + span * 0.82);
          ctx.moveTo(bossX - span, cy + span * 0.82);
          ctx.lineTo(bossX + span, cy - span * 0.82);
        },
        fade
      );
      crispStroke(
        ctx,
        '#facc15',
        '#fef9c3',
        size * 0.24,
        size * 0.08,
        () => {
          ctx.beginPath();
          ctx.arc(bossX, cy, span * (0.3 + strikeT * 0.72), 0, Math.PI * 2);
        },
        fade
      );
      drawPixelSparks(ctx, bossX, cy, 12, span * (0.4 + strikeT * 0.75), '#facc15', '#ffffff', fade, 0.4);
      break;
    }
  }

  if (progress >= 0.48) {
    const impact = (progress - 0.48) / 0.52;
    const burstColor = isStageClear ? '#fde047' : '#38bdf8';
    drawPixelSparks(ctx, bossX, cy, isStageClear ? 10 : 6, size * (0.35 + impact * 0.95), burstColor, '#ffffff', 1 - impact, impact);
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
      skill === 'vineWhip' || skill === 'mossSmash'
        ? '#86efac'
        : skill === 'thunderDash' || skill === 'voltLance' || skill === 'empShock'
          ? '#fde047'
          : skill === 'frostBash' || skill === 'iceSpike' || skill === 'gorgonGlare'
            ? '#67e8f9'
            : '#fb7185';
    crispFillCircle(ctx, bossX - size * 0.15, cy, size * (0.1 + t * 0.22), chargeColor, '#ffffff', t);
    return;
  }

  const strikeT = Math.min(1, Math.max(0, (progress - 0.28) / 0.28));
  const fade = progress >= 0.48 ? Math.max(0, 1 - (progress - 0.48) / 0.52) : 1;

  switch (skill) {
    case 'vineWhip': {
      crispStroke(
        ctx,
        '#22c55e',
        '#d9f99d',
        size * 0.34,
        size * 0.12,
        () => {
          ctx.beginPath();
          ctx.moveTo(bossX, cy);
          ctx.bezierCurveTo(
            (bossX + heroX) * 0.5,
            cy - size * 0.75,
            (bossX + heroX) * 0.5,
            cy + size * 0.75,
            heroX - size * 0.3,
            cy + size * 0.1
          );
        },
        fade
      );
      drawPixelSparks(ctx, heroX, cy, 6, size * (0.25 + strikeT * 0.65), '#4ade80', '#ecfccb', fade);
      break;
    }

    case 'mossSmash': {
      crispStroke(
        ctx,
        '#4ade80',
        '#ecfccb',
        size * 0.38,
        size * 0.14,
        () => {
          ctx.beginPath();
          ctx.ellipse(heroX, cy + size * 0.4, size * (0.3 + strikeT * 0.85), size * 0.26, 0, 0, Math.PI * 2);
        },
        fade
      );
      drawPixelSparks(ctx, heroX, cy + size * 0.15, 8, size * (0.25 + strikeT * 0.75), '#86efac', '#ffffff', fade);
      break;
    }

    case 'thunderDash': {
      crispStroke(
        ctx,
        '#eab308',
        '#ffffff',
        size * 0.34,
        size * 0.12,
        () => {
          ctx.beginPath();
          ctx.moveTo(bossX, cy - size * 0.3);
          ctx.lineTo((bossX + heroX) * 0.55, cy + size * 0.22);
          ctx.lineTo((bossX + heroX) * 0.35, cy - size * 0.25);
          ctx.lineTo(heroX, cy + size * 0.15);
        },
        fade
      );
      drawPixelSparks(ctx, heroX, cy, 8, size * (0.25 + strikeT * 0.75), '#facc15', '#ffffff', fade, 0.2);
      break;
    }

    case 'voltLance': {
      const boltX = bossX + (heroX - bossX) * Math.min(1, strikeT * 1.35);
      crispStroke(
        ctx,
        '#facc15',
        '#ffffff',
        size * 0.38,
        size * 0.14,
        () => {
          ctx.beginPath();
          ctx.moveTo(bossX, cy);
          ctx.lineTo(boltX, cy);
        },
        fade
      );
      crispFillCircle(ctx, boltX, cy, size * 0.18, '#c084fc', '#fef08a', fade);
      drawPixelSparks(ctx, heroX, cy, 8, size * (0.25 + strikeT * 0.65), '#fde047', '#ffffff', fade);
      break;
    }

    case 'empShock': {
      for (let i = 0; i < 2; i += 1) {
        const r = size * (0.22 + strikeT * (0.55 + i * 0.38));
        crispStroke(
          ctx,
          '#c084fc',
          '#fef08a',
          size * 0.24,
          size * 0.08,
          () => {
            ctx.beginPath();
            ctx.arc(heroX, cy, r, 0, Math.PI * 2);
          },
          fade * (1 - i * 0.25)
        );
      }
      drawPixelSparks(ctx, heroX, cy, 8, size * (0.35 + strikeT * 0.7), '#eab308', '#ffffff', fade);
      break;
    }

    case 'frostBash': {
      crispStroke(
        ctx,
        '#0ea5e9',
        '#e0f2fe',
        size * 0.4,
        size * 0.14,
        () => {
          ctx.beginPath();
          ctx.moveTo(heroX + size * 0.55, cy - size * 0.65);
          ctx.lineTo(heroX - size * 0.45, cy + size * 0.45);
          ctx.moveTo(heroX - size * 0.45, cy - size * 0.35);
          ctx.lineTo(heroX + size * 0.45, cy + size * 0.55);
        },
        fade
      );
      drawPixelSparks(ctx, heroX, cy, 8, size * (0.25 + strikeT * 0.7), '#38bdf8', '#ffffff', fade);
      break;
    }

    case 'iceSpike': {
      for (const offset of [-0.45, 0, 0.45]) {
        const sx = heroX + offset * size;
        const tipY = cy - size * (0.68 - Math.abs(offset) * 0.35) * Math.min(1, strikeT * 1.3);
        crispStroke(
          ctx,
          '#06b6d4',
          '#ffffff',
          size * 0.28,
          size * 0.1,
          () => {
            ctx.beginPath();
            ctx.moveTo(sx - size * 0.16, cy + size * 0.5);
            ctx.lineTo(sx, tipY);
            ctx.lineTo(sx + size * 0.16, cy + size * 0.5);
          },
          fade
        );
      }
      break;
    }

    case 'gorgonGlare': {
      const rayX = bossX + (heroX - bossX) * Math.min(1, strikeT * 1.4);
      crispStroke(
        ctx,
        '#22d3ee',
        '#ffffff',
        size * 0.28,
        size * 0.09,
        () => {
          ctx.beginPath();
          ctx.moveTo(bossX, cy - size * 0.18);
          ctx.lineTo(rayX, cy - size * 0.08);
          ctx.moveTo(bossX, cy + size * 0.05);
          ctx.lineTo(rayX, cy + size * 0.12);
        },
        fade
      );
      crispStroke(
        ctx,
        '#67e8f9',
        '#e0f2fe',
        size * 0.2,
        size * 0.07,
        () => {
          ctx.beginPath();
          ctx.arc(heroX, cy, size * (0.35 + strikeT * 0.4), 0, Math.PI * 2);
        },
        fade
      );
      break;
    }

    case 'ruinCleave': {
      crispStroke(
        ctx,
        '#e11d48',
        '#ffe4e6',
        size * 0.42,
        size * 0.15,
        () => {
          ctx.beginPath();
          ctx.moveTo(heroX + size * 0.72, cy - size * 0.72);
          ctx.quadraticCurveTo(heroX, cy, heroX - size * 0.68, cy + size * 0.7);
        },
        fade
      );
      drawPixelSparks(ctx, heroX, cy, 8, size * (0.3 + strikeT * 0.75), '#fb7185', '#ffffff', fade);
      break;
    }

    case 'abyssalGaze': {
      const rayX = bossX + (heroX - bossX) * Math.min(1, strikeT * 1.35);
      crispStroke(
        ctx,
        '#be123c',
        '#fecdd3',
        size * 0.44,
        size * 0.16,
        () => {
          ctx.beginPath();
          ctx.moveTo(bossX, cy - size * 0.12);
          ctx.lineTo(rayX, cy);
        },
        fade
      );
      crispFillCircle(ctx, heroX, cy, size * 0.22, '#f43f5e', '#fff1f2', fade);
      drawPixelSparks(ctx, heroX, cy, 10, size * (0.3 + strikeT * 0.75), '#e11d48', '#fecdd3', fade);
      break;
    }

    case 'voidMeteor': {
      const mT = Math.min(1, strikeT * 1.3);
      const mx = bossX * (1 - mT) + heroX * mT;
      const my = (cy - size * 1.2) * (1 - mT) + cy * mT;
      crispStroke(
        ctx,
        '#e11d48',
        '#fde047',
        size * 0.46,
        size * 0.16,
        () => {
          ctx.beginPath();
          ctx.moveTo(mx + size * 0.45, my - size * 0.55);
          ctx.lineTo(mx, my);
        },
        fade
      );
      crispFillCircle(ctx, mx, my, size * 0.28, '#be123c', '#fef08a', fade);
      if (progress >= 0.45) {
        drawPixelSparks(ctx, heroX, cy, 10, size * (0.3 + (progress - 0.45) * 1.3), '#fb7185', '#fde047', fade);
      }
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
    const resolvedBossSkill: BossSkillId = bossSkill ?? 'vineWhip';
    const rangedBoss = wrong && isRangedBossSkill(resolvedBossSkill);
    const duration = isStageClear
      ? MELEE_DURATION_ULTIMATE_MS
      : keyboardOpen
        ? MELEE_DURATION_KEYBOARD_MS
        : MELEE_DURATION_NORMAL_MS;

    const started = performance.now();
    let frame = 0;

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
      });

      const heroPx = snapshot.heroX * width;
      const bossPx = snapshot.bossX * width;
      const centerY = height * (keyboardOpen ? 0.56 : 0.58);
      const size = Math.max(10, Math.min(width * 0.08, height * 0.25));

      if (wrong) {
        renderBossSkill(ctx, resolvedBossSkill, progress, heroPx, bossPx, centerY, size);
      } else {
        renderHeroSkill(ctx, resolvedHeroSkill, progress, heroPx, bossPx, centerY, size, Boolean(isStageClear));
      }

      frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      clear();
    };
  }, [phase, eventKey, combo, keyboardOpen, reducedMotion, heroSkill, bossSkill, isStageClear]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 4 }}
    />
  );
}
