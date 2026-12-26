// Ordinary heroines, batch 1 (C): Madoka and Tsunade.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, S as P, W, F, glint, star, petal, heart, flower, firstStar, dances, sin, cos, PI, abs, min, max, TAU, clamp, WHITE } from "../heroes/_kit.js";
import { contact, hush, thrown, roll, scar, swath } from "../heroes/_blow.js";

// ---- goddess_hope: the rose bow
const rosebud = (x, y, r, rot) => { flower(x, y, r, 5, rot, X.pink, C[1], X.gold); };
const bow = (x, y, rot, k, pull) => W(x, y, k, rot, () => { for (const d of [-1, 1]) { swath((q) => [-4 + 16 * sin(q * PI * 0.8), d * 34 * q], 6, 0, 1, X.brown, X.straw, X.black, 10); rosebud(2, d * 36, 8, d); leafy(9, d * 18, d); L(-1, d * 33, -4 - 16 * pull, 0, WHITE); } rosebud(8, 0, 6, u * 3); });
const leafy = (x, y, d) => P([[x, y], [x + 8, y - d * 3], [x + 4, y + d * 4]], X.leaf);
const shaft = (x, y, an, len, w = 3.4) => W(x, y, 1, an, () => { B(-len, 0, -6, 0, w + 3, C[1]); B(-len, 0, -6, 0, w, X.pink); L(-len, 0, -6, 0, WHITE); P([[8, 0], [-8, -w * 2], [-3, 0], [-8, w * 2]], C[1]); P([[5, 0], [-6, -w * 1.3], [-3, 0], [-6, w * 1.3]], WHITE); for (const d of [-1, 1]) P([[-len, 0], [-len - 8, d * w * 2.4], [-len + 8, 0]], X.pink); });
const bloom = (t0, x, y, r, n = 8) => { const g = so(t0, t0 + 0.14), q = s(t0 + 0.26, t0 + 0.54); if (g > 0 && q < 1) F(1 - q, () => { for (let i = 0; i < n; i++) petal(...at(x, y, i * TAU / n, r * 0.3 * g), i * TAU / n + q, r * g, r * 0.34, i % 2 ? X.pink : C[3], C[2]); }); };
const madokaDances = {
  bow: {
    back: () => { const g = so(0.16, 0.28), q = s(0.3, 0.58); if (q < 1) swath((k) => [-74 + 82 * k, -10], 13 * (1 - q), q, g, X.pink, WHITE, C[1], 14); },
    front: () => { const f = si(0.14, 0.28); F(1 - s(0.5, 0.72), () => bow(-74, -10, 0, 1.15 * so(0, 0.1), u < 0.14 ? so(0, 0.14) : 0)); if (f > 0 && f < 1) shaft(-66 + 66 * f, -10, 0, 30); contact(0.28, 0, -10, 13); bloom(0.28, 0, -10, 26); },
  },
  sparks: {
    back: () => { bloom(0.26, 0, -8, 32, 6); },
    front: () => { for (let i = 0; i < 7; i++) { const t = 0.02 + i * 0.03, f = si(t, t + 0.18); if (f > 0 && f < 1) { const y = -40 + i * 11; star(-86 + 84 * f, y + (-8 - y) * f - 22 * sin(PI * f) * (i % 2 ? 1 : -1), 8, u * 20 + i, i % 2 ? X.pink : X.gold, 5); } } contact(0.3, 0, -8, 14); thrown(0.3, 12, 0, TAU, 58, (x, y, i) => (i % 3 ? heart(x, y, 4.4, X.pink) : star(x, y, 5, i, X.gold, 5)), { y: -8, fall: 30 }); },
  },
  wish: {
    back: () => { const g = so(0.14, 0.3), q = s(0.46, 0.76); if (g > 0 && q < 1) F(1 - q, () => { P([[-16 * g, -96], [16 * g, -96], [26 * g, 27], [-26 * g, 27]], X.pink, 0.5); P([[-7 * g, -96], [7 * g, -96], [12 * g, 27], [-12 * g, 27]], C[3]); E(0, 26, 40 * g, 6, X.pink); }); },
    front: () => { for (const d of [-1, 1]) { const g = s(0.02, 0.6); if (g < 1) F(1 - s(0.42, 0.6), () => swath((k) => [cos(k * 7 + (d > 0 ? PI : 0)) * (30 - 8 * k), 26 - 72 * k], 5, max(0, g * 2 - 0.8), min(1, g * 2), X.pink, WHITE, C[1], 18)); } contact(0.28, 0, -10, 13); thrown(0.3, 12, -PI / 2, 2.2, 70, (x, y, i) => glint(x, y, 6, i % 2 ? WHITE : X.gold), { y: 6, fall: -20 }); },
  },
  shoes: {
    back: () => { const q = s(0.3, 0.6); if (q > 0 && q < 1) { E(0, 24, 14 + 56 * q, 4 + 10 * q, X.pink, 0.8 * (1 - q)); } bloom(0.3, 0, 6, 34, 8); },
    front: () => { const f = si(0.02, 0.3); if (f < 1) { const x = -56 + 56 * f, y = -92 + 84 * f; swath((k) => [-56 + (x + 56) * k, -92 + (y + 92) * k], 14, max(0, f - 0.5), f, X.gold, WHITE, X.pink, 10); star(x, y, 15, u * 16, X.gold, 5); star(x, y, 8, u * 16, WHITE, 5); } contact(0.3, 0, -8, 15); thrown(0.31, 14, -PI / 2, TAU, 62, (x, y, i) => star(x, y, 4.6, i, i % 2 ? X.gold : X.pink, 5), { y: -8 }); },
  },
};
export const madokaStrike = dances("goddess_hope", "Madoka", madokaDances, "sparks", 8261);
const madoka = firstStar("goddess_hope", { by: "Madoka" }, {
  seeds: 8270,
  tell: () => { const g = so(0, 0.5); F(up(0, 0.1, 0.86, 1), () => { bow(-78, -30, 0, 1.5 * g, so(0.4, 0.9)); shaft(-70 - 22 * so(0.4, 0.9) + 40, -30, 0, 52 * so(0.3, 0.6)); for (let i = 0; i < 14; i++) { const an = i * TAU / 14 + u * 4, r = 70 * (1 - so(h(i) * 0.4, 0.9)) + 8; petal(-44 + cos(an) * r, -30 + sin(an) * r * 0.8, an + PI, 10, 4, i % 2 ? X.pink : C[3], C[2]); } }); },
  ult: {
    is: "Cung hoa hồng khổng lồ giương trên trời, ngàn mũi tên ánh sáng đổ xuống rồi nở thành một đoá hoa lớn", d: 1.2,
    back: () => { hush(up(0, 0.06, 0.66, 0.9), 96); F(1 - s(0.5, 0.72), () => bow(0, -74, -PI / 2, 2.5 * so(0, 0.24), 0.4 * (1 - s(0.2, 0.26)))); const g = so(0.36, 0.56); if (g > 0) F(1 - s(0.74, 0.96), () => { for (let i = 0; i < 12; i++) petal(...at(0, -14, i * TAU / 12 + u, 30 * g), i * TAU / 12 + u, 78 * g, 19, i % 2 ? X.pink : C[3], C[1]); for (let i = 0; i < 8; i++) petal(0, -14, i * TAU / 8 - u * 2, 44 * g, 13, WHITE, X.pink); }); for (let i = 0; i < 2; i++) { const t = 0.4 + i * 0.1, r = s(t, t + 0.3); if (r > 0 && r < 1) O(0, -14, 30 + 92 * r, 5 * (1 - r) + 1, i ? X.pink : WHITE, 1 - r); } },
    front: () => { for (let i = 0; i < 14; i++) { const t = 0.2 + (i % 7) * 0.018 + (i > 6 ? 0.05 : 0), f = si(t, t + 0.14), x = (i - 6.5) * 15; if (f > 0 && f < 1) shaft(x * (1 - 0.55 * f), -108 + 104 * f, Math.atan2(104, -x * 0.55), 34, 2.8); } contact(0.38, 0, -12, 22); thrown(0.39, 24, -PI / 2, TAU, 100, (x, y, i, q) => (i % 4 === 0 ? heart(x, y, 5, X.pink) : petal(x, y, i + q * 7, 11, 4.4, i % 2 ? X.pink : C[3], C[2])), { y: -14, fall: 56 }); roll(0.4, 0, 11, 104, X.pink, C[3]); },
  },
  fin: {
    is: "Giương cung kéo căng, một mũi tên hồng khổng lồ xuyên ngang, nở hoa sau lưng boss", d: 0.85,
    back: () => { const g = so(0.32, 0.48); if (g > 0) F(1 - s(0.66, 0.92), () => { for (let i = 0; i < 10; i++) petal(...at(0, -10, i * TAU / 10, 20 * g), i * TAU / 10 + u, 52 * g, 14, i % 2 ? X.pink : C[3], C[1]); }); if (u < 0.6) swath((k) => [-80 + 190 * k, -10], 24 * (1 - s(0.36, 0.6)), s(0.36, 0.6), so(0.2, 0.34), X.pink, WHITE, C[1], 18); },
    front: () => { const f = si(0.22, 0.32), o = s(0.32, 0.46); F(1 - s(0.5, 0.7), () => bow(-76, -10, 0, 1.6 * so(0, 0.12), u < 0.22 ? so(0.04, 0.2) : 0)); F(1 - o, () => shaft(-66 + 66 * f + 60 * o, -10, 0, 60, 6)); contact(0.32, 0, -10, 18); thrown(0.33, 16, 0, TAU, 74, (x, y, i) => (i % 2 ? star(x, y, 5.4, i, X.gold, 5) : heart(x, y, 4.6, X.pink)), { y: -10 }); roll(0.34, 0, 7, 70, X.pink, C[3]); },
  },
});
export const madokaStar1 = madoka.star1; export const madokaFinish = madoka.finish;

