// Hand-drawn: Momo Ayase's psychic aura hands form a glowing turquoise-pink triangle and blast a colossal Moe Moe Tri-Beam.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Moe tri-beam", desc: "A glowing psychic triangle aura locks on and fires a massive turquoise-pink spiritual tri-beam.", tags: ["signature", "psychic", "beam", "triangle", "one-shot"], size: [220, 150], origin: [110, 78], duration: 0.95, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 425 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const k = ease(Math.min(1, u / 0.3)), r = 34 * k;
  const pts = [[-54, -r], [-54 + r * 0.8, 0], [-54, r]];
  for (let i = 0; i < 3; i++) {
    const a = pts[i], b = pts[(i + 1) % 3];
    p.beam(a[0], a[1], b[0], b[1], 9, C[0], 0.9 * fa);
    p.beam(a[0], a[1], b[0], b[1], 5, C[1], fa);
  }
  if (u > 0.24) {
    const e = ease((u - 0.24) / 0.76), reach = -48 + 158 * Math.min(1, e * 1.65);
    p.tri(-50, -32 * (1 - e * 0.15), -50, 32 * (1 - e * 0.15), reach, 0, C[0], 0.85 * fa);
    p.tri(-48, -22 * (1 - e * 0.15), -48, 22 * (1 - e * 0.15), reach - 4, 0, C[1], fa);
    p.tri(-46, -12, -46, 12, reach - 8, 0, C[2], fa);
    p.beam(-46, 0, reach - 10, 0, 4.5, WHITE, fa);
    shockRing(p, 48, 0, 16 + 38 * e, 24 + 42 * e, 5.5, C[1], fa);
    burst(p, 48, 0, e, C, fa, h, 1.3);
  }
}
