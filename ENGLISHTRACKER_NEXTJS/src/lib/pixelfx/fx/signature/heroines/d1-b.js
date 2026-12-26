// Ordinary heroines, batch 1 (B): Maomao, Albedo, Esdeath, Madoka, Tsunade.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, S as P, W, F, glint, star, petal, heart, puff, flower, firstStar, dances, sin, cos, PI, abs, min, max, TAU, clamp, WHITE } from "../heroes/_kit.js";
import { HIT, contact, hush, thrown, roll, scar, swath } from "../heroes/_blow.js";
import { drop, splat, column } from "./_d1.js";

// ---- imperial_apothecary: pestle, needles, jars and steam that should not be that colour
const needle = (x, y, an, len = 34) => W(x, y, 1, an, () => { P([[8, 0], [-len, -3], [-len, 3]], X.black); P([[5, 0], [-len, -1.4], [-len, 1.4]], WHITE); D(-len - 3, 0, 4.6, X.black); D(-len - 3, 0, 3, X.gold); });
const jar = (x, y, k, rot, c = C[2]) => W(x, y, k, rot, () => { P([[-9, -12], [9, -12], [15, -2], [13, 12], [7, 16], [-7, 16], [-13, 12], [-15, -2]], X.black); P([[-7, -9], [7, -9], [12, -1], [11, 10], [6, 13], [-6, 13], [-11, 10], [-12, -1]], c); B(-10, -13, 10, -13, 6, X.brown); P([[-6, -3], [6, -3], [6, 7], [-6, 7]], X.bone); L(-3, 1, 3, 1, X.wine); L(0, -1, 0, 5, X.wine); L(-9, -4, -9, 7, WHITE); });
const bowl = (x, y, k) => W(x, y, k, 0, () => { P([[-30, -8], [30, -8], [20, 14], [-20, 14]], X.black); P([[-26, -5], [26, -5], [18, 11], [-18, 11]], X.iron); E(0, -8, 30, 6, X.black); E(0, -8, 25, 4, C[1]); B(-16, 15, 16, 15, 5, X.black); L(-22, -2, 22, -2, X.steel); });
const pestle = (x, y, rot, k = 1) => W(x, y, k, rot, () => { B(0, -30, 0, 8, 12, X.black); B(0, -30, 0, 8, 7, X.bone); D(0, 10, 12, X.black); D(0, 10, 9, X.bone); D(-3, 7, 3, WHITE); });
const leaf = (x, y, an, r) => { P([at(x, y, an, r), at(x, y, an + 2, r * 0.45), at(x, y, an + PI, r), at(x, y, an - 2, r * 0.45)], X.green); L(...at(x, y, an, r), ...at(x, y, an + PI, r), X.leaf); };
const fumes = (x, y, g, r, c = X.purple, hi = C[3]) => { for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + i; puff(x + cos(an) * r * g, y + sin(an) * r * 0.7 * g - 10 * g, (7 + 5 * h(i)) * (0.4 + g), c, hi); } };
const maoDances = {
  taste: {
    back: () => { const g = s(0.3, 0.7); if (g > 0 && g < 1) F(1 - g * g, () => fumes(0, -8, g, 34)); },
    front: () => { const f = so(0.02, 0.26); F(1 - s(0.5, 0.7), () => W(-70 + 34 * f, -30, 1.2, 1.2 * so(0.16, 0.3), () => { P([[-14, -8], [14, -8], [9, 9], [-9, 9]], X.black); P([[-11, -6], [11, -6], [7, 7], [-7, 7]], X.bone); L(-9, -2, 9, -2, C[1]); E(0, -8, 14, 3, C[2]); O(15, -1, 5, 2.4, X.bone); })); const g = so(0.18, 0.28), q = s(0.34, 0.58); if (q < 1) swath((k) => [-28 + 28 * k, -28 + 22 * k - 14 * sin(PI * k)], 9 * (1 - q), q, g, X.purple, C[3], C[1], 10); contact(0.28, 0, -8, 12); splat(0.29, 0, -6, 12); thrown(0.3, 10, -PI / 2, TAU, 46, (x, y, i) => { D(x, y, 4.4, X.purple); D(x - 1, y - 1, 1.6, WHITE); }, { y: -8, fall: -14 }); },
  },
  grind: {
    back: () => { roll(0.3, 0, 6, 62, X.brown, X.straw); },
    front: () => { const g = so(0, 0.16); F(1 - s(0.6, 0.8), () => { bowl(-4, 16, g); const a0 = u * 22; pestle(10 * sin(a0) - 4, -14 - 10 * (u < 0.28 ? 1 - s(0.2, 0.28) : 0), 0.35 * cos(a0), 1.15); }); contact(0.28, 0, 8, 13); thrown(0.29, 14, -PI / 2, 2.6, 70, (x, y, i, q) => leaf(x, y, i + q * 8, 8), { y: 6, fall: 76 }); },
  },
  needles: {
    back: () => { const q = s(0.34, 0.62); if (q > 0 && q < 1) O(0, -6, 10 + 34 * q, 3 * (1 - q) + 0.6, X.purple, 1 - q); },
    front: () => { for (let i = 0; i < 5; i++) { const f = si(0.02 + i * 0.03, 0.2 + i * 0.03); if (f <= 0) continue; const y = -30 + i * 13; F(1 - s(0.62, 0.82), () => needle(-100 + 88 * f - abs(i - 2) * 2, y * (1 - f * 0.45), 0.12 * (2 - i) * f, 30)); } contact(0.3, -4, -6, 13); thrown(0.3, 10, 0, 2.6, 50, (x, y, i) => glint(x, y, 5, i % 2 ? WHITE : C[3]), { y: -6, fall: 10 }); },
  },
  tea: {
    back: () => { const g = so(0.28, 0.5); F(1 - s(0.66, 0.9), () => { E(0, 26, 48 * g, 7 * g, X.purple); E(-4, 25, 30 * g, 4 * g, C[2]); }); const q = s(0.36, 0.76); if (q > 0 && q < 1) F(1 - q, () => fumes(0, 8, q, 30)); },
    front: () => { F(1 - s(0.5, 0.68), () => W(-22, -58, 1.3, 0.6 * so(0.06, 0.22), () => { E(0, 0, 17, 13, X.black); E(0, 0, 14.4, 10.6, C[2]); E(-4, -4, 5, 3, C[3]); B(11, -2, 26, -10, 7, X.black); B(11, -2, 26, -10, 3.4, C[2]); O(-17, 0, 7, 3.4, X.black); B(-6, -13, 6, -13, 4, X.gold); D(0, -17, 3.4, X.gold); })); const g = so(0.14, 0.3), q = s(0.4, 0.58); if (q < 1 && g > 0) swath((k) => [12 - 12 * k + 3 * sin(k * 9 - u * 30), -60 + 62 * k * k], 10 * (1 - q), q, g, X.purple, C[3], C[1], 14); contact(0.3, 0, -2, 12); splat(0.31, 0, 10, 14); },
  },
};
export const imperialApothecaryStrike = dances("imperial_apothecary", "Maomao", maoDances, "needles", 8201);
const skull = (x, y, k) => W(x, y, k, 0, () => { D(0, -6, 17, X.black); P([[-11, 4], [11, 4], [8, 18], [-8, 18]], X.black); D(0, -6, 14.6, X.purple); P([[-9, 4], [9, 4], [6, 15], [-6, 15]], X.purple); D(-3, -10, 8, C[2]); for (const d of [-1, 1]) { D(d * 6, -4, 4.6, X.black); D(d * 6, -4, 1.8, X.leaf); } P([[-2, 4], [0, 0], [2, 4]], X.black); for (const x of [-4, 0, 4]) L(x, 9, x, 15, X.black); });
const mao = firstStar("imperial_apothecary", { by: "Maomao" }, {
  seeds: 8210,
  tell: () => { const g = so(0, 0.5); F(up(0, 0.1, 0.86, 1), () => { bowl(-72, 4, 1.4 * g); pestle(-72 + 8 * sin(u * 24), -20, 0.3 * cos(u * 24), g); for (let i = 0; i < 5; i++) jar(-60 + i * 36, -76 + 6 * sin(u * 8 + i), 0.9 * so(i * 0.08, 0.4 + i * 0.08), sin(u * 7 + i) * 0.2, [C[2], X.leaf, X.purple, X.gold, X.red][i]); for (let i = 0; i < 8; i++) { const q = (u * 1.6 + h(i)) % 1; D(-72 + (h(i + 2) - 0.5) * 36, -6 - 46 * q, 3.4 * (1 - q) + 1, X.purple); } }); },
  ult: {
    is: "Hũ thuốc trút như mưa, vỡ thành mây độc; một cái đầu lâu khói tím khổng lồ dâng lên sau lưng boss", d: 1.2,
    back: () => { hush(up(0, 0.06, 0.66, 0.9), 96); const g = so(0.3, 0.52); F(1 - s(0.74, 0.96), () => { if (g > 0) { for (let i = 0; i < 12; i++) puff(...at(0, -30, i * TAU / 12 + u * 2, 62 * g), 22 * g, i % 2 ? X.purple : C[1], C[2]); skull(0, -48 + 16 * (1 - g), 3.4 * g); E(0, 27, 90 * g, 11 * g, X.purple); E(0, 26, 60 * g, 6 * g, X.leaf); } }); for (let i = 0; i < 2; i++) { const t = 0.38 + i * 0.11, q = s(t, t + 0.3); if (q > 0 && q < 1) O(0, -12, 26 + 92 * q, 5 * (1 - q) + 1, i ? X.leaf : C[3], 1 - q); } },
    front: () => { for (let i = 0; i < 7; i++) { const t = 0.06 + i * 0.038, f = si(t, t + 0.18), x = [-70, 62, -36, 40, -86, 84, 0][i]; if (f > 0 && f < 1) jar(x * (1 - 0.35 * f), -108 + 118 * f, 1.3, f * 5 * (i % 2 ? 1 : -1), [C[2], X.leaf, X.purple, X.gold, X.red, C[3], C[2]][i]); else splat(t + 0.18, x * 0.65, 10, 8, 0.9); } contact(0.46, 0, -10, 20); thrown(0.47, 20, -PI / 2, TAU, 92, (x, y, i, q) => (i % 3 ? leaf(x, y, i + q * 8, 9) : jar(x, y, 0.4, q * 9, X.purple)), { y: -10, fall: 90 }); roll(0.4, 0, 12, 108, X.purple, C[2]); },
  },
  fin: {
    is: "Vạc thuốc sôi phun lên một đầu lâu khói, chày giáng xuống làm bắn tung", d: 0.85,
    back: () => { const g = so(0.22, 0.46); F(1 - s(0.66, 0.92), () => { if (g > 0) { fumes(0, -22, g, 40); skull(0, 6 - 54 * g, 2.3 * g); } E(0, 26, 50 * so(0.28, 0.44), 7, X.purple); }); },
    front: () => { const f = si(0.04, 0.28), b = so(0.32, 0.56); F(1 - s(0.52, 0.72), () => pestle(-46 * (1 - f) - 24 * b, -68 + 50 * f - 20 * b, 1.1 * (1 - f) - 0.6 * b, 2)); contact(0.28, 0, -8, 17); splat(0.28, 0, 6, 18, 1.5); thrown(0.29, 16, -PI / 2, 4, 76, (x, y, i, q) => (i % 2 ? leaf(x, y, i + q * 8, 9) : D(x, y, 4, X.purple)), { y: -4, fall: 70 }); roll(0.3, 0, 8, 78, X.purple, C[2]); scar(0.3, -40, 40, 3); },
  },
});
export const imperialApothecaryStar1 = mao.star1; export const imperialApothecaryFinish = mao.finish;

