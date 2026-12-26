// Frieren (eternal_elf), Megumin (crimson_explosion), Mikasa (scarf_sentinel) and Kurumi (clock_spirit).
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, R, S as P, petal, glint, star, flower, puff, W, F, firstStar, dances, sin, cos, PI, abs, min, max, TAU, clamp, WHITE } from "../heroes/_kit.js";
import { HIT, contact, hush, thrown, roll, scar, curve, swath } from "../heroes/_blow.js";

const sparks = (t0, n, y, c1, c2, v = 68) => thrown(t0, n, -PI / 2, TAU, v, (x, Y, i, q) => B(x, Y, x + 6 * cos(i * 2.3) * (1 - q), Y + 6 * sin(i * 2.3) * (1 - q), 2.4, i % 2 ? c1 : c2), { fall: 44, y });
const waves = (t0, y, c1, c2, r = 50) => { for (let i = 0; i < 3; i++) { const g = s(t0 + i * 0.05, t0 + 0.3 + i * 0.05); if (g > 0 && g < 1) O(0, y, 10 + r * g, 4 * (1 - g) + 0.6, i % 2 ? c2 : c1, 1 - g * g); } };

// ---- eternal_elf
const page = (x, y, rot, k = 1) => W(x, y, k, rot, () => { P([[-9, -12], [9, -12], [9, 12], [-9, 12]], X.black); P([[-8, -11], [8, -11], [8, 11], [-8, 11]], X.bone); for (let i = 0; i < 4; i++) L(-5, -7 + i * 4.4, 5 - 3 * (i % 2), -7 + i * 4.4, X.brown); O(0, 4, 4, 1, C[2]); });
const circle = (x, y, rx, ry, turn, c) => { for (let i = 0; i < 6; i++) { const a = turn + (i * TAU) / 6, b = turn + ((i + 1) * TAU) / 6; B(x + cos(a) * rx, y + sin(a) * ry, x + cos(b) * rx, y + sin(b) * ry, 3, c); L(x + cos(a) * rx * 0.6, y + sin(a) * ry * 0.6, x + cos(a + 2.1) * rx * 0.6, y + sin(a + 2.1) * ry * 0.6, c); } E(x, y, rx * 0.16, ry * 0.16, WHITE); };
const moonBloom = (x, y, r, t) => { if (r < 2) return; B(x, y + 2, x, y + 2 + r, 2, X.green); flower(x, y, r, 5, t, X.blue, X.ice, WHITE); };
/** A treasure chest that is not one. */
const chest = (x, y, open) => W(x, y, 1, 0, () => { P([[-21, 0], [21, 0], [18, 22], [-18, 22]], X.black); P([[-18, 2], [18, 2], [16, 19], [-16, 19]], X.brown); for (const d of [-10, 10]) B(d, 2, d, 19, 3, X.gold); for (let i = 0; i < 5; i++) P([[-18 + i * 8, 1], [-10 + i * 8, 1], [-14 + i * 8, -7]], X.bone); W(-20, -2, 1, -1.2 * open, () => { P([[0, -13], [40, -13], [42, 0], [-1, 0]], X.black); P([[2, -11], [38, -11], [40, -2], [1, -2]], X.brown); B(2, -7, 39, -7, 3, X.gold); for (let i = 0; i < 5; i++) P([[2 + i * 8, -1], [10 + i * 8, -1], [6 + i * 8, 7]], X.bone); D(14, -8, 3.4, X.red); D(28, -8, 3.4, X.red); }); });
const elfDances = {
  // Grimoire Page: leaves of the book slap in one after another.
  pages: {
    back: () => { const g = so(0, 0.24); F(1 - s(0.62, 0.86), () => { W(-4, -36, g, 0, () => { for (const d of [-1, 1]) { P([[0, -6], [d * 34, -16], [d * 36, 10], [0, 18]], X.black); P([[d * 2, -5], [d * 31, -13], [d * 33, 8], [d * 2, 14]], X.bone); for (let i = 0; i < 3; i++) L(d * 8, -2 + i * 5, d * 27, -7 + i * 5, X.brown); } B(0, -6, 0, 18, 3, X.wine); }); }); },
    front: () => { for (let i = 0; i < 5; i++) { const t = 0.08 + i * 0.045, f = s(t - 0.08, t + 0.04), fall = s(t + 0.1, t + 0.4), y = -26 + ((i * 3) % 5) * 9, x = -88 + 76 * f - 6 * fall; if (f > 0 && fall < 1) F(1 - fall, () => page(x, y + 24 * fall * fall, f * 9 + i + fall * 2, 0.9)); contact(t + 0.04, -12, y, 6); } contact(0.3, 0, -10, 13); sparks(0.31, 10, -10, X.bone, C[2], 56); },
  },
  // Mimic, Again: the chest comes up, opens and snaps.
  mimic: {
    back: () => { const g = so(0.02, 0.2); F(1 - s(0.66, 0.9), () => { E(0, 26, 34 * g, 6, C[0]); for (let i = 0; i < 6; i++) { const q = s(0.28 + i * 0.03, 0.6 + i * 0.03); if (q > 0 && q < 1) D((h(i) - 0.5) * 70, 20 - 40 * q, 3 * (1 - q), X.gold); } }); },
    front: () => { const f = so(0.02, 0.2), bite = up(0.24, 0.3, 0.4, 0.55), open = up(0.08, 0.2, 0.25, 0.3) + 0.6 * s(0.45, 0.6); F(1 - s(0.66, 0.86), () => chest(-46 + 18 * bite, 30 - 26 * f - 6 * bite, clamp(open))); contact(0.29, -10, -6, 13); waves(0.3, -6, X.gold, WHITE, 34); thrown(0.31, 12, -PI / 2, 3, 60, (x, y, i) => D(x, y, 2.6, i % 2 ? X.gold : X.straw), { fall: 58, y: -4 }); },
  },
};
export const eternalElfStrike = dances("eternal_elf", "Frieren", elfDances, "pages", 6501);
const elf = firstStar("eternal_elf", { by: "Frieren" }, {
  seeds: 6510,
  tell: () => { const g = so(0, 0.6); F(up(0, 0.1, 0.86, 1), () => { [-64, -46, -28].forEach((x, i) => { const k = so(i * 0.16, 0.2 + i * 0.16); if (k > 0) circle(x, -10, (9 - i) * k, (30 - i * 5) * k, u * 3 + i, i % 2 ? C[3] : C[2]); }); D(-70, -2, 3 + 4 * g, WHITE); for (let i = 0; i < 6; i++) { const q = (u * 2 + i / 6) % 1; D(...at(-70, -2, i * TAU / 6 + u * 2, 34 * (1 - q)), 1.6, X.ice); } }); },
  ult: {
    is: "Ba vòng phép xếp thẳng hàng bên trái, một tia trắng thẳng tắp xuyên qua mục tiêu, sau đó hoa xanh mọc dọc đường tia", d: 1.2,
    back: () => { hush(up(0, 0.08, 0.55, 0.84)); const g = so(HIT, HIT + 0.12); F(1 - s(0.72, 0.94), () => { if (g > 0) { circle(30, -10, 14 * g, 46 * g, -u * 2, C[2]); circle(58, -10, 9 * g, 30 * g, u * 2, C[1]); } }); const b = so(0.4, 0.6); F(1 - s(0.86, 0.99), () => { for (let i = 0; i < 6; i++) moonBloom(-50 + i * 24, 20 - 4 * (i % 2), 8 * b, i + u); }); },
    front: () => { [-64, -46, -28].forEach((x, i) => F(1 - s(0.5, 0.66), () => circle(x, -2, 9 - i, 30 - i * 5, u * 8 + i, i % 2 ? C[3] : C[2]))); const f = so(0.1, HIT), thin = s(0.34, 0.58); if (f > 0 && thin < 1) { const x = -66 + 178 * f, w = 13 * (1 - thin); B(-66, -2, x, -2, w + 5, C[1]); B(-66, -2, x, -2, w, C[3]); B(-66, -2, x, -2, w * 0.5, WHITE); } contact(HIT, 0, -10, 17); waves(HIT, -10, C[3], WHITE, 46); sparks(HIT + 0.02, 14, -10, X.ice, C[2], 76); scar(HIT + 0.02, -70, 78, 3); roll(HIT, 1, 5, 80, C[1], X.ice); },
  },
  fin: {
    is: "Đồng hồ cát lớn hiện sau lưng, quả cầu phép rơi thẳng xuống đúng lúc cát hết, hoa xanh nở quanh chân", d: 0.8,
    back: () => { const g = so(0, 0.22); F(1 - s(0.62, 0.88), () => W(0, -22, g, 0, () => { for (const y of [-42, 42]) B(-27, y, 27, y, 7, X.gold); for (const d of [-1, 1]) { B(d * 22, -38, d * 3, 0, 3, X.ice); B(d * 3, 0, d * 22, 38, 3, X.ice); } const k = s(0.05, 0.3); P([[-18 * (1 - k), -34 * (1 - k)], [18 * (1 - k), -34 * (1 - k)], [0, -2]], X.straw); P([[-20 * k, 38], [20 * k, 38], [0, 38 - 26 * k]], X.straw); L(0, -2, 0, 36, X.gold); })); const b = so(0.34, 0.54); F(1 - s(0.84, 0.99), () => { for (const x of [-52, -34, 34, 52]) moonBloom(x, 18, 9 * b, x); }); },
    front: () => { const f = si(0.04, 0.26), y = -80 + 64 * f; if (f > 0 && u < 0.34) { for (let i = 1; i < 5; i++) D(0, y - i * 8, 8 - i * 1.5, i % 2 ? C[2] : C[3], 0.8); D(0, y, 13, C[1]); D(0, y, 10, C[3]); D(-2, y - 2, 5, WHITE); } contact(0.27, 0, -14, 16); waves(0.28, -14, C[3], X.ice, 40); thrown(0.3, 14, -PI / 2, TAU, 66, (x, y1, i, k) => petal(x, y1, k * 7 + i, 10, 3.4, i % 2 ? X.blue : X.ice, WHITE), { fall: 40, y: -14 }); roll(0.3, 0, 6, 70, C[1], C[2]); },
  },
});
export const eternalElfStar1 = elf.star1;
export const eternalElfFinish = elf.finish;

