import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { pickScale } from '@/lib/fit-text';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Sets `--k` on the element to the largest scale `fits` accepts, before paint; again when the box changes size, when the
 * font arrives, and when `key` (the content) changes.
 */
export function useFitText<T extends HTMLElement>(key: string, scales: readonly number[], fits: (el: T) => boolean): RefObject<T> {
  const ref = useRef<T>(null);
  const latest = useRef(fits);
  latest.current = fits;
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let live = true;
    const fit = () => {
      if (!live) return;
      const set = (scale: number) => el.style.setProperty('--k', String(scale));
      set(pickScale(scales, (scale) => {
        set(scale);
        return latest.current(el);
      }));
    };
    fit();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(fit);
    observer?.observe(el);
    void document.fonts?.ready.then(fit);
    return () => {
      live = false;
      observer?.disconnect();
    };
  }, [key, scales]);
  return ref;
}
