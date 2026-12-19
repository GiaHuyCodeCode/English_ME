'use client';

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { usePinnedViewport } from '@/lib/pvp/usePinnedViewport';
import styles from './PinnedMatch.module.css';

/** The stage drawn at the largest size that fits the room it is given (width / height = `aspect`; no aspect fills it). */
function FitStage({ aspect, children }: { aspect: number | [number, number] | null; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      // A range lets the stage take the whole room, only as tall or as wide as its art allows: with the keyboard
      // open it stays full width and just gets shorter, instead of shrinking to a small picture.
      const a = aspect === null || h <= 0 ? null : typeof aspect === 'number' ? aspect : Math.max(aspect[0], Math.min(aspect[1], w / h));
      const next = a === null ? { w, h } : { w: Math.floor(Math.min(w, h * a)), h: Math.floor(Math.min(h, w / a)) };
      setBox((cur) => (cur && cur.w === next.w && cur.h === next.h ? cur : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [Array.isArray(aspect) ? aspect.join() : aspect]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div ref={ref} className={styles.region}>
      {box && box.w > 0 && box.h > 0 && <div style={{ width: box.w, height: box.h, position: 'relative' }}>{children}</div>}
    </div>
  );
}

/**
 * A match (stage + answer box) that stays put: on phones it fills the visible screen, the stage taking whatever the
 * answer box leaves, and the keyboard only makes the stage a little smaller. On wide screens it is the plain page layout.
 * Taps on anything but the answer box never take focus from it, so the keyboard stays up from word to word.
 */
export function PinnedMatch({ active, background, header, stage, dock, aspect }: {
  active: boolean;
  background: string;
  header: ReactNode;
  stage: ReactNode;
  dock: ReactNode;
  aspect: number | [number, number] | null;
}) {
  const { ref, pinned } = usePinnedViewport(active);
  if (!pinned) {
    return <div className="mx-auto grid w-full max-w-[1200px] gap-3 text-white">{stage}{dock}</div>;
  }
  const keepFocus = (e: MouseEvent) => {
    const t = e.target as HTMLElement;
    if (!t.closest('input, textarea')) e.preventDefault();
  };
  return (
    <div ref={ref} className={`${styles.pin} text-white`} style={{ background } as CSSProperties} onMouseDown={keepFocus}>
      <div className={styles.head}>{header}</div>
      <FitStage aspect={aspect}>{stage}</FitStage>
      <div className={styles.dock}>{dock}</div>
    </div>
  );
}