// ---- obsidian_guardian: black wings, black horns, an axe taller than the gate
const axe = (x, y, rot, k) => W(x, y, k, rot, () => { B(0, 30, 0, -24, 7, X.black); B(0, 28, 0, -22, 3, C[2]); P([[-2, -34], [16, -44], [28, -24], [22, -4], [2, -14]], X.black); P([[1, -31], [15, -39], [24, -23], [20, -9], [4, -17]], X.iron); L(16, -39, 25, -23, WHITE); L(25, -23, 20, -9, WHITE); P([[-3, -28], [-16, -36], [-13, -18], [-3, -18]], X.black); P([[-3, -36], [0, -50], [3, -36]], X.steel); D(0, -24, 3.4, C[3]); });
const wing = (d, x, y, g, k = 1) => { if (g <= 0.02) return; W(x, y, k, 0, () => { const V = (px, py) => [d * px * g, py * (0.6 + 0.4 * g)]; P([V(0, -6), V(20, -44), V(62, -60), V(54, -38), V(70, -30), V(46, -22), V(56, -6), V(32, -8), V(34, 10), V(14, -2), V(4, 8)], C[1]); P([V(2, -8), V(21, -40), V(56, -54), V(50, -36), V(62, -30), V(42, -24), V(49, -11), V(29, -13), V(30, 3), V(13, -7)], X.black); for (const [a, b] of [[56, -54], [62, -30], [49, -11]]) L(...V(8, -14), ...V(a, b), C[2]); }); };
const horn = (d, x, y, k) => W(x, y, k, 0, () => { P([[0, 8], [d * 4, -10], [d * 18, -24], [d * 34, -28], [d * 22, -16], [d * 16, -4], [d * 14, 9]], X.black); P([[d * 3, 5], [d * 7, -9], [d * 19, -21], [d * 28, -25], [d * 18, -14], [d * 12, -3], [d * 11, 6]], X.bone); L(d * 7, -7, d * 24, -23, WHITE); });
const kite = (x, y, k, rot) => W(x, y, k, rot, () => { P([[-18, -22], [18, -22], [18, 2], [0, 28], [-18, 2]], C[2]); P([[-15, -19], [15, -19], [15, 1], [0, 23], [-15, 1]], X.black); B(0, -16, 0, 18, 4, C[2]); B(-11, -6, 11, -6, 4, C[2]); D(0, -6, 5, C[3]); D(0, -6, 2, WHITE); });
const albedoDances = {
  reap: {
    back: () => { const g = so(0.08, 0.3), q = s(0.34, 0.64); if (q < 1) swath((k) => { const an = 2.6 + k * 2.8; return [-28 + cos(an) * 42, -4 + sin(an) * 30]; }, 20 * (1 - q), q, g, X.black, C[2], C[1], 20); },
    front: () => { const f = so(0.06, 0.32), an = 2.6 + f * 2.8; F(1 - s(0.5, 0.72), () => axe(-34 + cos(an) * 28, -4 + sin(an) * 24, an + PI / 2, 1.15)); contact(0.28, 0, -6, 13); thrown(0.29, 10, PI, 2.4, 60, (x, y, i) => B(x, y, x + 8, y + 2, 2.6, i % 2 ? C[3] : C[2]), { y: -6 }); },
  },
  gate: {
    back: () => { const g = so(0.26, 0.4), q = s(0.52, 0.8); if (g > 0 && q < 1) F(1 - q, () => { for (let i = 0; i < 9; i++) { const an = i * TAU / 9 - PI / 2; P([at(0, -6, an - 0.14, 20), at(0, -6, an, 24 + 38 * g), at(0, -6, an + 0.14, 20)], i % 2 ? C[2] : C[1]); } }); },
    front: () => { const f = si(0.02, 0.27), b = so(0.3, 0.56); F(1 - s(0.56, 0.76), () => kite(-84 + 66 * f - 22 * b, -6, 1.25, -0.25 * (1 - f))); contact(0.27, 0, -6, 15); thrown(0.28, 9, 0, 3, 54, (x, y, i) => P([[x - 4, y], [x, y - 4], [x + 4, y], [x, y + 4]], i % 2 ? C[3] : X.iron), { y: -6 }); },
  },
  horns: {
    back: () => { const g = so(0.04, 0.24); F(1 - s(0.56, 0.8), () => { wing(-1, -8, -4, g); wing(1, 8, -4, g); }); },
    front: () => { const f = si(0.08, 0.28), b = so(0.32, 0.6); F(1 - s(0.56, 0.76), () => { horn(-1, -12 - 46 * (1 - f) - 12 * b, -6, 1.1); horn(1, 12 + 46 * (1 - f) + 12 * b, -6, 1.1); }); contact(0.28, 0, -8, 14); thrown(0.29, 12, -PI / 2, TAU, 56, (x, y, i) => D(x, y, 3.4, i % 2 ? X.black : C[2]), { y: -8 }); },
  },
  bardiche: {
    back: () => { const g = so(0.12, 0.28), q = s(0.32, 0.6); if (q < 1) swath((k) => [-104 + 112 * k, -8], 16 * (1 - q), q, g, C[1], C[3], X.black, 14); },
    front: () => { const f = si(0.04, 0.27); F(1 - s(0.54, 0.74), () => axe(-92 + 68 * f, -8, PI / 2, 1.2)); contact(0.27, 2, -8, 14); const q = s(0.27, 0.58); if (q > 0 && q < 1) for (let i = 0; i < 3; i++) E(10 + i * 12 * q, -8, 3 + 3 * q, 14 + 20 * q - i * 4, C[3], 0.5 * (1 - q)); thrown(0.28, 8, 0, 1.8, 66, (x, y, i) => B(x, y, x - 7, y, 2.4, i % 2 ? C[3] : WHITE), { y: -8, fall: 8 }); },
  },
};
export const obsidianGuardianStrike = dances("obsidian_guardian", "Albedo", albedoDances, "horns", 8221);
const albedo = firstStar("obsidian_guardian", { by: "Albedo" }, {
  seeds: 8230,
  tell: () => { const g = so(0, 0.6); F(up(0, 0.1, 0.86, 1), () => { wing(-1, -62, -28, g, 1.1); wing(1, -62, -28, g, 1.1); axe(-62, -30, -0.1, 1.5 * g); for (let i = 0; i < 12; i++) { const q = (u * 2 + h(i)) % 1; D((h(i + 3) - 0.5) * 160, 26 - 80 * q, 3 * (1 - q) + 1, i % 2 ? C[2] : X.black); } }); },
  ult: {
    is: "Đôi cánh đen che trời sau lưng boss, cây rìu dài cao bằng cổng thành bổ dọc xuống, mặt đất nứt đôi phun hắc khí", d: 1.2,
    back: () => { hush(up(0, 0.06, 0.66, 0.9), 96); const g = so(0.02, 0.3); F(1 - s(0.72, 0.96), () => { wing(-1, -10, -20, g, 1.65); wing(1, 10, -20, g, 1.65); }); const q = so(HIT + 0.16, 0.5); if (q > 0) F(1 - s(0.7, 0.94), () => { for (let i = 0; i < 9; i++) { const x = (i - 4) * 23, H = (44 + 60 * h(i)) * q; P([[x - 11, 28], [x + (i - 4) * 3, 28 - H], [x + 11, 28]], C[1]); P([[x - 6, 28], [x + (i - 4) * 3, 36 - H], [x + 6, 28]], X.black); L(x, 26, x + (i - 4) * 2, 40 - H, C[2]); } }); for (let i = 0; i < 2; i++) { const t = 0.36 + i * 0.1, r = s(t, t + 0.3); if (r > 0 && r < 1) O(0, -8, 24 + 96 * r, 5 * (1 - r) + 1, i ? C[3] : C[2], 1 - r); } },
    front: () => { const f = si(0.14, 0.34), an = -1.5 + 3.3 * f; F(1 - s(0.54, 0.74), () => axe(-48 + sin(an) * 30, -40 - cos(an) * 34, an, 2.3)); if (f > 0.1 && u < 0.5) swath((k) => { const a0 = -1.5 + 3 * k; return [-40 + sin(a0) * 80, -18 - cos(a0) * 74]; }, 20 * (1 - s(0.36, 0.5)), s(0.34, 0.5), f, C[2], WHITE, C[1], 20); contact(0.34, 0, -8, 23); scar(0.34, -84, 84, 6); thrown(0.35, 20, -PI / 2, 3.4, 100, (x, y, i) => P([[x - 5, y + 2], [x, y - 5], [x + 6, y - 1], [x + 1, y + 5]], i % 3 ? X.iron : C[2]), { y: 18, fall: 110 }); roll(0.34, 0, 14, 110, C[1], C[2]); },
  },
  fin: {
    is: "Cánh đen khép lại sau lưng, rìu dài bổ xéo, bùng hắc quang hình khiên", d: 0.85,
    back: () => { const g = so(0, 0.24); F(1 - s(0.66, 0.9), () => { wing(-1, -10, -12, g, 1.25); wing(1, 10, -12, g, 1.25); }); const q = so(0.32, 0.46); if (q > 0) F(1 - s(0.6, 0.86), () => { for (let i = 0; i < 10; i++) { const an = i * TAU / 10; P([at(0, -8, an - 0.13, 22), at(0, -8, an, 30 + 48 * q), at(0, -8, an + 0.13, 22)], i % 2 ? C[2] : C[3]); } }); },
    front: () => { const f = si(0.06, 0.3), an = -1 + 3 * f; F(1 - s(0.52, 0.72), () => axe(-50 + sin(an) * 26, -22 - cos(an) * 30, an, 1.7)); if (u < 0.5) swath((k) => { const a0 = -1.2 + 3.1 * k; return [-24 + sin(a0) * 54, -10 - cos(a0) * 54]; }, 18 * (1 - s(0.34, 0.5)), s(0.32, 0.5), f, C[2], WHITE, C[1], 18); contact(0.3, 0, -8, 18); thrown(0.31, 14, -PI / 2, TAU, 72, (x, y, i) => D(x, y, 3.6, i % 2 ? X.black : C[3]), { y: -8 }); roll(0.32, 0, 8, 80, C[1], C[2]); scar(0.31, -46, 46, 4); },
  },
});
export const obsidianGuardianStar1 = albedo.star1; export const obsidianGuardianFinish = albedo.finish;

