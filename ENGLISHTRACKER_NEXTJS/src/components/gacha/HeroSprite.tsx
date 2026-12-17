'use client';

import { useEffect, useRef, useState } from 'react';
import { drawHeroCombatSprite } from '@/lib/pixel-sprites';
import { usePixelStyle, type PixelStyle } from '@/lib/pixel-style';
import { chibiFrontUrl } from '@/lib/sprite-sheet-loader';
import type { WarriorArchetypeId } from '@/components/exercises/vocabulary-blocks/combat-engine';

/** Rendered sprites are cached as data URLs so a hero is only drawn once per form. */
const cache = new Map<string, string>();

/**
 * The sprite is drawn with its weapon sticking out to one side, so the frame's middle is not the hero's middle.
 * Shift the picture sideways so the body (the solid mass, not a thin blade) sits on the frame's centre line.
 */
function centred(src: HTMLCanvasElement): HTMLCanvasElement {
  const ctx = src.getContext('2d');
  if (!ctx) return src;
  const { width, height } = src;
  const data = ctx.getImageData(0, 0, width, height).data;
  const col = new Array<number>(width).fill(0);
  let min = width;
  let max = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 40) {
        col[x]++;
        if (x < min) min = x;
        if (x > max) max = x;
      }
    }
  }
  if (max < 0) return src;
  // Columns holding at least a third of the tallest column are body; thinner ones are the weapon or a trailing cape.
  const tall = Math.max(...col);
  let bodyMin = min;
  let bodyMax = max;
  while (bodyMin < bodyMax && col[bodyMin] < tall / 3) bodyMin++;
  while (bodyMax > bodyMin && col[bodyMax] < tall / 3) bodyMax--;
  const shift = Math.round(width / 2 - (bodyMin + bodyMax + 1) / 2);
  if (shift === 0) return src;
  const out = document.createElement('canvas');
  out.width = width;
  out.height = height;
  out.getContext('2d')?.drawImage(src, shift, 0);
  return out;
}

function render(id: string, form: number, style: PixelStyle): string | null {
  const key = `${style}:${id}:${form}`;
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
  const url = centred(canvas).toDataURL();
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
  const style = usePixelStyle();
  const front = chibiFrontUrl(heroId, form);
  const [src, setSrc] = useState<string | null>(() => cache.get(`${style}:${heroId}:${form}`) ?? null);

  useEffect(() => {
    const cached = cache.get(`${style}:${heroId}:${form}`);
    if (cached) { setSrc(cached); return; }
    const el = host.current;
    if (!el || typeof IntersectionObserver === 'undefined') { setSrc(render(heroId, form, style)); return; }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        setSrc(render(heroId, form, style));
        io.disconnect();
      }
    }, { rootMargin: '120px' });
    io.observe(el);
    return () => io.disconnect();
  }, [heroId, form, style]);

  // Outside the fight the hero faces the camera (the new art's front view); only the battle scene turns it sideways.
  if (front) {
    const h = Math.round(50 * scale);
    return (
      <span ref={host} className={className} style={{ display: 'inline-flex', alignItems: 'flex-end', justifyContent: 'center', width: 64 * scale, height: 48 * scale }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={front} alt={label ?? ''} width={h} height={h} style={{ width: h, height: h, marginBottom: -Math.round(2 * scale) }} />
      </span>
    );
  }

  return (
    <span ref={host} className={className} style={{ display: 'inline-block', width: 64 * scale, height: 48 * scale }}>
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={label ?? ''} width={64 * scale} height={48 * scale} style={{ imageRendering: 'pixelated' }} />
      )}
    </span>
  );
}
