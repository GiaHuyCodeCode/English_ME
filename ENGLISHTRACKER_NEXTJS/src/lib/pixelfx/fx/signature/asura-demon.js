// Hand-drawn: a three-headed demon rises behind the swordsman and nine blades fan out, then fall in a single cross cut (Santoryu Ogi: Sanzen Sekai, Asura Ichibugin, Kyutoryu Asura).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, oniFace, PAL5 } from "./_sig.js";

export const meta = {
  name: "Asura", desc: "A big oni head with a smaller one on each side fades in, nine blades fan out from it one by one, then all converge in an X that whites out the target.",
  tags: ["signature", "slash", "demon", "barrage", "ultimate", "one-shot"], size: [200, 150], origin: [100, 80], duration: 1.1, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 21 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), fa = fade(t, 0.86, 1.1);
  const rise = ease(Math.min(1, t / 0.32)), pulse = 1 + 0.04 * Math.sin(t * 24);
  p.glow(0, -8, 78, C[2], 0.3 * rise * fa);
  oniFace(p, -42, -2, 14 * rise, C[1], C[0], C[3], 0.55 * rise * fa);
  oniFace(p, 42, -2, 14 * rise, C[1], C[0], C[3], 0.55 * rise * fa);
  oniFace(p, 0, -12, 23 * rise * pulse, C[2], C[0], C[4], 0.9 * rise * fa);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI + 0.22 + (i / 8) * (Math.PI - 0.44), age = t - 0.3 - i * 0.04;
    if (age < 0) continue;
    const from = [0, -12], reach = 62 + (i % 3) * 7, grow = ease(Math.min(1, age / 0.12));
    const conv = ease(Math.max(0, (t - 0.68) / 0.12));
    const tip = [Math.cos(a) * reach * grow * (1 - conv * 0.85), -12 + Math.sin(a) * reach * 0.8 * grow * (1 - conv * 0.85)];
    p.beam(from[0], from[1], tip[0], tip[1], 3.2, C[3], 0.55 * fa);
    p.beam(from[0], from[1], tip[0], tip[1], 1.4, WHITE, fa);
    p.tri(tip[0], tip[1], tip[0] - Math.cos(a) * 9 - Math.sin(a) * 2.5, tip[1] - Math.sin(a) * 8 + Math.cos(a) * 2.5, tip[0] - Math.cos(a) * 9 + Math.sin(a) * 2.5, tip[1] - Math.sin(a) * 8 - Math.cos(a) * 2.5, C[4], fa);
  }
  const cut = t - 0.78;
  if (cut > 0) {
    const g = ease(Math.min(1, cut / 0.1)), k = fade(cut, 0.1, 0.3);
    bladeStroke(p, [-50, -50], [0, -8], [50, 38], g, 0, 9, C[3], C[2], WHITE, k);
    bladeStroke(p, [50, -50], [0, -8], [-50, 38], g, 0, 9, C[3], C[2], WHITE, k);
    p.glow(0, -8, 40 + 30 * g, WHITE, 0.6 * k);
    p.ring(0, -8, 10 + 56 * ease(cut / 0.3), 3, C[3], k);
    for (let i = 0; i < 14; i++) { const an = h(i) * 6.28, d = 12 + 60 * ease(cut / 0.3) * (0.4 + h(i + 5)); p.dot(Math.cos(an) * d, -8 + Math.sin(an) * d * 0.8, C[4], k); }
  }
}
