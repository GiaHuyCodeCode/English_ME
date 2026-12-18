// Hand-drawn: a black crescent of spirit pressure with a red edge, flung off the blade (Getsuga Tenshou).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Getsuga", desc: "A great crescent, dark in the middle with a bright edge and a long tail of reiatsu, spins out of the blade and splits the target.", tags: ["signature", "slash", "projectile", "directional", "one-shot"], size: [260, 120], origin: [14, 60], duration: 0.8, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 113, reach: 150 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1), X = o.reach - 6, f = Math.min(1, u / 0.55), x = 6 + ease(f) * (X - 6), R = 18 + 20 * Math.min(1, u / 0.3);
  if (u < 0.64) {
    for (let i = 0; i < 10; i++) { const s = i / 10; p.beam(x - s * 60, 0, x - s * 60 - 6, 0, R * 1.4 * (1 - s) + 1, C[1], 0.5 * (1 - s)); }
    for (let k = 0; k < 3; k++) { const rr = R - k * 2.5, c = k === 0 ? C[2] : k === 1 ? C[0] : C[4]; p.arc(x, 0, rr, k === 1 ? 5 : 3, -1.25, 1.25, c, 1); }
    p.arc(x + 3, 0, R - 5, 2, -1.1, 1.1, WHITE, 0.8); p.glow(x, 0, R * 1.6, C[3], 0.35);
  } else burst(p, X, 0, ease((u - 0.64) / 0.36), C, fa, h, 1.3);
}
