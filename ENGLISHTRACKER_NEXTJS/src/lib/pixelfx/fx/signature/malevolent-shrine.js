// Hand-drawn dual-layer Domain (Sukuna — Malevolent Shrine / Phục Ma Ngự Trù Tử):
// drawBack: demonic bone shrine torii pillars, roof & giant oni skull rising behind the fighters.
// draw: 32 razor Dismantle/Cleave lattice slashes + World-Cutting Slash in front across the target.
import { WHITE, hex } from "../../core/index.js";
import { ramp, rnd, ease, fade, oniFace, bladeStroke, burst, shockRing, rays } from "./_sig.js";

export const meta = {
  name: "Malevolent shrine",
  desc: "A bone shrine and demon skull rise behind the fighters as hundreds of invisible cuts shred space, ending in a world-cutting cleave.",
  tags: ["signature", "domain", "slash", "curse", "ultimate", "one-shot"],
  size: [260, 150],
  origin: [130, 96],
  duration: 1.15,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: [hex("#16050a"), hex("#7f1d1d"), hex("#dc2626"), hex("#fca5a5"), WHITE], seed: 202 },
};

export function drawBack(p, t, o) {
  const C = ramp(o), u = t / meta.duration, fa = fade(u, 0.84, 1);
  const shrineAlpha = Math.min(1, u / 0.22) * fa;
  p.glow(0, -18, 64 * Math.min(1, u / 0.25), C[2], 0.38 * shrineAlpha);
  for (const sx of [-52, 52]) {
    p.rect(sx - 5, -48, 10, 62, C[0], 0.92 * shrineAlpha);
    p.rect(sx - 3, -46, 6, 58, C[1], 0.82 * shrineAlpha);
  }
  p.poly([[-70, -48], [0, -64], [70, -48], [58, -40], [-58, -40]], C[1], 0.92 * shrineAlpha);
  p.rect(-62, -34, 124, 6, C[2], 0.78 * shrineAlpha);
  oniFace(p, 0, -24, 17, C[0], C[1], C[3], 0.92 * shrineAlpha);
}

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.84, 1);
  for (let i = 0; i < 32; i++) {
    const st = 0.08 + i * 0.016, k = (u - st) / 0.14;
    if (k < 0 || k > 1) continue;
    const an = h(i) * 3.14, cx = (h(i + 5) - 0.5) * 76, cy = -12 + (h(i + 9) - 0.5) * 44;
    const L = 24 + 26 * h(i + 13), x = Math.cos(an) * L, y = Math.sin(an) * L, e = Math.min(1, k * 2.2);
    p.beam(cx - x, cy - y, cx - x + 2 * x * e, cy - y + 2 * y * e, 1.8, i % 3 ? WHITE : C[3], (1 - k) * fa);
  }
  if (u > 0.56) {
    const a = ease(Math.min(1, (u - 0.56) / 0.16)), e = ease((u - 0.56) / 0.44);
    bladeStroke(p, [-95, -52], [6, -8], [95, 36], a, Math.max(0, (u - 0.74) / 0.24), 16, C[1], C[2], WHITE, fa);
    rays(p, 0, -10, 10, 6, 18 + 54 * e, 0.14, 0.2, C[3], (1 - e * 0.6) * fa);
    shockRing(p, 0, 8, 12 + 70 * e, 5 + 8 * e, 2.5, C[2], (1 - e * 0.5) * fa);
    burst(p, 0, -10, ease((u - 0.62) / 0.38), C, fa * 0.85, h, 1.3);
  }
}
