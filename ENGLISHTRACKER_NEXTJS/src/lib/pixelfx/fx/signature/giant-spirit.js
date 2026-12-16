// Hand-drawn: a towering armoured spirit rising behind the hero, blade raised (Susanoo, Mahoraga, Kishin armour, Titan).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, PAL5 } from "./_sig.js";

export const meta = {
  name: "Giant spirit", desc: "A ghostly armoured giant rises from the floor: horned helm with glowing eye slits, broad pauldrons, ribbed chest, arms lifting a great blade.",
  tags: ["signature", "spirit", "giant", "armour", "floor", "one-shot"], size: [170, 150], origin: [64, 144], duration: 1.5, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 6 },
};

export function drawGiant(p, t, o, variant = 'armour') {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1), rise = ease(u / 0.35), H = 118 * rise;
  if (H < 8) return;
  const cx = 26, top = -H, y = (f) => top + H * f, poly = (pts, c, a) => p.poly(pts, c, a * fa);
  p.glow(cx, y(0.5), 80, C[3], 0.25 * fa);
  // legs, then the torso
  poly([[cx - 18, y(0.62)], [cx - 4, y(0.62)], [cx - 6, 0], [cx - 20, 0]], C[1], 0.85);
  poly([[cx + 4, y(0.62)], [cx + 18, y(0.62)], [cx + 20, 0], [cx + 6, 0]], C[1], 0.85);
  poly([[cx - 22, y(0.27)], [cx + 22, y(0.27)], [cx + 15, y(0.66)], [cx - 15, y(0.66)]], C[2], 0.85);
  for (let r = 0; r < 4; r++) p.line(cx - 15 + r, y(0.36 + r * 0.06), cx + 15 - r, y(0.36 + r * 0.06), C[4], fa);
  p.line(cx, y(0.27), cx, y(0.66), C[3], fa);
  // pauldrons
  for (const s of [-1, 1]) {
    poly([[cx + s * 14, y(0.24)], [cx + s * 36, y(0.27)], [cx + s * 32, y(0.38)], [cx + s * 16, y(0.34)]], C[1], 0.95);
    p.line(cx + s * 14, y(0.24), cx + s * 36, y(0.27), C[4], fa); p.line(cx + s * 36, y(0.27), cx + s * 32, y(0.38), C[3], fa);
  }
  // helm: horns, face plate, eye slits
  poly([[cx - 11, y(0.04)], [cx + 11, y(0.04)], [cx + 9, y(0.2)], [cx - 9, y(0.2)]], C[1], 1);
  p.line(cx - 11, y(0.04), cx + 11, y(0.04), C[4], fa);
  for (const s of [-1, 1]) { p.beam(cx + s * 10, y(0.05), cx + s * 18, top - 10, 3, C[3], fa); }
  p.rect(cx - 8, y(0.11), 6, 2, WHITE, fa); p.rect(cx + 2, y(0.11), 6, 2, WHITE, fa);
  p.glow(cx, y(0.11), 14, WHITE, 0.4 * fa);
  if (variant === 'susanoo') {
    // wings of rib-feathers behind the shoulders, and a drawn bow
    for (const s of [-1, 1]) for (let f = 0; f < 5; f++) p.line(cx + s * 22, y(0.3), cx + s * (44 + f * 7), y(0.1 + f * 0.1), f % 2 ? C[3] : C[4], fa);
    p.arc(cx + 58, y(0.35), 24, 2.5, -1.1, 1.1, WHITE, fa); p.line(cx + 40, y(0.35), cx + 78, y(0.35), C[4], fa);
  }
  if (variant === 'titan') {
    // no armour: a hunched, bare giant breathing steam, with a raised fist
    p.beam(cx + 34, y(0.3), cx + 52, y(0.1), 11, C[2], fa); p.disc(cx + 54, y(0.07), 9, C[3], fa); p.ring(cx + 54, y(0.07), 9, 1.5, C[0], fa);
    for (let i = 0; i < 14; i++) p.px(cx + (h(i) - 0.5) * 70, y(0.05) - ((t * 38 + h(i + 9) * 50) % 40), WHITE);
    for (let k = 0; k < 6; k++) p.rect(cx - 6 + k * 2, y(0.16), 1, 2, WHITE, fa);
    return;
  }
  // raised arm with the great blade
  p.beam(cx + 32, y(0.3), cx + 50, y(0.08), 8, C[2], fa); p.disc(cx + 50, y(0.08), 5, C[3], fa);
  p.glowLine(cx + 50, y(0.08), cx + 96, top - 26, 14, C[3], 0.45 * fa);
  p.beam(cx + 50, y(0.08), cx + 96, top - 26 - Math.sin(t * 6) * 2, 5, C[4], fa); p.line(cx + 50, y(0.08), cx + 96, top - 26, WHITE, fa);
  for (let i = 0; i < 12; i++) p.px(cx + (h(i) - 0.5) * 60, -((t * 45 + h(i + 5) * 110) % H), i % 2 ? C[4] : C[3]);
}
export const draw = (p, t, o) => drawGiant(p, t, o, "armour");
