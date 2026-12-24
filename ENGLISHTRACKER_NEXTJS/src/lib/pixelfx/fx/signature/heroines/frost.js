// Ice: blossoms, forests, cavalry, avalanches and a frozen star.
import { sig, seg, sOut, sIn, hold, at, oval, petal, flower, shard, star, glint, wing, crescent, rubble, cracks, puff, beast, seal, burst, rays, bladeStroke, fist, TAU, WHITE } from "./_kit.js";
const { sin, cos, PI, floor } = Math;

export const frostPetalWaltz = sig("Frost Petal Waltz", "Three hydrangeas of ice waltz round the target on a spiral, meet over it and burst into cut petals.", { tags: ["ice", "flower"], d: 1.15 }, (p, u, C, h, fa) => {
  const r = 46 * (1 - sIn(u, 0.1, 0.6)) + 2, g = hold(u, 0, 0.12, 0.6, 0.68);
  for (let i = 0; i < 26; i++) { const s = i / 26, an = u * 9 - s * 2.4, d = r + s * 10; p.dot(cos(an) * d, sin(an) * d * 0.45, C[3], g * (1 - s)); }
  for (let i = 0; i < 3; i++) { const an = u * 9 + (i * TAU) / 3, x = cos(an) * r, y = sin(an) * r * 0.45 - 4; for (let j = 0; j < 5; j++) flower(p, ...at(x, y, j * 1.256, 6), 6, 4, j, j % 2 ? C[2] : C[3], C[4], WHITE, g); }
  const e = sOut(u, 0.6, 1); if (u > 0.6) { flower(p, 0, 0, 10 + 34 * e, 8, 0.4 + e * 0.5, C[2], C[4], WHITE, fa * (1 - e * 0.4)); flower(p, 0, 0, 6 + 20 * e, 8, 0.8 - e * 0.5, C[3], WHITE, WHITE, fa); for (let i = 0; i < 16; i++) { const an = h(i) * TAU, d = 16 + 44 * e * h(i + 9); petal(p, cos(an) * d, sin(an) * d * 0.8 + e * 8, an + e * 4, 6, 2, C[3], fa); } }
});

export const glacierWings = sig("Glacier Wings", "Two wings of blue ice close over the target like doors; a mountain breaks up between them.", { tags: ["ice", "wings", "ultimate"], d: 1.3 }, (p, u, C, h, fa) => {
  const close = sIn(u, 0.24, 0.46), a = seg(u, 0, 0.12) * (1 - seg(u, 0.6, 0.72));
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const an = -PI / 2 + s * (1.5 - i * 0.24) * (1 - close * 0.75), x0 = s * (34 - 22 * close), L = 58 - i * 5; shard(p, x0, 22, an, L * sOut(u, 0.02 + i * 0.02, 0.24), 4, C, a); }
  const e = sOut(u, 0.48, 0.66); if (u > 0.48) {
    p.glow(0, 0, 50 * e, C[3], 0.4 * fa);
    for (const [x, H, w] of [[-34, 26, 10], [30, 32, 11], [-18, 46, 13], [16, 52, 13], [0, 74, 17]]) { const y = 26 - H * e; p.poly([[x - w, 26], [x - w * 0.3, y + H * 0.3], [x, y], [x + 1, 26]], C[3], fa); p.poly([[x, 26], [x, y], [x + w * 0.45, y + H * 0.36], [x + w, 26]], C[1], fa); p.line(x, y, x - w * 0.3, y + H * 0.3, WHITE, fa); p.tri(x, y, x - 4, y + 9, x + 4, y + 7, WHITE, fa); }
    rubble(p, h, 0, 20, 12, seg(u, 0.48, 1), [C[0], C[3], C[4], WHITE], fa, 70, 50);
  }
});

