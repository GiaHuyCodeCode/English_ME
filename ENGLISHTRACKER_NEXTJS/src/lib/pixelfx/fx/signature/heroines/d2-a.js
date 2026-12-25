// Ordinary heroes, batch 2 (A): Kanao, Power, Momo, Robin, Cha Hae-In — their own blows, finisher and first-star ultimate.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, S as P, W, F, puff, star, glint, petal, flower, butterfly, sword, palm, move, dances, sin, cos, PI, TAU, abs, min, max, clamp, WHITE } from "../heroes/_kit.js";
import { contact, hush, thrown, roll, scar, curve, swath } from "../heroes/_blow.js";

const ringOut = (t0, x, y, r, c = WHITE, w = 3) => { const q = s(t0, t0 + 0.3); if (q > 0 && q < 1) O(x, y, 8 + r * q, w * (1 - q) + 0.6, c, 1 - q); };
const burstLines = (t0, x, y, n, r0, r1, c, w = 3) => { const q = s(t0, t0 + 0.22); if (q > 0 && q < 1) for (let i = 0; i < n; i++) { const an = i * TAU / n + h(i), d = r0 + (r1 - r0) * so(t0, t0 + 0.22); B(...at(x, y, an, d * 0.6), ...at(x, y, an, d), w * (1 - q) + 0.6, i % 2 ? c : WHITE); } };

