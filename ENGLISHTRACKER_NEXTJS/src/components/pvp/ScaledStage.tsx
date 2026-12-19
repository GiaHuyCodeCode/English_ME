'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

/** Below this width the stage keeps its phone layout; from here up it is drawn at a fixed logical size and scaled to fit. */
const DESKTOP_QUERY = '(min-width: 1024px)';

/**
 * On wide screens a scene is laid out at `baseWidth` x `baseHeight` and zoomed to the space it is given, so the
 * heroes, vehicles and stage grow together and keep their proportions instead of floating in a big empty box.
 */
export function ScaledStage({ baseWidth, baseHeight, children }: { baseWidth: number; baseHeight: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia(DESKTOP_QUERY);
    const measure = () => setScale(mq.matches ? el.clientWidth / baseWidth : 0);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    mq.addEventListener('change', measure);
    return () => { ro.disconnect(); mq.removeEventListener('change', measure); };
  }, [baseWidth]);

  if (scale <= 0) return <div ref={ref}>{children}</div>;
  return (
    <div ref={ref} style={{ height: baseHeight * scale }}>
      <div style={{ width: baseWidth, height: baseHeight, transform: `scale(${scale})`, transformOrigin: 'top left' }}>{children}</div>
    </div>
  );
}
