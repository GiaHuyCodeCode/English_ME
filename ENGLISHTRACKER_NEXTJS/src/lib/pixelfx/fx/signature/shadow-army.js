// Hand-drawn: "Arise": the shadow underfoot swells, and rows of black soldiers with violet eyes climb out of it in a wave (Shadow Monarch: Arise / Shadow Extraction).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, PAL5 } from "./_sig.js";
export const meta = { name: "Shadow army", desc: "A violet-edged pool spreads, three rows of helmeted soldier silhouettes with spears rise out of it eye-first, and a command ring pulses.", tags: ["signature", "shadow", "summon", "army", "one-shot"], size: [220, 150], origin: [110, 98], duration: 1.15, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 217 } };
function soldier(p, x, y, s, C, a, k) {
  const H = 22 * s * k;
  p.glow(x, y - H * 0.6, 20 * s, C[2], 0.3 * a);
  p.rect(x - 5 * s, y - H - 1.4, 10 * s, H + 1.4, C[4], a); p.rect(x - 3.8 * s, y - H, 7.6 * s, H, C[1], a);
  p.disc(x, y - H - 3 * s, 5 * s, C[4], a); p.disc(x, y - H - 3 * s, 4 * s, C[1], a);
  p.tri(x - 4.5 * s, y - H - 5 * s, x, y - H - 14 * s, x + 4.5 * s, y - H - 5 * s, C[4], a);
  p.beam(x + 8 * s, y, x + 8 * s, y - 38 * s * k, 2 * s, C[3], a); p.tri(x + 6 * s, y - 38 * s * k, x + 8 * s, y - 46 * s * k, x + 10 * s, y - 38 * s * k, WHITE, a);
  if (k > 0.5) { p.rect(x - 2.6 * s, y - H - 4 * s, 2 * s, 1.6, C[3], a); p.rect(x + 0.8 * s, y - H - 4 * s, 2 * s, 1.6, C[3], a); p.glow(x, y - H - 3 * s, 7 * s, C[3], 0.6 * a); }
}
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.86, 1), k = ease(Math.min(1, u / 0.25));
  p.ellipse(0, 10, 40 * k, 9 * k, C[1], 0.9 * fa); shockRing(p, 0, 10, 40 * k, 9 * k, 1.6, C[3], 0.9 * fa);
  const rows = [[0.35, 10, 1.1, 5], [0.28, 4, 0.9, 4], [0.2, -2, 0.75, 3]];
  rows.forEach(([st, y, s, n], r) => { for (let i = 0; i < n; i++) { const kk = ease(Math.min(1, Math.max(0, (u - st - i * 0.04) / 0.28))); if (kk > 0) soldier(p, (i - (n - 1) / 2) * 20 * s + (r % 2 ? 8 : 0), y, s, C, fa, kk); } });
  for (let i = 0; i < 14; i++) { const ph = (u * 1.3 + h(i)) % 1; p.dot((h(i + 3) - 0.5) * 90, 8 - ph * 50, C[3], (1 - ph) * 0.8 * fa); }
  if (u > 0.7) { const e = ease((u - 0.7) / 0.3); shockRing(p, 0, 10, 10 + 40 * e, 3 + 10 * e, 2, WHITE, (1 - e) * fa); }
}
