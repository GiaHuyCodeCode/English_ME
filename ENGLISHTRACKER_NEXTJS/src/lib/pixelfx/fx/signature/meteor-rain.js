// Hand-drawn: rubble floats up weightlessly, then, released, rains down in a cascade (Zero Gravity: Comet Home / Meteor Shower).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, PAL5 } from "./_sig.js";
export const meta = { name: "Meteor rain", desc: "Fifteen rocks drift upward with a pink glow, hang for a beat, and then the whole field drops at once with dust.", tags: ["signature", "gravity", "rocks", "impact", "one-shot"], size: [220, 150], origin: [110, 98], duration: 1.15, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 147 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.86, 1);
  shockRing(p, 0, 4, 10 + 50 * ease(Math.min(1, u / 0.3)), 3 + 10 * ease(Math.min(1, u / 0.3)), 1.6, C[3], (1 - ease(Math.max(0, (u - 0.5) / 0.3))) * 0.8 * fa);
  for (let i = 0; i < 16; i++) {
    const bx = (h(i) - 0.5) * 100, up = ease(Math.min(1, u / 0.45)), by0 = 4, top = -(26 + 50 * h(i + 3)), fall = Math.max(0, (u - 0.55 - h(i + 5) * 0.12) / 0.3), y = by0 + (top - by0) * up + (by0 - top + 6) * fall * fall, r = 3 + 4 * h(i + 7), rot = h(i + 9) * 6 + u * 4;
    const a = u > 0.88 ? fa : 1; p.poly([[bx + Math.cos(rot) * r, y + Math.sin(rot) * r], [bx + Math.cos(rot + 2) * r, y + Math.sin(rot + 2) * r], [bx + Math.cos(rot + 4) * r * 0.8, y + Math.sin(rot + 4) * r * 0.8]], i % 2 ? C[1] : C[2], a); p.dot(bx + 1, y - 1, C[4], a * 0.7);
    if (fall > 0.9) p.glow(bx, 4, 8, C[3], 0.5 * fa);
    if (up < 1) p.glow(bx, y, 6, C[3], 0.3);
  }
}
