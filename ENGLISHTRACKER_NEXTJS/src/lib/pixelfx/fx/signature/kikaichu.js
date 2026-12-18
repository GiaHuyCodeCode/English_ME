// Hand-drawn: a living cloud of insects boils out of the sleeves, wraps the target and gnaws (Kikaichu).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, PAL5 } from "./_sig.js";
export const meta = { name: "Kikaichu", desc: "Hundreds of tiny winged dots stream out in a rope, spiral into a dense swirling ball around the target, then scatter.", tags: ["signature", "swarm", "insect", "dot", "one-shot"], size: [220, 130], origin: [110, 70], duration: 1.1, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 133 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.84, 1), gather = ease(Math.min(1, u / 0.5)), sc = ease(Math.max(0, (u - 0.7) / 0.3));
  for (let i = 0; i < 90; i++) {
    const a0 = h(i) * 6.28, spd = 6 + 6 * h(i + 3), R = (10 + 20 * h(i + 7)) * (1 + sc * 2.2), an = a0 + t * spd * (i % 2 ? 1 : -1), cx = 0, cy = 0;
    const startX = -80 + (i / 90) * 60 * 0, k = gather, x = (1 - k) * (-90 + 40 * h(i + 11) + 10 * Math.sin(t * 10 + i)) + k * (cx + Math.cos(an) * R), y = (1 - k) * (-6 + 18 * (h(i + 13) - 0.5) + Math.sin(t * 14 + i) * 4) + k * (cy + Math.sin(an) * R * 0.7);
    const a = (1 - sc) * fa; p.rect(x, y, 2, 2, i % 3 ? C[3] : C[2], a); p.rect(x - 2, y - 1, 2, 1, C[4], a * 0.8); p.rect(x + 2, y - 1, 2, 1, C[4], a * 0.8); if (i % 5 === 0) p.dot(x, y, WHITE, a);
  }
  p.glow(0, 0, 40 * gather, C[2], 0.35 * (1 - sc) * fa);
}
