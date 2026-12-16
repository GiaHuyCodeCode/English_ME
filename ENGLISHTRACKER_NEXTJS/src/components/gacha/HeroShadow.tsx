'use client';

import { useState } from 'react';

/**
 * The black outline of a hero's artwork (every unopened card uses Sukuna's, `abyss_king`, so cards are told apart by their series, not by shape) (public/heroes/silhouette/<id>.webp, a flat black shape on transparent).
 * It shows the pose and nothing else, so a hero the student does not own yet is a shadow, not a spoiler.
 */
export function HeroShadow({ heroId = 'abyss_king' }: { heroId?: string }) {
  const [missing, setMissing] = useState(false);
  if (missing) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/heroes/silhouette/${heroId}.webp`}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      onError={() => setMissing(true)}
      className="absolute inset-0 h-full w-full object-cover opacity-90"
      style={{ objectPosition: '50% 22%' }}
    />
  );
}
