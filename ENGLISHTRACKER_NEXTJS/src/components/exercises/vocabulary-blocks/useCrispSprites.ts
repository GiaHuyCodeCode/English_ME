import { useEffect, type MutableRefObject, type RefObject } from 'react';

/** Locked visual ratio between Boss and Hero on every screen and DPR. */
export const BOSS_TO_HERO_RATIO = 1.5;

export interface SpriteSizeResult {
  heroW: number;
  heroH: number;
  bossW: number;
  bossH: number;
}

export interface ComputeArenaSpriteSizesInput {
  dpr: number;
  arenaWidth: number;
  arenaHeight: number;
  isLandscapeShort?: boolean;
  isKeyboardOpen?: boolean;
  isFullscreen?: boolean;
}

export interface UseCrispSpritesOptions {
  isFullscreen?: boolean;
  isKeyboardOpen?: boolean;
  drivingRef?: MutableRefObject<boolean>;
}

/**
 * The hero sprite is 64x48 art shown at about 1.5x. Using ONE shared integer multiple `k` for both
 * Hero and Boss guarantees crisp device-pixel alignment while locking Boss = 1.5x Hero exactly
 * at every DPR (1, 1.25, 1.5, 2, 3, ...).
 */
export function crispSizes(dpr: number): SpriteSizeResult {
  const ratio = Math.max(1, Number.isFinite(dpr) && dpr > 0 ? dpr : 1);
  const k = Math.max(1, Math.round(1.5 * ratio));
  const heroW = (64 * k) / ratio;
  const heroH = (48 * k) / ratio;
  return {
    heroW,
    heroH,
    bossW: heroW * BOSS_TO_HERO_RATIO,
    bossH: heroH * BOSS_TO_HERO_RATIO,
  };
}

/**
 * Computes responsive Hero & Boss dimensions for a given `.arena` box while strictly preserving:
 * - Boss = 1.5x Hero (width and height)
 * - Hero aspect ratio = 4:3 (heroH = heroW * 0.75)
 * - No horizontal overflow (heroW <= arenaWidth * 0.288)
 * - No HUD overlap vertically (bossH <= arenaHeight * 0.68 => heroW <= ((arenaHeight * 0.68) / 1.5) * (4 / 3))
 * - Minimum readable Hero width >= 64px
 */
export function computeArenaSpriteSizes({
  dpr,
  arenaWidth,
  arenaHeight,
  isLandscapeShort = false,
  isKeyboardOpen = false,
  isFullscreen = false,
}: ComputeArenaSpriteSizesInput): SpriteSizeResult {
  const base = crispSizes(dpr);
  if (arenaWidth <= 0 || arenaHeight <= 0) {
    return base;
  }

  const maxByWidth = arenaWidth * 0.288;
  const maxByHeight = ((arenaHeight * 0.68) / BOSS_TO_HERO_RATIO) * (4 / 3);
  const maxAllowed = Math.min(maxByWidth, maxByHeight);

  // Target width scales smoothly on wider / fullscreen stages while staying anchored to crisp base on compact screens.
  let desired = isFullscreen
    ? Math.max(192, Math.min(256, arenaWidth * 0.22))
    : arenaWidth >= 820
      ? Math.max(base.heroW, Math.min(208, arenaWidth * 0.21))
      : arenaWidth >= 600
        ? Math.max(base.heroW, Math.min(168, arenaWidth * 0.22))
        : // Phones: a smaller fighter leaves the room around it for the reach of its effects.
          Math.min(base.heroW, arenaWidth * 0.22);

  if (isLandscapeShort) {
    desired *= isKeyboardOpen ? 0.75 : 0.9;
  }

  const clamped = Math.min(desired, maxAllowed);
  const heroW = Math.max(64, Math.round(clamped * 100) / 100);
  const heroH = heroW * 0.75;

  return {
    heroW,
    heroH,
    bossW: heroW * BOSS_TO_HERO_RATIO,
    bossH: heroH * BOSS_TO_HERO_RATIO,
  };
}

export function useCrispSprites(
  arenaRef?: RefObject<HTMLElement | null>,
  opts?: UseCrispSpritesOptions,
): void {
  const isFullscreen = Boolean(opts?.isFullscreen);
  const isKeyboardOpen = Boolean(opts?.isKeyboardOpen);
  const drivingRef = opts?.drivingRef;

  useEffect(() => {
    const root = document.documentElement;
    const arenaEl = arenaRef?.current ?? null;

    const apply = (width?: number, height?: number) => {
      if (drivingRef?.current) return;
      const dpr = window.devicePixelRatio || 1;

      if (arenaEl) {
        const w = width ?? arenaEl.clientWidth;
        const h = height ?? arenaEl.clientHeight;
        const isLandscapeShort =
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(orientation: landscape) and (max-height: 520px)').matches;
        const s = computeArenaSpriteSizes({
          dpr,
          arenaWidth: w,
          arenaHeight: h,
          isLandscapeShort,
          isKeyboardOpen,
          isFullscreen,
        });
        const nextVal = `${s.heroW}px`;
        if (arenaEl.style.getPropertyValue('--hero-w') !== nextVal) {
          arenaEl.style.setProperty('--hero-w', nextVal);
        }
        return;
      }

      const s = crispSizes(dpr);
      root.style.setProperty('--hero-w', `${s.heroW}px`);
      root.style.setProperty('--hero-h', `${s.heroH}px`);
      root.style.setProperty('--boss-w', `${s.bossW}px`);
      root.style.setProperty('--boss-h', `${s.bossH}px`);
      root.style.setProperty('--boss-hd-w', `${s.bossW}px`);
      root.style.setProperty('--boss-hd-h', `${s.bossH}px`);
    };

    apply();

    let observer: ResizeObserver | null = null;
    if (arenaEl && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry) return;
        apply(entry.contentRect.width, entry.contentRect.height);
      });
      observer.observe(arenaEl);
    }

    // The ratio changes when the window moves to another screen or the page is zoomed.
    let mq = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    const onChange = () => {
      apply();
      mq.removeEventListener('change', onChange);
      mq = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
      mq.addEventListener('change', onChange);
    };
    mq.addEventListener('change', onChange);

    return () => {
      observer?.disconnect();
      mq.removeEventListener('change', onChange);
      if (arenaEl) {
        arenaEl.style.removeProperty('--hero-w');
      } else {
        for (const v of ['--hero-w', '--hero-h', '--boss-w', '--boss-h', '--boss-hd-w', '--boss-hd-h']) {
          root.style.removeProperty(v);
        }
      }
    };
  }, [arenaRef, isFullscreen, isKeyboardOpen, drivingRef]);
}
