// Earth, flesh and stone: sand, diamond, golems, a giant slug, stone serpents and shields.
import { sig, seg, sOut, sIn, hold, at, oval, petal, flower, shard, star, glint, heart, hexa, crescent, gem, rubble, cracks, puff, body, seal, burst, rays, bladeStroke, fist, palm, clamp, TAU, STONE, WHITE } from "./_kit.js";
const { sin, cos, PI } = Math;

export const sandCoil = sig("Sand Coil", "The floor spins into a low coil of sand that tightens round the target's legs and flings it out in a fan.", { tags: ["earth", "sand"], d: 1 }, (p, u, C, h, fa) => {
  const k = sOut(u, 0, 0.5), tight = sIn(u, 0.4, 0.6), e = sOut(u, 0.6, 1);
  if (u < 0.66) for (let i = 0; i < 7; i++) { const y = 25 - i * 8.5 * k, r = (34 + Math.abs(i - 3) * 5) * (1 - tight * 0.5) * k; for (let j = 0; j < 9; j++) { const a0 = u * 16 + i * 0.8 + j * 0.42; p.beam(cos(a0) * r, y + sin(a0) * r * 0.2, cos(a0 + 0.42) * r, y + sin(a0 + 0.42) * r * 0.2, 5 * (j / 9) + 1, j > 6 ? C[3] : i % 2 ? C[1] : C[2], 1 - seg(u, 0.6, 0.66)); } }
  if (u > 0.58) { for (let i = 0; i < 30; i++) { const an = -PI + h(i) * PI, d = 12 + 54 * e * (0.4 + h(i + 6)); p.beam(...at(0, 12, an, d * 0.6), ...at(0, 12, an, d), 2.4, i % 3 ? C[2] : C[3], fa * (1 - e * 0.6)); } burst(p, 0, 0, e, C, fa, h, 0.9); }
});

export const diamondSkin = sig("Diamond Skin", "Facets click into place over a clenched fist until it is one cut diamond; it swings once and rings like a bell.", { tags: ["earth", "crystal"], d: 1.05, fwd: true }, (p, u, C, h, fa, o) => {
  const X = o.reach, f = sIn(u, 0.36, 0.52), x = 8 + (X - 26) * f, s = 16, cov = seg(u, 0.04, 0.34) * 9, y = -4;
  if (u < 0.62) { fist(p, x, y, s, 1, C, 1); const F = [[-1, -0.9], [0, -1.15], [0.95, -0.8], [1.25, 0], [0.95, 0.8], [0, 1.1], [-1, 0.85], [-1.2, 0]]; for (let i = 0; i < 8; i++) if (cov > i) { const a = F[i], b = F[(i + 1) % 8]; p.tri(x + a[0] * s, y + a[1] * s, x + b[0] * s, y + b[1] * s, x, y, i % 2 ? C[3] : C[2], 0.75); p.line(x + a[0] * s, y + a[1] * s, x, y, WHITE, 1); p.line(x + a[0] * s, y + a[1] * s, x + b[0] * s, y + b[1] * s, WHITE, 1); } if (f > 0) for (let i = 0; i < 5; i++) p.line(x - 26 - 20 * f, y - 14 + i * 7, x - 22, y - 14 + i * 7, C[3], 0.8); }
  const e = sOut(u, 0.52, 1); if (u > 0.52) { for (let i = 0; i < 3; i++) hexa(p, X, y, (10 + 40 * e) * (1 - i * 0.24), i ? C[3] : WHITE, fa * (1 - e * 0.7), 0, 0, i * 0.26); for (let i = 0; i < 10; i++) { const an = i * 0.63 + 0.2; gem(p, ...at(X, y, an, 10 + 34 * e), 4.5 * (1 - e * 0.4), C, fa); } p.disc(X, y, 16 * (1 - e), WHITE, fa); }
});

