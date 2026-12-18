'use client';

import { useEffect, useRef, useState } from 'react';
import { getBattleTuning, useBattleTuning, type HeroArtStyle } from '@/components/exercises/vocabulary-blocks/battle-tuning';
import { drawHeroCombatSprite } from '@/lib/pixel-sprites';
import { drawHero3DStill } from '@/lib/hero-3d/registry';
import { onHeroPartsLoaded } from '@/lib/hero-rig/part-renderer';
import { preloadAllUpgradedHeroParts } from '@/lib/hero-rig/registry';
import { isUpgradedHeroId, RIG_128_HEIGHT, RIG_128_WIDTH } from '@/lib/hero-rig/skeleton';
import { getPixelStyle, usePixelStyle, type PixelStyle } from '@/lib/pixel-style';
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

function render(id: string, form: number, artStyle: HeroArtStyle, pixelStyle: PixelStyle): string | null {
  const key = `${artStyle}:${pixelStyle}:${id}:${form}`;
  const hit = cache.get(key);
  if (hit) return hit;
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  const upgraded = artStyle !== 'classic' && isUpgradedHeroId(id);
  canvas.width = upgraded ? RIG_128_WIDTH : 64;
  canvas.height = upgraded ? RIG_128_HEIGHT : 48;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  if (artStyle === 'roblox3d') {
    // Shown large on the reveal stage and in cards: render the 3D hero at 4x the sprite grid so it stays sharp.
    canvas.width = 512;
    canvas.height = 384;
    const hi = canvas.getContext('2d');
    if (hi && drawHero3DStill(hi, { warriorId: id, form })) {
      // Centre the body on the frame like the 2D sprites, so it sits on the middle of the card, rays and podium.
      const url = centred(canvas).toDataURL();
      cache.set(key, url);
      return url;
    }
    canvas.width = upgraded ? RIG_128_WIDTH : 64;
    canvas.height = upgraded ? RIG_128_HEIGHT : 48;
  }
  drawHeroCombatSprite(ctx, {
    studentName: 'Hộ vệ',
    form: form as 0 | 1 | 2 | 3 | 4,
    pose: 'idle',
    warriorId: id as WarriorArchetypeId,
    frame: 0,
    glowEyes: form >= 4,
  });
  const url = centred(canvas).toDataURL();
  if (artStyle !== 'hybrid') cache.set(key, url);
  return url;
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

/** Pre-renders or pre-fetches a hero's idle sprite so an eager reveal never waits on IO or first draw. */
export function preloadHeroSprite(heroId: string, form: number): void {
  if (typeof window === 'undefined') return;
  const activeStyle = getBattleTuning().heroArtStyle;
  const style = getPixelStyle();
  if (activeStyle !== 'roblox3d') {
    const frontUrl = chibiFrontUrl(heroId, form);
    if (frontUrl) {
      const img = new Image();
      img.src = frontUrl;
      return;
    }
  }
  if (activeStyle === 'hybrid' && isUpgradedHeroId(heroId)) {
    void preloadAllUpgradedHeroParts().then(() => {
      cache.delete(`${activeStyle}:${style}:${heroId}:${form}`);
      render(heroId, form, activeStyle, style);
    });
    return;
  }
  render(heroId, form, activeStyle, style);
}

/** A hero's idle sprite. Drawn only once it is near the screen (unless eager), then cached. */
export function HeroSprite({ heroId, form, scale = 3, className, label, eager = false }: Props) {
  const artStyle = useBattleTuning().heroArtStyle;
  const style = usePixelStyle();
  const front = artStyle !== 'roblox3d' ? chibiFrontUrl(heroId, form) : null;
  const host = useRef<HTMLSpanElement>(null);
  const [src, setSrc] = useState<string | null>(() => cache.get(`${artStyle}:${style}:${heroId}:${form}`) ?? null);

  useEffect(() => {
    const activeStyle = getBattleTuning().heroArtStyle;
    const upgradedHybrid = activeStyle === 'hybrid' && isUpgradedHeroId(heroId);
    if (upgradedHybrid) {
      void preloadAllUpgradedHeroParts().then(() => {
        cache.delete(`${activeStyle}:${style}:${heroId}:${form}`);
        setSrc(render(heroId, form, activeStyle, style));
      });
      const unsub = onHeroPartsLoaded(() => {
        cache.delete(`${activeStyle}:${style}:${heroId}:${form}`);
        setSrc(render(heroId, form, activeStyle, style));
      });
      const el = host.current;
      if (eager || !el || typeof IntersectionObserver === 'undefined') {
        setSrc(render(heroId, form, activeStyle, style));
        return unsub;
      }
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSrc(render(heroId, form, activeStyle, style));
          io.disconnect();
        }
      }, { rootMargin: '120px' });
      io.observe(el);
      return () => {
        io.disconnect();
        unsub();
      };
    }

    const cached = cache.get(`${activeStyle}:${style}:${heroId}:${form}`);
    if (cached) { setSrc(cached); return; }
    const el = host.current;
    if (eager || !el || typeof IntersectionObserver === 'undefined') {
      setSrc(render(heroId, form, activeStyle, style));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        setSrc(render(heroId, form, activeStyle, style));
        io.disconnect();
      }
    }, { rootMargin: '120px' });
    io.observe(el);
    return () => io.disconnect();
  }, [heroId, form, artStyle, style, eager]);

  // Outside the fight the hero faces the camera (the new art's front view) when not using 3D Roblox mode.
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
        <img
          src={src}
          alt={label ?? ''}
          width={64 * scale}
          height={48 * scale}
          style={{ imageRendering: artStyle === 'roblox3d' ? 'auto' : 'pixelated' }}
        />
      )}
    </span>
  );
}
