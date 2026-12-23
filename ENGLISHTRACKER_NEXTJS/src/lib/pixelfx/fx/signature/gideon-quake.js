// Hand-drawn: Diane's Gideon war-hammer slams down erupting massive golden-earth rock pillars and a seismic shockwave.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Gideon quake", desc: "A colossal war hammer crushes the earth, raising jagged diamond-edged stone pillars in a seismic quake.", tags: ["signature", "earth", "hammer", "quake", "one-shot"], size: [220, 150], origin: [110, 78], duration: 1.0, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 405 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const drop = ease(Math.min(1, u / 0.28));
  if (u < 0.48) {
    const hy = -72 + 94 * drop;
    p.rect(-26, hy - 18, 52, 32, C[0], fa);
    p.rect(-22, hy - 14, 44, 24, C[1], fa);
    p.rect(-18, hy - 10, 36, 8, C[2], fa);
  }
  if (u > 0.24) {
    const e = ease((u - 0.24) / 0.76);
    const cols = [[-68, 54], [-34, 82], [0, 96], [34, 82], [68, 54]];
    for (let i = 0; i < cols.length; i++) {
      const [cx, ch] = cols[i], hh = ch * Math.min(1, e * 1.45);
      p.rect(cx - 12, 46 - hh, 24, hh, C[0], fa);
      p.rect(cx - 8, 46 - hh + 2, 16, Math.max(0, hh - 2), C[1], fa);
      p.rect(cx - 4, 46 - hh + 4, 6, hh * 0.6, C[2], fa);
    }
    shockRing(p, 0, 42, 22 + 76 * e, 8 + 24 * e, 6, C[1], fa);
    shockRing(p, 0, 42, 20 + 70 * e, 6 + 20 * e, 3, WHITE, fa);
    burst(p, 0, 12, e, C, fa, h, 1.3);
  }
}
