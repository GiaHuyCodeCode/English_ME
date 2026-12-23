// Hand-drawn: Albedo's obsidian-gold Nazarick hex fortress opens to unleash a colossal dark-wing Ginnungagap battleaxe cleave.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Ginnungagap wall", desc: "An obsidian-gold fortress barrier parts as a massive dark-winged battleaxe cleaves downward.", tags: ["signature", "shield", "axe", "dark", "one-shot"], size: [220, 150], origin: [110, 78], duration: 1.0, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 408 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const k = ease(Math.min(1, u / 0.32));
  for (let i = 0; i < 6; i++) {
    const a1 = (i / 6) * 6.2832, a2 = ((i + 1) / 6) * 6.2832, r = 46 * k;
    p.beam(Math.cos(a1) * r, Math.sin(a1) * r, Math.cos(a2) * r, Math.sin(a2) * r, 9, C[0], 0.9 * fa);
    p.beam(Math.cos(a1) * r, Math.sin(a1) * r, Math.cos(a2) * r, Math.sin(a2) * r, 4.5, C[1], fa);
  }
  if (u > 0.25) {
    const e = ease((u - 0.25) / 0.75);
    bladeStroke(p, [-76, -64], [18, -12], [74, 58], Math.min(1, e * 1.5), Math.max(0, e - 0.45), 26, C[0], C[1], C[2], fa);
    p.beam(-72, -60, 72, 56, 5, WHITE, fa);
    shockRing(p, 16, 18, 16 + 62 * e, 10 + 30 * e, 5.5, C[2], fa);
    burst(p, 16, 18, e, C, fa, h, 1.3);
  }
}
