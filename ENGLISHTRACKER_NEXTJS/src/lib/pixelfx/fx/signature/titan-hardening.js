// Hand-drawn: steam, a lightning crack, and crystal spikes burst out of the ground in a hard-edged crown (Titan Shift: Hardening).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bolt, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Titan hardening", desc: "A yellow lightning crack splits the air, a ring of faceted crystal spikes erupts in a crown, steam rolls off and the floor shakes.", tags: ["signature", "crystal", "lightning", "eruption", "one-shot"], size: [220, 150], origin: [110, 96], duration: 1.0, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 173 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1);
  if (u < 0.3) { bolt(p, 0, -70, 0, 4, ease(u / 0.15), 14, h, 5, C[3], WHITE, 1 - u * 2); bolt(p, 6, -70, -4, 4, ease(u / 0.15), 10, h, 15, C[2], C[4], 0.8 * (1 - u * 2)); }
  const k = ease(Math.min(1, Math.max(0, (u - 0.18) / 0.3)));
  for (let i = 0; i < 9; i++) { const x = (i - 4) * 9, H = (26 + 22 * (1 - Math.abs(i - 4) / 4) + 6 * h(i)) * k, w = 5 + 2 * h(i + 3), lean = (i - 4) * 0.5; p.poly([[x - w, 6], [x + lean * 4, 6 - H], [x + w, 6]], C[1], fa); p.poly([[x - w * 0.5, 6], [x + lean * 4, 6 - H], [x + w * 0.8, 6]], C[2], fa); p.poly([[x, 6], [x + lean * 4, 6 - H], [x + w * 0.3, 6]], C[3], fa); p.line(x + lean * 4, 6 - H, x + lean * 4, 6 - H * 0.55, WHITE, fa); }
  shockRing(p, 0, 8, 10 + 70 * k, 3 + 12 * k, 2.5, C[3], (1 - k) * fa);
  for (let i = 0; i < 12; i++) { const ph = (u * 1.4 + h(i)) % 1; p.disc((h(i + 2) - 0.5) * 80, 8 - ph * 36, 4 + 6 * ph, C[0], (1 - ph) * 0.5 * fa); }
  if (u > 0.3) burst(p, 0, -20, ease((u - 0.3) / 0.7) * 0.8, C, fa * 0.5, h, 0.8);
}