// ---- crimson_explosion
const ringFlat = (x, y, r, turn, c, w = 3) => { for (let i = 0; i < 18; i++) { const a = turn + (i * TAU) / 18, b = turn + ((i + 1) * TAU) / 18; B(x + cos(a) * r, y + sin(a) * r * 0.24, x + cos(b) * r, y + sin(b) * r * 0.24, w, c); if (i % 3 === 0) D(x + cos(a) * r * 0.78, y + sin(a) * r * 0.19, 2, c); } };
const wand = (x, y, rot) => W(x, y, 1, rot, () => { B(0, 30, 0, -22, 6, X.black); B(0, 30, 0, -22, 3, X.brown); O(0, -28, 9, 3, X.gold); D(0, -28, 6, X.wine); D(0, -28, 4, X.red); D(-1.6, -30, 1.6, WHITE); });
const blast = (x, y, r) => { for (const [k, c] of [[1.12, X.wine], [1, X.red], [0.76, X.orange], [0.5, X.gold], [0.24, WHITE]]) { D(x, y, r * k, c); for (let i = 0; i < 7; i++) D(x + cos(i * 0.9 + 0.3) * r * 0.82, y + sin(i * 0.9 + 0.3) * r * 0.6, r * k * 0.42, c); } };
const soot = (t0, x, y, r) => { const g = s(t0, t0 + 0.4); if (g > 0 && g < 1) F(1 - g * g, () => { for (let i = 0; i < 6; i++) puff(x + cos(i * 1.1) * r * (0.5 + g), y - 24 * g + sin(i * 1.7) * r * 0.5, r * (0.35 + 0.3 * g), X.iron, X.steel); }); };
const boomDances = {
  // Chuunibyou Pose: a hand over one eye, the other flashes, the air cracks with it.
  pose: {
    back: () => { const g = so(0, 0.26); F(1 - s(0.62, 0.86), () => { for (let i = 0; i < 11; i++) { const an = PI + (i * PI) / 10; P([at(0, -10, an - 0.07, 24), at(0, -10, an, 74 * g + 8 * (i % 2)), at(0, -10, an + 0.07, 24)], i % 2 ? X.wine : X.black); } }); },
    front: () => { const g = so(0, 0.2); F(g * (1 - s(0.56, 0.74)), () => { const x = -58, y = -30; P([[x - 20, y], [x - 7, y - 10], [x + 9, y - 9], [x + 21, y], [x + 8, y + 9], [x - 8, y + 9]], X.black); E(x, y, 15, 6.4, X.bone); D(x, y, 6, X.red); D(x, y, 2.4, X.black); glint(x + 2, y - 2, 6 + 22 * up(0.18, 0.26, 0.3, 0.46), WHITE); for (let i = 0; i < 4; i++) B(x - 34 + i * 7, y + 28 - i * 9, x - 29 + i * 7, y + 2 - i * 3, 6, X.black); }); const f = si(0.2, 0.28); if (f > 0 && u < 0.34) B(-50, -29, -50 + 50 * f, -29 + 19 * f, 4, X.red); contact(0.28, 0, -10, 13); waves(0.29, -10, X.red, C[3], 40); sparks(0.3, 10, -10, X.red, X.gold, 58); },
  },
  // Cape Sweep: the whole red-lined cape goes through.
  cape: {
    back: () => { const g = so(0.26, 0.42); if (g > 0) F(1 - s(0.58, 0.84), () => { for (let i = 0; i < 3; i++) swath((k) => at(0, -8, -2.4 + 3.6 * k + i * 0.2, (34 + i * 10) * g), 6, 0, 1, C[1], C[2], C[0], 14); }); },
    front: () => { const f = si(0.02, 0.28), q = s(0.34, 0.62), path = (k) => [-92 + 150 * k, 10 - 46 * sin(PI * k)]; if (f > 0 && q < 1) { swath(path, 26 * (1 - q * 0.6), q, f, X.black, X.red, X.wine, 18); swath((k) => [path(k)[0], path(k)[1] + 9], 9 * (1 - q), q, f * 0.96, X.red, X.orange, X.wine, 16); } contact(0.26, 0, -18, 13); roll(0.3, 1, 6, 70, C[1], X.wine); thrown(0.3, 10, -0.3, 1.6, 66, (x, y, i, k) => star(x, y, 6 * (1 - k) + 1, k * 6 + i, i % 2 ? X.gold : X.red, 4, 0.3), { fall: 30, y: -14 }); },
  },
};
export const crimsonExplosionStrike = dances("crimson_explosion", "Megumin", boomDances, "pose", 6521);
const meg = firstStar("crimson_explosion", { by: "Megumin" }, {
  seeds: 6530,
  tell: () => { const g = so(0, 0.7); F(up(0, 0.1, 0.86, 1), () => { wand(-72, -8, -0.3 + 0.5 * g); for (let i = 0; i < 4; i++) { const k = so(0.1 + i * 0.14, 0.34 + i * 0.14); if (k > 0) ringFlat(0, -50 - i * 14, (52 - i * 9) * k, u * (i % 2 ? 3 : -3), i % 2 ? X.orange : X.red, 2.6); } for (let i = 0; i < 10; i++) { const q = (u * 1.8 + h(i)) % 1; D(...at(-64, -36, h(i + 3) * TAU, 40 * (1 - q)), 2 * q + 0.6, i % 2 ? X.gold : X.red); } }); },
  ult: {
    is: "Trận đỏ nhiều tầng trên trời, một tia mồi mảnh rơi xuống, nấm lửa dâng sau lưng boss rồi khói đen cuộn lên", d: 1.2,
    back: () => { hush(up(0, 0.08, 0.6, 0.9), 96); F(1 - s(0.34, 0.5), () => { for (let i = 0; i < 4; i++) ringFlat(0, -50 - i * 14, 52 - i * 9, u * (i % 2 ? 5 : -5), i % 2 ? X.orange : X.red, 2.6); }); const g = so(HIT, HIT + 0.16), z = s(0.5, 0.76); if (g > 0 && z < 1) F(1 - z, () => { B(0, 22, 0, -20 - 34 * g, 30 * g, X.wine); B(0, 22, 0, -20 - 34 * g, 17 * g, X.orange); blast(0, -30 - 30 * g, 40 * g); ringFlat(0, 20, 30 + 66 * g, u * 4, X.gold, 4); }); soot(0.5, 0, -52, 30); },
    front: () => { const f = si(0.05, HIT); if (f > 0 && u < HIT + 0.1) { B(0, -100, 0, -100 + 92 * f, 3.4, X.red); D(0, -100 + 92 * f, 4, WHITE); } contact(HIT, 0, -8, 19); waves(HIT, -8, X.gold, X.red, 66); sparks(HIT + 0.02, 18, -8, X.gold, X.red, 92); roll(HIT, 0, 10, 92, C[1], X.orange); thrown(HIT + 0.04, 10, -PI / 2, 2.8, 70, (x, y, i) => R(x, y, 4, 4, i % 2 ? X.black : X.iron), { fall: 74, y: 14, life: 0.7 }); scar(HIT, -52, 52, 5); },
  },
  fin: {
    is: "Ba tiếng nổ nhỏ lộp bộp quanh mục tiêu rồi một tiếng lớn hơn, muội khói đen và tia than", d: 0.8,
    back: () => { const g = so(0.28, 0.4), z = s(0.44, 0.66); if (g > 0 && z < 1) F(1 - z, () => blast(0, -28, 32 * g)); soot(0.46, 0, -30, 24); },
    front: () => { [[-30, -2], [28, -24], [-18, -34]].forEach(([x, y], i) => { const t = 0.05 + i * 0.07, g = s(t, t + 0.14); if (g > 0 && g < 1) F(1 - g * g, () => blast(x, y, 4 + 9 * g)); contact(t, x, y, 6); }); contact(0.29, 0, -14, 16); waves(0.3, -14, X.orange, X.gold, 42); sparks(0.31, 14, -14, X.gold, X.red, 70); roll(0.3, 0, 6, 68, C[1], X.wine); },
  },
});
export const crimsonExplosionStar1 = meg.star1;
export const crimsonExplosionFinish = meg.finish;

