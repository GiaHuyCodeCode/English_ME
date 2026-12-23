// Hand-drawn: Uta's Tot Musica / New Genesis radiates giant crimson-gold musical staves and sonic wave rings across the arena.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Tot musica", desc: "Crimson-gold musical staves and glowing sonic shockwaves reverberate across the entire battlefield.", tags: ["signature", "music", "sonic", "stage", "one-shot"], size: [220, 150], origin: [110, 78], duration: 1.0, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 428 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const e = ease(Math.min(1, u * 1.35));
  for (let i = -2; i <= 2; i++) {
    const sy = i * 14;
    p.beam(-94, sy, -94 + 188 * e, sy + Math.sin(u * 8 + i) * 8, 5, i % 2 ? C[1] : C[0], 0.85 * fa);
    p.beam(-94, sy, -94 + 188 * e, sy + Math.sin(u * 8 + i) * 8, 2, C[2], fa);
  }
  for (let i = 0; i < 3; i++) {
    const r = (18 + i * 22) * e;
    shockRing(p, 0, 0, r * 1.4, r, 6 - i, i === 0 ? C[2] : C[1], fa);
  }
  for (let i = 0; i < 6; i++) {
    const nx = -66 + i * 26, ny = Math.sin(i * 1.7 + u * 6) * 28;
    p.disc(nx, ny, 7, C[1], fa);
    p.beam(nx + 5, ny, nx + 5, ny - 22, 3.5, C[2], fa);
    p.disc(nx, ny, 3, WHITE, fa);
  }
  if (u > 0.34) burst(p, 0, 0, (u - 0.34) / 0.66, C, fa, h, 1.25);
}
