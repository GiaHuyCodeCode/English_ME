// Hand-drawn: a thunder-bright spear, the rod humming; one thrust spawns a lightning strike pillar that spears down through the target (Rak: Thunder Spear / Lightning Dash).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bolt, burst, shockRing, PAL5 } from "./_sig.js";
export const meta = { name: "Thunder spear", desc: "A glowing spear is hefted overhead and thrust, a thick lightning pillar punches down through it, bolts crawl along the floor and a ring of sparks expands.", tags: ["signature", "spear", "lightning", "thrust", "one-shot"], size: [200, 160], origin: [100, 106], duration: 0.95, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 227 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1), a = ease(Math.min(1, u / 0.3));
  if (u < 0.42) { const x = -50 + 30 * a, y = -36 + 14 * a; p.beam(x - 24, y + 10, x + 28, y - 10, 3, C[2], fa); p.beam(x - 24, y + 10, x + 28, y - 10, 1.4, WHITE, fa); p.tri(x + 28, y - 13, x + 40, y - 14, x + 28, y - 7, C[4], fa); p.glow(x, y, 24, C[3], 0.35); for (let i = 0; i < 3; i++) bolt(p, x - 20 + i * 18, y + 8 - i * 4, x - 16 + i * 18 + (h(i) - 0.5) * 12, y - 6 - i * 4, 1, 8, h, i * 5 + Math.floor(t * 20), C[3], WHITE, fa); }
  const s = ease(Math.min(1, Math.max(0, (u - 0.36) / 0.12)));
  if (s > 0) { const fl = u < 0.7 ? 1 : fa; bolt(p, 0, -90, 0, 6, s, 14, h, 9, C[3], WHITE, fl); bolt(p, 3, -90, 3, 6, s, 10, h, 19, C[2], C[4], 0.8 * fl); p.beam(0, -90, 0, 6 * s - 90 * (1 - s), 10 * (1 - Math.max(0, (u - 0.6) / 0.4)), C[2], 0.45 * fl); p.glow(0, 4, 30 * s, C[3], 0.6 * fl); }
  if (u > 0.46) { const e = ease((u - 0.46) / 0.54); for (let i = 0; i < 6; i++) { const sd = i % 2 ? 1 : -1; bolt(p, 0, 6, sd * (10 + 56 * e) * (0.6 + 0.1 * i), 6 + (h(i) - 0.5) * 12, 1, 6, h, 40 + i * 3 + Math.floor(t * 20), C[3], WHITE, (1 - e) * fa); } shockRing(p, 0, 8, 8 + 62 * e, 3 + 14 * e, 2.5, C[3], (1 - e) * fa); burst(p, 0, 4, e, C, fa, h, 1.2); }
}
