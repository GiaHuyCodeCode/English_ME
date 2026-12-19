'use client';

import { useEffect, useRef, useState } from 'react';

/** Phones and tablets held upright; from this width up the match uses the roomy desktop layout instead. */
const NARROW_QUERY = '(max-width: 1023px)';

/**
 * Pins a match to the part of the screen that is actually visible, the way the battle cockpit does: with the
 * keyboard open, the area above it is all the match gets, so the stage and the answer box shrink to fit it instead of
 * sliding out of view. The element follows the visual viewport with a transform (`--vv-top`, compositor only) and takes
 * its height from `--vv-h`; only changed values are written, and the page behind it never scrolls.
 */
export function usePinnedViewport(enabled: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(NARROW_QUERY);
    const update = () => setNarrow(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const pinned = enabled && narrow;

  useEffect(() => {
    if (!pinned) return;
    const el = ref.current;
    if (!el) return;
    const vv = window.visualViewport;
    const write = (name: string, value: string) => {
      if (el.style.getPropertyValue(name) !== value) el.style.setProperty(name, value);
    };
    const update = () => {
      write('--vv-h', `${Math.round(vv?.height ?? window.innerHeight)}px`);
      write('--vv-top', `${Math.round(vv?.offsetTop ?? 0)}px`);
    };
    update();
    vv?.addEventListener('resize', update);
    vv?.addEventListener('scroll', update);
    window.addEventListener('resize', update);
    const html = document.documentElement;
    const before = { overflow: html.style.overflow, overscroll: html.style.overscrollBehavior, body: document.body.style.overflow };
    html.style.overflow = 'hidden';
    html.style.overscrollBehavior = 'none';
    document.body.style.overflow = 'hidden';
    return () => {
      vv?.removeEventListener('resize', update);
      vv?.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      html.style.overflow = before.overflow;
      html.style.overscrollBehavior = before.overscroll;
      document.body.style.overflow = before.body;
    };
  }, [pinned]);

  return { ref, pinned };
}
