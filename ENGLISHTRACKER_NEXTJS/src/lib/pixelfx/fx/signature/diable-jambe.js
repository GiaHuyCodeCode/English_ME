// Hand-drawn: a leg glowing white-hot sweeps up in one flaming arc and a fire-ringed kick lands (Diable Jambe, Premier Hachis, Concassé).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, bez, rays, PAL5 } from "./_sig.js";

export const meta = {
  name: "Diable jambe", desc: "A thick flame arc follows a kicking leg up and over, flame tongues streaming off it; the foot lands in a ring of fire and sparks.",
  tags: ["signature", "kick", "fire", "impact", "one-shot"], size: [170, 130], origin: [60, 74], duration: 0.75, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 17 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.7, 1);
  const A = [-8, 30], B = [34, -64], D = [78, 10];
  const head = ease(Math.min(1, u / 0.4)), tail = Math.max(0, (u - 0.35) / 0.4);
  bladeStroke(p, A, B, D, head, Math.min(0.9, tail), 16, C[2], C[3], WHITE, fa);
  const tip = bez(A, B, D, head);
  for (let i = 0; i < 16; i++) {
    const s = Math.max(0, head - 0.5 * (i / 16)) * (1 - tail * 0.6), q = bez(A, B, D, s), fl = 5 + 9 * h(i) * (0.5 + 0.5 * Math.sin(t * 28 + i));
    p.tri(q[0] - 3, q[1] - 2, q[0] + 3, q[1] - 2, q[0] - 6 - fl * 0.3, q[1] - 6 - fl, i % 2 ? C[2] : C[3], 0.8 * fa);
  }
  if (head < 1) p.glow(tip[0], tip[1], 16, WHITE, 0.6);
  const land = (u - 0.38) / 0.62;
  if (land > 0) {
    const s = ease(land);
    p.glow(D[0], D[1], 22 + 22 * s, C[3], 0.7 * (1 - land));
    p.ring(D[0], D[1], 6 + 34 * s, 5, C[2], (1 - land) * fa); p.ring(D[0], D[1], 4 + 24 * s, 2, C[4], (1 - land) * fa);
    rays(p, D[0], D[1], 10, 6, 14 + 30 * s, 0.14, 0.2, C[3], (1 - land) * fa);
    for (let i = 0; i < 14; i++) { const an = h(i + 9) * 6.28, d = 8 + 44 * s * (0.4 + h(i + 3)); p.dot(D[0] + Math.cos(an) * d, D[1] + Math.sin(an) * d * 0.8 - 8 * s, i % 2 ? C[4] : C[3], (1 - land) * fa); }
  }
}
