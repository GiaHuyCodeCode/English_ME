// Hand-drawn 2-act signature (Uzui Tengen — Sound Breathing: Score):
// Act 1 (u < 0.56): Twin Nichirin cleavers linked by a golden chain spin forward along a glowing 3-line musical staff,
// dropping rhythmic explosive beads toward the boss.
// Act 2 (u >= 0.56): Simultaneous jewel-toned detonation at the boss with double shock rings, starburst rays & diamond sparks.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, rays, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Sound score",
  desc: "Twin chained Nichirin blades carve a glowing musical staff across the arena, planting explosive beats that detonate together in a dazzling burst.",
  tags: ["signature", "explosion", "rhythm", "directional", "one-shot"],
  size: [260, 140],
  origin: [14, 76],
  duration: 1.05,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 139, reach: 150 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.84, 1);
  const X = Math.max(56, o.reach - 8);

  if (u < 0.56) {
    const k = u / 0.56;
    const headX = 12 + (X - 12) * ease(Math.min(1, k * 1.05));
    // Glowing 3-line musical staff stretching from hero toward boss
    for (let s = -1; s <= 1; s++) {
      p.line(8, -14 + s * 6, headX, -14 + s * 6, s === 0 ? C[3] : C[1], 0.55 * (1 - k * 0.2));
    }
    // Spinning chained Nichirin blades at the leading edge
    const ang = t * 24;
    const bx = headX, by = -14;
    for (let b = 0; b < 2; b++) {
      const a = ang + b * Math.PI;
      const dx = Math.cos(a) * 14, dy = Math.sin(a) * 10;
      p.line(bx - dx, by - dy, bx + dx, by + dy, C[4], 0.95);
      p.tri(bx + dx, by + dy, bx + dx * 0.5 - dy * 0.35, by + dy * 0.5 + dx * 0.35, bx + dx * 1.25, by + dy * 1.25, WHITE, 0.9);
    }
    p.ring(bx, by, 13, 2, C[3], 0.75);
    // 5 rhythmic explosive notes planted along the staff
    for (let i = 0; i < 5; i++) {
      const st = 0.08 + i * 0.16;
      if (k < st) continue;
      const nx = 20 + (X - 24) * (i / 4);
      const ny = -14 + ((i % 2) * 2 - 1) * 6;
      const pulse = 1 + 0.35 * Math.sin(t * 28 + i * 1.7);
      p.glow(nx, ny, 10 * pulse, C[3], 0.6);
      p.disc(nx, ny, 3.2 * pulse, C[2], 0.95);
      p.disc(nx, ny, 1.6, WHITE, 0.95);
      p.line(nx + 2.5, ny, nx + 2.5, ny - 10, C[4], 0.85);
    }
  } else {
    // Act 2: Simultaneous grand detonation at the boss
    const s = ease((u - 0.56) / 0.44);
    const cx = X, cy = -14;
    p.glow(cx, cy, 34 + 54 * s, C[3], 0.85 * (1 - s * 0.85) * fa);
    p.disc(cx, cy, 24 * (1 - s) + 4, WHITE, (1 - s * 0.7) * fa);
    p.disc(cx, cy, 18 * (1 - s * 0.6), C[3], (1 - s * 0.5) * fa);
    rays(p, cx, cy, 14, 6, 18 + 62 * s, 0.16, 0.35 + t * 2, C[4], (1 - s * 0.6) * fa);
    shockRing(p, cx, cy + 10, 10 + 78 * s, 4 + 8 * s, 2.5, C[3], (1 - s * 0.5) * fa);
    shockRing(p, cx, cy + 10, 6 + 48 * s, 3 + 5 * s, 2, C[4], (1 - s * 0.4) * fa);
    // Jewelled diamond sparks bursting outward
    for (let i = 0; i < 18; i++) {
      const an = h(i + 3) * 6.283;
      const dist = 10 + 56 * s * (0.45 + h(i + 11) * 0.7);
      const sx = cx + Math.cos(an) * dist;
      const sy = cy + Math.sin(an) * dist * 0.72;
      const col = i % 3 === 0 ? WHITE : i % 2 ? C[4] : C[2];
      p.tri(sx, sy - 3, sx + 2.5, sy, sx, sy + 3, col, (1 - s * 0.6) * fa);
      p.dot(sx - 1, sy, col, (1 - s * 0.6) * fa);
    }
  }
}
