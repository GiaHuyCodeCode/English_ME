// Hand-drawn: a black hand reaches out of the dark, the clock face unwinds backwards and the world snaps back (Return by Death, Witch's Scent, Shaula).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Return by death", desc: "A dark mist floods the arena, five long shadow hands grope inward, a clock face spins its hands backwards and a flash resets everything.",
  tags: ["signature", "time", "shadow", "ultimate", "one-shot"], size: [220, 150], origin: [110, 78], duration: 1.2, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 83 },
};

function hand(p, x0, y0, x1, y1, len, C, a) {
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, px = x0 + ux * len, py = y0 + uy * len;
  p.beam(x0, y0, px, py, 7, C[0], a); p.beam(x0, y0, px, py, 3, C[1], a * 0.8);
  for (let i = -2; i <= 2; i++) { const an = Math.atan2(uy, ux) + i * 0.32; p.beam(px, py, px + Math.cos(an) * 10, py + Math.sin(an) * 10, 2.6, C[0], a); p.dot(px + Math.cos(an) * 10, py + Math.sin(an) * 10, C[3], a); }
}

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.88, 1), mist = ease(Math.min(1, u / 0.3));
  p.glow(0, -4, 90 * mist, C[1], 0.28 * mist * fa);
  for (let i = 0; i < 22; i++) { const ph = (u * 0.9 + h(i)) % 1, x = (h(i + 3) - 0.5) * 190, y = 52 - ph * 100; p.disc(x, y, 6 + 10 * h(i + 9), C[0], 0.28 * mist * fa); }
  const R = 30 * ease(Math.min(1, Math.max(0, (u - 0.25) / 0.2)));
  if (R > 0) {
    p.ring(0, -4, R, 2, C[3], fa); for (let i = 0; i < 12; i++) { const an = i * 0.5236; p.line(Math.cos(an) * R * 0.86, -4 + Math.sin(an) * R * 0.86, Math.cos(an) * R * 0.97, -4 + Math.sin(an) * R * 0.97, C[3], fa); }
    const back = -(u - 0.35) * 24; p.beam(0, -4, Math.cos(back - 1.57) * R * 0.78, -4 + Math.sin(back - 1.57) * R * 0.78, 2, WHITE, fa); p.beam(0, -4, Math.cos(back * 0.1 - 1.57) * R * 0.5, -4 + Math.sin(back * 0.1 - 1.57) * R * 0.5, 2.6, C[4], fa);
  }
  if (u > 0.12 && u < 0.78) for (let i = 0; i < 5; i++) { const an = -2.9 + i * 1.2, k = ease(Math.min(1, (u - 0.12 - i * 0.04) / 0.3)), x0 = Math.cos(an) * 98, y0 = -4 + Math.sin(an) * 62; hand(p, x0, y0, 0, -4, 70 * k, C, 0.9 * fa); }
  const s = (u - 0.78) / 0.22;
  if (s > 0) { const e = ease(s); p.glow(0, -4, 40 + 80 * e, WHITE, 0.95 * (1 - s)); shockRing(p, 0, -4, 10 + 100 * e, 6 + 60 * e, 3, C[3], (1 - s) * fa); }
}
