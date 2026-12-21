'use client';

import { useEffect, useRef, useState } from 'react';
import { drawHero3DStill } from '@/lib/hero-3d/registry';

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

function render(id: string, form: number): string | null {
  const key = `roblox3d:${id}:${form}`;
  const hit = cache.get(key);
  if (hit) return hit;
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const hi = canvas.getContext('2d');
  if (hi && drawHero3DStill(hi, { warriorId: id, form })) {
    const url = centred(canvas).toDataURL();
    cache.set(key, url);
    return url;
  }
  return null;
}

interface Props {
  heroId: string;
  form: number;
  /** Pixels per sprite pixel. */
  scale?: number;
  className?: string;
  label?: string;
  /** Skip IntersectionObserver lazy-deferral so sprites inside animated reveals show immediately. */
  eager?: boolean;
}

/** Pre-renders a 3D Roblox hero's idle sprite so an eager reveal never waits on IO or first draw. */
export function preloadHeroSprite(heroId: string, form: number): void {
  if (typeof window === 'undefined') return;
  render(heroId, form);
}

/** A 3D Roblox hero's idle sprite. Drawn only once it is near the screen (unless eager), then cached. */
export function HeroSprite({ heroId, form, scale = 3, className, label, eager = false }: Props) {
  const host = useRef<HTMLSpanElement>(null);
  const [src, setSrc] = useState<string | null>(() => cache.get(`roblox3d:${heroId}:${form}`) ?? null);

  useEffect(() => {
    const cached = cache.get(`roblox3d:${heroId}:${form}`);
    if (cached) { setSrc(cached); return; }
    const el = host.current;
    if (eager || !el || typeof IntersectionObserver === 'undefined') {
      setSrc(render(heroId, form));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        setSrc(render(heroId, form));
        io.disconnect();
      }
    }, { rootMargin: '120px' });
    io.observe(el);
    return () => io.disconnect();
  }, [heroId, form, eager]);

  return (
    <span ref={host} className={className} style={{ display: 'inline-block', width: 64 * scale, height: 48 * scale }}>
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={label ?? ''}
          width={64 * scale}
          height={48 * scale}
          style={{ imageRendering: 'auto' }}
        />
      )}
    </span>
  );
}