export const frozenForest = sig("Frozen Forest", "Trees of white ice shoot up one after another behind and around the target, and frost runs along every branch.", { tags: ["ice", "nature"], d: 1.2 }, (p, u, C, h, fa) => {
  p.ellipse(0, 25, 62 * sOut(u, 0, 0.3), 5, C[2], 0.5 * fa);
  const tree = (x, H, t0) => { const g = sOut(u, t0, t0 + 0.24); if (g <= 0) return; const y = 25 - H * g; p.beam(x, 25, x, y, 3, C[2], fa); p.line(x, 25, x, y, WHITE, fa); for (let i = 0; i < 5; i++) { const by = 25 - H * g * (0.28 + i * 0.16), L = H * 0.32 * (1 - i * 0.17) * g; for (const s of [-1, 1]) { p.line(x, by, x + s * L, by - L * 0.75, C[3], fa); p.line(x + s * L * 0.5, by - L * 0.37, x + s * L * 0.95, by - L * 0.2, C[2], fa); p.disc(x + s * L, by - L * 0.75, 1.5, C[4], fa); } } };
  [[-52, 34, 0.05], [50, 38, 0.1], [-32, 48, 0.16], [33, 52, 0.22], [-14, 60, 0.3], [15, 58, 0.36], [0, 74, 0.46]].forEach((v) => tree(...v));
  const e = seg(u, 0.56, 1); if (e > 0) { p.ring(0, 0, 8 + 34 * e, 2, C[4], (1 - e) * fa); for (let i = 0; i < 18; i++) glint(p, (h(i) - 0.5) * 100, -50 + 70 * ((h(i + 7) + e) % 1), 1 + 2 * h(i + 3), C[3], fa); }
});

export const hailMonolith = sig("Hail Monolith", "A single hailstone the size of a house drops, stops a hand above the target, then comes the rest of the way.", { tags: ["ice", "heavy"], d: 1.1 }, (p, u, C, h, fa) => {
  const y = u < 0.3 ? -96 + 50 * sOut(u, 0, 0.3) : u < 0.44 ? -46 + sin(u * 160) * 0.8 : -46 + 46 * sIn(u, 0.44, 0.54), whole = u < 0.58;
  p.ellipse(0, 25, 10 + 26 * seg(u, 0.05, 0.5), 4, C[0], 0.7 * fa);
  if (whole) { p.poly([[-26, y - 14], [-10, y - 34], [14, y - 32], [28, y - 10], [22, y + 14], [2, y + 26], [-20, y + 16]], C[2], 1); p.poly([[-26, y - 14], [-10, y - 34], [-4, y - 6], [-20, y + 16]], C[3], 1); p.poly([[14, y - 32], [28, y - 10], [22, y + 14], [6, y + 2]], C[1], 1); p.line(-10, y - 34, -4, y - 6, WHITE, 1); p.line(-4, y - 6, 2, y + 26, WHITE, 1); p.line(-4, y - 6, 6, y + 2, C[4], 1); }
  if (u > 0.54) { const e = sOut(u, 0.54, 1); for (let i = 0; i < 9; i++) { const an = PI + (i / 8) * PI, d = 10 + 46 * e; shard(p, cos(an) * d, 10 + sin(an) * d * 0.8, an + e, 18 * (1 - e * 0.5), 5, C, fa); } cracks(p, h, 0, 25, 8, 60 * e, C[3], fa); burst(p, 0, 6, e, C, fa, h, 1.1); }
});

export const iceCavalry = sig("Ice Cavalry", "Three riderless horses of ice gallop out of the hero's shadow and break one by one on the target.", { tags: ["ice", "summon"], d: 1.15, fwd: true }, (p, u, C, h, fa, o) => {
  const X = o.reach;
  for (let k = 0; k < 3; k++) { const f = seg(u, k * 0.13, 0.42 + k * 0.13), x = -4 + f * (X - 8), y = (k - 1) * 9 + 4, g = Math.abs(sin(f * 14 + k)), a = f > 0 && f < 1 ? 1 : 0;
    if (a) { p.poly([[x - 26, y - 8], [x - 4, y - 11 - g * 2], [x + 4, y - 24], [x + 12, y - 26], [x + 19, y - 17], [x + 9, y - 14], [x + 5, y - 1], [x - 24, y + 1]], C[2], 1); p.line(x - 26, y - 8, x - 4, y - 11 - g * 2, WHITE, 1); p.line(x - 4, y - 11 - g * 2, x + 4, y - 24, WHITE, 1); for (let i = 0; i < 4; i++) petal(p, x + 2 - i * 3, y - 22 + i * 4, PI - 0.3, 9, 2, C[4], 1); for (const [lx, s] of [[0, 1], [-6, -1], [-19, 1], [-23, -1]]) p.beam(x + lx, y - 2, x + lx + s * (g * 12 - 6), y + 13 - g * 3, 2.4, C[3], 1); petal(p, x - 25, y - 7, PI - 0.4 + g * 0.4, 15, 2.5, C[3], 1); for (let i = 0; i < 4; i++) p.dot(x - 28 - i * 5, y + 10 - h(i + k) * 5, C[4], 0.7); }
    const e = seg(u, 0.42 + k * 0.13, 0.7 + k * 0.13); if (e > 0 && e < 1) { for (let i = 0; i < 7; i++) { const an = -PI * 0.75 + i * 0.27 + k * 0.3; shard(p, ...at(X, y, an, 6 + 16 * e), an, 18 * (1 - e * 0.6), 4, C, 1 - e * 0.6); } p.ring(X, y - 4, 5 + 20 * e, 2.4, C[4], 1 - e); } }
});

