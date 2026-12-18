// Hand-drawn: a whole wood answers the call: the ground splits and enormous trunks and roots shoot up to seize the target (Wood Release: Deep Forest Emergence, Hashirama's Shinsenju).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Deep forest", desc: "Five thick trunks with branching limbs burst out of the floor one after another, wrap round the target with coiling roots, and leaves whirl off them.",
  tags: ["signature", "wood", "roots", "earth", "ultimate", "one-shot"], size: [220, 160], origin: [110, 104], duration: 1.1, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 87 },
};

function trunk(p, x, y, H, W, lean, C, a, h, i) {
  const N = 10; let px = x, py = y, pw = W;
  for (let s = 1; s <= N; s++) { const k = s / N, nx = x + lean * k * k * 30 + Math.sin(k * 5 + i) * 3, ny = y - H * k, w = W * (1 - k * 0.7); p.beam(px, py, nx, ny, pw + 2, C[0], a); p.beam(px, py, nx, ny, pw, C[1], a); p.beam(px - pw * 0.15, py, nx - w * 0.15, ny, pw * 0.35, C[2], a * 0.8); if (s % 3 === 0) { const d = s % 2 ? 1 : -1; p.beam(nx, ny, nx + d * (10 + 6 * h(i + s)), ny - 8 - 6 * h(i + s + 3), w * 0.7 + 1, C[1], a); p.disc(nx + d * (12 + 6 * h(i + s)), ny - 10, 4, C[2], a * 0.9); } px = nx; py = ny; pw = w; }
  p.disc(px, py - 4, 7, C[2], a); p.disc(px - 3, py - 7, 4, C[3], a);
}

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.84, 1);
  shockRing(p, 0, 0, 10 + 70 * ease(Math.min(1, u / 0.3)), 3 + 10 * ease(Math.min(1, u / 0.3)), 2, C[1], 0.8 * fa);
  const xs = [-52, -26, 0, 26, 52], order = [2, 1, 3, 0, 4];
  order.forEach((idx, n) => { const k = ease(Math.min(1, Math.max(0, (u - 0.08 - n * 0.07) / 0.3))); if (k > 0) trunk(p, xs[idx], 4, (46 + 22 * (idx === 2 ? 1 : h(idx))) * k, 9, (idx - 2) * -0.4, C, fa, h, idx * 3); });
  for (let i = 0; i < 4; i++) { const k = ease(Math.min(1, Math.max(0, (u - 0.4 - i * 0.04) / 0.3))); if (k > 0) { const s = i % 2 ? 1 : -1, y0 = 2 - i * 10; p.polyline([[s * 56, y0], [s * 28, y0 - 6 * k], [0 + s * 6, y0 - 12 * k], [-s * 22, y0 - 6 * k]].slice(0, 1 + Math.ceil(k * 3)), C[2], fa); p.beam(s * 56, y0, s * 56 - s * 84 * k, y0 - 10 * k, 4, C[1], fa); } }
  for (let i = 0; i < 18; i++) { const ph = (u * 1.7 + h(i + 20)) % 1, an = h(i + 40) * 6.28 + ph * 5, d = 10 + ph * 58; if (u > 0.3) p.tri(Math.cos(an) * d, -22 + Math.sin(an) * d * 0.55 - ph * 12, Math.cos(an) * d + 4, -22 + Math.sin(an) * d * 0.55 - ph * 12 + 2, Math.cos(an) * d + 1, -22 + Math.sin(an) * d * 0.55 - ph * 12 + 5, i % 2 ? C[3] : C[4], (1 - ph) * fa); }
  if (u > 0.55 && u < 0.7) p.glow(0, -20, 50, C[3], 0.35 * (1 - (u - 0.55) / 0.15));
}
