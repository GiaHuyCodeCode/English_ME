'use client';

import { useState } from 'react';

/**
 * The hero's artwork behind the reveal. Files live at public/heroes/art/<heroId>.webp (one per hero, about 1600x900).
 * A hero with no file keeps the stage's own backdrop; nothing breaks.
 */
export function HeroBackdrop({ heroId, onMissing }: { heroId: string; onMissing?: () => void }) {
  const [missing, setMissing] = useState(false);
  if (missing) return null;
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/heroes/art/${heroId}.webp`}
        alt=""
        onError={() => { setMissing(true); onMissing?.(); }}
        style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 30%', opacity: 0.8, filter: 'saturate(1.1)' }}
      />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(5,6,10,.1), rgba(5,6,10,.5) 70%, rgba(5,6,10,.85))' }} />
    </div>
  );
}