export const frostMoonPillar = sig("Frost Moon Pillar", "A white circle draws itself on the floor; everything over it freezes straight up to the sky.", { tags: ["ice", "pillar"], d: 1.1, size: [180, 190], origin: [90, 134] }, (p, u, C, h, fa) => {
  const c = sOut(u, 0, 0.3), up = sOut(u, 0.36, 0.52), sh = seg(u, 0.7, 1), w = 23 * (1 - sh * 0.2);
  oval(p, 0, 25, 30 * c, 7 * c, C[4], fa); oval(p, 0, 25, 26 * c, 5.5 * c, C[2], fa); for (let i = 0; i < 6; i++) p.dot(cos(u * 14 + i) * 30 * c, 25 + sin(u * 14 + i) * 7 * c, WHITE, fa);
  if (up > 0) { const y = 25 - 142 * up; p.rect(-w, y, w * 2, 25 - y, C[2], 0.62 * fa); p.rect(-w, y, 5, 25 - y, C[4], fa); p.rect(w - 9, y, 3, 25 - y, C[3], fa); p.rect(-w + 9, y, 2, 25 - y, C[3], 0.8 * fa); for (let i = 0; i < 7; i++) { const yy = 20 - i * 19; if (yy > y) p.line(-w, yy, w, yy - 9 + h(i) * 16, WHITE, (0.25 + 0.75 * sh) * fa); } p.ellipse(0, 25, w + 3, 6, C[3], fa); }
  if (sh > 0) for (let i = 0; i < 16; i++) shard(p, (h(i) < 0.5 ? -1 : 1) * (w + 26 * sh * h(i + 2)), 18 - h(i + 4) * 90 + sh * 16, h(i) * 6, 9, 2.6, C, fa);
});

export const whiteWaveAvalanche = sig("White Wave", "The snow stands up in one curling wave and rolls the length of the arena over the target.", { tags: ["ice", "wave"], d: 1.05, fwd: true }, (p, u, C, h, fa, o) => {
  const f = sOut(u, 0.12, 0.62), x = f * (o.reach + 8), H = 46 * hold(u, 0, 0.25, 0.86, 1), y = 26;
  if (u < 0.2) for (let i = 0; i < 4; i++) p.disc(6 + i * 5, y - 4 - 12 * seg(u, 0, 0.2) * h(i), 2, C[4], 1);
  p.poly([[x - 78, y], [x - 48, y - H * 0.35], [x - 26, y - H * 0.8], [x - 4, y - H], [x + 14, y - H * 0.82], [x + 17, y - H * 0.55], [x + 5, y - H * 0.62], [x - 2, y - H * 0.35], [x + 7, y]], C[2], fa);
  p.poly([[x - 40, y], [x - 20, y - H * 0.62], [x - 3, y - H * 0.84], [x + 5, y - H * 0.62], [x - 2, y - H * 0.35], [x + 4, y]], C[3], fa);
  for (let i = 0; i < 9; i++) p.disc(x + 14 - i * 9, y - H * (0.98 - i * i * 0.011) + sin(u * 30 + i) * 1.5, 5 - i * 0.35, WHITE, fa);
  for (let i = 0; i < 18; i++) p.dot(x - 60 + h(i) * 84, y - H * (0.3 + h(i + 5) * 0.95), i % 2 ? WHITE : C[4], fa);
  const e = seg(u, 0.55, 1); if (e > 0) for (let i = 0; i < 6; i++) puff(p, o.reach - 24 + i * 9, y - 6 - 18 * sin(e * 3) * h(i), 5 + 5 * e, i % 2 ? C[3] : C[4], fa * (1 - e * 0.5));
});