// ---- flower_breather: petals cut like porcelain, a coin, a butterfly
const petals = (t0, x, y, n, speed, len = 8) => thrown(t0, n, -PI / 2, TAU, speed, (px, py, i, q) => petal(px, py, i * 2.3 + q * 7, len, len * 0.42, i % 2 ? C[3] : X.pink, WHITE), { x, y, fall: 40 });
const lily = (x, y, r, turn, open = 1) => { for (let i = 0; i < 9; i++) petal(x, y, turn + i * TAU / 9, r * (0.5 + 0.5 * open), r * 0.24, C[2], C[1]); for (let i = 0; i < 9; i++) petal(x, y, turn + 0.35 + i * TAU / 9, r * 0.66 * open, r * 0.17, C[3], WHITE); D(x, y, r * 0.18, X.gold); D(x, y, r * 0.09, WHITE); };
const katana = (x, y, an, len = 46) => { sword(x, y, an, len, 3.4); O(...at(x, y, an, -len), 5, 2, X.pink); };
const kanao = {
  line: {
    back: () => { const g = so(0, 0.24), q = s(0.34, 0.66); F(1 - q, () => { for (let i = 0; i < 4; i++) { const x = -54 + i * 34; E(x, 23, 17 * g, 4.4 * g, C[1]); if (i !== 2) lily(x, 18, 10 * g, i + u * 3); } }); },
    front: () => { const g = so(0.08, 0.28), q = s(0.3, 0.58); if (q < 1) swath((k) => [-94 + 160 * k, -2 - 12 * sin(PI * k)], 15 * (1 - q), q, g, C[2], WHITE, C[1], 16); contact(0.28, 0, -6, 13); if (u > 0.28) F(1 - s(0.62, 0.86), () => lily(0, -6, 22 * so(0.28, 0.4), u * 2)); petals(0.29, 0, -6, 14, 56); },
  },
  coin: {
    back: () => { const g = s(0.3, 0.66); if (g > 0 && g < 1) F(1 - g, () => { for (let i = 0; i < 12; i++) P([at(0, -10, i * TAU / 12 - 0.09, 14), at(0, -10, i * TAU / 12, 30 + 46 * so(0.3, 0.6)), at(0, -10, i * TAU / 12 + 0.09, 14)], i % 2 ? X.gold : C[3]); }); },
    front: () => { const f = s(0.02, 0.28), x = -84 + 84 * f, y = -10 - 58 * sin(PI * f); F(1 - s(0.6, 0.82), () => { const sq = f < 1 ? abs(cos(f * 17)) * 0.85 + 0.15 : 1, r = 13 + 5 * so(0.28, 0.36); E(x, y, r * sq + 2, r + 2, X.black); E(x, y, r * sq, r, X.gold); E(x, y, r * sq * 0.6, r * 0.6, C[3]); if (f >= 1) flower(x, y, r * 0.66, 5, u * 4, X.gold, X.black, WHITE); }); for (let i = 1; i < 5; i++) if (f < 1) { const k = f - i * 0.05; if (k > 0) D(-84 + 84 * k, -10 - 58 * sin(PI * k), 4 - i * 0.7, X.gold); } contact(0.28, 0, -10, 14); ringOut(0.29, 0, -10, 40, X.gold); thrown(0.3, 10, -PI / 2, TAU, 56, (px, py) => glint(px, py, 4, WHITE), { y: -10, fall: 14 }); },
  },
  wisteria: {
    back: () => { const g = so(0, 0.3); F(1 - s(0.66, 0.9), () => { for (let i = 0; i < 9; i++) { const x = -60 + i * 15, len = (30 + 22 * h(i)) * g; for (let j = 0; j * 7 < len; j++) D(x + sin(u * 9 + i + j * 0.6) * (1 + j * 0.5), -72 + j * 7, 4.6 - j * 0.45, j % 2 ? X.purple : C[2]); } }); },
    front: () => { const f = so(0.04, 0.28), q = s(0.3, 0.6); if (q < 1) swath((k) => [-80 + 118 * k, 14 - 30 * k - 14 * sin(PI * k)], 14 * (1 - q), q, f, X.purple, WHITE, C[1], 16); contact(0.28, 0, -6, 12); burstLines(0.28, 0, -6, 10, 14, 44, X.purple); petals(0.3, 0, -6, 12, 50, 7); },
  },
  butterfly: {
    back: () => { const g = so(0.28, 0.42); F(1 - s(0.66, 0.9), () => { for (const d of [-1, 1]) { petal(0, -12, d > 0 ? -0.6 : PI + 0.6, 58 * g, 22 * g, C[1]); petal(0, -12, d > 0 ? -0.6 : PI + 0.6, 46 * g, 14 * g, X.pink, WHITE); petal(0, -12, d > 0 ? 0.5 : PI - 0.5, 38 * g, 15 * g, C[2], C[3]); } }); },
    front: () => { const f = s(0.02, 0.28); if (f < 1) butterfly(-78 + 78 * f, -56 + 62 * f * f, 17, sin(u * 40), 0.3); contact(0.28, 0, 8, 14); scar(0.28, -40, 40, 3.4); roll(0.3, 0, 7, 62, C[1], C[2]); petals(0.3, 0, 12, 12, 60); },
  },
};
export const flowerBreatherStrike = dances("flower_breather", "Kanao Tsuyuri", kanao, "line", 8301);
export const flowerBreatherFinish = move("flower_breather finish", {
  is: "Đóa hoa lớn nở sau boss, năm nhát kiếm khép lại thành một bông", d: 0.85,
  back: () => { const g = so(0, 0.34); F(1 - s(0.68, 0.92), () => { lily(0, -12, 62 * g, -1.6 + u * 1.4, so(0.1, 0.4)); }); const q = s(0.4, 0.72); if (q > 0 && q < 1) O(0, -12, 20 + 74 * q, 5 * (1 - q) + 1, X.pink, 1 - q); },
  front: () => { for (let i = 0; i < 5; i++) { const an = -PI / 2 + i * TAU / 5, g = so(0.08 + i * 0.045, 0.2 + i * 0.045), q = s(0.42, 0.66); if (g > 0 && q < 1) swath((k) => [...at(0, -8, an + 2.2 * k, 68 * (1 - k) + 4)], 8 * (1 - q), q, g, X.pink, WHITE, C[1], 12); } contact(0.4, 0, -8, 18); burstLines(0.4, 0, -8, 12, 18, 66, C[3], 4); petals(0.41, 0, -8, 22, 86, 10); roll(0.42, 0, 7, 70, C[1], C[2]); },
}, 8302);
export const flowerBreatherStar1 = move("flower_breather star 1", {
  is: "Đôi mắt Nhãn Hoa mở ra: thời gian chậm lại, hoa thủy tiên khổng lồ nở sau boss rồi một đường kiếm cắt ngang", d: 1.2,
  tell: () => { const g = so(0, 0.5); F(up(0, 0.12, 0.86, 1), () => { for (let i = 0; i < 3; i++) O(0, -10, (60 - 14 * i) * (1.3 - 0.3 * g), 2, i % 2 ? X.pink : C[3]); katana(-66, 10, -0.7, 52 * g); for (let i = 0; i < 12; i++) petal(...at(0, -10, i * TAU / 12 + u * 3, 72 - 24 * g), u * 8 + i, 8 * g, 3.4 * g, X.pink, WHITE); }); },
  back: () => { hush(up(0, 0.06, 0.7, 0.94), 98); const g = so(0.08, 0.4); F(1 - s(0.74, 0.96), () => { lily(0, -10, 92 * g, -1.6 + u, so(0.12, 0.46)); for (let i = 0; i < 6; i++) lily(-102 + i * 41, 24 - (i % 2) * 8, 13 * so(0.15 + i * 0.03, 0.4 + i * 0.03), i); }); const q = s(0.46, 0.8); if (q > 0 && q < 1) for (let i = 0; i < 16; i++) P([at(0, -10, i * TAU / 16 - 0.06, 30), at(0, -10, i * TAU / 16, 60 + 60 * so(0.46, 0.7)), at(0, -10, i * TAU / 16 + 0.06, 30)], i % 2 ? X.pink : C[3], 1 - q); },
  front: () => { const g = so(0.3, 0.45), q = s(0.52, 0.76); if (q < 1) swath((k) => [-110 + 220 * k, 24 - 66 * k + 10 * sin(PI * k)], 19 * (1 - q), q, g, X.pink, WHITE, C[1], 18); F(1 - s(0.5, 0.7), () => katana(-104 + 150 * si(0.3, 0.45), 22 - 46 * si(0.3, 0.45), -0.3, 46)); contact(0.45, 0, -10, 22); ringOut(0.46, 0, -10, 84, WHITE, 5); petals(0.46, 0, -10, 34, 112, 11); scar(0.47, -62, 62, 4); },
}, 8303);

