// Hand-drawn: a bow of violet lightning bends to its limit, holds its breath, and one arrow goes through the target (Indra's Arrow).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, easeIn, fade, burst, PAL5 } from "./_sig.js";

export const meta = {
  name: "Indra's arrow", desc: "A tall bow of lightning draws beside the hero, the arrow gathers light, pauses, then pierces the target; black bolts crawl over the wound.",
  tags: ["signature", "lightning", "arrow", "ultimate", "one-shot"], size: [180, 100], origin: [112, 50], duration: 1.1, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 302 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1), X = -72;
  const pull = ease(Math.min(1, u / 0.3)), shot = easeIn((u - 0.4) / 0.09);
  if (u < 0.56) {
    const a = fade(u, 0.46, 0.56), bend = 15 * pull * (shot > 0 ? 1 - shot : 1);
    for (let i = -8; i < 8; i++) { const y0 = i * 3.6, y1 = y0 + 3.6, bx = (y) => X + 12 - (y * y) / 72 + (h(i + Math.floor(t * 18)) - 0.5) * 2.4; p.beam(bx(y0), y0, bx(y1), y1, 3.4, C[2], a); p.line(bx(y0), y0, bx(y1), y1, i % 3 ? C[3] : WHITE, a); }
    p.line(X, -29, X - bend, 0, C[4], a); p.line(X, 29, X - bend, 0, C[4], a);
    if (shot <= 0) { p.beam(X - bend, 0, X + 26, 0, 2.6, C[3], pull); p.line(X - bend, 0, X + 28, 0, WHITE, pull); p.tri(X + 26, -4, X + 26, 4, X + 34, 0, WHITE, pull); p.glow(X + 26, 0, 8 + 14 * pull, C[3], 0.7 * pull); }
    for (let i = 0; i < 8; i++) { const k = (u * 4 + i / 8) % 1, an = h(i) * 6.28; if (shot <= 0) p.dot(X + 22 + Math.cos(an) * 26 * (1 - k), Math.sin(an) * 22 * (1 - k), C[4], k); }
  }
  if (shot > 0) {
    const x = X + 30 + (-X - 14) * shot, k = fade(u, 0.5, 0.72);
    p.beam(X + 10, 0, x, 0, 5 * k + 1, C[2], 0.7 * k); p.beam(X + 10, 0, x, 0, 2, WHITE, k);
    if (shot < 1) p.tri(x, -5, x, 5, x + 10, 0, WHITE, 1);
  }
  if (u > 0.48) {
    const e = ease((u - 0.48) / 0.4); burst(p, 0, 0, e, C, fa * fade(u, 0.7, 0.95), h, 1.05);
    for (let i = 0; i < 7; i++) { let an = i * 0.9 + 0.3, x = 0, y = 0; const s = Math.floor(t * 14); for (let j = 0; j < 5; j++) { an += (h(i * 7 + j + s) - 0.5) * 1.5; const nx = x + Math.cos(an) * 6, ny = y + Math.sin(an) * 5; p.beam(x, y, nx, ny, 2.6, C[0], fa); p.line(x, y, nx, ny, j < 2 ? C[4] : C[3], fa); x = nx; y = ny; } }
  }
}
