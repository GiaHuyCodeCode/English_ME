import { useEffect } from 'react';

/**
 * The hero sprite is 64x48 art shown at about 1.5x. A fractional scale makes some sprite pixels 1 device pixel wide and
 * others 2, so lines shimmer as the hero moves. Pick the nearest whole multiple for this screen's pixel ratio
 * (1.5 css px at a ratio of 2 is exactly 3 device px) and publish the matching sizes as CSS variables.
 */
export function crispSizes(dpr: number): { heroW: number; heroH: number; bossW: number; bossH: number } {
  const ratio = Math.max(1, dpr || 1);
  // Hero: the nearest whole multiple of 1.5 css px, ties rounding up. Boss art (96x72): same, ties rounding down.
  const heroK = Math.max(1, Math.round(1.5 * ratio));
  const bossK = Math.max(1, Math.ceil(1.5 * ratio - 0.5));
  return { heroW: (64 * heroK) / ratio, heroH: (48 * heroK) / ratio, bossW: (96 * bossK) / ratio, bossH: (72 * bossK) / ratio };
}

export function useCrispSprites(): void {
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const s = crispSizes(window.devicePixelRatio);
      root.style.setProperty('--hero-w', `${s.heroW}px`);
      root.style.setProperty('--hero-h', `${s.heroH}px`);
      root.style.setProperty('--boss-hd-w', `${s.bossW}px`);
      root.style.setProperty('--boss-hd-h', `${s.bossH}px`);
    };
    apply();
    // The ratio changes when the window moves to another screen or the page is zoomed.
    let mq = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    const onChange = () => { apply(); mq.removeEventListener('change', onChange); mq = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`); mq.addEventListener('change', onChange); };
    mq.addEventListener('change', onChange);
    return () => {
      mq.removeEventListener('change', onChange);
      for (const v of ['--hero-w', '--hero-h', '--boss-hd-w', '--boss-hd-h']) root.style.removeProperty(v);
    };
  }, []);
}