// ---- blood_fiend: a horned devil's blood, hardened into tools
const bdrop = (x, y, r) => { if (r < 0.6) return; D(x, y, r + 1.2, X.wine); D(x, y, r, X.red); D(x - r * 0.3, y - r * 0.3, r * 0.3, WHITE); };
const gore = (t0, x, y, n, speed, k = 1) => thrown(t0, n, -PI / 2, 4.6, speed, (px, py, i) => bdrop(px, py, (2.4 + (i % 3) * 1.4) * k), { x, y, fall: 80 });
const horns = (x, y, k) => { for (const d of [-1, 1]) W(x + d * 12 * k, y, k, 0, () => { P([[-5, 4], [d * 3, -18], [d * 12, -27], [d * 6, -6], [5, 4]], X.wine); P([[-2, 2], [d * 4, -14], [d * 9, -21], [d * 4, -4], [3, 2]], X.red); }); };
const mallet = (x, y, rot, k = 1) => W(x, y, k, rot, () => { B(0, 0, -44, 0, 9, X.wine); B(0, 0, -44, 0, 5, X.red); P([[-4, -24], [18, -24], [24, -14], [24, 14], [18, 24], [-4, 24], [-10, 14], [-10, -14]], X.wine); P([[-2, -20], [16, -20], [20, -12], [20, 12], [16, 20], [-2, 20], [-6, 12], [-6, -12]], X.red); L(-3, -17, 14, -17, WHITE); for (const y2 of [-13, 0, 13]) D(7, y2, 3.4, X.wine); });
const sickle = (x, y, rot, k = 1) => W(x, y, k, rot, () => { B(-30, 16, 2, -4, 6, X.wine); swath((q) => [-4 + 34 * cos(-2.1 + q * 2.9), 14 + 30 * sin(-2.1 + q * 2.9)], 11, 0, 1, X.red, WHITE, X.wine, 12); });
const pool = (x, w, g) => { if (g <= 0) return; E(x, 25, w * g, 6 * g, X.wine); E(x, 24, w * 0.7 * g, 3.4 * g, X.red); };
const power = {
  mallet: {
    back: () => { pool(0, 46, so(0.28, 0.44) * (1 - s(0.82, 1))); roll(0.3, 0, 6, 58, X.wine, X.red); },
    front: () => { const f = si(0.04, 0.28), an = -2.2 + 2.7 * f; F(1 - s(0.58, 0.78), () => mallet(-46 + 40 * f, -10 - 34 * sin(PI * f * 0.8), an, 1.15)); contact(0.28, 0, -10, 15); gore(0.29, 0, -10, 18, 66); ringOut(0.29, 0, -10, 36, X.red, 4); },
  },
  sickle: {
    back: () => { const g = so(0.1, 0.3), q = s(0.34, 0.64); if (q < 1) swath((k) => { const an = 2.9 - k * 3.9; return [cos(an) * 62, -2 + sin(an) * 30]; }, 13 * (1 - q), q, g, X.red, C[3], X.wine, 18); },
    front: () => { const f = so(0.04, 0.3); F(1 - s(0.56, 0.76), () => sickle(-70 + 70 * f, -16 + 10 * sin(PI * f), -2.4 + 3.4 * f, 1.25)); contact(0.28, 0, -6, 13); const g = so(0.28, 0.36); F(1 - s(0.5, 0.7), () => L(-44 * g, -6 + 14 * g, 44 * g, -6 - 14 * g, WHITE)); gore(0.3, 6, -6, 14, 58); },
  },
  spill: {
    back: () => { const g = so(0.2, 0.34), q = s(0.56, 0.84); F(1 - q, () => { for (let i = -3; i <= 3; i++) { const x = i * 13, H = (46 - 9 * abs(i)) * g * (1 - 0.6 * q); P([[x - 8, 26], [x + i * 2, 26 - H], [x + 8, 26]], X.wine); P([[x - 4, 26], [x + i * 2, 34 - H], [x + 4, 26]], X.red); if (g > 0.6) bdrop(x + i * 3, 20 - H, 3.4); } }); },
    front: () => { const f = s(0.02, 0.24); if (f < 1) W(-76 + 76 * f, -22 - 30 * sin(PI * f) + 42 * f, 1.3, f * 9, () => { P([[-15, -3], [15, -3], [9, 9], [-9, 9]], X.bone); E(0, -4, 12, 4, X.red); }); contact(0.24, 0, 14, 13); pool(0, 58, so(0.24, 0.4) * (1 - s(0.82, 1))); gore(0.25, 0, 16, 18, 70); },
  },
  claws: {
    back: () => { const g = so(0, 0.2); F(1 - s(0.66, 0.9), () => { horns(0, -46, 1.5 * g); D(0, -16, 30 * g * (1 - 0.3 * s(0.4, 0.7)), X.wine); }); },
    front: () => { for (let i = 0; i < 4; i++) { const g = so(0.14 + i * 0.03, 0.3 + i * 0.03), q = s(0.42, 0.66); if (g > 0 && q < 1) swath((k) => [-38 + 70 * k + i * 6, -44 + 14 * i - 8 * i + 56 * k * k], 7 * (1 - q), q, g, X.red, WHITE, X.wine, 10); } contact(0.3, 0, -8, 13); gore(0.32, 0, -8, 16, 62, 0.9); },
  },
  poster: {
    back: () => { const g = so(0.24, 0.38); F(1 - s(0.66, 0.9), () => { for (let i = 0; i < 11; i++) P([at(0, -8, i * TAU / 11 - 0.13, 16), at(0, -8, i * TAU / 11, (40 + 22 * h(i)) * g), at(0, -8, i * TAU / 11 + 0.13, 16)], i % 2 ? X.red : X.wine); for (let i = 0; i < 6; i++) bdrop(...at(0, -8, i * TAU / 6 + 0.3, 62 * g), 5 * g); }); roll(0.3, 0, 8, 68, C[1], C[2]); },
    front: () => { const f = si(0.02, 0.28); F(1 - s(0.56, 0.76), () => W(-22 * (1 - f), -84 + 92 * f, 1.15, -0.5 * (1 - f) + 0.08, () => { P([[-22, -15], [22, -15], [22, 15], [-22, 15]], X.black); P([[-20, -13], [20, -13], [20, 13], [-20, 13]], X.bone); horns(0, -1, 0.42); star(0, 6, 7, 0, X.red); L(-16, 11, 16, 11, X.wine); })); contact(0.28, 0, 8, 15); scar(0.28, -46, 46, 4); gore(0.3, 0, 8, 12, 62); },
  },
};
export const bloodFiendStrike = dances("blood_fiend", "Power", power, "poster", 8311);
export const bloodFiendFinish = move("blood_fiend finish", {
  is: "Cặp sừng quỷ dựng sau boss, cây búa máu khổng lồ nện xuống thành hồ máu", d: 0.85,
  back: () => { const g = so(0, 0.24); F(1 - s(0.68, 0.92), () => horns(0, -40, 2.4 * g)); const q = so(0.36, 0.5); if (q > 0) F(1 - s(0.68, 0.94), () => { pool(0, 76, q); for (let i = -4; i <= 4; i++) { if (abs(i) < 1) continue; const x = i * 17, H = (58 - 7 * abs(i)) * q; P([[x - 7, 26], [x + i * 3, 26 - H], [x + 7, 26]], X.wine); P([[x - 3, 26], [x + i * 3, 34 - H], [x + 3, 26]], X.red); } }); },
  front: () => { const f = si(0.08, 0.36), an = -2.3 + 3.3 * f; F(1 - s(0.62, 0.8), () => mallet(-50 + 40 * f, -18 - 40 * sin(PI * f * 0.75), an, 1.75)); contact(0.36, 0, -10, 20); ringOut(0.37, 0, -10, 66, X.red, 6); gore(0.37, 0, -12, 30, 96, 1.3); roll(0.4, 0, 9, 84, X.wine, C[2]); },
}, 8312);
export const bloodFiendStar1 = move("blood_fiend star 1", {
  is: "Máu dâng thành cây búa trời sau cặp sừng khổng lồ, một nhát nện làm máu bắn thành gai quanh boss", d: 1.2,
  tell: () => { const g = so(0, 0.55); F(up(0, 0.12, 0.86, 1), () => { horns(0, -50, 2 * g); mallet(0, -52 - 6 * sin(u * 8), PI / 2, 1.3 * g); pool(0, 84, g); for (let i = 0; i < 16; i++) { const q = (u * 1.7 + h(i)) % 1; bdrop((i - 7.5) * 12, 22 - 80 * q, 3.6 * (1 - q) * g); } }); },
  back: () => { hush(up(0, 0.06, 0.7, 0.94), 98); F(1 - s(0.72, 0.96), () => { horns(0, -44, 3.6 * so(0.02, 0.3)); const q = so(0.44, 0.56); if (q > 0) { pool(0, 108, q); for (let i = 0; i < 13; i++) { const an = -PI + i * PI / 12, len = (66 + 30 * h(i)) * q; P([at(0, 22, an - 0.1, 14), at(0, 22, an, len), at(0, 22, an + 0.1, 14)], i % 2 ? X.red : X.wine); bdrop(...at(0, 22, an, len + 6), 4 * q); } } }); },
  front: () => { const f = si(0.1, 0.44), an = -1.9 + 3.47 * f; F(1 - s(0.68, 0.86), () => mallet(-46 + 40 * f, -52 - 20 * sin(PI * f) + 36 * f * f, an, 2.3)); contact(0.45, 0, -10, 24); ringOut(0.46, 0, -10, 92, X.red, 7); ringOut(0.54, 0, -10, 70, WHITE, 3); gore(0.46, 0, -16, 44, 124, 1.5); roll(0.48, 0, 12, 108, X.wine, X.red); scar(0.47, -70, 70, 5); },
}, 8313);

