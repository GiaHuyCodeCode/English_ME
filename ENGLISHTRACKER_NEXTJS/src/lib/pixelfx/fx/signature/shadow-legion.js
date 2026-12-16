// Hand-drawn: ranks of shadow soldiers rising from the floor and marching forward, eyes alight (Shadow Army, Ten Shadows, Black Sky).
import { ramp, rnd, ease, fade, PAL5 } from "./_sig.js";

export const meta = {
  name: "Shadow legion", desc: "Three ranks of spear-carrying silhouettes climb out of the floor and march at the target, eyes glowing, wisps rising off them.",
  tags: ["signature", "army", "shadow", "summon", "floor", "one-shot"], size: [270, 90], origin: [40, 80], duration: 1.5, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 9 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1);
  p.glow(80, -6, 90, C[2], 0.35 * fa);
  for (let row = 2; row >= 0; row--) for (let col = 0; col < 7; col++) {
    const i = row * 7 + col, g = ease((u - h(i) * 0.25) / 0.3);
    if (g <= 0) continue;
    const x = 8 + col * 30 + row * 11 + ease(u) * 36, y = -row * 5, H = 30 * g, k = 1 - row * 0.12;
    const fill = (x0, y0, w, hh, c) => p.rect(x0, y0, w, hh, c, fa);
    fill(x - 6, y - H, 13, H, C[1]); fill(x - 5, y - H + 1, 11, H - 1, C[0]);
    fill(x - 5, y - H - 9, 11, 9, C[1]); fill(x - 4, y - H - 8, 9, 8, C[0]);
    p.line(x + 9, y, x + 9, y - H - 16, C[2], fa); p.tri(x + 9, y - H - 22, x + 6, y - H - 15, x + 12, y - H - 15, C[3], fa);
    if (g > 0.7) { fill(x - 3, y - H - 6, 3, 2, C[4]); fill(x + 1, y - H - 6, 3, 2, C[4]); }
    p.px(x - 4 + Math.sin(t * 6 + i) * 3, y - H - 12 - ((t * 24 + i * 3) % 14), C[3]);
  }
}
