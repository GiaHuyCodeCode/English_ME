// Roy Mustang: Flame Alchemy Snap — a crisp spark trail snaps from the hero and triggers 3 sequential pinpoint fire columns.
import { WHITE, hex } from "../../core/index.js";
import { rnd, ease, fade, burst } from "./_sig.js";

export const meta = {
  name: "Snap inferno",
  desc: "A sharp ignition spark snaps across the air and detonates three sequential flame columns under the target.",
  tags: ["signature", "fire", "alchemy", "one-shot"],
  size: [260, 128],
  origin: [44, 78],
  duration: 0.9,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { seed: 205, reach: 145 },
};

const C = [hex("#450a0a"), hex("#dc2626"), hex("#f97316"), hex("#fde047"), WHITE];

export function draw(p, t, o) {
  const h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1), reach = o.reach || 145;

  // Snap spark at hero hand (0..0.24)
  if (u < 0.28) {
    const k = ease(u / 0.22);
    p.glow(0, -14, 14 * (1 - k * 0.5), C[3], 0.9);
    p.disc(0, -14, 4 * (1 - k * 0.6), WHITE, 1);
    p.beam(0, -14, reach * k, -10, 2, C[3], 1 - k * 0.3);
  }

  // Three staggered precision fire columns
  const offsets = [-22, 0, 22];
  const starts = [0.2, 0.34, 0.48];
  for (let i = 0; i < 3; i++) {
    const lu = (u - starts[i]) / 0.46;
    if (lu <= 0) continue;
    const e = ease(Math.min(1, lu)), cx = reach - 14 + offsets[i];
    const hgt = 72 * Math.sin(Math.min(1, e * 1.35) * Math.PI * 0.65);
    const a = (1 - Math.max(0, (lu - 0.6) / 0.4)) * fa;
    p.beam(cx, 12, cx, 12 - hgt, 16 * (1 - e * 0.3), C[1], 0.8 * a);
    p.beam(cx, 12, cx, 12 - hgt * 0.9, 10 * (1 - e * 0.3), C[2], a);
    p.beam(cx, 12, cx, 12 - hgt * 0.8, 4 * (1 - e * 0.3), WHITE, a);
    burst(p, cx, -8, e, C, a * 0.7, h, 0.75);
  }
}