// ---- psychic_gyaru: an aura of giant hands that lifts whatever it grabs
const hand = (x, y, an, k, curl = 0) => { palm(x, y, 19 * k, an, curl); O(x, y, 13 * k, 1.6, C[3]); };
const arm = (from, to, w, g) => { if (g <= 0) return; swath((k) => [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k + sin(k * PI) * 16 * sin(u * 9 + from[0])], w, 0, g, C[2], C[3], C[1], 14); };
const momo = {
  pull: {
    back: () => { for (let i = 0; i < 5; i++) { const q = s(0.04 + i * 0.05, 0.36 + i * 0.05); if (q > 0 && q < 1) O(0, -6, 62 * (1 - q) + 6, 2.6, i % 2 ? X.pink : C[3], q); } },
    front: () => { const g = so(0.04, 0.26), q = s(0.34, 0.6), x = -100 + 88 * g - 56 * si(0.34, 0.6); arm([-106, -2], [x, -8], 10, 1 - q); F(1 - s(0.56, 0.74), () => hand(x, -8, 0, 1.45, so(0.26, 0.34))); contact(0.28, 0, -8, 13); burstLines(0.29, 0, -8, 10, 16, 46, X.pink); thrown(0.3, 12, PI, 2.2, 66, (px, py, i) => B(px, py, px + 9, py, 2.6, i % 2 ? X.pink : C[3]), { y: -8, fall: 8 }); },
  },
  vending: {
    back: () => { const g = so(0.28, 0.4); F(1 - s(0.66, 0.9), () => { for (let i = 0; i < 8; i++) puff(...at(0, 4, -PI + i * PI / 7, 40 * g), 11 * g, C[1], C[2]); }); roll(0.3, 0, 7, 66, C[1], C[2]); },
    front: () => { const f = si(0.04, 0.3), x = -88 + 88 * f, y = -46 + 36 * f - 18 * sin(PI * f); F(1 - s(0.56, 0.76), () => { W(x, y, 1.2, -1.2 * (1 - f) + 0.1, () => { P([[-13, -22], [13, -22], [13, 22], [-13, 22]], X.black); P([[-11, -20], [11, -20], [11, 20], [-11, 20]], X.red); P([[-8, -16], [8, -16], [8, 2], [-8, 2]], X.ice); for (let i = 0; i < 6; i++) D(-5 + (i % 3) * 5, -12 + 9 * (i > 2 ? 1 : 0), 2.2, i % 2 ? X.gold : X.blue); P([[-8, 7], [8, 7], [8, 13], [-8, 13]], X.black); }); hand(x - 22, y + 12, 0.2, 0.7, 0.6); }); contact(0.3, 0, -8, 15); thrown(0.31, 14, -PI / 2, 4.4, 70, (px, py, i, q) => W(px, py, 1, i + q * 8, () => { B(-4, 0, 4, 0, 6, i % 2 ? X.gold : X.ice); L(-3, -1, 3, -1, WHITE); }), { y: -12, fall: 70 }); },
  },
  lift: {
    back: () => { const g = s(0.02, 0.6); F(1 - s(0.6, 0.84), () => { for (let i = 0; i < 4; i++) { const q = (g * 1.6 + i / 4) % 1; E(0, 24 - 66 * q, 40 - 20 * q, 7 - 3 * q, i % 2 ? X.pink : C[2], 0.55); } }); },
    front: () => { const g = so(0.06, 0.3); F(1 - s(0.6, 0.8), () => { hand(-34, 34 - 40 * g, -1.15, 1.35, so(0.28, 0.36)); hand(34, 34 - 40 * g, -2, 1.35, so(0.28, 0.36)); }); contact(0.28, 0, 4, 13); const q = s(0.28, 0.62); if (q > 0 && q < 1) for (let i = -2; i <= 2; i++) B(i * 14, 24 - 60 * q, i * 14, 6 - 76 * q, 4 * (1 - q) + 0.6, i % 2 ? WHITE : C[3]); thrown(0.3, 10, -PI / 2, 2.4, 70, (px, py, i) => P([[px - 4, py + 3], [px, py - 4], [px + 4, py + 2]], i % 2 ? C[1] : C[2]), { y: 18, fall: 10 }); },
  },
  drop: {
    back: () => { const g = so(0.28, 0.4); F(1 - s(0.7, 0.94), () => { for (let i = 0; i < 3; i++) E(0, 25, (30 + 20 * i) * g, (5 + 2 * i) * g, i % 2 ? C[1] : C[2], 0.5); }); scar(0.28, -52, 52, 4); roll(0.3, 0, 8, 76, C[1], C[2]); },
    front: () => { const f = si(0.06, 0.28), y = -82 + 66 * f; arm([-70, -84], [-4, y - 12], 9, 1 - s(0.5, 0.66)); F(1 - s(0.56, 0.76), () => hand(0, y, PI / 2, 2.1, 0.1)); for (let i = 0; i < 4; i++) if (f > 0 && f < 1) L(-24 + i * 16, y - 36, -24 + i * 16, y - 14, C[3]); contact(0.28, 0, -10, 15); ringOut(0.29, 0, -4, 48, X.pink, 4); thrown(0.29, 12, -PI / 2, 4, 58, (px, py, i) => P([[px - 4, py], [px, py - 4], [px + 4, py + 2]], i % 2 ? C[1] : C[2]), { y: 18, fall: 56 }); },
  },
};
export const psychicGyaruStrike = dances("psychic_gyaru", "Momo Ayase", momo, "vending", 8321);
export const psychicGyaruFinish = move("psychic_gyaru finish", {
  is: "Hai bàn tay khí khổng lồ từ hai phía vỗ ép lại quanh boss", d: 0.85,
  back: () => { const g = so(0, 0.3); F(1 - s(0.66, 0.9), () => { for (const d of [-1, 1]) arm([d * 112, 26], [d * 56, -12], 14, g); }); const q = s(0.38, 0.72); if (q > 0 && q < 1) for (let i = 0; i < 12; i++) P([at(0, -10, i * TAU / 12 - 0.11, 22), at(0, -10, i * TAU / 12, 40 + 56 * so(0.38, 0.6)), at(0, -10, i * TAU / 12 + 0.11, 22)], i % 2 ? X.pink : C[3], 1 - q); },
  front: () => { const f = si(0.14, 0.38), x = 74 - 42 * f; F(1 - s(0.62, 0.84), () => { hand(-x, -10, 0, 2.3, so(0.34, 0.4) * 0.3); hand(x, -10, PI, 2.3, so(0.34, 0.4) * 0.3); }); contact(0.38, 0, -10, 19); ringOut(0.39, 0, -10, 70, X.pink, 5); thrown(0.39, 16, 0, TAU, 76, (px, py, i) => star(px, py, 5, i, i % 2 ? X.pink : X.gold, 4, 0.34), { y: -10, fall: 20 }); roll(0.4, 0, 7, 72, C[1], C[2]); },
}, 8322);
export const psychicGyaruStar1 = move("psychic_gyaru star 1", {
  is: "Khí tím dựng thành bà lão hộ vệ: sáu bàn tay khổng lồ chộp lấy boss, nhấc bổng rồi quật xuống", d: 1.2,
  tell: () => { const g = so(0, 0.55); F(up(0, 0.12, 0.86, 1), () => { for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + u * 2.4, p0 = at(0, -14, an, 86 - 26 * g); hand(p0[0], p0[1], an + PI, 0.9 * g, 0.1); } O(0, -14, 40 * g, 3, X.pink); star(0, -68, 14 * g, u * 6, X.gold, 4, 0.34); }); },
  back: () => { hush(up(0, 0.06, 0.7, 0.94), 98); F(1 - s(0.72, 0.96), () => { const g = so(0.04, 0.28); for (let i = 0; i < 9; i++) puff((i - 4) * 24, -46 - 30 * sin(PI * (i + 0.5) / 9) + 40 * (1 - g), 22 * g, C[1], C[2]); for (const d of [-1, 1]) { E(d * 22, -62, 11 * g, 6 * g, X.gold); E(d * 22, -62, 3 * g, 6 * g, X.black); for (let i = 0; i < 3; i++) arm([d * (50 + 12 * i), -54 + 30 * i], [d * (44 + 6 * i), -34 + 26 * i], 11, g); } }); const q = s(0.55, 0.86); if (q > 0 && q < 1) for (let i = 0; i < 4; i++) E(0, 24, (30 + 30 * i) * q + 20, (6 + 3 * i) * q, i % 2 ? X.pink : C[3], (1 - q) * 0.7); },
  front: () => { const f = so(0.14, 0.38), lift = so(0.38, 0.48) * (1 - si(0.5, 0.58)); F(1 - s(0.72, 0.9), () => { for (const d of [-1, 1]) for (let i = 0; i < 3; i++) hand(d * (86 - 52 * f + 3 * i), -36 + 24 * i - 26 * lift, d > 0 ? PI : 0, 1.3, so(0.34, 0.4) * 0.7); }); contact(0.4, 0, -12, 17); contact(0.58, 0, 6, 24); ringOut(0.59, 0, 0, 92, X.pink, 7); thrown(0.59, 26, -PI / 2, 4.6, 112, (px, py, i, q) => i % 2 ? star(px, py, 6, i + q * 6, i % 4 > 1 ? X.pink : X.gold, 4, 0.34) : P([[px - 5, py + 2], [px, py - 5], [px + 5, py + 3]], C[2]), { y: 6, fall: 80 }); roll(0.59, 0, 12, 106, C[1], C[2]); scar(0.59, -70, 70, 5); },
}, 8323);