// ---- scarf_sentinel
const sword = (x, y, an, len = 40) => W(x, y, 1, an, () => { P([[4, 0], [-6, -4], [-len, -4], [-len, 3], [-6, 3]], X.black); P([[1, 0], [-7, -2.4], [-len + 2, -2.4], [-len + 2, 1.4], [-7, 1.4]], X.steel); L(-7, -2, -len + 2, -2, WHITE); for (let i = 1; i < 4; i++) L(-i * 9 - 4, -2.4, -i * 9 - 7, 1.4, X.iron); R(-len - 10, -3, 10, 6, X.black); });
const scarf = (path, w, from, to) => swath(path, w, from, to, X.red, C[3], X.wine, 18);
const hook = (x, y, an) => W(x, y, 1, an, () => { B(-8, 0, 4, 0, 6, X.black); P([[2, -4], [14, 0], [2, 4]], X.steel); for (const d of [-1, 1]) B(2, 0, -4, d * 8, 3, X.steel); });
const mikaDances = {
  // Gas Burst: two jets of gas, and the body goes past inside them.
  gas: {
    back: () => { const g = so(0, 0.2); F(g * (1 - s(0.56, 0.86)), () => { for (let i = 0; i < 9; i++) { const q = (i / 9 + u) % 1; puff(-84 + 76 * q, 10 - 26 * q + 7 * sin(i * 2), 3 + 8 * (1 - q), X.steel, X.bone); } }); },
    front: () => { const f = si(0.06, 0.26), q = s(0.36, 0.6); if (f > 0 && q < 1) { for (const d of [-1, 1]) swath((k) => [-80 + 132 * k, -8 + d * (26 - 52 * k)], 8 * (1 - q), q, f, X.steel, WHITE, X.iron, 14); F(1 - q, () => sword(-80 + 132 * f, -8 - 26 * (1 - 2 * f), -0.35)); } contact(0.26, 0, -8, 14); sparks(0.27, 12, -8, WHITE, X.steel, 64); thrown(0.28, 8, PI, 1.6, 54, (x, y, i, k) => puff(x, y, 7 * (1 - k) + 2, X.steel, WHITE), { fall: 10, y: -8 }); },
  },
  // Hook and Pull: the wire bites, goes tight and yanks.
  hook: {
    back: () => { const g = so(0.34, 0.5); F(1 - s(0.66, 0.88), () => { if (g > 0) for (let i = 0; i < 5; i++) L(8 + 14 * g, -30 + i * 10, 38 + 26 * g, -30 + i * 10, i % 2 ? C[2] : X.steel); }); scar(0.36, -40, 20, 2.4); },
    front: () => { const f = si(0.02, 0.22), pull = so(0.34, 0.5), x = -96 + 96 * f - 22 * pull, y = -34 + 24 * f + 8 * pull; F(1 - s(0.66, 0.86), () => { if (f > 0) { const sag = 10 * (1 - so(0.24, 0.34)); B(-98, -46, (x - 98) / 2, (y - 46) / 2 + sag, 3, X.black); B((x - 98) / 2, (y - 46) / 2 + sag, x, y, 3, X.black); L(-98, -46, x, y, X.steel); hook(x, y, 0.3); } }); contact(0.23, 0, -10, 12); contact(0.36, -10, -8, 9); sparks(0.24, 10, -10, WHITE, X.gold, 50); roll(0.38, -1, 5, 60, C[1], X.steel); },
  },
};
export const scarfSentinelStrike = dances("scarf_sentinel", "Mikasa", mikaDances, "gas", 6541);
const mika = firstStar("scarf_sentinel", { by: "Mikasa" }, {
  seeds: 6550,
  tell: () => { F(up(0, 0.1, 0.86, 1), () => { [[-92, -62], [86, -70], [78, 6]].forEach(([x, y], i) => { const k = so(i * 0.18, 0.24 + i * 0.18); if (k > 0) { L(-68, -12, -68 + (x + 68) * k, -12 + (y + 12) * k, X.steel); hook(-68 + (x + 68) * k, -12 + (y + 12) * k, Math.atan2(y + 12, x + 68)); } }); const w = so(0, 0.5); scarf((q) => [-70 - 34 * q * w, -20 + 9 * sin(q * 8 + u * 16) * q], 9, 0, 1); }); },
  ult: {
    is: "Dải khăn đỏ lượn vòng lớn sau lưng, dây neo căng ba hướng, hai lưỡi dao chém bắt chéo một nhịp rồi khăn từ từ rơi", d: 1.2,
    back: () => { hush(up(0, 0.08, 0.55, 0.84)); F(1 - s(0.68, 0.9), () => { [[-92, -62], [86, -70], [78, 6]].forEach(([x, y]) => L(x, y, 0, -12, X.iron)); const g = so(0.02, 0.4); scarf((q) => { const an = PI + q * TAU * 1.1 * g; return [cos(an) * (64 - 18 * q), -22 + sin(an) * (40 - 10 * q) + 4 * sin(q * 12 + u * 14)]; }, 11, 0, 1); }); },
    front: () => { for (const d of [-1, 1]) { const f = si(HIT - 0.08 + (d > 0 ? 0.04 : 0), HIT + (d > 0 ? 0.04 : 0)), q = s(0.42, 0.66); if (f > 0 && q < 1) { const p0 = (k) => [d * (66 - 120 * k), -60 + 82 * k]; swath(p0, 8 * (1 - q), q, f, X.bone, WHITE, X.black, 14); F(1 - q, () => sword(...p0(f), Math.atan2(82, -d * 120))); } } contact(HIT, 0, -16, 13); contact(HIT + 0.05, 0, -16, 18); waves(HIT + 0.04, -16, WHITE, X.red, 48); sparks(HIT + 0.05, 14, -16, WHITE, X.red, 80); thrown(0.3, 12, -PI / 2, 3.6, 50, (x, y, i, k) => petal(x, y, k * 6 + i, 11, 3.6, i % 2 ? X.red : X.wine, C[3]), { fall: 58, y: -24, life: 0.66 }); roll(HIT + 0.04, 0, 8, 80, C[1], X.steel); },
  },
  fin: {
    is: "Khăn đỏ quấn một vòng chắn sau lưng, hai nhát dao ngang trả đòn, sợi khăn bay", d: 0.8,
    back: () => { const g = so(0, 0.24); F(1 - s(0.66, 0.9), () => scarf((q) => [(-58 + 116 * q) * g, -30 - 20 * sin(PI * q * 2) * g + 3 * sin(q * 14 + u * 16)], 15, 0, 1)); },
    front: () => { for (let i = 0; i < 2; i++) { const t = 0.1 + i * 0.12, f = si(t, t + 0.09), q = s(t + 0.18, t + 0.36), d = i ? -1 : 1; if (f > 0 && q < 1) { const p0 = (k) => [d * (-58 + 116 * k), -28 + i * 26 - 10 * sin(PI * k)]; swath(p0, 10 * (1 - q), q, f, X.bone, WHITE, X.black, 12); F(1 - q, () => sword(...p0(f), d > 0 ? 0.2 : PI - 0.2)); } contact(t + 0.08, 0, -22 + i * 18, i ? 15 : 10); } sparks(0.31, 12, -6, WHITE, X.steel, 66); thrown(0.32, 10, -PI / 2, 4, 46, (x, y, i, k) => B(x, y, x + 9 * cos(k * 8 + i), y + 9 * sin(k * 8 + i), 2.4, X.red), { fall: 40, y: -10 }); roll(0.32, 0, 6, 68, C[1], C[2]); },
  },
});
export const scarfSentinelStar1 = mika.star1;
export const scarfSentinelFinish = mika.finish;

