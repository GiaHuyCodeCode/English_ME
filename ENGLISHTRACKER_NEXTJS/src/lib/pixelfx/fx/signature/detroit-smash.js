// Hand-drawn: green lightning forks up the arm, one fist hits and the air is hammered flat in a ring (Detroit Smash, Full Cowl, One For All 100%).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bolt, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Detroit smash", desc: "Red-edged green lightning crawls over the hero, one big fist strikes the target and a pressure ring and a slab of broken air burst out.",
  tags: ["signature", "punch", "lightning", "shockwave", "impact", "one-shot"], size: [200, 130], origin: [100, 70], duration: 0.8, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 77 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.7, 1);
  if (u < 0.34) for (let i = 0; i < 7; i++) { const y = -24 + i * 8, k = Math.min(1, u * 5), xx = -64 + (i % 2) * 8; bolt(p, xx, y, xx + 42 * k, y + (h(i + Math.floor(t * 30)) - 0.5) * 10, 1, 12, h, i * 5 + Math.floor(t * 28), C[2], C[4], 0.9); }
  const hit = (u - 0.3) / 0.7;
  if (u > 0.22 && u < 0.5) { const g = ease(Math.min(1, (u - 0.22) / 0.08)); p.beam(-58, -4, -58 + 56 * g, -4, 12, C[2], 1 - hit); p.beam(-58, -4, -58 + 56 * g, -4, 5, WHITE, 1); p.disc(-2 * 0 + (-58 + 56 * g), -4, 8, C[3], 1 - hit); }
  if (hit > 0) {
    const e = ease(hit);
    p.glow(0, -4, 30 + 34 * (1 - hit), WHITE, 0.9 * (1 - hit)); p.disc(0, -4, 12 * (1 - hit) + 1, WHITE, 1 - hit);
    shockRing(p, 0, -4, 8 + 70 * e, 4 + 52 * e, 3, C[3], (1 - hit) * fa); shockRing(p, 0, -4, 5 + 46 * e, 3 + 34 * e, 2, C[2], (1 - hit) * fa);
    for (let i = 0; i < 10; i++) { const an = h(i) * 6.28, d = 14 + 40 * e, x = Math.cos(an) * d, y = -4 + Math.sin(an) * d * 0.8; bolt(p, x * 0.3, -4 + (y + 4) * 0.3, x, y, 1, 8, h, 40 + i, i % 2 ? C[3] : C[2], WHITE, (1 - hit) * fa); }
    for (let i = 0; i < 4; i++) { const an = -0.9 + i * 0.6, d = 14 + 36 * e; p.rect(Math.cos(an) * d, -4 + Math.sin(an) * d * 0.8, 3, 3, C[4], (1 - hit)); }
  }
}