export const zeroPoint = sig("Zero Point", "Every line of the arena stops: a lattice of frost grows cell by cell, the needle hits zero, and it all cracks at once.", { tags: ["ice", "lattice"], d: 1.15 }, (p, u, C, h, fa) => {
  const g = sOut(u, 0, 0.5), cr = seg(u, 0.6, 0.68), e = sOut(u, 0.68, 1);
  for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) { const d = Math.hypot(i, j * 1.2) / 3.6; if (d > g) continue; const s = 1 + e * (0.5 + h(i * 9 + j)), x = i * 13 * s, y = (j * 12 + (i % 2 ? 6 : 0)) * s - 2, k = Math.min(1, (g - d) * 5) * (1 - e); for (let q = 0; q < 3; q++) { const an = q * PI / 3 + e * 3; p.line(...at(x, y, an, 7 * k), ...at(x, y, an, -7 * k), (i + j) % 2 ? C[2] : C[3], fa); } p.disc(x, y, 1.6, WHITE, k); }
  const a = hold(u, 0.08, 0.2, 0.66, 0.7); p.rect(-3, -44, 6, 72, C[0], a); p.rect(-1, -42 + 58 * g, 2, 68 - 58 * g, C[3], a); p.disc(0, 28, 5, C[3], a);
  if (cr > 0) { for (let i = 0; i < 7; i++) { const an = i * 0.9 + 0.3; p.line(...at(0, 0, an, 4), ...at(0, 0, an + 0.2, 26 * cr), WHITE, fa * (1 - e)); p.line(...at(0, 0, an + 0.2, 26 * cr), ...at(0, 0, an, 50 * cr), WHITE, fa * (1 - e)); } }
  if (u > 0.68) { p.disc(0, 0, 22 * (1 - e), WHITE, fa); for (let i = 0; i < 12; i++) { const an = (i / 12) * TAU; shard(p, ...at(0, 0, an, 12 + 40 * e), an, 16 * (1 - e * 0.5), 3.4, C, fa); } }
});

export const frozenHowl = sig("Frozen Howl", "A howl made visible: rings of cold air with ice teeth roll out of the hero and bite down.", { tags: ["ice", "breath"], d: 0.95, fwd: true }, (p, u, C, h, fa, o) => {
  const X = o.reach; p.glow(4, 0, 16 * hold(u, 0, 0.1, 0.5, 0.7), C[3], 0.6);
  for (let k = 0; k < 5; k++) { const f = seg(u, 0.06 + k * 0.09, 0.5 + k * 0.09); if (f <= 0 || f >= 1) continue; const x = 8 + f * (X - 4), r = 5 + 21 * f; for (let i = -5; i <= 5; i++) { const y = (i / 5) * r, xx = x - (1 - cos((i / 5) * 1.4)) * r * 0.6; p.beam(xx, y - r / 10, xx, y + r / 10, 3.4, C[2], 1); p.tri(xx - 1, y - r / 9, xx + 5 + r * 0.18, y, xx - 1, y + r / 9, i % 2 ? C[3] : C[4], 1); } }
  const b = sIn(u, 0.5, 0.64), e = seg(u, 0.64, 1); if (u > 0.46) for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) shard(p, X + i * 7, s * (34 - 26 * b + e * 14), s < 0 ? PI / 2 : -PI / 2, 22, 3.4, C, fa * (1 - e * 0.5));
  if (e > 0) burst(p, X, 0, e, C, fa, h, 0.9);
});

export const frostWolf = sig("Frost Wolf", "A wolf of glacier ice lands behind the target, lifts its head, and closes its jaws once.", { tags: ["ice", "beast", "summon", "ultimate"], d: 1.25 }, (p, u, C, h, fa) => {
  const r = sOut(u, 0, 0.28), jaw = u < 0.5 ? seg(u, 0.26, 0.46) : 1 - sIn(u, 0.5, 0.58), y = -14 + (1 - r) * 30, a = r * fa, x = -14 - 8 * seg(u, 0.26, 0.46) + 12 * sIn(u, 0.5, 0.58);
  p.glow(x, y, 54, C[2], 0.35 * a); for (let i = 0; i < 9; i++) { const an = PI * 0.62 + i * 0.15 * PI * 0.8; shard(p, x - 14, y + 2, an, 34 + 10 * h(i), 6, C, a); }
  beast(p, x, y, 27, 1, jaw, C, a); shard(p, x - 14, y - 20, -PI / 2 - 0.35, 22, 4, C, a); p.glow(x - 4, y - 9, 8, WHITE, 0.7 * a);
  if (u > 0.3 && u < 0.52) for (let i = 0; i < 6; i++) p.dot(x + 26 + h(i) * 14, y + 6 + (h(i + 4) - 0.5) * 18, C[4], 1);
  const e = sOut(u, 0.57, 1); if (u > 0.57) { for (let i = 0; i < 5; i++) bladeStroke(p, [-20 + i * 9, -26], [-12 + i * 9, 0], [-20 + i * 9, 26], seg(u, 0.57, 0.63), 0, 3.5, C[2], C[3], WHITE, fa * (1 - e)); rubble(p, h, 4, 8, 14, e, [C[0], C[3], C[4], WHITE], fa, 52, 40); p.ring(2, 0, 10 + 36 * e, 2.4, C[4], (1 - e) * fa); }
});

