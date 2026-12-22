'use client';

import { useEffect, useRef } from 'react';

/** Held poses and quick snaps need more than 30 frames a second to read as crisp, so the hero is redrawn at 60 when the device keeps up. */
const FAST_MS = 1000 / 60;
const SLOW_MS = 1000 / 30;
/** A redraw costing more than this (averaged) drops the hero to the slower rate. */
const SLOW_DOWN_AT_MS = 7;

/**
 * One hero, redrawn at a steady 30 frames a second. The hero stays where it stands in the V and only dances: sliding
 * it across the stage on top of the redraw made every hero smear and tremble, so the stage no longer moves heroes.
 */
export function DancerCanvas<P extends { heroId: string | null }>({ player, draw, className }: { player: P; draw: (ctx: CanvasRenderingContext2D, player: P) => void; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  drawRef.current = draw;
  const playerRef = useRef(player);
  playerRef.current = player;
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx || !player.heroId) return;
    const id = player.heroId;
    let raf = 0;
    let last = 0;
    let cost = 0; // moving average of what one redraw takes, ms
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      // A little under the frame time, so the redraw lands on a whole number of screen frames instead of drifting
      // between two rates, which shows as judder.
      const frame = cost > SLOW_DOWN_AT_MS ? SLOW_MS : FAST_MS;
      if (t - last < frame - 4 || document.hidden) return;
      last = t;
      const t0 = performance.now();
      drawRef.current(ctx, playerRef.current);
      cost = cost * 0.9 + (performance.now() - t0) * 0.1;
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [player.heroId]);
  return <canvas ref={ref} width={256} height={192} className={className} aria-hidden="true" />;
}
