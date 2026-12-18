// Hand-drawn: a gold-blue blueprint grid unfolds, walls line in, and a solid tower of stone slams up from the lines (Estate Development: instant construction).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, PAL5 } from "./_sig.js";
export const meta = { name: "Blueprint build", desc: "Drafting lines sketch a tower on a grid, then solid stone blocks stack up from the lines and a coin shower rings out.", tags: ["signature", "build", "blueprint", "coins", "one-shot"], size: [200, 160], origin: [100, 110], duration: 1.1, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 201 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.85, 1), g = ease(Math.min(1, u / 0.25)), sk = ease(Math.min(1, Math.max(0, (u - 0.15) / 0.3))), bl = ease(Math.min(1, Math.max(0, (u - 0.42) / 0.3)));
  for (let i = -5; i <= 5; i++) { p.line(i * 10, 10, i * 10, 10 - 74 * g, C[2], 0.28 * fa); } for (let j = 0; j < 8; j++) p.line(-50, 10 - j * 10 * g, 50, 10 - j * 10 * g, C[2], 0.28 * fa);
  const W = [[-14, 10], [-14, -40], [-20, -40], [0, -62], [20, -40], [14, -40], [14, 10]];
  for (let i = 0; i < W.length - 1; i++) { const a = W[i], b = W[i + 1], s = Math.min(1, Math.max(0, sk * (W.length - 1) - i)); p.line(a[0], a[1], a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, C[4], (1 - bl * 0.7) * fa); }
  for (let r = 0; r < 5; r++) { const k = Math.min(1, Math.max(0, bl * 6 - r)); if (k > 0) for (let c = 0; c < 3; c++) p.rect(-14 + c * 9.4, 10 - (r + 1) * 10 * k - (1 - k) * 8, 9, 9 * k, (r + c) % 2 ? C[2] : C[3], fa); }
  if (bl > 0.8) { p.poly([[-20, -40], [0, -62], [20, -40]], C[2], fa); p.poly([[-14, -40], [0, -56], [14, -40]], C[3], fa); }
  if (bl > 0.1) shockRing(p, 0, 12, 12 + 52 * bl, 3 + 10 * bl, 2, C[3], (1 - bl) * fa);
  for (let i = 0; i < 10; i++) { const ph = Math.max(0, (u - 0.7) / 0.3), x = (h(i) - 0.5) * 80, y = -60 + 70 * ph * ph + h(i + 3) * 10 * 0; if (ph > 0) { p.disc(x, y - 30 * (1 - ph) , 3, C[3], (1 - ph * 0.6) * fa); p.dot(x - 1, y - 31 * (1 - ph), WHITE, fa); } }
}