// ---- bloom_scholar: arms that bloom from anywhere, petals that become hands
const limb = (x0, y0, x1, y1, g, w = 7) => { if (g <= 0) return; const x = x0 + (x1 - x0) * g, y = y0 + (y1 - y0) * g; B(x0, y0, x, y, w + 3, C[0]); B(x0, y0, x, y, w, X.skin); B(x0, y0, x0 + (x - x0) * 0.3, y0 + (y - y0) * 0.3, w + 1, C[2]); palm(x, y, w * 1.7, Math.atan2(y1 - y0, x1 - x0), 0); };
const blooms = (t0, x, y, n, r, speed) => thrown(t0, n, -PI / 2, TAU, speed, (px, py, i, q) => petal(px, py, i + q * 8, r, r * 0.45, i % 2 ? X.pink : C[3], WHITE), { x, y, fall: 36 });
const robin = {
  hands: {
    back: () => { for (let i = 0; i < 6; i++) { const d = i % 2 ? 1 : -1, x = d * (48 + 8 * (i >> 1)), y = -34 + 22 * (i >> 1); F(1 - s(0.6, 0.82), () => flower(x, y, 13 * so(i * 0.02, 0.16 + i * 0.02), 6, i, X.pink, C[3], X.gold)); } },
    front: () => { for (let i = 0; i < 6; i++) { const d = i % 2 ? 1 : -1, x = d * (48 + 8 * (i >> 1)), y = -34 + 22 * (i >> 1); F(1 - s(0.52, 0.7), () => limb(x, y, d * 13, -20 + 14 * (i >> 1), si(0.1 + i * 0.03, 0.26 + i * 0.03))); } contact(0.3, 0, -6, 13); burstLines(0.32, 0, -6, 12, 14, 44, X.pink); blooms(0.34, 0, -6, 14, 8, 54); },
  },
  clutch: {
    back: () => { const g = so(0.06, 0.24); F(1 - s(0.66, 0.9), () => { E(0, 25, 48 * g, 8 * g, C[1]); for (let i = 0; i < 7; i++) flower((i - 3) * 15, 24, 9 * g, 5, i, i % 2 ? X.pink : C[3], C[2], X.gold); }); },
    front: () => { F(1 - s(0.58, 0.78), () => { for (const d of [-1, 1]) { limb(d * 44, 30, d * 10, 14, so(0.08, 0.28), 9); limb(d * 30, 32, d * 6, 2, so(0.14, 0.32), 8); } }); contact(0.3, 0, 12, 14); const q = s(0.32, 0.6); if (q > 0 && q < 1) for (let i = 0; i < 3; i++) E(0, 12 - 12 * i, 20 + 26 * q, 5, WHITE, (1 - q) * 0.6); blooms(0.32, 0, 12, 14, 8, 60); roll(0.34, 0, 6, 62, C[1], C[2]); },
  },
  petals: {
    back: () => { const g = so(0, 0.3); F(1 - s(0.5, 0.76), () => { for (let i = 0; i < 26; i++) { const an = i * 0.75 + u * 9, r = 10 + i * 2.2; petal(...at(0, -8, an, r * g), an + 1.9, 11 * g, 5 * g, i % 2 ? X.pink : C[2], C[3]); } }); },
    front: () => { const q = so(0.3, 0.44); if (q > 0) F(1 - s(0.6, 0.82), () => flower(0, -10, 30 * q, 8, u * 6, X.pink, WHITE, X.gold)); contact(0.3, 0, -10, 13); blooms(0.32, 0, -10, 26, 11, 84); },
  },
  ladder: {
    back: () => { F(1 - s(0.62, 0.86), () => { for (let i = 0; i < 5; i++) { const g = so(i * 0.035, 0.12 + i * 0.035), x = -86 + i * 19, y = 20 - i * 17; limb(x - 12, y + 14, x + 6, y - 4, g, 6); } }); },
    front: () => { const f = si(0.2, 0.34); F(1 - s(0.6, 0.8), () => limb(-6, -84, 0, -22, f, 14)); contact(0.34, 0, -16, 15); ringOut(0.35, 0, -12, 40, X.pink, 4); scar(0.35, -44, 44, 3.4); roll(0.36, 0, 7, 72, C[1], C[2]); blooms(0.36, 0, -16, 12, 8, 58); },
  },
};
export const bloomScholarStrike = dances("bloom_scholar", "Nico Robin", robin, "petals", 8331);
export const bloomScholarFinish = move("bloom_scholar finish", {
  is: "Đôi cánh tay khổng lồ nở ra từ sàn sau boss rồi chắp lại, sách khép, cánh hoa bung", d: 0.85,
  back: () => { const g = so(0, 0.3), f = si(0.3, 0.44); F(1 - s(0.68, 0.92), () => { for (const d of [-1, 1]) { flower(d * 68, 20, 22 * g, 7, d, X.pink, C[3], X.gold); limb(d * 68, 24, d * (56 - 34 * f), -44 + 12 * f, g, 17); } }); const q = s(0.44, 0.74); if (q > 0 && q < 1) O(0, -20, 20 + 76 * q, 5 * (1 - q) + 1, X.pink, 1 - q); },
  front: () => { const f = si(0.3, 0.44); for (const d of [-1, 1]) F(1 - s(0.6, 0.8), () => W(d * (84 - 64 * f), -8, 1.2, d * 0.5 * (1 - f), () => { P([[-d * 2, -24], [d * 18, -20], [d * 18, 22], [-d * 2, 20]], C[1]); P([[0, -21], [d * 15, -18], [d * 15, 19], [0, 17]], X.bone); for (let i = 0; i < 5; i++) L(d * 3, -13 + 7 * i, d * 12, -11 + 7 * i, X.iron); })); contact(0.44, 0, -8, 19); blooms(0.45, 0, -10, 30, 12, 94); roll(0.46, 0, 7, 70, C[1], C[2]); },
}, 8332);