export const earthTitan = sig("Earth Titan", "A stone giant wades up out of the floor to its waist, joins both hands over its head and brings them down.", { tags: ["earth", "summon", "ultimate"], d: 1.35, size: [220, 180], origin: [110, 124] }, (p, u, C, h, fa) => {
  const r = sOut(u, 0, 0.34), y = 30 - 74 * r, k = u < 0.5 ? sOut(u, 0.28, 0.46) : 1 - 1.7 * sIn(u, 0.5, 0.6), a = fa * (1 - seg(u, 0.84, 1));
  p.poly([[-40, 26], [-34, y + 34], [-24, y + 18], [24, y + 18], [34, y + 34], [40, 26]], C[1], a); p.poly([[-18, 26], [-20, y + 22], [20, y + 22], [18, 26]], C[2], a);
  p.poly([[-12, y + 18], [-14, y + 2], [-7, y - 8], [8, y - 8], [14, y + 2], [12, y + 18]], C[2], a); p.rect(-9, y + 3, 6, 3, WHITE, a); p.rect(3, y + 3, 6, 3, WHITE, a); p.line(-12, y, 12, y, C[0], a);
  for (const [x0, y0, x1, y1] of [[-20, 24, -8, 40], [10, 28, 20, 48], [-4, 26, 4, 36]]) p.line(x0, y + y0, x1, y + y1, C[3], a);
  const hx = 0, hy = y - 30 * k + 20 * (1 - k); for (const s of [-1, 1]) { p.beam(s * 30, y + 24, s * (30 - 6 * k), y + 6 - 18 * k, 13, C[1], a); p.beam(s * (30 - 6 * k), y + 6 - 18 * k, s * 7, hy, 12, C[2], a); } p.poly([[hx - 17, hy - 9], [hx, hy - 15], [hx + 17, hy - 9], [hx + 15, hy + 11], [hx - 15, hy + 11]], C[3], a); p.line(hx, hy - 15, hx, hy + 11, C[1], a);
  if (r < 1) rubble(p, h, 0, 24, 10, r, C, 1, 50, 34);
  const e = sOut(u, 0.59, 1); if (u > 0.59) { cracks(p, h, 0, 26, 9, 90 * e, C[3], fa); for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1, x = s * (18 + (i >> 1) * 13), H = 26 - (i >> 1) * 4, g = sOut(u, 0.6 + (i >> 1) * 0.04, 0.74 + (i >> 1) * 0.04); p.poly([[x - 7, 27], [x + s * 4, 27 - H * g], [x + 7, 27]], C[2], fa); p.line(x - 7, 27, x + s * 4, 27 - H * g, C[4], fa); } burst(p, 0, 4, e, C, fa, h, 1.2); }
});

export const heelMeteor = sig("Heel Meteor", "One heel falls from the ceiling trailing a line of light and splits the floor into two raised lips.", { tags: ["earth", "kick"], d: 0.95 }, (p, u, C, h, fa) => {
  const f = sIn(u, 0.12, 0.42), y = -78 + 84 * f; if (u < 0.5) { p.beam(-2, -96, -2, y - 24, 11, C[2], 0.5); p.beam(-2, -96, -2, y - 24, 4, WHITE, 0.9); p.poly([[-8, y - 34], [6, y - 34], [7, y - 8], [18, y - 2], [17, y + 4], [-9, y + 4]], C[1], 1); p.poly([[-9, y - 4], [8, y - 4], [18, y], [17, y + 4], [-9, y + 4]], C[3], 1); p.rect(-9, y + 4, 7, 7, WHITE, 1); p.line(-8, y - 34, -9, y + 4, C[4], 1); }
  if (u > 0.4) { const e = sOut(u, 0.4, 0.62), q = seg(u, 0.62, 1); for (const s of [-1, 1]) { p.poly([[s * 3, 26], [s * 8, 26 - 34 * e], [s * 26, 26 - 22 * e], [s * 52, 26]], C[1], fa); p.poly([[s * 3, 26], [s * 8, 26 - 34 * e], [s * 14, 26]], C[2], fa); p.line(s * 8, 26 - 34 * e, s * 26, 26 - 22 * e, C[3], fa); p.line(s * 26, 26 - 22 * e, s * 52, 26, C[3], fa); } p.tri(-5, 26, 5, 26, 0, 26 - 66 * e * (1 - q), WHITE, fa); p.glow(0, 10, 38, C[3], 0.7 * (1 - q)); rubble(p, h, 0, 14, 12, seg(u, 0.42, 1), C, fa, 54, 60); }
});

