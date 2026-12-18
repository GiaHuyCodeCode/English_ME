// Hand-drawn: two beasts spin into twin drills and tear through the target in a corkscrew of dust (Gatsuuga).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Gatsuga", desc: "A spinning double-drill of two spiral-striped bodies rockets along the ground in a dust trail and tears into the target.", tags: ["signature", "drill", "dash", "directional", "one-shot"], size: [260, 100], origin: [14, 50], duration: 0.7, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 129, reach: 150 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.76, 1), X = o.reach - 10, f = ease(Math.min(1, u / 0.55)), x = 6 + f * (X - 6);
  if (u < 0.62) {
    for (let i = 0; i < 12; i++) { const s = i / 12; p.disc(x - 10 - s * 70, 12 + (h(i) - 0.5) * 8, 4 * (1 - s) + 1, C[1], 0.45 * (1 - s)); }
    for (let k = 0; k < 2; k++) { const y0 = k ? 4 : -4, ph = t * 36 + k * 3.14; p.ellipse(x, y0 * 0.2, 20, 9, C[k ? 2 : 3], 1); for (let i = 0; i < 5; i++) { const xx = x - 16 + i * 8, ww = 8 * Math.abs(Math.sin(ph + i * 0.8)); p.rect(xx, -9 + k * 4, 2.4, 9, C[4], 0.8); } p.tri(x + 14, -2, x + 30, 0, x + 14, 6 * (k ? 1 : -1), WHITE, 1); }
    p.glow(x, 0, 26, C[3], 0.4);
  } else burst(p, X, 0, ease((u - 0.62) / 0.38), C, fa, h, 1.1);
}