// ---- slug_hokage: a diamond on the brow and a fist that opens the ground
const fistT = (x, y, k, rot = 0) => W(x, y, k, rot, () => { P([[-16, -12], [6, -15], [15, -10], [15, 10], [6, 15], [-16, 13]], X.black); P([[-14, -10], [5, -13], [12, -8], [12, 8], [5, 13], [-14, 11]], X.skin); for (let i = 0; i < 4; i++) { D(12, -9 + i * 6, 4.4, X.black); D(12, -9 + i * 6, 3, X.skin); } B(-6, 6, 6, 10, 6, X.black); B(-6, 6, 6, 10, 3.4, X.skin); B(-16, -12, -16, 13, 6, X.leaf); L(-4, -9, 6, -10, WHITE); });
const diamond = (x, y, r) => { if (r < 1) return; P([[x, y - r * 1.5], [x + r, y], [x, y + r * 1.5], [x - r, y]], C[1]); P([[x, y - r * 1.5 + 2.4], [x + r - 1.8, y], [x, y + r * 1.5 - 2.4], [x - r + 1.8, y]], X.purple); P([[x, y - r], [x + r * 0.4, y], [x, y + r * 0.3], [x - r * 0.4, y]], C[3]); D(x - r * 0.2, y - r * 0.5, r * 0.14, WHITE); };
const split = (t0, n, len, x0 = 0) => { const g = so(t0, t0 + 0.14), q = s(0.76, 1); if (g <= 0) return; F(1 - q, () => { for (let i = 0; i < n; i++) { let x = x0, y = 25; const d = i % 2 ? 1 : -1; for (let j = 1; j <= 4; j++) { const nx = x0 + d * (len / 4) * j * g * (0.5 + 0.6 * h(i)), ny = 25 + (h(i * 7 + j) - 0.5) * 12 * g; B(x, y, nx, ny, 5.4 - j, X.black); L(x, y, nx, ny, C[3]); x = nx; y = ny; } } }); };
const slab = (x, y, i, k = 1) => W(x, y, k, i * 1.9 + u * 5, () => { P([[-9, -4], [2, -9], [10, -1], [4, 8], [-7, 6]], X.black); P([[-6, -3], [2, -6], [7, -1], [3, 5], [-5, 4]], X.iron); L(-5, -3, 2, -5, X.steel); });
const tsunadeDances = {
  sake: {
    back: () => { const g = so(0.08, 0.28), q = s(0.32, 0.6); if (q < 1) swath((k) => { const an = 2.6 + k * 2.7; return [-18 + cos(an) * 50, -2 + sin(an) * 36]; }, 16 * (1 - q), q, g, C[2], C[3], C[1], 16); },
    front: () => { F(1 - s(0.5, 0.72), () => W(-60, -44 + 30 * u, 1.3, u * 11, () => { P([[-6, -4], [-3, -10], [3, -10], [6, -4], [8, 12], [-8, 12]], X.black); P([[-4, -3], [-2, -8], [2, -8], [4, -3], [5.6, 10], [-5.6, 10]], X.bone); L(-4, 3, 4, 3, X.red); })); contact(0.28, 2, -6, 14); thrown(0.29, 12, 0, 3, 56, (x, y, i) => { D(x, y, 3.6, X.ice); D(x - 1, y - 1, 1.4, WHITE); }, { y: -6 }); },
  },
  debt: {
    back: () => { const q = s(0.3, 0.6); if (q > 0 && q < 1) for (let i = 0; i < 3; i++) O(0, -6, 10 + 40 * q - i * 6, 2.6 * (1 - q) + 0.6, i % 2 ? C[2] : C[3], 1 - q); roll(0.3, 1, 6, 64, C[1], C[2]); },
    front: () => { for (let i = 0; i < 3; i++) { const t = 0.02 + i * 0.07, f = si(t, t + 0.11); if (f > 0 && u < t + 0.19) { const y = -24 + i * 16; for (let j = 0; j < 3; j++) L(-90 + 66 * f, y - 6 + j * 6, -72 + 66 * f, y - 6 + j * 6, C[3]); fistT(-58 + 46 * f, y * (1 - f * 0.5), 1.25); if (u > t + 0.11) star(0, y * 0.5, 13, i, WHITE, 6); } } contact(0.28, 0, -6, 15); thrown(0.29, 12, 0, 2.6, 62, (x, y, i) => W(x, y, 1, i + u * 9, () => { D(0, 0, 5, X.gold); O(0, 0, 3, 1.2, X.brown); }), { y: -8, fall: 70 }); },
  },
  flick: {
    back: () => { const g = s(0.28, 0.66); if (g > 0 && g < 1) F(1 - g * g, () => { for (let i = 0; i < 4; i++) E(6 + i * 14 * g, -8, 5 + 5 * g, 18 + 30 * g - i * 6, i % 2 ? C[3] : C[2], 0.75); }); },
    front: () => { const g = so(0, 0.14), f = si(0.18, 0.27); F(1 - s(0.48, 0.66), () => W(-30, -12, 1.5 * g, 0, () => { P([[-18, -6], [-2, -9], [6, -4], [6, 8], [-6, 11], [-18, 8]], X.black); P([[-16, -4], [-3, -7], [3, -3], [3, 6], [-6, 9], [-16, 6]], X.skin); B(0, -4, 8 + 10 * f, -8 + 6 * f, 6.4, X.black); B(0, -4, 8 + 10 * f, -8 + 6 * f, 3.6, X.skin); D(8 + 10 * f, -8 + 6 * f, 1.8, X.red); })); contact(0.27, 0, -10, 15); thrown(0.28, 12, 0, 2, 74, (x, y, i) => B(x, y, x - 9, y, 2.6, i % 2 ? WHITE : C[3]), { y: -10, fall: 14 }); },
  },
  heel: {
    back: () => { const g = so(0.3, 0.44), q = s(0.56, 0.84); if (g > 0 && q < 1) F(1 - q, () => { for (let i = 0; i < 8; i++) { const d = i % 2 ? 1 : -1, x = d * (16 + 8 * i) * g; P([[x - 8, 28], [x + d * 6, 28 - (40 - i * 4) * g], [x + 8, 28]], i % 3 ? X.iron : X.steel); } }); roll(0.32, 0, 8, 76, C[1], C[2]); },
    front: () => { const f = si(0.08, 0.3); F(1 - s(0.44, 0.6), () => W(-12, -52 + 46 * f, 1.3, -1.9 + 2.1 * f, () => { B(-30, -4, 0, 0, 12, X.black); B(-30, -4, 0, 0, 8, C[2]); P([[-2, -7], [16, -4], [18, 6], [8, 7], [-2, 6]], X.black); P([[0, -5], [13, -2], [15, 4], [0, 4]], X.skin); L(2, 1, 13, 2, X.brown); })); if (u < 0.5) swath((k) => [-30 + 30 * sin(k * PI * 0.5), -74 + 74 * k], 14 * (1 - s(0.34, 0.5)), s(0.32, 0.5), so(0.14, 0.3), C[2], WHITE, C[1], 14); contact(0.3, 0, 6, 15); split(0.3, 6, 58); thrown(0.31, 10, -PI / 2, 2.8, 64, slab, { y: 18, fall: 80 }); },
  },
};
export const tsunadeStrike = dances("slug_hokage", "Tsunade", tsunadeDances, "heel", 8281);
const tsunade = firstStar("slug_hokage", { by: "Tsunade" }, {
  seeds: 8290,
  tell: () => { const g = so(0, 0.5); F(up(0, 0.1, 0.86, 1), () => { diamond(-66, -46, 15 * g); O(-66, -46, 20 + 30 * (1 - so(0.2, 0.8)), 3, C[3]); for (let i = 0; i < 8; i++) { const an = i * TAU / 8, q = so(0.3, 0.9); B(...at(-66, -46, an, 24), ...at(-66, -46, an, 24 + 34 * q), 3.4, i % 2 ? X.purple : C[2]); } for (let i = 0; i < 10; i++) { const q = (u * 2 + h(i)) % 1; D(-66 + (h(i + 4) - 0.5) * 60, 24 - 66 * q, 3.4 * (1 - q) + 1, X.purple); } }); },
  ult: {
    is: "Ấn thoi hiện rực sau lưng, một nắm đấm khổng lồ giáng xuống, đất vỡ thành từng tảng dựng đứng", d: 1.2,
    back: () => { hush(up(0, 0.06, 0.66, 0.9), 96); F(1 - s(0.66, 0.9), () => diamond(0, -48, 30 * so(0, 0.2) + 6 * sin(u * 12))); const g = so(0.34, 0.5); if (g > 0) F(1 - s(0.74, 0.96), () => { for (let i = 0; i < 12; i++) { const d = i % 2 ? 1 : -1, j = i >> 1, x = d * (22 + j * 17) * g, H = (86 - j * 11) * g; P([[x - 13, 29], [x + d * 4, 29 - H], [x + d * 17, 29 - H * 0.74], [x + 13, 29]], X.black); P([[x - 9, 29], [x + d * 4, 34 - H], [x + d * 13, 30 - H * 0.72], [x + 9, 29]], i % 3 ? X.iron : X.steel); L(x, 26, x + d * 4, 40 - H, C[2]); } }); for (let i = 0; i < 2; i++) { const t = 0.36 + i * 0.1, r = s(t, t + 0.3); if (r > 0 && r < 1) O(0, -8, 26 + 96 * r, 6 * (1 - r) + 1, i ? C[2] : WHITE, 1 - r); } },
    front: () => { const f = si(0.12, 0.34), g = so(0.02, 0.14), b = so(0.4, 0.62); F(1 - s(0.52, 0.72), () => fistT(-80 + 52 * f - 30 * b, -96 + 46 * f - 20 * b, 2.8 * g, 0.85)); if (f > 0 && u < 0.46) swath((k) => [-108 + 98 * k * f, -108 + 92 * k * f], 30 * (1 - s(0.36, 0.46)), 0, 1, C[2], C[3], C[1], 14); contact(0.34, -4, -26, 18); split(0.34, 10, 104); thrown(0.35, 20, -PI / 2, 3.2, 104, (x, y, i) => slab(x, y, i, 1.1), { y: 16, fall: 112 }); roll(0.34, 0, 14, 110, C[1], C[2]); },
  },
  fin: {
    is: "Ấn thoi chớp sáng, một cú đấm thẳng làm nền đất nứt toác", d: 0.85,
    back: () => { F(1 - s(0.62, 0.86), () => diamond(0, -48, 22 * so(0.04, 0.2))); const g = so(0.32, 0.46); if (g > 0) F(1 - s(0.66, 0.9), () => { for (let i = 0; i < 10; i++) { const an = i * TAU / 10; P([at(0, -6, an - 0.13, 20), at(0, -6, an, 30 + 46 * g), at(0, -6, an + 0.13, 20)], i % 2 ? X.purple : C[3]); } }); },
    front: () => { const f = si(0.08, 0.3), b = so(0.36, 0.6); F(1 - s(0.52, 0.72), () => fistT(-96 + 78 * f - 26 * b, -8, 2.1)); if (u < 0.5) for (let i = 0; i < 6; i++) B(-120 + 80 * f, -30 + i * 9, -70 + 60 * f, -30 + i * 9, 3, i % 2 ? C[2] : C[3], 1 - s(0.32, 0.5)); contact(0.3, 0, -8, 19); split(0.3, 8, 70); thrown(0.31, 14, -PI / 2, 3, 76, slab, { y: 18, fall: 90 }); roll(0.32, 0, 9, 84, C[1], C[2]); },
  },
});
export const tsunadeStar1 = tsunade.star1; export const tsunadeFinish = tsunade.finish;
