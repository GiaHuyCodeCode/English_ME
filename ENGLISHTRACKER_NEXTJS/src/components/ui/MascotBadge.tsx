'use client';

import { useEffect, useRef } from 'react';
import { drawPigSprite, MASCOT_BADGE_CROP } from '@/lib/pig-sprites';
import { getStudentIdentity } from '@/lib/local-store';
import type { MascotIdentity } from '@/lib/mascot-identity';
import { cn } from '@/lib/utils';

interface MascotBadgeProps {
  name?: string | null;
  /** Rendered width in CSS px; the pig head is 20 logical px wide. */
  size?: number;
  identity?: MascotIdentity;
  className?: string;
}

/** The student's pig, cropped to head and accessory, for the small round avatars. */
export function MascotBadge({ name, size = 24, identity: override, className }: MascotBadgeProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const identity = override ?? getStudentIdentity(name);
  const { x, y, w, h } = MASCOT_BADGE_CROP;

  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    drawPigSprite(ctx, -x, -y, { direction: 'down', identity: { skin: identity.skin, accessory: identity.accessory } });
  }, [identity.skin, identity.accessory, x, y, w, h]);

  return (
    <canvas
      ref={ref}
      width={w}
      height={h}
      aria-hidden="true"
      style={{ width: size, height: Math.round((size * h) / w), imageRendering: 'pixelated' }}
      className={cn('block shrink-0 select-none', className)}
    />
  );
}
