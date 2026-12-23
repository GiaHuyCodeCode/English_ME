// Hand-drawn: Sakura Kinomoto's golden sun-and-moon Clow magic circle spins beneath winged cards and a pink starlight pillar.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, rays, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Clow star circle", desc: "An ornate golden sun-and-moon Clow magic circle erupts with flying starlight cards and winged beams.", tags: ["signature", "magic", "card", "star", "one-shot"], size: [220, 150], origin: [110, 78], duration: 1.0, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 422 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const k = ease(Math.min(1, u / 0.34));
  p.ring(0, 0, 48 * k, 8, C[0], 0.9 * fa);
  p.ring(0, 0, 48 * k, 4.5, C[1], fa);
  p.ring(0, 0, 32 * k, 3, C[2], fa);
  rays(p, 0, 0, 8, 6, 46 * k, 0.18, u * 1.6, C[1], fa);
  rays(p, 0, 0, 8, 3, 32 * k, 0.1, -u * 1.6, C[2], fa);
  for (let i = 0; i < 6; i++) {
    const an = (i / 6) * 6.2832 + u * 2.2, d = 24 + 38 * k;
    const cx = Math.cos(an) * d, cy = Math.sin(an) * d * 0.72;
    p.rect(cx - 6, cy - 8, 12, 16, C[1], fa);
    p.rect(cx - 4, cy - 6, 8, 12, C[3], fa);
    p.disc(cx, cy, 2, C[2], fa);
  }
  if (u > 0.34) {
    const e = ease((u - 0.34) / 0.66);
    shockRing(p, 0, 0, 18 + 64 * e, 18 + 64 * e, 5, C[2], fa);
    burst(p, 0, 0, e, C, fa, h, 1.25);
  }
}
