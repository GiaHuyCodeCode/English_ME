'use client';

import { useEffect, useRef } from 'react';
import type { WarriorArchetypeId } from '@/components/exercises/vocabulary-blocks/combat-engine';
import { drawForgedWeapon, HERO_WEAPON_FORGE } from '@/lib/weapon-forge';

interface Props {
  heroId: string;
  accentHue?: string;
  className?: string;
}

const CANVAS_W = 64;
const CANVAS_H = 48;

function drawFistFallback(ctx: CanvasRenderingContext2D, hue: string): void {
  const ox = Math.floor((CANVAS_W - 12) / 2);
  const oy = Math.floor((CANVAS_H - 12) / 2);
  ctx.fillStyle = '#0b0d18';
  ctx.fillRect(ox + 1, oy + 1, 10, 10);
  ctx.fillRect(ox, oy + 3, 12, 6);
  ctx.fillStyle = hue;
  ctx.fillRect(ox + 2, oy + 2, 8, 8);
  ctx.fillRect(ox + 1, oy + 4, 10, 4);
  // Knuckle highlights + thumb separation
  ctx.fillStyle = '#f8f1e5';
  ctx.fillRect(ox + 2, oy + 2, 2, 2);
  ctx.fillRect(ox + 5, oy + 2, 2, 2);
  ctx.fillRect(ox + 8, oy + 2, 2, 2);
  ctx.fillStyle = '#0b0d18';
  ctx.fillRect(ox + 4, oy + 2, 1, 3);
  ctx.fillRect(ox + 7, oy + 2, 1, 3);
  ctx.fillRect(ox + 2, oy + 6, 6, 1);
}

/**
 * Renders the hero's forged weapon (or martial-arts fist fallback) onto a 64x48 integer-pixel canvas,
 * cropped and centered around its non-transparent pixels.
 */
export function WeaponForgeCanvas({ heroId, accentHue = '#f1c583', className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    const warriorId = heroId as WarriorArchetypeId;
    if (!HERO_WEAPON_FORGE[warriorId]) {
      drawFistFallback(ctx, accentHue);
      return;
    }

    const tmp = document.createElement('canvas');
    tmp.width = CANVAS_W;
    tmp.height = CANVAS_H;
    const tctx = tmp.getContext('2d');
    if (!tctx) {
      drawFistFallback(ctx, accentHue);
      return;
    }
    tctx.imageSmoothingEnabled = false;

    drawForgedWeapon(tctx, {
      warriorId,
      hand: [34, 28],
      backHand: [22, 28],
      angle: -0.55,
      angle2: -2.4,
      ext: 1.0,
      form: 2,
      frame: 0,
      time: 0,
      pose: 'attack',
      move: null,
      legs: 'kickHigh',
      rx: 28,
      ry: 32,
      headX: 28,
      headY: 18,
      backView: false,
      fistScale: 1.4,
      charge: 0.4,
      jab: false,
    });

    const data = tctx.getImageData(0, 0, CANVAS_W, CANVAS_H).data;
    let minX = CANVAS_W;
    let minY = CANVAS_H;
    let maxX = -1;
    let maxY = -1;

    for (let y = 0; y < CANVAS_H; y++) {
      for (let x = 0; x < CANVAS_W; x++) {
        if (data[(y * CANVAS_W + x) * 4 + 3] > 16) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (maxX < minX || maxY < minY) {
      drawFistFallback(ctx, accentHue);
      return;
    }

    const bw = maxX - minX + 1;
    const bh = maxY - minY + 1;
    const dx = Math.round((CANVAS_W - bw) / 2);
    const dy = Math.round((CANVAS_H - bh) / 2);
    ctx.drawImage(tmp, minX, minY, bw, bh, dx, dy, bw, bh);
  }, [heroId, accentHue]);

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_W}
      height={CANVAS_H}
      className={className}
      aria-hidden="true"
      style={{ imageRendering: 'pixelated' }}
    />
  );
}