export const iceRainSmash = sig("Ice Rain Smash", "Rain falls, hangs still in the air as beads, turns to needles, and only then comes down.", { tags: ["ice", "water"], d: 1.1 }, (p, u, C, h, fa) => {
  const fall = sIn(u, 0.5, 0.64);
  for (let i = 0; i < 26; i++) { const x = (h(i) - 0.5) * 84, y0 = -58 + h(i + 31) * 44, y = u < 0.26 ? y0 - 40 * (1 - seg(u, h(i + 2) * 0.12, 0.26)) : y0 + (20 - y0) * fall, z = seg(u, 0.28, 0.46); if (fall >= 1) continue; if (z <= 0) p.line(x, y - 6, x, y, C[3], 1); else { p.disc(x, y, 2.4 * (1 - z) + 0.6, C[3], 1); shard(p, x, y - 7 * z, PI / 2, 16 * z, 2.2 * z, C, 1); } }
  const e = sOut(u, 0.62, 1); if (u > 0.62) { for (let i = 0; i < 11; i++) { const x = -44 + i * 8.8, H = 14 + h(i + 60) * 26 * (1 - Math.abs(i - 5) / 8); shard(p, x, 25, -PI / 2 + (i - 5) * 0.09, H * Math.min(1, e * 2), 4, C, fa); } p.ellipse(0, 25, 58 * e, 6 * e, C[3], 0.5 * fa * (1 - e)); for (let i = 0; i < 12; i++) p.dot((h(i) - 0.5) * 90, 20 - 40 * e * h(i + 8), WHITE, fa); }
});

export const frostStar = sig("Frost Star", "A sphere of water gathers, freezes from the inside into a six-pointed star as tall as the arena, and shatters.", { tags: ["ice", "water", "star", "ultimate"], d: 1.3 }, (p, u, C, h, fa) => {
  const w = sOut(u, 0, 0.3), z = sOut(u, 0.32, 0.56), e = sOut(u, 0.7, 1), a = 1 - seg(u, 0.32, 0.44);
  if (a > 0) { p.disc(0, -2, 26 * w, C[1], 0.7 * a); p.disc(0, -2, 22 * w, C[2], 0.8 * a); crescent(p, 0, -2, 18 * w, -2.4, 4, C[3], WHITE, a); for (let i = 0; i < 8; i++) { const an = i * 0.785 + u * 7, d = 26 + 26 * (1 - w); p.disc(...at(0, -2, an, d), 2.4, C[3], a); } }
  if (z > 0) { for (let i = 0; i < 6; i++) { const an = -PI / 2 + (i * PI) / 3, d = e * 26; shard(p, ...at(0, -2, an, d), an, (i % 3 ? 40 : 56) * z, 8 * z, C, fa); shard(p, ...at(0, -2, an + PI / 6, d * 1.2), an + PI / 6, 22 * z, 5 * z, C, fa); for (const s of [-1, 1]) { const [bx, by] = at(0, -2, an, 26 * z + d); p.line(bx, by, ...at(bx, by, an + s * 0.9, 10 * z), WHITE, fa); } } p.disc(0, -2, 7 * (1 - e) + 1, WHITE, fa); p.glow(0, -2, 60 * z, C[3], 0.35 * fa); }
  if (u > 0.7) for (let i = 0; i < 18; i++) { const an = h(i) * TAU, d = 14 + 60 * e * h(i + 5); shard(p, cos(an) * d, sin(an) * d * 0.7, an, 7, 2, C, fa); }
});
