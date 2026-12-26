// Aqua (batch 1): party fans, loud tears, a holy staff and far too much water.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, S as P, W, F, glint, star, firstStar, dances, sin, cos, PI, abs, min, max, TAU, clamp, WHITE } from "../heroes/_kit.js";
import { contact, hush, thrown, roll, scar, swath } from "../heroes/_blow.js";
import { drop, splat, column } from "./_d1.js";

const fan = (x, y, k, rot) => W(x, y, k, rot, () => { for (let i = 0; i < 7; i++) { const a0 = -2.5 + i * 0.27, a1 = a0 + 0.27; P([[0, 0], at(0, 0, a0, 25), at(0, 0, a1, 25)], X.black); P([[0, 0], at(0, 0, a0 + 0.03, 22), at(0, 0, a1 - 0.03, 22)], i % 2 ? C[2] : X.bone); L(0, 0, ...at(0, 0, a0, 22), X.gold); } D(0, 0, 3.4, X.gold); });
const tears = (t0, x, y, d) => { const g = so(t0, t0 + 0.14), q = s(0.56, 0.8); if (g > 0 && q < 1) swath((k) => [x + d * 62 * k, y - 34 * sin(PI * k * 0.8) + 34 * k * k], 9 * (1 - q), q, g, C[2], WHITE, C[1], 14); };
const holyStaff = (x, y, rot, k = 1) => W(x, y, k, rot, () => { B(0, -34, 0, 30, 7, X.black); B(0, -34, 0, 30, 3.4, X.bone); O(0, -44, 12, 4, X.gold); D(0, -44, 7, C[2]); D(-2, -47, 2.6, WHITE); for (const d of [-1, 1]) B(d * 11, -44, d * 19, -54, 3.4, X.gold); });
const sigil = (x, y, rx, turn, c) => { const ry = rx * 0.26; for (const [k, col] of [[1, c], [0.66, WHITE]]) for (let i = 0; i < 24; i++) { const a0 = i * TAU / 24, a1 = (i + 1) * TAU / 24; B(x + cos(a0) * rx * k, y + sin(a0) * ry * k, x + cos(a1) * rx * k, y + sin(a1) * ry * k, 2.4, col); } for (let i = 0; i < 6; i++) { const a0 = turn + i * TAU / 6, a1 = a0 + TAU / 3; L(x + cos(a0) * rx, y + sin(a0) * ry, x + cos(a1) * rx, y + sin(a1) * ry, c); } };

