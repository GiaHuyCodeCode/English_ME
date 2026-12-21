// Han Sooyoung: Black Flame Dragon — abyssal black-violet ink coils into a dragon jaw that engulfs the target.
import { WHITE, hex } from "../../core/index.js";
import { rnd, ease, fade, bladeStroke, burst } from "./_sig.js";

export const meta = {
  name: "Black flame ink",
  desc: "Jet-black ink and violet embers coil into a roaring black-flame dragon strike.",
  tags: ["signature", "shadow", "fire", "ink", "one-shot"],
  size: [240, 128],
  origin: [52, 76],
  duration: 0.9,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { seed: 207, reach: 140 },
};

const C = [hex("#05030a"), hex("#1e1b4b"), hex("#7e22ce"), hex("#c084fc"), WHITE];

export function draw(p, t, o) {
  const h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1), reach = o.reach || 140;
  const a = ease(Math.min(1, u / 0.45));
  const tail = Math.max(0, (u - 0.55) / 0.35);
  bladeStroke(p, [0, -8], [reach * 0.45, -34], [reach - 10, -10], a, tail, 15, C[2], C[0], C[3], fa);

  const hx = a * (reach - 12), hy = -10 - Math.sin(a * Math.PI) * 14;
  p.glow(hx, hy, 20, C[2], 0.7 * fa);
  p.tri(hx + 12, hy, hx - 8, hy - 10, hx - 4, hy + 2, C[0], fa);
  p.tri(hx + 10, hy + 4, hx - 8, hy + 12, hx - 4, hy + 2, C[2], fa);
  p.dot(hx + 2, hy - 3, C[3], fa);

  if (u > 0.42) burst(p, reach - 12, -10, ease((u - 0.42) / 0.5), C, fa, h, 1.0);
}
