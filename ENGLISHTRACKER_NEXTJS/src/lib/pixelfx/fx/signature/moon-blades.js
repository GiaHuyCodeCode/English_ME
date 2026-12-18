// Hand-drawn: a pale full moon, and crescent blades flung off the sword in every direction like a ring of knives (Moon Breathing: Lunar Dragon-Ringed Belt, Crescent Moon Eruption).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, PAL5 } from "./_sig.js";

export const meta = {
  name: "Moon blades", desc: "A moon rises behind the target; nine crescent blades of different sizes spiral out from it, edges white, then wink out.",
  tags: ["signature", "slash", "moon", "barrage", "one-shot"], size: [200, 150], origin: [100, 76], duration: 0.95, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 27 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1), rise = ease(Math.min(1, u / 0.3));
  p.glow(0, -6, 46, C[3], 0.28 * rise * fa);
  p.disc(0, -6, 24 * rise, C[4], rise * fa); p.disc(0, -6, 20 * rise, C[3], rise * fa);
  for (let i = 0; i < 9; i++) {
    const age = t - 0.12 - i * 0.055; if (age < 0 || age > 0.5) continue;
    const k = age / 0.5, an = h(i) * 6.28 + k * 1.4, R = 11 + (i % 3) * 6, d = 8 + ease(k) * (44 + 16 * h(i + 4)), cx = Math.cos(an) * d, cy = -6 + Math.sin(an) * d * 0.75;
    const a1 = (1 - k * k) * fa, rot = an + 1.57 + k * 5;
    p.arc(cx, cy, R, (uu) => 8 * Math.sin(Math.PI * uu) + 0.4, rot, rot + 2.4, (uu, v) => (v > 0.82 ? WHITE : v > 0.4 ? C[3] : C[2]), a1);
    p.glow(cx, cy, R * 1.4, C[3], 0.2 * a1);
  }
  for (let i = 0; i < 14; i++) { const ph = (u * 1.5 + h(i + 30)) % 1, an = h(i + 50) * 6.28; p.dot(Math.cos(an) * (20 + ph * 54), -6 + Math.sin(an) * (20 + ph * 54) * 0.75, i % 2 ? C[4] : C[3], (1 - ph) * fa); }
}
