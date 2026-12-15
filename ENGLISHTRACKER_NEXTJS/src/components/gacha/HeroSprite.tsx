'use client';

import { useEffect, useRef, useState } from 'react';
import { drawHeroCombatSprite } from '@/lib/pixel-sprites';
import type { WarriorArchetypeId } from '@/components/exercises/vocabulary-blocks/combat-engine';

/** Rendered sprites are cached as data URLs so a hero is only drawn once per form. */
const cache = new Map<string, string>();

function render(id: string, form: number): string | null {
  const key = `${id}:${form}`;
  const hit = cache.get(key);
  if (hit) return hit;
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 48;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  drawHeroCombatSprite(ctx, {
    studentName: 'Hộ vệ',
    form: form as 0 | 1 | 2 | 3 | 4,
    pose: 'idle',
    warriorId: id as WarriorArchetypeId,
    frame: 0,
    glowEyes: form >= 4,
  });
  const url = canvas.toDataURL();
  cache.set(key, url);
  return url;
}

interface Props {
  heroId: string;
  form: number;
  /** Pixels per sprite pixel. */
  scale?: number;
  className?: string;
  label?: string;
}

/** A hero's idle sprite. Drawn only once it is near the screen, then cached. */
export function HeroSprite({ heroId, form, scale = 3, className, label }: Props) {
  const host = useRef<HTMLSpanElement>(null);
  const [src, setSrc] = useState<string | null>(() => cache.get(`${heroId}:${form}`) ?? null);

  useEffect(() => {
    const cached = cache.get(`${heroId}:${form}`);
    if (cached) { setSrc(cached); return; }
    const el = host.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setSrc(render(heroId, form)); return; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        setSrc(render(heroId, form));
        io.disconnect();
      }
    }, { rootMargin: '120px' });
    io.observe(el);
    return () => io.disconnect();
  }, [heroId, form]);

  return (
    <span ref={host} className={className} style={{ display: 'inline-block', width: 64 * scale, height: 48 * scale }}>
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={label ?? ''} width={64 * scale} height={48 * scale} style={{ imageRendering: 'pixelated' }} />
      )}
    </span>
  );
}
