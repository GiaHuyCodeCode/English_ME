'use client';

import { useEffect, useRef, type MutableRefObject } from 'react';
import {
  drawChibiSprite,
  drawHeroCombatSprite,
  HeroCombatForm,
  HeroCombatPose,
  SpriteDirection,
} from '@/lib/pixel-sprites';
import type { WarriorArchetypeId } from '@/components/exercises/vocabulary-blocks/combat-engine';
import { cn } from '@/lib/utils';

interface PixelCharacterProps {
  studentName?: string | null;
  direction?: SpriteDirection;
  step?: number;
  typing?: boolean;
  holdingItem?: boolean;
  scale?: number;
  className?: string;
  label?: string;
}

export function PixelCharacter({
  studentName,
  direction = 'down',
  step = 0,
  typing = false,
  holdingItem = false,
  scale = 2,
  className,
  label,
}: PixelCharacterProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, 20, 28);
    drawChibiSprite(ctx, 0, 0, {
      studentName,
      direction,
      step,
      typing,
      holdingItem,
    });
  }, [studentName, direction, step, typing, holdingItem]);

  return (
    <canvas
      ref={canvasRef}
      width={20}
      height={28}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{
        width: `${20 * scale}px`,
        height: `${28 * scale}px`,
        imageRendering: 'pixelated',
      }}
      className={cn('block shrink-0 select-none', className)}
    />
  );
}

export interface HeroCombatCharacterProps {
  studentName?: string | null;
  form: HeroCombatForm;
  pose: HeroCombatPose;
  warriorId?: WarriorArchetypeId;
  frame?: number;
  typing?: boolean;
  scale?: number;
  className?: string;
  label?: string;
  /** Exposes the canvas so a combat loop can draw combo frames directly. */
  canvasRef?: MutableRefObject<HTMLCanvasElement | null>;
  /** While true, an external loop owns the canvas and prop changes do not redraw it. */
  driven?: boolean;
}

export function HeroCombatCharacter({
  studentName,
  form,
  pose,
  warriorId,
  frame = 0,
  typing = false,
  scale,
  className,
  label,
  canvasRef: externalRef,
  driven = false,
}: HeroCombatCharacterProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || driven) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawHeroCombatSprite(ctx, {
      studentName,
      form,
      pose,
      warriorId,
      frame,
      typing,
    });
  }, [studentName, form, pose, warriorId, frame, typing, driven]);

  return (
    <canvas
      ref={(el) => {
        canvasRef.current = el;
        if (externalRef) externalRef.current = el;
      }}
      width={64}
      height={48}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{
        imageRendering: 'pixelated',
        ...(scale !== undefined ? { width: `${64 * scale}px`, height: `${48 * scale}px` } : {}),
      }}
      className={cn('block shrink-0 select-none', scale === undefined && 'w-32 h-24', className)}
    />
  );
}
