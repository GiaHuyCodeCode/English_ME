// Hand-drawn: a ring of calm, three expanding wave bands of blue shinsu, and a white slash down the middle like a held breath (Twenty-Fifth Bam: Slayer / Ship of Shinsu).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, bladeStroke, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Slayer wave", desc: "Three nested shinsu rings bloom out on the floor, a blue-white blade cuts down the centre and glowing motes drift up through the rings.", tags: ["signature", "shinsu", "wave", "slash", "one-shot"], size: [220, 150], origin: [110, 90], duration: 1.05, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 223 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1);
  for (let i = 0; i < 3; i++) { const k = ease(Math.min(1, Math.max(0, (u - i * 0.1) / 0.45))); shockRing(p, 0, 8, (18 + i * 20) * k, (5 + i * 5) * k, 2.4 - i * 0.4, i === 1 ? C[3] : C[2], (1 - Math.max(0, (u - 0.6) / 0.4)) * 0.9 * fa); p.arc(0, 8, (18 + i * 20) * k, 1, 0, 6.28 * k, C[4], 0.6 * fa); }
  const a = ease(Math.min(1, Math.max(0, (u - 0.32) / 0.14)));
  if (a > 0) { bladeStroke(p, [0, -74], [4, -22], [-2, 30], a, Math.max(0, (u - 0.52) / 0.3), 12, C[2], C[3], WHITE, fa); p.glow(0, -10, 24 * a, C[3], 0.35 * fa * (1 - Math.max(0, (u - 0.6) / 0.4))); }
  for (let i = 0; i < 14; i++) { const ph = (u * 1.3 + h(i)) % 1; p.dot((h(i + 3) - 0.5) * 80, 8 - ph * 70, i % 2 ? C[4] : C[3], (1 - ph) * fa); }
  if (u > 0.5) burst(p, 0, 26, ease((u - 0.5) / 0.5), C, fa * 0.8, h, 1);
}
