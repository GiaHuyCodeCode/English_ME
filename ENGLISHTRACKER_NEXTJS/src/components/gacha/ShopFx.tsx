'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { createPixelFxClient, type PixelFxClient } from '@/components/exercises/vocabulary-blocks/pixel-fx-client';
import { PFX } from '@/components/exercises/vocabulary-blocks/pixel-fx-catalog';

export interface ShopFxHandle {
  /** A gold coin spins over the chest `el`: played when that chest is paid for. */
  coin(el: Element): void;
}

const SCALE = 2;
const AURA: Record<string, string[]> = {
  THUONG: ['#1a0f08', '#3d2514', '#6e4524', '#a8713f', '#d39a5c', '#f1c583', '#ffe3b0', '#ffffff'],
  KHAM_PHA: ['#06201e', '#0d3532', '#1d6b66', '#27867f', '#4fb5a8', '#7ff0d0', '#c4fbe9', '#ffffff'],
  WAIFU: ['#1f0814', '#4d132c', '#8a224d', '#c73a71', '#f06ba1', '#ffa3c8', '#ffd9ea', '#ffffff'],
};

/**
 * Pixelfx over the shop stage: a rune circle turns under every chest that can be opened (its far half behind the
 * chest, its near half in front), and a coin spins when one is bought. Nothing plays under reduced motion.
 * Chests mark themselves with data-fx-kind and data-fx-lit; the circles are placed from where those sit on screen.
 */
export const ShopFx = forwardRef<ShopFxHandle, { litKey: string }>(function ShopFx({ litKey }, ref) {
  const front = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLDivElement>(null);
  const client = useRef<PixelFxClient | null>(null);
  const reduced = useRef(false);

  useImperativeHandle(ref, () => ({
    coin(el) {
      const host = front.current;
      if (!host || !client.current || reduced.current) return;
      const h = host.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      const x = r.left + r.width / 2 - h.left;
      const y = r.top - h.top + 30;
      client.current.spawn(PFX.coinSpin, { x, y, floorY: y, scale: SCALE, seed: 3, layer: 'front', fit: 1.6 } as never, performance.now());
    },
  }));

  useEffect(() => {
    reduced.current = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduced.current || !front.current || !back.current) return;
    const c = createPixelFxClient(front.current, back.current);
    client.current = c;
    c.warm(['runeCircle', 'coinSpin']);
    let raf = 0;
    let prev = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - prev) / 1000);
      prev = now;
      const h = front.current;
      if (h) c.frame(h.clientWidth, h.clientHeight, SCALE, dt, false, now);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); c.dispose(); client.current = null; };
  }, []);

  // (Re)place the circles whenever the set of openable chests changes, or the stage is resized.
  useEffect(() => {
    const host = front.current;
    const c = client.current;
    if (!host || !c || reduced.current) return;
    const place = () => {
      c.reset();
      const h = host.getBoundingClientRect();
      const now = performance.now();
      host.parentElement?.querySelectorAll<HTMLElement>('[data-fx-lit="1"]').forEach((el, i) => {
        const r = el.getBoundingClientRect();
        const x = r.left + r.width / 2 - h.left;
        const y = r.bottom - h.top - 22;
        // A looping effect stops after one cycle unless `fit` says how long to run: keep it going while the page is open.
        c.spawn(PFX.runeCircle, { x, y, floorY: y, scale: SCALE, seed: 8 + i, palette: AURA[el.dataset.fxKind ?? 'THUONG'] ?? AURA.THUONG, fit: 3600 } as never, now);
      });
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(host);
    return () => ro.disconnect();
  }, [litKey]);

  return (
    <>
      <div ref={back} aria-hidden="true" className="pointer-events-none absolute inset-0 z-0" />
      <div ref={front} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2]" />
    </>
  );
});
