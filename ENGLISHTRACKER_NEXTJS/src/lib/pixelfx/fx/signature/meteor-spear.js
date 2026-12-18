// Hand-drawn: a comet of spears; the hero leaps and rains a dozen light-spears while the true one drives in from above (Spear Hero: Meteor Spear / Spear Rain).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, shockRing, PAL5 } from "./_sig.js";
export const meta = { name: "Meteor spear", desc: "A dozen light-spears rain in a slanted volley, each leaving a hit flare, and the final great spear crashes in with a ring.", tags: ["signature", "spear", "rain", "meteor", "one-shot"], size: [200, 160], origin: [100, 102], duration: 0.95, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 231 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1);
  for (let i = 0; i < 14; i++) { const st = 0.04 + i * 0.035, k = (u - st) / 0.15; if (k < 0 || k > 1.3) continue; const e = Math.min(1, k), tx = (h(i) - 0.5) * 70, ty = 6 - h(i + 3) * 14, x = tx - 30 * (1 - e), y = ty - 90 * (1 - e); if (k < 1) { p.beam(x - 6, y - 24, x, y, 2.6, C[2], 0.6); p.beam(x - 3, y - 12, x, y, 1.4, WHITE, 1); p.tri(x - 2.5, y - 2, x + 2.5, y - 2, x + 1, y + 7, C[4], 1); } else burst(p, tx, ty, ease((k - 1) * 3), C, fa * 0.6, h, 0.5); }
  const f = (u - 0.58) / 0.42;
  if (f > 0) { const e = Math.min(1, f * 2.2), x = -50 * (1 - e), y = -110 * (1 - e) + 4; if (f < 0.5) { p.beam(x - 20, y - 56, x, y, 8, C[2], 0.6 * fa); p.beam(x - 10, y - 28, x, y, 4, C[3], fa); p.beam(x - 5, y - 14, x, y, 2, WHITE, fa); p.tri(x - 6, y - 4, x + 6, y - 4, x + 1, y + 20, C[4], fa); p.glow(x, y, 20, C[3], 0.5); } else { const s = ease((f - 0.5) * 2); shockRing(p, 0, 6, 8 + 60 * s, 3 + 14 * s, 3, C[3], (1 - s) * fa); burst(p, 0, 4, s, C, fa, h, 1.4); } }
}