// ---- clock_spirit
const hand = (x, y, an, len, w, c) => W(x, y, 1, an, () => { P([[-12, 0], [0, -w - 1.6], [len * 0.7, -w * 0.5 - 1.6], [len * 0.72, -w - 3], [len + 3, 0], [len * 0.72, w + 3], [len * 0.7, w * 0.5 + 1.6], [0, w + 1.6]], X.black); P([[-9, 0], [0, -w], [len * 0.72, -w * 0.5], [len, 0], [len * 0.72, w * 0.5], [0, w]], c); D(0, 0, w * 0.7, X.black); });
const dial = (x, y, r, c, al = 1) => { O(x, y, r, 4, c, al); O(x, y, r * 0.84, 1.4, c, al); for (let i = 0; i < 12; i++) { const an = (i * TAU) / 12; B(...at(x, y, an, r * 0.66), ...at(x, y, an, r * 0.8), i % 3 ? 2 : 4, c, al); } };
const shot = (x, y, an) => W(x, y, 1, an, () => { P([[-16, -2], [-2, -4], [-2, 4], [-16, 2]], X.wine); D(0, 0, 4.6, X.black); D(0, 0, 3.2, X.gold); D(-1, -1, 1.2, WHITE); });
const pistol = (x, y, an) => W(x, y, 1, an, () => { P([[-18, -5], [18, -5], [18, 2], [-6, 2], [-10, 14], [-19, 12], [-14, 1]], X.black); B(-4, -2, 16, -2, 4, X.gold); B(-15, 10, -11, -1, 6, X.brown); D(-8, -5, 3, X.steel); });
const kuruDances = {
  // Minute Hand: the long hand of a clock sweeps through like a blade.
  minute: {
    back: () => { const g = so(0, 0.2); F(1 - s(0.62, 0.86), () => dial(0, -10, 44 * g, C[1])); },
    front: () => { const f = si(0.06, 0.3), an = -2.6 + 3.2 * f, q = s(0.36, 0.6); if (f > 0 && q < 1) swath((k) => at(-18, -8, -2.6 + 3.2 * k, 46), 11 * (1 - q), q, f, C[2], C[3], C[0], 14); F(s(0, 0.08) * (1 - s(0.56, 0.74)), () => hand(-18, -8, an, 56, 5, X.gold)); contact(0.27, 6, -6, 14); sparks(0.28, 12, -6, X.gold, C[3], 60); },
  },
  // Stopped Pendulum: it swings in, strikes, and simply stays there.
  pendulum: {
    back: () => { const g = so(0.28, 0.4); F(1 - s(0.66, 0.9), () => { for (let i = 1; i < 4; i++) D(...at(0, -78, PI / 2 + i * 0.3, 70), 9 - i, C[1], 0.7); if (g > 0) { dial(0, -10, 30 * g, C[2]); O(0, -10, 44 * g, 1.4, C[3]); } }); },
    front: () => { const f = si(0.02, 0.28), an = PI / 2 + 1.05 * (1 - f), [x, y] = at(0, -78, an, 66); F(s(0, 0.08) * (1 - s(0.66, 0.86)), () => { B(0, -78, x, y, 4, X.black); L(0, -78, x, y, X.gold); D(x, y, 15, X.black); D(x, y, 12.6, X.gold); D(x, y, 8, C[2]); D(x - 4, y - 4, 2.6, WHITE); D(0, -78, 3.6, X.steel); }); contact(0.29, -6, -10, 15); waves(0.3, -10, X.gold, C[3], 36); roll(0.31, 0, 5, 56, C[1], X.wine); },
  },
};
export const clockSpiritStrike = dances("clock_spirit", "Kurumi", kuruDances, "minute", 6561);
const kuru = firstStar("clock_spirit", { by: "Kurumi" }, {
  seeds: 6570,
  tell: () => { const g = so(0, 0.3), tick = Math.floor(min(u, 0.66) * 14) / 14; F(up(0, 0.1, 0.86, 1), () => { dial(0, -30, 52 * g, X.gold, 0.9); hand(0, -30, -PI / 2 + tick * TAU * 1.5, 40 * g, 3, X.red); hand(0, -30, -PI / 2 + tick * 1.6, 26 * g, 4, X.gold); if (u > 0.66) { O(0, -30, 60 + 30 * s(0.66, 0.9), 2, C[3], 1 - s(0.66, 0.9)); } }); },
  ult: {
    is: "Kim đồng hồ khổng lồ dừng lại, tám viên đạn treo quanh mục tiêu đứng yên một nhịp rồi cùng lao vào; mặt kính nứt", d: 1.2,
    back: () => { hush(up(0, 0.08, 0.55, 0.84)); F(1 - s(0.66, 0.92), () => { const crack = s(HIT, HIT + 0.08); dial(0, -20, 60, crack > 0 ? X.wine : X.gold); hand(0, -20, -PI / 2 - 0.5 - 2 * s(0.4, 0.9), 46, 3.6, X.red); hand(0, -20, 0.2, 30, 4.6, X.gold); if (crack > 0) for (let i = 0; i < 7; i++) { const an = i * 0.95 + 0.3; L(0, -20, ...at(0, -20, an, 34 * crack), C[3]); L(...at(0, -20, an, 34 * crack), ...at(0, -20, an + 0.2, 64 * crack), C[3]); } }); },
    front: () => { for (let i = 0; i < 8; i++) { const an = PI * 0.62 + (i * PI * 1.76) / 7, born = so(0, 0.04 + i * 0.008), go = si(0.11, HIT), d = 58 - 48 * go; if (born > 0 && u < HIT) { shot(...at(0, -12, an, d), an + PI); O(...at(0, -12, an, d), 8 * born, 1.2, C[3]); } } contact(HIT, 0, -12, 19); waves(HIT, -12, X.gold, X.red, 56); sparks(HIT + 0.01, 16, -12, X.gold, X.wine, 82); F(1 - s(0.66, 0.86), () => { for (const d of [-1, 1]) pistol(d * 70, -2, d < 0 ? -0.12 : PI + 0.12); }); thrown(0.34, 12, -PI / 2, 4, 44, (x, y, i, k) => puff(x, y, 6 * (1 - k) + 2, X.wine, X.red), { fall: -18, y: -10, life: 0.7 }); roll(HIT, 0, 8, 80, C[1], X.wine); },
  },
  fin: {
    is: "Mặt đồng hồ điểm chuông, hai súng kíp bắn chéo cùng lúc, tách trà vỡ rơi xuống", d: 0.8,
    back: () => { const g = so(0, 0.22); F(1 - s(0.64, 0.9), () => { dial(0, -26, 40 * g, X.gold); hand(0, -26, -PI / 2, 30 * g, 3, X.red); }); waves(0.28, -26, X.gold, C[3], 54); },
    front: () => { const k = up(0.2, 0.23, 0.26, 0.4); F(s(0, 0.1) * (1 - s(0.56, 0.76)), () => { for (const d of [-1, 1]) pistol(d * (58 + 8 * k), -40, d < 0 ? 0.42 - k * 0.3 : PI - 0.42 + k * 0.3); }); const f = si(0.2, 0.26); if (f > 0 && f < 1) for (const d of [-1, 1]) shot(d * 44 * (1 - f), -34 + 24 * f, d < 0 ? 0.42 : PI - 0.42); contact(0.27, 0, -10, 17); sparks(0.28, 14, -10, X.gold, X.orange, 70); const c = si(0.34, 0.54); if (u > 0.34 && u < 0.54) W(24, -50 + 70 * c, 1, c * 2, () => { P([[-8, -5], [8, -5], [5, 6], [-5, 6]], X.bone); O(10, -1, 4, 2, X.bone); L(-7, -3, 7, -3, X.wine); }); thrown(0.54, 7, -PI / 2, 3, 40, (x, y, i) => P([[x - 4, y], [x + 3, y - 3], [x + 2, y + 3]], i % 3 ? X.bone : X.brown), { fall: 30, x: 24, y: 20, life: 0.4 }); roll(0.3, 0, 6, 66, C[1], X.wine); },
  },
});
export const clockSpiritStar1 = kuru.star1;
export const clockSpiritFinish = kuru.finish;
