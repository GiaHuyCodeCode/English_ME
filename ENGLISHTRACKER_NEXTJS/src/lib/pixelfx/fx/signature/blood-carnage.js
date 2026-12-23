// Hand-drawn: Power's Blood Devil erupts a jagged crown of five colossal scarlet blood spears from a crimson shockwave.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Blood carnage", desc: "A crown of five jagged scarlet blood spears erupts skyward from a crimson ground shockwave.", tags: ["signature", "blood", "spear", "burst", "one-shot"], size: [220, 150], origin: [110, 78], duration: 0.95, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 434 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const k = ease(Math.min(1, u / 0.34));
  const spears = [[-66, -42], [-34, -68], [0, -76], [34, -68], [66, -42]];
  for (let i = 0; i < spears.length; i++) {
    const [sx, sy] = spears[i];
    const tx = sx * k, ty = 44 + (sy - 44) * k;
    p.beam(sx * 0.4, 46, tx, ty, 14, C[0], 0.9 * fa);
    p.beam(sx * 0.4, 46, tx, ty, 8.5, C[1], fa);
    p.beam(sx * 0.4, 46, tx, ty, 3.5, C[2], fa);
    p.tri(tx, ty - 12, tx - 8, ty + 6, tx + 8, ty + 6, WHITE, fa);
  }
  if (u > 0.28) {
    const e = ease((u - 0.28) / 0.72);
    shockRing(p, 0, 38, 22 + 76 * e, 8 + 26 * e, 6.5, C[1], fa);
    burst(p, 0, 10, e, C, fa, h, 1.35);
  }
}
