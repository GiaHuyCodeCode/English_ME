// Hand-drawn: a scythe with a witch's soul curling off the blade, the soul wave rippling out in a spiral (Soul Resonance / Witch Hunter).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Soul resonance", desc: "A wide scythe arc, a wavering soul flame in the middle of the sweep, and two spiral soul-waves expanding out of the cut.", tags: ["signature", "scythe", "soul", "slash", "one-shot"], size: [220, 140], origin: [110, 76], duration: 1.0, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 121 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1), a = ease(Math.min(1, u / 0.25));
  bladeStroke(p, [-64, 30], [0, -64], [64, 30], a, Math.max(0, (u - 0.4) / 0.4), 11, C[1], C[3], WHITE, fa);
  if (u > 0.15) { const e = Math.min(1, (u - 0.15) / 0.4); p.ellipse(0, -18, 8 * e, 11 * e, C[3], 0.9 * fa); p.tri(-5, -26 * e, 0, -38 * e, 5, -26 * e, C[3], 0.9 * fa); p.disc(-2, -19, 1.4, WHITE, fa); p.disc(2, -19, 1.4, WHITE, fa); p.glow(0, -18, 22 * e, C[3], 0.4 * fa); }
  if (u > 0.4) { const e = ease((u - 0.4) / 0.6); for (let j = 0; j < 2; j++) { let px = 0, py = 8; for (let i = 1; i <= 40 * e; i++) { const an = i * 0.25 + j * 3.14, d = i * 1.4, x = Math.cos(an) * d, y = 8 + Math.sin(an) * d * 0.55; p.beam(px, py, x, y, 2, j ? C[4] : C[3], (1 - i / 44) * fa); px = x; py = y; } } burst(p, 0, 8, ease((u - 0.5) / 0.5), C, fa, h, 1); }
}