// ---- dancer_hunter: a sword dance, gold light in three-quarter time
const rapier = (x, y, an, len = 44) => { sword(x, y, an, len, 3); O(...at(x, y, an, -len), 6, 2.4, X.gold); };
const notes = (t0, x, y, n, speed) => thrown(t0, n, -PI / 2, TAU, speed, (px, py, i, q) => star(px, py, 4 + (i % 3), i + q * 5, i % 2 ? X.gold : C[3], 4, 0.3), { x, y, fall: 14 });
const hae = {
  position: {
    back: () => { const g = so(0.04, 0.3), q = s(0.36, 0.66); if (q < 1) for (const [r, p0] of [[52, 0], [34, 2.6]]) swath((k) => { const an = p0 + k * 5.2 + u * 6; return [cos(an) * r, 4 + sin(an) * r * 0.34]; }, 10 * (1 - q), q, g, C[2], WHITE, C[1], 18); },
    front: () => { const f = so(0.04, 0.3); F(1 - s(0.56, 0.76), () => rapier(...at(0, -6, 0.3 + 2.9 * f, 40), 0.3 + 2.9 * f + 1.6, 40)); contact(0.28, 0, -8, 13); burstLines(0.29, 0, -8, 8, 14, 42, X.gold); notes(0.3, 0, -8, 14, 56); },
  },
  steel: {
    back: () => { const g = so(0.04, 0.28), q = s(0.34, 0.62); if (q < 1) for (const [y, w, d] of [[-26, 5, 0], [-8, 12, 0.03], [12, 6, 0.06]]) swath((k) => [-108 + 170 * k, y + 14 * sin(k * PI * 2 + y)], w * (1 - q), q, so(0.04 + d, 0.28 + d), C[2], C[3], C[1], 18); },
    front: () => { const f = si(0.04, 0.28); F(1 - s(0.52, 0.72), () => rapier(-90 + 108 * f, -8, 0, 52)); contact(0.28, 0, -8, 14); const g = so(0.28, 0.36); F(1 - s(0.5, 0.68), () => { L(-52 * g, -8, 52 * g, -8, WHITE); L(0, -8 - 34 * g, 0, -8 + 30 * g, C[3]); }); notes(0.3, 4, -8, 12, 60); },
  },
  jete: {
    back: () => { const g = so(0.28, 0.42); F(1 - s(0.66, 0.88), () => { for (const d of [-1, 1]) for (let i = 0; i < 4; i++) petal(d * 8, -18, (d > 0 ? -0.9 : PI + 0.9) + d * i * 0.3, (58 - i * 9) * g, 7 * g, i % 2 ? C[2] : C[3], WHITE); }); },
    front: () => { const g = so(0.08, 0.28), q = s(0.32, 0.62); if (q < 1) swath((k) => [-58 + 80 * k, 24 - 30 * k - 44 * sin(PI * k * 0.8)], 15 * (1 - q), q, g, X.gold, WHITE, C[1], 16); contact(0.28, 2, -14, 14); notes(0.3, 0, -16, 16, 62); ringOut(0.3, 0, -14, 36, X.gold); },
  },
  lunge: {
    back: () => { const g = so(0.28, 0.4); F(1 - s(0.62, 0.84), () => { for (let i = 0; i < 3; i++) O(10, -8, (14 + 14 * i) * g, 2.6, i % 2 ? X.gold : C[3]); }); roll(0.3, -1, 5, 60, C[1], C[2]); },
    front: () => { for (let i = 0; i < 3; i++) { const f = si(0.04 + i * 0.05, 0.26 + i * 0.05); F(1 - s(0.4 + i * 0.05, 0.56 + i * 0.05), () => rapier(-84 + 92 * f, -22 + i * 14, 0.06 * (1 - i), 46)); const g = s(0.26 + i * 0.05, 0.36 + i * 0.05); if (g > 0 && g < 1) glint(8, -22 + i * 14, 16 * (1 - g) + 3, WHITE); } contact(0.3, 4, -8, 13); notes(0.34, 8, -8, 12, 52); },
  },
  curtsy: {
    back: () => { const g = so(0.2, 0.36); F(1 - s(0.64, 0.9), () => { for (let i = 0; i < 9; i++) { const an = -PI + i * PI / 8; P([at(0, 24, an - 0.1, 10), at(0, 24, an, 70 * g), at(0, 24, an + 0.1, 10)], i % 2 ? X.gold : C[2]); } E(0, 25, 56 * g, 8 * g, C[3]); }); },
    front: () => { const f = si(0.04, 0.28); F(1 - s(0.54, 0.74), () => rapier(0, -74 + 96 * f, PI / 2, 40)); contact(0.28, 0, 16, 15); ringOut(0.29, 0, 18, 48, X.gold, 4); notes(0.3, 0, 14, 14, 62); roll(0.3, 0, 6, 60, C[1], C[2]); },
  },
};
export const dancerHunterStrike = dances("dancer_hunter", "Cha Hae-In", hae, "jete", 8341);
export const dancerHunterFinish = move("dancer_hunter finish", {
  is: "Sáu nhát kiếm theo nhịp van xoáy thành vòng khiêu vũ quanh boss rồi chốt một đường sáng", d: 0.85,
  back: () => { const g = so(0, 0.24); F(1 - s(0.62, 0.86), () => { for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + u * 4; rapier(...at(0, -10, an, 62 * g), an + PI, 30); } O(0, -10, 62 * g, 2, X.gold); }); },
  front: () => { for (let i = 0; i < 5; i++) { const an = i * 1.9, g = so(0.1 + i * 0.05, 0.2 + i * 0.05), q = s(0.3 + i * 0.05, 0.5 + i * 0.05); if (g > 0 && q < 1) swath((k) => [...at(0, -8, an + k * 2.6, 52 - 14 * sin(PI * k))], 8 * (1 - q), q, g, C[2], WHITE, C[1], 12); } const g = so(0.42, 0.5), q = s(0.56, 0.8); if (q < 1) swath((k) => [-96 + 192 * k, 14 - 46 * k], 15 * (1 - q), q, g, X.gold, WHITE, C[1], 14); contact(0.48, 0, -8, 19); ringOut(0.49, 0, -8, 66, X.gold, 5); notes(0.49, 0, -8, 26, 88); roll(0.5, 0, 7, 68, C[1], C[2]); },
}, 8342);
export const dancerHunterStar1 = move("dancer_hunter star 1", {
  is: "Thanh kiếm ánh sáng khổng lồ dựng giữa trời sau boss, vũ công xoay một vòng rồi bổ xuống thành cột sáng", d: 1.2,
  tell: () => { const g = so(0, 0.55); F(up(0, 0.12, 0.86, 1), () => { rapier(0, -92 + 30 * (1 - g), -PI / 2, 46 * g); for (let i = 0; i < 2; i++) E(0, 24, (40 + 34 * i) * g, (7 + 5 * i) * g, i ? C[2] : X.gold, 0.5); for (let i = 0; i < 14; i++) { const q = (u * 1.5 + h(i)) % 1; glint((i - 6.5) * 13, 22 - 92 * q, 5 * (1 - q) * g, i % 2 ? X.gold : WHITE); } }); },
  back: () => { hush(up(0, 0.06, 0.7, 0.94), 98); F(1 - s(0.74, 0.96), () => { const g = so(0.06, 0.3); for (let i = 0; i < 6; i++) { const d = i % 2 ? 1 : -1, x = d * (36 + 26 * (i >> 1)); rapier(x, -84 + 16 * (i >> 1), PI / 2 + d * 0.2, 30 * g); } const q = so(0.44, 0.52); if (q > 0) { const w = 24 * q * (1 - 0.6 * s(0.6, 0.9)); B(0, -100, 0, 26, w + 12, C[1]); B(0, -100, 0, 26, w, X.gold); for (let i = 0; i < 14; i++) { const an = -PI + i * PI / 13; P([at(0, 24, an - 0.07, 16), at(0, 24, an, (70 + 40 * h(i)) * q), at(0, 24, an + 0.07, 16)], i % 2 ? X.gold : C[3]); } } }); },
  front: () => { const g = so(0.12, 0.32), q = s(0.34, 0.5); if (q < 1) swath((k) => { const an = PI * 0.8 + k * 6; return [cos(an) * (70 - 20 * k), -4 + sin(an) * 24]; }, 9 * (1 - q), q, g, C[2], WHITE, C[1], 20); const f = si(0.34, 0.45); F(1 - s(0.66, 0.84), () => rapier(0, -46 + 70 * f, PI / 2, 76 * so(0.1, 0.34))); contact(0.45, 0, -8, 24); ringOut(0.46, 0, 0, 90, X.gold, 6); ringOut(0.55, 0, 0, 68, WHITE, 3); notes(0.46, 0, -6, 40, 118); roll(0.48, 0, 10, 104, C[1], C[2]); scar(0.47, -68, 68, 5); },
}, 8343);