// ---- ice_general: parade sabre and the army of winter
const spike = (x, y, an, len, w) => { if (len < 3) return; W(x, y, 1, an, () => { P([[-3, -w - 2], [len + 4, 0], [-3, w + 2]], C[1]); P([[0, -w], [len, 0], [0, 0]], X.ice); P([[0, w], [len, 0], [0, 0]], C[2]); L(2, -w * 0.4, len * 0.7, -w * 0.1, WHITE); }); };
const flake = (x, y, r, turn) => { for (let i = 0; i < 6; i++) { const an = turn + i * TAU / 6; L(x, y, ...at(x, y, an, r), WHITE); L(...at(x, y, an, r * 0.6), ...at(...at(x, y, an, r * 0.6), an + 0.9, r * 0.35), X.ice); } D(x, y, 1.4, WHITE); };
const sabre = (x, y, rot, k) => W(x, y, k, rot, () => { P([[0, -3.4], [24, -6], [44, -14], [34, -2], [18, 3], [0, 3.4]], X.black); P([[1, -1.8], [23, -4], [39, -11], [31, -2], [17, 1.4], [1, 1.8]], X.ice); L(2, -1, 33, -6, WHITE); O(-4, 4, 8, 2.6, X.gold); B(0, -9, 0, 9, 3, X.gold); B(-2, 0, -15, 0, 5, X.wine); });
const esdeathDances = {
  sabre: {
    back: () => { const g = so(0.08, 0.28), q = s(0.32, 0.62); if (q < 1) swath((k) => { const an = -2.3 + k * 2.9; return [-24 + cos(an) * 52, -4 + sin(an) * 40]; }, 17 * (1 - q), q, g, X.ice, WHITE, C[1], 18); },
    front: () => { const f = so(0.06, 0.3), an = -2.3 + f * 2.9; F(1 - s(0.48, 0.68), () => sabre(-24 + cos(an) * 26, -4 + sin(an) * 20, an + 0.25, 1.35)); contact(0.27, 2, -4, 13); thrown(0.28, 12, 0, 3, 56, (x, y, i) => flake(x, y, 5, i), { y: -4, fall: 40 }); },
  },
  lances: {
    back: () => { const q = s(0.34, 0.62); if (q > 0 && q < 1) O(0, -6, 12 + 36 * q, 3 * (1 - q) + 0.6, X.ice, 1 - q); },
    front: () => { for (let i = 0; i < 3; i++) { const g = so(i * 0.04, 0.12 + i * 0.04), f = si(0.14 + i * 0.04, 0.27 + i * 0.04), y = -44 + i * 24; if (g > 0) F(1 - s(0.56, 0.76), () => spike(-84 + 64 * f, y * (1 - 0.6 * f), Math.atan2(-6 - y, 80) * (1 - f * 0.5), 34 * g, 7)); } contact(0.3, -4, -6, 14); thrown(0.31, 14, PI, 4, 52, (x, y, i) => spike(x, y, i * 1.7, 9, 3), { y: -6 }); },
  },
  pillar: {
    back: () => { const g = so(0.14, 0.3); F(1 - s(0.66, 0.88), () => { for (const [x, H, an] of [[-30, 44, -0.2], [30, 50, 0.2], [-15, 62, -0.08], [17, 40, 0.1], [0, 76, 0]]) spike(x, 29, -PI / 2 + an, H * g, 9); }); },
    front: () => { const g = so(0.2, 0.34); F(1 - s(0.66, 0.88), () => { for (const d of [-1, 1]) spike(d * 30, 30, -PI / 2 + d * 0.35, 30 * g, 7); E(0, 27, 40 * g, 5, X.ice); }); contact(0.28, 0, 10, 13); thrown(0.3, 12, -PI / 2, 2.4, 60, (x, y, i) => flake(x, y, 4.4, i), { y: -18 }); },
  },
  boot: {
    back: () => { const g = so(0.28, 0.44), q = s(0.5, 0.8); if (g > 0 && q < 1) F(1 - q, () => { for (let i = 0; i < 10; i++) { const d = i % 2 ? 1 : -1, x = d * (12 + 8 * i) * g; spike(x, 28, -PI / 2 + d * 0.45, (30 - i * 2) * g, 5); } }); },
    front: () => { const f = si(0.04, 0.27), b = so(0.32, 0.56); F(1 - s(0.5, 0.68), () => W(-58 + 52 * f - 20 * b, -30 + 22 * f, 1.2, -0.45, () => { P([[-9, -30], [8, -30], [8, 0], [24, 3], [24, 12], [-9, 12]], X.black); P([[-6, -28], [5, -28], [5, 3], [20, 6], [20, 9], [-6, 9]], C[1]); B(-7, -26, 6, -26, 4, X.gold); L(-3, -20, -3, 2, C[3]); B(-9, 13, 24, 13, 3.4, X.iron); })); contact(0.27, 0, -2, 14); thrown(0.28, 14, -PI / 2, TAU, 66, (x, y, i, q) => P([at(x, y, i + q * 8, 7), at(x, y, i + q * 8 + 2.2, 4), at(x, y, i + q * 8 + 4, 4)], i % 2 ? X.ice : C[2]), { y: -2 }); },
  },
};
export const iceGeneralStrike = dances("ice_general", "Esdeath", esdeathDances, "lances", 8241);
const berg = (x, y, k) => W(x, y, k, 0, () => { P([[-30, -14], [-16, -26], [4, -22], [20, -30], [32, -12], [24, 0], [8, 8], [0, 26], [-10, 6], [-26, 2]], C[1]); P([[-27, -13], [-15, -23], [3, -19], [19, -26], [28, -12], [22, -2], [7, 5], [0, 21], [-9, 3], [-23, -1]], C[2]); P([[-27, -13], [-15, -23], [3, -19], [-4, -8], [-20, -6]], X.ice); P([[3, -19], [19, -26], [28, -12], [10, -8]], X.ice); L(-4, -8, 0, 20, C[3]); L(10, -8, 7, 4, C[3]); L(-24, -13, -16, -20, WHITE); });
const esdeath = firstStar("ice_general", { by: "Esdeath" }, {
  seeds: 8250,
  tell: () => { const g = so(0, 0.6); F(up(0, 0.1, 0.86, 1), () => { sabre(-84, -30, -PI / 2, 1.6 * so(0, 0.2)); for (let i = 0; i < 14; i++) { const q = (u * 1.7 + h(i)) % 1; flake((h(i + 2) - 0.5) * 210 + 20 * q, -96 + 122 * q, 3.4 + 3 * h(i + 5), u * 6 + i); } for (let i = 0; i < 6; i++) spike(-70 + i * 28, 28, -PI / 2, 14 * so(i * 0.06, 0.4 + i * 0.06), 5); }); },
  ult: {
    is: "Một tảng băng to như toà nhà hiện trên đầu rồi giáng xuống, hàng thương băng dựng khắp sàn", d: 1.2,
    back: () => { hush(up(0, 0.06, 0.66, 0.9), 96); const g = so(HIT + 0.16, 0.48); if (g > 0) F(1 - s(0.74, 0.96), () => { for (let i = 0; i < 13; i++) { const x = (i - 6) * 17, H = (40 + 66 * h(i) - abs(i - 6) * 3) * g; spike(x, 29, -PI / 2 + x / 260, H, 9); } }); for (let i = 0; i < 2; i++) { const t = 0.36 + i * 0.1, r = s(t, t + 0.3); if (r > 0 && r < 1) O(0, -10, 24 + 96 * r, 5 * (1 - r) + 1, i ? X.ice : WHITE, 1 - r); } },
    front: () => { const f = si(0.14, 0.34), g = so(0, 0.16); if (u < 0.42) F(1 - s(0.36, 0.42), () => berg(0, -76 + 52 * f, 2.6 * g)); if (f > 0 && f < 1) for (let i = 0; i < 6; i++) L(-60 + i * 24, -108, -60 + i * 24, -80 + 30 * f, X.ice); contact(0.36, 0, -16, 24); thrown(0.36, 22, -PI / 2, TAU, 108, (x, y, i, q) => (i % 3 ? spike(x, y, i + q * 8, 16 * (1 - q * 0.5), 6) : berg(x, y, 0.4 * (1 - q * 0.4))), { y: -20, fall: 100 }); roll(0.36, 0, 14, 112, C[1], X.ice); scar(0.36, -78, 78, 5); },
  },
  fin: {
    is: "Quân kỳ băng giá: kiếm lệnh chém ngang, hai hàng tinh thể khổng lồ bật lên kẹp boss", d: 0.85,
    back: () => { const g = so(0.22, 0.38); F(1 - s(0.68, 0.92), () => { for (const d of [-1, 1]) for (let i = 0; i < 3; i++) spike(d * (26 + i * 20), 29, -PI / 2 + d * (0.14 + i * 0.16), (92 - i * 24) * g, 13 - i * 2); }); roll(0.28, 0, 8, 80, C[1], X.ice); },
    front: () => { const f = so(0.06, 0.3); F(1 - s(0.46, 0.66), () => sabre(-64 + 40 * f, -20 + 16 * f, -1.5 + 1.8 * f, 1.7)); if (u < 0.56) swath((k) => [-72 + 138 * k, -30 + 40 * k - 16 * sin(PI * k)], 18 * (1 - s(0.34, 0.56)), s(0.34, 0.56), so(0.14, 0.3), X.ice, WHITE, C[1], 18); contact(0.3, 0, -8, 17); thrown(0.31, 16, -PI / 2, TAU, 76, (x, y, i) => flake(x, y, 6, i), { y: -8, fall: 50 }); scar(0.3, -48, 48, 3); },
  },
});
export const iceGeneralStar1 = esdeath.star1; export const iceGeneralFinish = esdeath.finish;

import { madokaStrike, madokaStar1, madokaFinish, tsunadeStrike, tsunadeStar1, tsunadeFinish } from "./d1-c.js";
export const goddessHopeStrike = madokaStrike;
export const goddessHopeStar1 = madokaStar1;
export const goddessHopeFinish = madokaFinish;
export const slugHokageStrike = tsunadeStrike;
export const slugHokageStar1 = tsunadeStar1;
export const slugHokageFinish = tsunadeFinish;
