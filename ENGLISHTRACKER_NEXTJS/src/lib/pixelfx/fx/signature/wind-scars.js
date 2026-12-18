// Hand-drawn: a gale of thin curved cuts rakes the target from every side, leaving pale scars in the air (Wind Breathing: Dust Whirlwind Cutter, Rising Dust Storm).
import { ramp, rnd, ease, fade, bladeStroke, shockRing, PAL5 } from "./_sig.js";
import { WHITE } from "../../core/index.js";

export const meta = {
  name: "Wind scars", desc: "Fourteen long hairline wind-cuts curve across the target in a quick flurry; each leaves a fading scar, a spinning ring of air closes it out.",
  tags: ["signature", "slash", "wind", "barrage", "one-shot"], size: [200, 120], origin: [100, 62], duration: 0.8, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 43 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.7, 1);
  for (let i = 0; i < 14; i++) {
    const age = t - 0.03 - i * 0.032; if (age < 0) continue;
    const an = h(i) * 3.14 + (i % 2) * 3.14, off = (h(i + 5) - 0.5) * 22, L = 54 + 24 * h(i + 9), bend = (h(i + 13) - 0.5) * 50;
    const ca = Math.cos(an), sa = Math.sin(an), A = [-ca * L, off - sa * L * 0.7], B = [-sa * bend, off + ca * bend * 0.6], D = [ca * L, off + sa * L * 0.7];
    bladeStroke(p, A, B, D, Math.min(1, age / 0.07), Math.min(0.95, Math.max(0, (age - 0.16) / 0.4)), 4.2, C[3], i % 3 ? C[2] : C[3], WHITE, fa);
  }
  const s = (u - 0.55) / 0.45;
  if (s > 0) { const e = ease(s); for (let r = 0; r < 3; r++) shockRing(p, 0, 0, 10 + (30 + r * 14) * e, 4 + (10 + r * 4) * e, 1.5, C[3], (1 - s) * 0.9 * fa); p.glow(0, 0, 16 + 20 * e, WHITE, 0.45 * (1 - s)); }
  for (let i = 0; i < 10; i++) { const ph = (u * 2 + h(i + 30)) % 1, an = h(i + 40) * 6.28 + ph * 3; p.dot(Math.cos(an) * (10 + ph * 48), Math.sin(an) * (10 + ph * 48) * 0.65, C[4], (1 - ph) * fa); }
}