export const hundredSeals = sig("Hundred Seals", "A diamond mark opens; its lines run outward like roots of light, knit, and pull shut around the target.", { tags: ["earth", "seal", "heal"], d: 1.15 }, (p, u, C, h, fa) => {
  const g = sOut(u, 0.08, 0.46), pull = sIn(u, 0.54, 0.68), e = sOut(u, 0.68, 1), R = 1 - pull * 0.75, dia = (r, c, a) => p.poly([[0, -r * 1.35], [r, 0], [0, r * 1.35], [-r, 0]], c, a);
  if (u < 0.7) for (const [sx, sy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const L = [[6, 4], [18, 6], [24, 18], [40, 16], [46, 28]], M = [[4, 10], [8, 24], [20, 30], [22, 40]]; for (const P of [L, M]) for (let i = 1; i < P.length; i++) { const k = clamp(g * (P.length - 1) - i + 1); if (k > 0) { const A = P[i - 1], B = P[i]; p.beam(sx * A[0] * R, sy * A[1] * R, sx * (A[0] + (B[0] - A[0]) * k) * R, sy * (A[1] + (B[1] - A[1]) * k) * R, 3, C[2], 1); p.line(sx * A[0] * R, sy * A[1] * R, sx * (A[0] + (B[0] - A[0]) * k) * R, sy * (A[1] + (B[1] - A[1]) * k) * R, WHITE, 1); } } }
  dia(9 + 4 * sin(u * 20) * (1 - pull) + e * 24, C[2], fa * (1 - e * 0.6)); dia(6 + e * 14, WHITE, fa * (1 - e));
  if (u > 0.68) for (let k = 0; k < 3; k++) { const r = (12 + 40 * e) * (1 - k * 0.25); p.polyline([[0, -r * 1.2], [r, 0], [0, r * 1.2], [-r, 0], [0, -r * 1.2]], k % 2 ? C[4] : C[3], fa); }
  if (u > 0.68) for (let i = 0; i < 14; i++) { const x = (h(i) - 0.5) * 80, y = 20 - 50 * e * h(i + 3); p.line(x - 2, y, x + 2, y, C[4], fa); p.line(x, y - 2, x, y + 2, C[4], fa); }
});

export const slugQuake = sig("Slug Quake", "A slug the size of a hill slides up behind the target, rears, and flops down; the floor ripples outward like water.", { tags: ["earth", "beast", "summon", "ultimate"], d: 1.3 }, (p, u, C, h, fa) => {
  const r = sOut(u, 0, 0.32), drop = sIn(u, 0.46, 0.58), H = (56 + 8 * sOut(u, 0.32, 0.46)) * r * (1 - drop * 0.62), w = 26 + 22 * drop, a = 1 - seg(u, 0.84, 1), lean = 8 * drop;
  p.poly([[-w - 16, 26], [-w, 26 - H * 0.35], [-w * 0.62, 26 - H * 0.86], [-6 + lean, 26 - H], [w * 0.6 + lean, 26 - H * 0.86], [w, 26 - H * 0.35], [w + 12, 26]], C[3], a); p.poly([[-w * 0.4, 26], [-w * 0.42, 26 - H * 0.6], [lean, 26 - H * 0.78], [w * 0.55, 26 - H * 0.5], [w * 0.5, 26]], C[4], a);
  for (let i = 0; i < 3; i++) p.beam(-w + 2 + i * 7, 26 - H * (0.24 + i * 0.22), -w * 0.6 + i * 9, 26 - H * (0.4 + i * 0.2), 5, C[2], a);
  for (const s of [-1, 1]) { const x = s * 9 + lean, y = 26 - H * 0.92; p.beam(x, y, x + s * 5, y - 14 * r, 3, C[3], a); p.disc(x + s * 5, y - 15 * r, 3, C[2], a); p.disc(x + s * 5, y - 15 * r, 1.2, WHITE, a); }
  const e = seg(u, 0.57, 1); if (e > 0) { for (let k = 0; k < 4; k++) { const q = clamp(e * 1.7 - k * 0.22); if (q > 0 && q < 1) { oval(p, 0, 26, 20 + 74 * q, 5 + 11 * q, k % 2 ? C[2] : C[4], (1 - q) * fa); oval(p, 0, 24 - 8 * sin(q * PI), 20 + 74 * q, 5 + 11 * q, C[3], (1 - q) * fa); } } rubble(p, h, 0, 22, 14, e, C, fa, 78, 46); for (let i = 0; i < 8; i++) p.disc((h(i) - 0.5) * 100, 20 - 34 * sin(e * PI) * h(i + 3), 2.6, C[3], fa); }
});

export const heartVolley = sig("Heart Volley", "A heart is drawn like a bow; the string is let go and it flies apart into a fan of arrows.", { tags: ["love", "arrow"], d: 1, fwd: true }, (p, u, C, h, fa, o) => {
  const X = o.reach, g = sOut(u, 0, 0.26), pull = seg(u, 0.12, 0.34), rel = seg(u, 0.36, 0.44); if (rel < 1) { const s = 17 * g * (1 + rel * 0.4); heart(p, 14, -2, s, C[2], 1 - rel); heart(p, 14, -3, s * 0.7, C[3], 1 - rel); p.line(14, -2 - s * 0.7, 14 - 16 * pull, -2, WHITE, 1 - rel); p.line(14 - 16 * pull, -2, 14, -2 + s, WHITE, 1 - rel); }
  for (let i = 0; i < 9; i++) { const f = sOut(u, 0.36 + (i % 3) * 0.05, 0.6 + (i % 3) * 0.05), b = (i - 4) * 9; if (f <= 0) continue; const X1 = X - 12 + (i % 2) * 14, y1 = (i - 4) * 5, x = 16 + (X1 - 16) * f, y = b * sin(f * PI) * 0.9 + y1 * f, an = Math.atan2(b * cos(f * PI) * 2.8 + y1, X1), a = fa; const q = at(x, y, an, -18); p.beam(...q, x, y, 2, C[3], a); p.tri(...at(x, y, an, 6), ...at(x, y, an + 2.4, 5), ...at(x, y, an - 2.4, 5), WHITE, a); heart(p, ...q, 3, C[2], a); if (f < 1) p.line(...at(x, y, an, -34), ...q, C[2], 0.6); }
  const e = seg(u, 0.6, 1); if (e > 0) for (let i = 0; i < 8; i++) heart(p, X + (h(i) - 0.5) * 60 * e, -4 + (h(i + 5) - 0.6) * 50 * e, 5 * (1 - e * 0.5), i % 2 ? C[3] : C[4], fa);
});

export const petrifyCrescent = sig("Petrify Crescent", "A high kick leaves a rose crescent; where it passed, grey stone spreads and flakes off.", { tags: ["kick", "stone"], d: 1 }, (p, u, C, h, fa) => {
  const k = sOut(u, 0.05, 0.3), rub = seg(u, 0.34, 0.6); bladeStroke(p, [-46, 26], [-20, -64], [44, -26], k, rub, 13, C[1], C[2], WHITE, fa); bladeStroke(p, [-36, 28], [-8, -40], [38, -14], sOut(u, 0.1, 0.34), rub, 6, C[2], C[3], WHITE, fa);
  const s = sOut(u, 0.28, 0.56), e = seg(u, 0.64, 1), G = STONE; if (s > 0) for (let i = 0; i < 15; i++) { const x = -20 + (i % 5) * 10, y = 20 - ((i / 5) | 0) * 17, d = i / 15; if (d > s) continue; const ox = x * e * 1.6, oy = -30 * e * h(i) + 46 * e * e; p.poly([[x - 7 + ox, y + 8 + oy], [x - 6 + ox, y - 7 + oy], [x + 5 + ox, y - 9 + oy], [x + 7 + ox, y + 6 + oy]], G[1 + ((i + ((i / 5) | 0)) % 3)], fa * (e ? 1 - e * 0.5 : 0.85)); p.line(x - 6 + ox, y - 7 + oy, x + 5 + ox, y - 9 + oy, G[4], fa); p.line(x - 2 + ox, y - 8 + oy, x + 2 + ox, y + 6 + oy, G[0], fa); }
  for (let i = 0; i < 8; i++) heart(p, -40 + 84 * h(i), -40 + 50 * h(i + 3) - 20 * u, 2.4, C[3], hold(u, 0.2, 0.3, 0.8, 1));
});

export const serpentThrone = sig("Serpent Throne", "Four stone serpents climb round an empty throne, hoods wide; their eyes open together and everything in front turns grey.", { tags: ["stone", "serpent", "ultimate"], d: 1.3 }, (p, u, C, h, fa) => {
  const r = sOut(u, 0, 0.3), a = r * fa; p.poly([[-20, 26], [-22, 26 - 62 * r], [-10, 26 - 72 * r], [0, 26 - 80 * r], [10, 26 - 72 * r], [22, 26 - 62 * r], [20, 26]], C[1], a); p.poly([[-14, 26], [-14, 26 - 54 * r], [0, 26 - 66 * r], [14, 26 - 54 * r], [14, 26]], C[0], a); star(p, 0, 26 - 60 * r, 6, 0, C[3], a, 4);
  const open = sOut(u, 0.38, 0.5); [[-1, 30, 46, 0.06], [1, 30, 46, 0.12], [-1, 48, 26, 0.18], [1, 48, 26, 0.24]].forEach(([s, x, H, t0]) => { const g = sOut(u, t0, t0 + 0.24); if (g <= 0) return; const path = (k) => [s * (x - 6 + sin(k * 6) * 6), 26 - H * k * g]; const [hx, hy] = body(p, path, 6, C, fa, 10); p.poly([[hx, hy + 6], [hx - 8, hy - 2], [hx - 4, hy - 11], [hx + 4, hy - 11], [hx + 8, hy - 2]], C[2], fa); p.poly([[hx, hy + 3], [hx - 4, hy - 2], [hx, hy - 9], [hx + 4, hy - 2]], C[3], fa); for (const q of [-1, 1]) p.disc(hx + q * 2.4, hy - 5, 1.4, open > 0 ? WHITE : C[0], fa); if (open > 0 && u < 0.68) p.tri(hx, hy - 5, -s * 2 - 9, 12, -s * 2 + 9, -14, C[3], 0.35 * (1 - seg(u, 0.6, 0.68))); });
  const e = sOut(u, 0.62, 1); if (u > 0.5) { p.disc(0, 0, 24 * sOut(u, 0.5, 0.62) * (1 - e * 0.4), STONE[2], 0.75 * fa); for (let i = 0; i < 6; i++) p.line(...at(0, 0, i * 1.05, 4), ...at(0, 0, i * 1.05 + 0.3, 24), STONE[0], fa); } if (u > 0.62) { rubble(p, h, 0, 8, 14, e, STONE, fa, 56, 40); p.ring(0, 0, 14 + 34 * e, 2.6, C[3], (1 - e) * fa); }
});

export const aegisBash = sig("Aegis Bash", "Three kite shields circle, lock edge to edge into a wall, and the wall is driven forward.", { tags: ["shield", "steel"], d: 1.05 }, (p, u, C, h, fa) => {
  const kite = (x, y, s, w, a) => { p.poly([[x - s * 0.7 * w, y - s], [x, y - s * 1.2], [x + s * 0.7 * w, y - s], [x + s * 0.62 * w, y + s * 0.2], [x, y + s * 1.25], [x - s * 0.62 * w, y + s * 0.2]], C[1], a); p.poly([[x - s * 0.5 * w, y - s * 0.8], [x, y - s * 0.95], [x, y + s], [x - s * 0.44 * w, y + s * 0.14]], C[2], a); p.line(x, y - s * 1.2, x, y + s * 1.25, C[3], a); p.line(x - s * 0.66 * w, y - s * 0.3, x + s * 0.66 * w, y - s * 0.3, C[3], a); p.disc(x, y - s * 0.3, 2.4, WHITE, a); };
  const lock = sOut(u, 0.34, 0.5), push = sIn(u, 0.54, 0.62), e = sOut(u, 0.62, 1), a = seg(u, 0, 0.1) * fa * (1 - e * 0.8);
  for (let i = 0; i < 3; i++) { const an = u * 8 * (1 - lock) + (i * TAU) / 3, ox = cos(an) * 44, oy = sin(an) * 12; const x = ox * (1 - lock) + (i - 1) * 22 * lock, y = oy * (1 - lock) - 4; kite(x - 16 * lock * (1 - push), y, 21 + push * 5, 0.35 + 0.65 * Math.max(lock, Math.abs(sin(an))), a); }
  if (u > 0.6) { for (let i = -2; i <= 2; i++) p.beam(16 + 26 * e, i * 12, 26 + 34 * e, i * 12, 3, C[3], fa * (1 - e)); for (let k = 0; k < 2; k++) { const r = 18 + 34 * e - k * 8; p.polyline([[-r * 0.7, -r], [0, -r * 1.2], [r * 0.7, -r], [r * 0.6, r * 0.2], [0, r * 1.2], [-r * 0.6, r * 0.2], [-r * 0.7, -r]], k ? C[3] : WHITE, fa * (1 - e * 0.6)); } burst(p, 0, 0, e, C, fa, h, 0.8); }
});

export const titanHelm = sig("Titan Helm", "Black plates fly in and close into a horned helm; its visor lights and looks down, and the look lands like a weight.", { tags: ["armor", "dark"], d: 1.15 }, (p, u, C, h, fa) => {
  const k = sOut(u, 0.02, 0.36), a = seg(u, 0, 0.08) * (1 - seg(u, 0.86, 1)), o = (1 - k) * 60, y = -14 + 4 * sIn(u, 0.54, 0.62);
  p.poly([[-18 - o, y + 4], [-20 - o, y - 14], [-8 - o, y - 26], [0 - o, y - 28], [0 - o, y - 2]], C[1], a); p.poly([[18 + o, y + 4], [20 + o, y - 14], [8 + o, y - 26], [0 + o, y - 28], [0 + o, y - 2]], C[2], a); p.poly([[-18, y + 4 + o], [-12, y + 24 + o], [0, y + 32 + o], [12, y + 24 + o], [18, y + 4 + o], [0, y + 12 + o]], C[1], a); p.line(0, y + 12 + o, 0, y + 32 + o, C[3], a);
  for (const s of [-1, 1]) { p.poly([[s * (17 + o), y - 14], [s * (34 + o), y - 24], [s * (36 + o), y - 46], [s * (24 + o), y - 30], [s * (12 + o), y - 24]], C[3], a); p.line(s * (34 + o), y - 24, s * (36 + o), y - 46, WHITE, a); }
  const v = sOut(u, 0.4, 0.5); if (v > 0) { p.poly([[-15, y - 5], [0, y], [15, y - 5], [13, y + 2], [0, y + 6], [-13, y + 2]], C[0], a); p.beam(-12 * v, y - 1, 0, y + 3, 2.4, WHITE, a); p.beam(12 * v, y - 1, 0, y + 3, 2.4, WHITE, a); p.glow(0, y + 1, 26, C[3], 0.7 * a); }
  const e = sOut(u, 0.6, 1); if (u > 0.6) { for (let i = 0; i < 4; i++) oval(p, 0, 25, (22 + i * 11) * (0.5 + e * 0.8), (4 + i * 2) * (0.5 + e * 0.8), i % 2 ? C[3] : C[4], fa * (1 - e * 0.7)); for (let i = 0; i < 9; i++) { const x = -44 + i * 11; p.beam(x, 24 - 40 * e, x, 24 - 26 * e, 2, C[3], fa * (1 - e)); } cracks(p, h, 0, 25, 8, 60 * e, C[4], fa); }
});
