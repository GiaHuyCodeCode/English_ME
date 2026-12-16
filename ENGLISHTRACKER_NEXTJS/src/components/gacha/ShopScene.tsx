'use client';

import { useEffect, useRef } from 'react';

/** One low-res pixel = this many CSS px. */
const S = 3;
const C = {
  night: '#0d1020', wall: '#151a2e', wall2: '#1b2140', brick: '#222a4c', shelf: '#4a5170', shelfDark: '#1d2340',
  gold: '#f1c583', rope: '#1d2340', herb: '#4a7a3a', glass: '#c8b48a', lantern: '#1d2340', flame: '#ffd86a',
};
const BOTTLES = ['#4fe0c8', '#e5484d', '#f2678e', '#4f7fe0', '#dba536', '#9ad07a'];

type Ctx = CanvasRenderingContext2D;

function sprite(g: Ctx, rows: string[], map: Record<string, string>, x: number, y: number) {
  rows.forEach((row, j) => row.split('').forEach((c, i) => {
    if (map[c]) { g.fillStyle = map[c]; g.fillRect(x + i, y + j, 1, 1); }
  }));
}

function bricks(g: Ctx, w: number, h: number) {
  g.fillStyle = C.wall; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 8) {
    for (let x = ((y / 8) % 2) * 8 - 8; x < w; x += 16) {
      g.fillStyle = (x * 7 + y * 3) % 5 ? C.brick : C.wall2;
      g.fillRect(x + 1, y + 1, 14, 6);
    }
  }
}

function shelf(g: Ctx, x: number, y: number, w: number) {
  g.fillStyle = C.shelf; g.fillRect(x, y, w, 3);
  g.fillStyle = C.shelfDark; g.fillRect(x, y + 3, w, 1);
  for (let i = 0; i + 9 <= w; i += 9) {
    sprite(g, ['.k.', 'kck', 'ccc', 'ccc', 'ccc'], { k: C.glass, c: BOTTLES[((i / 9) + x) % 6 | 0] }, x + 4 + i, y - 5);
  }
}

/**
 * The room around the chests: a brick wall with potion shelves and a hanging lantern above, and the alchemist's table the
 * chests stand on. Drawn once as pixels and scaled up crisp; it never animates. `tableTop` follows the chests' feet.
 */
export function ShopScene() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const stage = canvas?.parentElement;
    if (!canvas || !stage) return;
    const draw = () => {
      const W = stage.clientWidth;
      const H = stage.clientHeight;
      const w = Math.ceil(W / S);
      const h = Math.ceil(H / S);
      canvas.width = w;
      canvas.height = h;
      const g = canvas.getContext('2d');
      if (!g) return;
      const wide = W >= 768;
      const chests = Array.from(stage.querySelectorAll<HTMLElement>('[data-fx-kind]'));
      const st = stage.getBoundingClientRect();
      const feet = chests.length ? Math.max(...chests.map((c) => c.getBoundingClientRect().bottom)) - st.top : H * 0.4;
      // the room above the first chest or plate (whichever starts higher), which is where the shelves may go
      const slots = Array.from(stage.querySelectorAll<HTMLElement>('li'));
      const bandBottom = Math.round(Math.max(40, (slots.length ? Math.min(...slots.map((c) => c.getBoundingClientRect().top)) - st.top : 150) - 16) / S);

      bricks(g, w, h);

      // shelves in the band above the chests, left and right, with the lantern between them
      const sw = Math.max(40, Math.round(w * (wide ? 0.27 : 0.3)));
      const tiers = bandBottom > 46 ? [Math.round(bandBottom * 0.42), Math.round(bandBottom * 0.8)] : [Math.round(bandBottom * 0.7)];
      tiers.forEach((y, i) => {
        shelf(g, 4 + i * 6, y, sw - i * 6);
        shelf(g, w - sw - 4 + i * 6, y, sw - i * 6);
      });
      const cx = Math.round(w / 2);
      [-14, 0, 14].forEach((dx, i) => {
        g.fillStyle = C.rope; g.fillRect(cx + dx, 0, 1, 6 + i * 2);
        sprite(g, ['.gg.', 'gggg', '.gg.'], { g: C.herb }, cx + dx - 1, 6 + i * 2);
      });
      sprite(g, ['..bb..', '.byyb.', 'byyyyb', '.byyb.', '..bb..'], { b: C.lantern, y: C.flame }, cx - 3, 20);
      const glow = g.createRadialGradient(cx, 22, 0, cx, 22, Math.round(w * 0.3));
      glow.addColorStop(0, 'rgba(255,200,100,.32)');
      glow.addColorStop(1, 'rgba(255,200,100,0)');
      g.fillStyle = glow; g.fillRect(0, 0, w, h);

      // the table: only when the chests stand side by side
      if (wide) {
        const top = Math.round((feet - 6) / S);
        g.fillStyle = C.night; g.fillRect(0, top, w, h - top);
        for (let x = 0; x < w; x += 20) { g.fillStyle = C.shelfDark; g.fillRect(x, top + 4, 1, h - top); }
        g.fillStyle = C.shelfDark; g.fillRect(0, top, w, 4);
        g.fillStyle = C.gold; g.fillRect(0, top, w, 1); g.fillRect(0, top + 3, w, 1);
        ([[0.32, 9], [0.36, 12], [0.64, 11], [0.9, 10]] as const).forEach(([fx, dy]) => {
          sprite(g, ['yy', 'yd'], { y: C.gold, d: '#a8741a' }, Math.round(w * fx), top + dy);
        });
      }
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 h-full w-full" style={{ imageRendering: 'pixelated' }} />;
}
