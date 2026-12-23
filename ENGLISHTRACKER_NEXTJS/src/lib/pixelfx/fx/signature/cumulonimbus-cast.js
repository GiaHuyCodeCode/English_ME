// Hand-drawn: Roxy Migurdia's king-class Cumulonimbus aligns triple royal water rune rings and drops an indigo torrential storm.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Cumulonimbus cast", desc: "Royal indigo water magic circles stack overhead and rain down a dense king-class storm barrage.", tags: ["signature", "water", "magic", "rain", "one-shot"], size: [220, 150], origin: [110, 78], duration: 1.0, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 414 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const k = ease(Math.min(1, u / 0.32));
  shockRing(p, 0, -48, 72 * k, 18 * k, 7, C[0], fa);
  shockRing(p, 0, -48, 70 * k, 16 * k, 4, C[1], fa);
  shockRing(p, 0, -48, 48 * k, 11 * k, 3, C[2], fa);
  if (u > 0.22) {
    const e = ease((u - 0.22) / 0.78);
    for (let i = 0; i < 9; i++) {
      const rx = -64 + i * 16;
      const top = -42 + ((u * 2.4 + h(i)) % 1) * 44;
      p.beam(rx, top, rx - 8, top + 46, 8, C[0], 0.85 * fa);
      p.beam(rx, top, rx - 8, top + 46, 4.5, C[1], fa);
      p.beam(rx, top, rx - 8, top + 46, 2, WHITE, fa);
    }
    shockRing(p, 0, 42, 18 + 74 * e, 8 + 24 * e, 6, C[1], fa);
    burst(p, 0, 28, e, C, fa, h, 1.25);
  }
}
