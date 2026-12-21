// Phoenix Ikki: Hoyoku Tensho — blazing phoenix wings spread wide and sweep a solar firebird wave across the boss.
import { WHITE, hex } from "../../core/index.js";
import { rnd, ease, fade, burst } from "./_sig.js";

export const meta = {
  name: "Phoenix rebirth",
  desc: "Blazing phoenix wings unfurl and launch a golden-crimson firebird wave through the target.",
  tags: ["signature", "fire", "bird", "one-shot"],
  size: [260, 136],
  origin: [54, 78],
  duration: 0.95,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { seed: 206, reach: 145 },
};

const C = [hex("#450a0a"), hex("#ea580c"), hex("#fb923c"), hex("#fde047"), WHITE];

export function draw(p, t, o) {
  const h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1), reach = o.reach || 145;
  const spread = ease(Math.min(1, u / 0.35));
  const fx = ease(Math.max(0, (u - 0.25) / 0.55)) * (reach - 18);

  // Twin phoenix wings sweeping forward
  for (const side of [-1, 1]) {
    const wy = -12 + side * (14 + 22 * spread);
    p.tri(fx - 12, -12, fx - 38 * spread, wy - side * 8, fx + 8, -12 + side * 6, C[2], 0.85 * fa);
    p.tri(fx - 8, -12, fx - 28 * spread, wy, fx + 6, -12 + side * 3, C[3], 0.9 * fa);
  }
  p.glow(fx, -12, 26, C[2], 0.65 * fa);
  p.disc(fx, -12, 9, C[3], fa);
  p.disc(fx, -12, 5, WHITE, fa);

  for (let i = 0; i < 14; i++) {
    const ph = (u * 3 + h(i)) % 1;
    p.dot(fx - ph * 46, -12 + (h(i + 4) - 0.5) * 38, i % 2 ? C[3] : C[2], (1 - ph) * fa);
  }
  if (u > 0.52) burst(p, reach - 14, -10, ease((u - 0.52) / 0.48), C, fa, h, 1.15);
}
