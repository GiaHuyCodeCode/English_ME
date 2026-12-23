// Hand-drawn: Furina's grand Fontaine opera spotlights open over a sweeping tidal wave ribbon bursting with luminous hydro spheres.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, shockRing, burst, PAL5 } from "./_sig.js";

export const meta = {
  name: "Opera deluge",
  desc: "Golden stage curtains and blue spotlights illuminate a sweeping hydro ribbon wave and bursting crystal water spheres.",
  tags: ["signature", "water", "stage", "wave", "one-shot"],
  size: [220, 150],
  origin: [110, 78],
  duration: 1.0,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 309 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const k = ease(Math.min(1, u / 0.35));
  p.tri(-62, -74, -14, -74, -8, 42, C[1], 0.3 * k * fa);
  p.tri(14, -74, 62, -74, 8, 42, C[2], 0.28 * k * fa);
  bladeStroke(p, [-94, 44], [-22, -52], [90, 12], ease(u * 1.35), Math.max(0, u - 0.38), 22, C[0], C[1], C[2], fa);
  bladeStroke(p, [-90, 20], [16, 56], [92, -26], ease(u * 1.2), Math.max(0, u - 0.45), 15, C[1], C[2], WHITE, 0.95 * fa);
  for (let i = 0; i < 10; i++) {
    const an = (i / 10) * 6.2832 + u * 2.2, d = 18 + 44 * ease(u);
    const bx = Math.cos(an) * d, by = -4 + Math.sin(an) * d * 0.55;
    p.disc(bx, by, 7 - (i % 3), C[1], 0.9 * fa);
    p.disc(bx, by, 4.5 - (i % 2), C[2], fa);
    p.disc(bx - 1.5, by - 1.5, 1.8, WHITE, fa);
  }
  if (u > 0.35) {
    const e = ease((u - 0.35) / 0.65);
    shockRing(p, 0, 12, 16 + 68 * e, 8 + 26 * e, 6, C[1], fa);
    shockRing(p, 0, 12, 14 + 66 * e, 7 + 24 * e, 2.5, C[2], fa);
    burst(p, 12, -2, e, C, fa, h, 1.2);
  }
}
