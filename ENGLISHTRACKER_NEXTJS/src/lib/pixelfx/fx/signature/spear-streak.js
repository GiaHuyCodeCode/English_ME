// Hand-drawn: a long thin spear hurled across the screen leaving a bright wake, ending in a star burst (Gae Bolg, Brionac, thunder spear).
import { WHITE } from "../../core/index.js";
import { ramp, ease, fade, PAL5 } from "./_sig.js";

export const meta = {
  name: "Spear streak", desc: "A needle-bright spear flies in a straight line, afterimages stacked behind it, and pins the target in a four-point flash.",
  tags: ["signature", "spear", "thrust", "directional", "one-shot"], size: [240, 70], origin: [8, 35], duration: 0.6, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 13 },
};

export function draw(p, t, o) {
  const C = ramp(o), u = t / meta.duration, fa = fade(u, 0.8, 1), tip = 6 + ease(u / 0.6) * 196;
  const len = 52;
  for (let e = 4; e >= 1; e--) p.line(tip - len - e * 12, 0, tip - e * 12, 0, C[2], (0.5 / e) * fa);
  p.glowLine(tip - len, 0, tip, 0, 9, C[3], 0.45 * fa);
  p.line(tip - len, 0, tip - 8, 0, C[2], fa);
  p.beam(tip - len, 0, tip, 0, 3.6, C[3], fa); p.beam(tip - 14, 0, tip, 0, 5, C[4], fa);
  p.line(tip - len, 0, tip, 0, WHITE, fa);
  p.tri(tip, 0, tip - 10, -4, tip - 10, 4, WHITE, fa);
  p.tri(tip - 10, -4, tip - 14, 0, tip - 10, 4, C[3], fa);
  if (u > 0.58) {
    const s = ease((u - 0.58) / 0.3);
    p.line(tip - 22 * s, 0, tip + 22 * s, 0, WHITE, (1 - s) * fa); p.line(tip, -22 * s, tip, 22 * s, WHITE, (1 - s) * fa);
    p.ring(tip, 0, 6 + 24 * s, 2, C[3], (1 - s) * fa); p.glow(tip, 0, 24, C[3], 0.5 * (1 - s));
  }
}
