'use client';

import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

/** Shows on the right edge once the page is scrolled well down; tapping it returns to the top. */
export const SCROLL_TOP_THRESHOLD_PX = 600;

export function ScrollTopButton({ threshold = SCROLL_TOP_THRESHOLD_PX }: { threshold?: number }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > threshold);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold]);
  if (!show) return null;
  return (
    <button
      type="button"
      aria-label="Lên đầu trang"
      onClick={() => {
        const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
      }}
      className="fixed right-3 z-40 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-border bg-background/95 text-foreground shadow-lg backdrop-blur hover:bg-muted"
      style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)' }}
    >
      <ArrowUp size={18} />
    </button>
  );
}