const aquaDances = {
  party: {
    back: () => { for (const d of [-1, 1]) { const g = so(0.1, 0.28), q = s(0.34, 0.62); if (q < 1) swath((k) => [-74 + 74 * k, -10 + d * (8 + 30 * sin(PI * k))], 8 * (1 - q), q, g, C[2], WHITE, C[1], 14); } },
    front: () => { F(1 - s(0.52, 0.74), () => { fan(-76, -12, 1.15 * so(0, 0.12), -0.3 + 0.3 * sin(u * 26)); fan(-78, 16, 1.0 * so(0.04, 0.16), 1.1 - 0.3 * sin(u * 26)); }); contact(0.28, 0, -8, 13); splat(0.28, 0, -8, 14, 1.2); thrown(0.29, 12, -PI / 2, TAU, 62, (x, y, i) => star(x, y, 5, i, [X.gold, X.pink, WHITE][i % 3], 5), { y: -10 }); },
  },
  fountain: {
    back: () => { const g = so(0.14, 0.32), q = s(0.46, 0.76); if (q < 1) for (let i = 0; i < 5; i++) { const x = (i - 2) * 20; swath((k) => [x * k * 2.1, 27 - (74 - abs(i - 2) * 12) * sin(PI * k * 0.72)], 8 * (1 - q), q, g, C[2], WHITE, C[1], 12); } },
    front: () => { F(1 - s(0.46, 0.66), () => fan(-72 + 20 * so(0, 0.3), 0, 1.3, 0.9 - 1.6 * so(0.08, 0.3))); contact(0.3, 0, 0, 13); splat(0.3, 0, 18, 14); roll(0.3, 0, 6, 60, C[1], C[3]); },
  },
  cry: {
    back: () => { for (const d of [-1, 1]) tears(0.02 + (d > 0 ? 0.04 : 0), -60, -30, d * 0.9 + 0.3); },
    front: () => { const g = so(0.1, 0.28), q = s(0.34, 0.6); if (q < 1) swath((k) => { const an = 2.4 - k * 3.1; return [-22 + cos(an) * 46, -2 + sin(an) * 34]; }, 14 * (1 - q), q, g, C[2], WHITE, C[1], 14); contact(0.28, 2, -6, 13); splat(0.28, 0, -6, 14); thrown(0.3, 10, -PI / 2, 3, 58, (x, y, i) => drop(x, y, 4), { y: -10 }); },
  },
  sneeze: {
    back: () => { const g = so(0.28, 0.44), q = s(0.5, 0.8); if (g > 0 && q < 1) F(1 - q, () => { for (let i = 0; i < 9; i++) { const an = -PI / 2 + (i - 4) * 0.36; P([at(0, 8, an - 0.13, 10), at(0, 8, an, 78 * g), at(0, 8, an + 0.13, 10)], i % 2 ? X.gold : C[3]); } }); },
    front: () => { const g = so(0.02, 0.26); F(1 - s(0.26, 0.34), () => { D(-46, -14, 4 + 10 * g, C[2]); O(-46, -14, 10 + 22 * (1 - g), 2.4, WHITE); }); const f = s(0.26, 0.4); if (f > 0 && f < 1) swath((k) => [-46 + 46 * k, -14 + 22 * k], 18 * (1 - f), max(0, f - 0.4), min(1, f * 1.8), C[2], WHITE, C[1], 10); contact(0.34, 0, 6, 15); splat(0.34, 0, 8, 18, 1.4); thrown(0.35, 9, -PI / 2, 3.4, 60, (x, y, i) => glint(x, y, 6, i % 2 ? WHITE : X.gold), { y: 0 }); },
  },
};
export const aquaStrike = dances("water_goddess", "Aqua", aquaDances, "fountain", 8181);
const aqua = firstStar("water_goddess", { by: "Aqua" }, {
  seeds: 8190,
  tell: () => { const g = so(0, 0.5); F(up(0, 0.1, 0.86, 1), () => { sigil(0, 26, 66 * g, u * 3, C[3]); sigil(0, -86, 58 * g, -u * 3, C[2]); holyStaff(-78, -6, -0.3 + 0.1 * sin(u * 12), 1.1); for (let i = 0; i < 10; i++) { const q = (u * 1.8 + h(i)) % 1; drop((h(i + 6) - 0.5) * 120, 22 - 90 * q, 3.4); } }); },
  ult: {
    is: "Nữ thần giáng phép tẩy uế: hai vòng phép khổng lồ, cột nước thánh trút xuống, hào quang lông vũ toả ra", d: 1.2,
    back: () => { hush(up(0, 0.06, 0.66, 0.9), 96); const q = so(0.26, 0.46); if (q > 0) F(1 - s(0.72, 0.96), () => { for (let i = 0; i < 16; i++) { const an = i * TAU / 16 + u * 0.8; P([at(0, -30, an - 0.09, 26), at(0, -30, an, 70 + 44 * q + (i % 2) * -18), at(0, -30, an + 0.09, 26)], i % 2 ? X.gold : C[3]); } }); F(1 - s(0.74, 0.96), () => { sigil(0, -92, 70, -u * 4, C[2]); sigil(0, 26, 84, u * 4, C[3]); }); F(1 - s(0.6, 0.82), () => column(0, 34, -90, 27, so(0.08, 0.3))); for (let i = 0; i < 3; i++) { const t = 0.32 + i * 0.1, g = s(t, t + 0.3); if (g > 0 && g < 1) O(0, -12, 22 + 96 * g, 5 * (1 - g) + 1, i % 2 ? X.gold : WHITE, 1 - g); } },
    front: () => { const f = si(0.06, 0.32); F(1 - s(0.66, 0.86), () => holyStaff(-72 + 8 * f, -20 - 14 * sin(PI * f), -0.9 + 1.5 * f, 1.3)); contact(0.32, 0, -12, 23); splat(0.32, 0, 10, 26, 2.1); thrown(0.34, 20, -PI / 2, TAU, 96, (x, y, i, q) => (i % 2 ? drop(x, y, 5) : glint(x, y, 8, i % 4 ? WHITE : X.gold)), { y: -14, fall: 70 }); roll(0.34, 0, 14, 110, C[2], C[3]); },
  },
  fin: {
    is: "Trượng thánh vung mạnh, một cơn sóng cao hơn đầu cuộn từ sau lưng và đổ ụp xuống", d: 0.85,
    back: () => { const g = so(0, 0.3), q = s(0.56, 0.86); F(1 - q, () => { const x = -90 + 92 * g, H = 74 * g; P([[x - 56, 28], [x - 30, 28 - H * 0.7], [x - 4, 28 - H], [x + 26, 28 - H * 0.94], [x + 42, 28 - H * 0.66], [x + 20, 28 - H * 0.7], [x + 4, 28 - H * 0.5], [x + 22, 28]], C[1]); P([[x - 46, 28], [x - 24, 28 - H * 0.66], [x - 2, 28 - H * 0.9], [x + 22, 28 - H * 0.86], [x - 2, 28 - H * 0.66], [x - 10, 28]], C[2]); for (let i = 0; i < 4; i++) D(x + 6 + i * 10, 28 - H + i * i * 3, 7 - i, WHITE); }); },
    front: () => { const f = si(0.08, 0.3); F(1 - s(0.56, 0.76), () => holyStaff(-60 + 20 * f, -10, -1.1 + 2.2 * f, 1.2)); contact(0.3, 0, -8, 18); splat(0.3, 0, 6, 20, 1.6); thrown(0.31, 14, -PI / 2, 4, 76, (x, y, i) => drop(x, y, 4 + (i % 2) * 2), { y: -6 }); roll(0.31, 0, 9, 90, C[2], C[3]); scar(0.31, -50, 50, 3); },
  },
});
export const aquaStar1 = aqua.star1; export const aquaFinish = aqua.finish;
