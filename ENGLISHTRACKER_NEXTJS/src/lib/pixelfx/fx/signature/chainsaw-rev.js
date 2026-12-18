// Hand-drawn: arm-blades roar to life, chainsaw teeth spin on the edge and the cut sprays red mist (Chainsaw Man: Chainsaw Arm).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Chainsaw rev", desc: "A toothed blade bar tilts up, its teeth crawl round the edge, it chews through the target and a blood fountain sprays.", tags: ["signature", "chainsaw", "slash", "blood", "one-shot"], size: [220, 140], origin: [110, 76], duration: 0.9, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 157 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1), k = ease(Math.min(1, u / 0.25)), sw = ease(Math.min(1, Math.max(0, (u - 0.2) / 0.5))), an = -1.05 + sw * 1.4;
  for (const sgn of [0]) { const L = 56 * k, ex = Math.cos(an) * L, ey = Math.sin(an) * L, nx = -Math.sin(an) * 7, ny = Math.cos(an) * 7;
    p.poly([[-nx, -ny], [ex - nx, ey - ny], [ex + nx, ey + ny], [nx, ny]], C[1], fa); p.poly([[-nx * 0.6, -ny * 0.6], [ex - nx * 0.6, ey - ny * 0.6], [ex + nx * 0.6, ey + ny * 0.6], [nx * 0.6, ny * 0.6]], C[2], fa);
    for (let i = 0; i < 14; i++) { const s = ((i / 14 + t * 3) % 1), x = ex * s, y = ey * s; p.tri(x + nx, y + ny, x + nx * 1.7 + Math.cos(an) * 2, y + ny * 1.7 + Math.sin(an) * 2, x + nx + Math.cos(an) * 4, y + ny + Math.sin(an) * 4, WHITE, fa); p.tri(x - nx, y - ny, x - nx * 1.7 + Math.cos(an) * 2, y - ny * 1.7 + Math.sin(an) * 2, x - nx + Math.cos(an) * 4, y - ny + Math.sin(an) * 4, C[4], fa); }
    p.disc(ex, ey, 5, C[3], fa); }
  if (u > 0.3) { const e = (u - 0.3) / 0.7; for (let i = 0; i < 26; i++) { const sp = 20 + 60 * h(i), an2 = -1.9 + 1.2 * h(i + 5), x = 32 + Math.cos(an2) * sp * e, y = 8 + Math.sin(an2) * sp * e + 90 * e * e * 0.5; p.disc(x, y, 1.8 + h(i + 2) * 1.4, i % 2 ? C[2] : C[3], (1 - e) * fa); } burst(p, 32, 8, ease(e), C, fa * 0.7, h, 0.9); }
}
