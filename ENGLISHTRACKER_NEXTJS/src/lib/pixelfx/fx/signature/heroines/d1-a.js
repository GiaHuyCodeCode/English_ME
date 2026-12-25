// Ordinary heroines, batch 1 (A): Homura, Furina, Roxy, Violet, Aqua — a first-star ultimate, a finisher and four blows each.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, S as P, G, W, F, puff, heart, glint, star, petal, firstStar, dances, sin, cos, PI, abs, min, max, TAU, clamp, WHITE } from "../heroes/_kit.js";
import { HIT, contact, hush, thrown, roll, scar, curve, swath } from "../heroes/_blow.js";
import { gear, pane, bullet, pipe, drop, splat, crown, column, envelope, wax } from "./_d1.js";

// ---- time_rebel: shields, gears, guns held in stopped time
const dial = (x, y, r, turn, c = C[3]) => { O(x, y, r, 3, c); O(x, y, r - 6, 1.4, C[2]); for (let i = 0; i < 12; i++) L(...at(x, y, i * TAU / 12, r - 6), ...at(x, y, i * TAU / 12, r), WHITE); B(x, y, ...at(x, y, turn, r * 0.72), 4, C[3]); B(x, y, ...at(x, y, turn * 0.2 - 1.6, r * 0.48), 5, C[2]); D(x, y, 4, WHITE); };
const shield = (x, y, r, turn) => { D(x, y, r + 3, X.black); D(x, y, r, X.steel); D(x, y, r * 0.72, C[1]); gear(x, y, r * 0.48, turn, C[3], C[1]); gear(x + r * 0.42, y + r * 0.34, r * 0.24, -turn * 2, C[2], C[1]); O(x, y, r * 0.86, 1.4, WHITE); };
const pistol = (x, y, k) => W(x, y, k, 0, () => { P([[-16, -8], [18, -8], [18, 0], [0, 0], [-4, 15], [-14, 15], [-10, 0], [-16, 0]], X.black); P([[-14, -6], [16, -6], [16, -2], [-2, -2], [-6, 13], [-12, 13], [-8, -2], [-14, -2]], X.iron); L(-12, -5, 14, -5, WHITE); });
const rebelDances = {
  pistol: {
    back: () => { const q = s(0.26, 0.56); if (q > 0 && q < 1) { dial(0, -4, 20 + 22 * q, 9 * q, C[2]); } },
    front: () => { const f = s(0.14, 0.26); F(1 - s(0.5, 0.7), () => pistol(-68 - 8 * s(0.16, 0.34), -10, 1.35)); if (u > 0.14 && u < 0.34) star(-44, -18, 13, u * 30, X.gold, 6); for (let i = 0; i < 3; i++) if (f > 0 && u < 0.3) bullet(-42 + 42 * min(1, f * (1 + i * 0.1)), -18 + i * 8, 0, 1.2); contact(0.27, -2, -8, 12); thrown(0.28, 10, 0, 2.4, 60, (x, y, i) => B(x, y, x - 8, y, 2.4, i % 2 ? X.gold : C[3]), { y: -10, fall: 20 }); },
  },
  shield: {
    back: () => { const g = so(0.08, 0.28), q = s(0.3, 0.62); if (q < 1) swath((k) => [-86 + 100 * k, -40 + 50 * sin(k * PI * 0.62)], 18 * (1 - q), q, g, C[2], C[3], C[0], 16); },
    front: () => { const f = si(0.02, 0.27), b = so(0.3, 0.6); F(1 - s(0.62, 0.82), () => shield(-84 + 66 * f - 18 * b, -34 + 28 * f - 8 * b, 22, f * 6 + b * 2)); contact(0.27, 0, -6, 13); thrown(0.28, 9, 0, 3, 52, (x, y, i, q) => gear(x, y, 6, i + q * 9, i % 2 ? C[3] : X.gold, C[1]), { y: -6, fall: 66 }); },
  },
  pipe: {
    back: () => { const g = s(0.3, 0.62); if (g > 0 && g < 1) F(1 - g * g, () => { D(0, -2, 8 + 30 * so(0.3, 0.5), X.orange); D(0, -2, 6 + 20 * so(0.3, 0.5), X.gold); for (let i = 0; i < 9; i++) puff(...at(0, -2, i * TAU / 9, 24 + 34 * g), 10 * (1 - g) + 4, C[1], C[2]); }); roll(0.32, 0, 7, 70, X.iron, X.steel); },
    front: () => { const f = s(0.02, 0.3); if (f < 1) { const x = -90 + 90 * f, y = -20 - 46 * sin(PI * f) + 16 * f; pipe(x, y, 1.3, u * 30); } contact(0.3, 0, -2, 17); thrown(0.31, 14, -PI / 2, TAU, 66, (x, y, i) => P([[x - 4, y], [x, y - 3], [x + 4, y + 1], [x, y + 3]], i % 2 ? X.iron : X.gold), { y: -4 }); },
  },
  loop: {
    back: () => { const g = so(0, 0.2), q = s(0.5, 0.76); F((1 - q) * g, () => dial(0, -10, 42 * g, -u * 22)); },
    front: () => { for (let i = 0; i < 6; i++) { const an = -PI + i * TAU / 6 + 0.3, hold = so(0.02 + i * 0.03, 0.14 + i * 0.03), f = si(0.34, 0.44); if (hold > 0 && f < 1) W(...at(0, -8, an, 58 - 52 * f), hold, an + PI, () => { P([[14, 0], [0, -4], [-4, 0], [0, 4]], X.black); P([[12, 0], [0, -2.6], [-2, 0], [0, 2.6]], WHITE); B(-4, 0, -12, 0, 4.4, C[1]); }); } contact(0.44, 0, -8, 14); thrown(0.45, 10, 0, TAU, 56, (x, y, i) => glint(x, y, 4, i % 2 ? WHITE : C[3]), { y: -8, fall: 10 }); },
  },
};
export const timeRebelStrike = dances("time_rebel", "Homura", rebelDances, "loop", 8101);
const rocket = (x, y, an) => W(x, y, 1, an, () => { B(-20, 0, 8, 0, 11, X.black); B(-18, 0, 6, 0, 7, X.iron); P([[6, -7], [20, 0], [6, 7]], X.red); P([[-16, -5], [-26, -11], [-22, 0], [-26, 11], [-16, 5]], C[2]); P([[-22, -4], [-40 - 8 * h(an), 0], [-22, 4]], X.orange); });
const SHELLS = [[-70, -58], [-30, -82], [18, -86], [64, -62], [82, -22], [-88, -20], [44, -40], [-50, -34]];
const rebel = firstStar("time_rebel", { by: "Homura" }, {
  seeds: 8110,
  tell: () => { const g = so(0, 0.4); F(up(0, 0.14, 0.86, 1), () => { dial(0, -20, 30 + 40 * g, 14 * (1 - so(0, 0.8)) - 1.6); shield(-86, -26, 15 * g, u * 4); }); },
  ult: {
    is: "Thời gian đứng lại: hàng loạt đạn phóng treo kín quanh boss, đồng hồ cát vỡ rồi tất cả lao vào nổ cùng lúc", d: 1.2,
    back: () => { hush(up(0, 0.06, 0.66, 0.9), 96); F(1 - s(0.36, 0.5), () => { dial(0, -20, 70, -1.6); for (let i = 0; i < 6; i++) gear(-96 + i * 38, -84 + 12 * h(i), 10, i, C[1], C[0]); }); const g = so(0.44, 0.6); if (g > 0) F(1 - s(0.72, 0.98), () => { for (let i = 0; i < 12; i++) puff(...at(0, -14, i * TAU / 12, 66 * g), 20 - 7 * g, X.orange, X.gold); D(0, -14, 46 * g, C[2]); for (let i = 0; i < 12; i++) P([at(0, -14, i * TAU / 12 - 0.12, 30), at(0, -14, i * TAU / 12 + 0.05, 104 * g), at(0, -14, i * TAU / 12 + 0.2, 30)], i % 2 ? X.gold : C[3]); }); roll(0.46, 0, 12, 104, C[1], C[2]); },
    front: () => { const f = si(0.32, 0.45); if (f < 1) SHELLS.forEach(([x, y], i) => { const g = so(i * 0.025, 0.08 + i * 0.025); if (g <= 0) return; const an = Math.atan2(-10 - y, -x); F(g, () => rocket(x * (1 - f * 0.9), y + (-8 - y) * f * 0.9, an)); }); contact(0.46, 0, -10, 22); thrown(0.46, 22, -PI / 2, TAU, 100, (x, y, i, q) => B(x, y, x + 6 * cos(i), y - 6, 3 * (1 - q) + 1, i % 2 ? X.gold : X.orange), { y: -10, fall: 60 }); const g = s(0.48, 0.8); if (g > 0 && g < 1) O(0, -10, 20 + 90 * g, 5 * (1 - g) + 1, WHITE, 1 - g); scar(0.48, -60, 60, 4); },
  },
  fin: {
    is: "Mặt đồng hồ dựng sau boss, đạn đứng yên thành vòng rồi cùng bay vào", d: 0.85,
    back: () => { const g = so(0, 0.2); F(1 - s(0.66, 0.9), () => dial(0, -12, 52 * g, 8 * (1 - so(0, 0.3)) - 1.6 + 6 * s(0.38, 0.7))); const q = s(0.38, 0.7); if (q > 0 && q < 1) F(1 - q, () => { for (let i = 0; i < 10; i++) P([at(0, -10, i * TAU / 10 - 0.1, 20), at(0, -10, i * TAU / 10, 40 + 50 * q), at(0, -10, i * TAU / 10 + 0.1, 20)], C[3]); }); },
    front: () => { const f = si(0.28, 0.38); if (f < 1) for (let i = 0; i < 10; i++) { const an = i * TAU / 10, g = so(i * 0.015, 0.1 + i * 0.015); if (g > 0) bullet(...at(0, -10, an, 56 - 50 * f), an + PI, 1.2 * g); } contact(0.38, 0, -10, 17); thrown(0.39, 16, 0, TAU, 72, (x, y, i) => B(x, y, x - 5, y - 2, 2.6, i % 2 ? X.gold : C[3]), { y: -10 }); roll(0.4, 0, 7, 72, C[1], C[2]); },
  },
});
export const timeRebelStar1 = rebel.star1; export const timeRebelFinish = rebel.finish;

// ---- hydro_actress: a stage of water
const rapier = (x, y, k = 1) => W(x, y, k, 0, () => { P([[36, 0], [-12, -3.4], [-12, 3.4]], X.black); P([[34, 0], [-10, -1.8], [-10, 1.8]], WHITE); O(-14, 0, 7, 2.6, X.gold); B(-14, -8, -14, 8, 3, X.gold); B(-16, 0, -28, 0, 4.4, C[1]); D(-30, 0, 3, X.gold); });
const curtain = (d, g) => { for (let i = 0; i < 3; i++) { const x = d * (112 - 58 * g + i * 14); P([[x - 8, -104], [x + 8, -104], [x + 10 - d * 8, -10], [x + 8, 28], [x - 8, 28], [x - 6 - d * 8, -10]], i % 2 ? C[1] : C[2]); L(x, -100, x - d * 7, -12, C[3]); } };
const furinaDances = {
  rapier: {
    back: () => { const g = so(0.1, 0.27), q = s(0.3, 0.58); if (q < 1) for (const d of [-1, 0, 1]) swath((k) => [-96 + 122 * k, -8 + d * 18 * sin(PI * k)], d ? 6 * (1 - q) : 14 * (1 - q), q, g, C[2], C[3], C[1], 14); },
    front: () => { const f = si(0.04, 0.27), b = so(0.3, 0.6); F(1 - s(0.58, 0.78), () => rapier(-96 + 60 * f - 14 * b, -8, 1.35)); contact(0.27, 0, -8, 13); splat(0.27, 0, -8, 12); if (u > 0.27 && u < 0.56) { const q = s(0.27, 0.56); O(0, -8, 8 + 30 * q, 3 * (1 - q) + 0.6, WHITE, 1 - q); } },
  },
  verdict: {
    back: () => { const g = so(0.24, 0.38); F(1 - s(0.6, 0.86), () => column(0, 17 * g, -96, 27, so(0.24, 0.4))); roll(0.3, 0, 6, 64, C[1], C[3]); },
    front: () => { const g = so(0.06, 0.27), q = s(0.34, 0.6); if (q < 1) swath((k) => { const an = -2.5 + k * 3.1; return [-30 + cos(an) * 46, -10 + sin(an) * 44]; }, 17 * (1 - q), q, g, C[2], WHITE, C[1], 16); contact(0.27, 2, 0, 14); splat(0.28, 0, 16, 14); scar(0.28, -36, 36, 3); },
  },
  tiara: {
    back: () => { const g = so(0.02, 0.27); F(1 - s(0.5, 0.7), () => { for (let i = 1; i < 7; i++) { const k = g - i * 0.07; if (k > 0) drop(-88 + 88 * k, -8 - 26 * sin(PI * k), 6 - i * 0.6); } }); },
    front: () => { const f = so(0.02, 0.27), b = so(0.3, 0.66); F(1 - s(0.62, 0.84), () => crown(-88 + 88 * f - 30 * b, -8 - 26 * sin(PI * f) - 44 * sin(PI * b * 0.7), 1.7, sin(u * 18) * 0.3)); contact(0.28, 0, -10, 13); splat(0.29, 0, -10, 12); },
  },
  encore: {
    back: () => { const g = s(0.04, 0.66); for (let i = 0; i < 3; i++) { const p0 = g * 9 + i * TAU / 3; F(1 - s(0.55, 0.8), () => swath((k) => [cos(p0 + k * 2.4) * (30 + 12 * i), 18 - 22 * i + sin(p0 + k * 2.4) * 11], 9, 0, so(0.02, 0.22), C[1], C[3], C[0], 12)); } },
    front: () => { const g = so(0.1, 0.32), q = s(0.4, 0.66); if (q < 1) swath((k) => [cos(PI * 1.1 - k * 4.4) * (56 - 22 * k), 20 - 46 * k + sin(PI * 1.1 - k * 4.4) * 14], 11 * (1 - q), q, g, C[2], WHITE, C[1], 20); contact(0.27, -4, 0, 11); thrown(0.28, 14, -PI / 2, 3, 60, (x, y, i) => drop(x, y, i % 3 ? 3.4 : 5), { y: -4 }); },
  },
};
export const hydroActressStrike = dances("hydro_actress", "Furina", furinaDances, "encore", 8121);
const gavel = (x, y, rot) => W(x, y, 1, rot, () => { P([[-26, -14], [26, -14], [30, 0], [26, 14], [-26, 14], [-30, 0]], X.black); P([[-24, -11], [24, -11], [27, 0], [24, 11], [-24, 11], [-27, 0]], C[2]); R2(-14); R2(14); B(-20, -7, 20, -7, 3, WHITE); B(0, -14, 0, -52, 9, X.black); B(0, -14, 0, -52, 5, X.gold); });
const R2 = (x) => B(x, -11, x, 11, 4, X.gold);
const furina = firstStar("hydro_actress", { by: "Furina" }, {
  seeds: 8130,
  tell: () => { const g = so(0, 0.55); F(up(0, 0.1, 0.86, 1), () => { curtain(-1, g); curtain(1, g); for (const d of [-1, 1]) P([[d * 92, -108], [d * 8, 26], [d * -34, 26]], C[3], 0.28 * g); E(0, 26, 56 * g, 7, C[2]); crown(0, -62 - 6 * sin(u * 9), 1.4 * g, 0); for (let i = 0; i < 9; i++) drop((i - 4) * 20, 24 - ((u * 80 + i * 29) % 100), 3.4); }); },
  ult: {
    is: "Màn nước sân khấu mở ra, vương miện khổng lồ bằng nước dựng lên quanh boss rồi cả dàn hợp xướng sóng đổ xuống", d: 1.2,
    back: () => { hush(up(0, 0.06, 0.66, 0.9), 96); F(1 - s(0.72, 0.96), () => { curtain(-1, 1); curtain(1, 1); const g = so(0.12, 0.42); for (let i = 0; i < 7; i++) { const x = (i - 3) * 27, H = (i % 2 ? 58 : 96) * g * (1 - 0.35 * s(0.5, 0.8)); P([[x - 17, 28], [x - 4 + (i - 3) * 3, 28 - H], [x + 2 + (i - 3) * 5, 28 - H * 1.06], [x + 17, 28]], C[1]); P([[x - 11, 28], [x + (i - 3) * 3, 34 - H], [x + 11, 28]], C[2]); L(x - 3, 20, x + (i - 3) * 3, 40 - H, C[3]); drop(x + (i - 3) * 5, 20 - H - 10, 6 * g); } }); for (let i = 0; i < 3; i++) { const t = HIT + 0.1 + i * 0.09, g = s(t, t + 0.3); if (g > 0 && g < 1) O(0, -10, 16 + 96 * g, 6 * (1 - g) + 1, i % 2 ? WHITE : C[3], 1 - g); } },
    front: () => { const f = si(0.04, 0.34); if (f < 1) F(1, () => crown(0, -140 + 88 * f, 2.8, 0.1 * sin(u * 20))); const q = so(0.34, 0.5); F(1 - s(0.56, 0.8), () => { if (u >= 0.34) crown(0, -52 - 30 * q, 2.8 + q, 0); }); contact(0.34, 0, -24, 18); splat(0.34, 0, -22, 24, 1.9); splat(0.46, 0, 8, 18, 1.5); thrown(0.36, 18, -PI / 2, 4.4, 104, (x, y, i) => drop(x, y, 5 + (i % 3)), { y: -20, fall: 110 }); roll(0.4, 0, 12, 108, C[2], C[3]); scar(0.36, -66, 66, 5); },
  },
  fin: {
    is: "Đèn sân khấu rọi xuống, chiếc búa tòa bằng nước khổng lồ nện một nhát phán quyết", d: 0.85,
    back: () => { const g = so(0, 0.16); F(1 - s(0.62, 0.88), () => { P([[-18, -104], [18, -104], [54 * g, 28], [-54 * g, 28]], C[3], 0.35); E(0, 26, 56 * g, 7, C[2]); }); const q = so(0.3, 0.46); if (q > 0) F(1 - s(0.66, 0.92), () => { for (const d of [-1, 1]) for (let i = 0; i < 3; i++) P([[d * (20 + i * 17), 28], [d * (34 + i * 26) * q, 28 - (52 - i * 13) * q], [d * (40 + i * 18), 28]], i % 2 ? C[2] : C[1]); }); },
    front: () => { const f = si(0.06, 0.3), an = -1.5 * (1 - f); F(1 - s(0.58, 0.78), () => gavel(-44 * (1 - f) - 2, -44 + 20 * f - 16 * sin(PI * f), an)); contact(0.3, 0, -10, 18); splat(0.3, 0, -8, 18, 1.4); thrown(0.31, 12, -PI / 2, 3.6, 72, (x, y, i) => drop(x, y, 4), { y: 14 }); scar(0.31, -46, 46, 4); roll(0.31, 0, 8, 80, C[2], C[3]); },
  },
});
export const hydroActressStar1 = furina.star1; export const hydroActressFinish = furina.finish;

// ---- water_king_mage: a teacher's staff, water with weight
const staff = (x, y, rot, k = 1) => W(x, y, k, rot, () => { B(-34, 0, 22, 0, 6, X.black); B(-32, 0, 20, 0, 3, X.brown); crescentHead(); });
const crescentHead = () => { O(30, 0, 9, 3, X.gold); D(30, 0, 5, C[2]); D(28, -2, 2, WHITE); };
const orbW = (x, y, r, turn) => { D(x, y, r + 3, C[1]); D(x, y, r, C[2]); for (let i = 0; i < 3; i++) swath((k) => at(x, y, turn + i * TAU / 3 + k * 2.2, r * (0.3 + 0.6 * k)), r * 0.22, 0, 1, C[3], WHITE, C[2], 6); D(x - r * 0.3, y - r * 0.34, r * 0.24, WHITE); };
const roxyDances = {
  wand: {
    back: () => { const g = so(0.1, 0.28), q = s(0.3, 0.56); if (q < 1) swath((k) => [-70 + 70 * k, -14 + 9 * sin(k * 9 - u * 20)], 10 * (1 - q), q, g, C[2], C[3], C[1], 16); },
    front: () => { const f = s(0.08, 0.28); F(1 - s(0.5, 0.72), () => staff(-78, -4, -0.25, 1.2)); if (f > 0 && f < 1) orbW(-50 + 50 * f, -14, 10 + 5 * f, u * 24); contact(0.28, 0, -10, 13); splat(0.28, 0, -10, 14, 1.2); const q = s(0.28, 0.6); if (q > 0 && q < 1) O(0, -10, 10 + 34 * q, 3.4 * (1 - q) + 0.6, C[3], 1 - q); },
  },
  river: {
    back: () => { const g = so(0.04, 0.3), q = s(0.4, 0.7); if (q < 1) for (const [y, w, p0] of [[-22, 7, 0], [-4, 15, 2], [16, 9, 4]]) swath((k) => [-108 + 150 * k, y + 8 * sin(k * 7 + p0 - u * 16)], w * (1 - q), q, g, C[2], C[3], C[1], 18); },
    front: () => { for (let i = 0; i < 6; i++) { const f = s(0.04 + i * 0.04, 0.32 + i * 0.04); if (f > 0 && f < 1) drop(-100 + 108 * f, -4 + (i % 3 - 1) * 16, 5); } contact(0.28, 0, -4, 14); splat(0.3, 2, -4, 16); },
  },
  puddle: {
    back: () => { const g = so(0, 0.2); F(1 - s(0.7, 0.9), () => { E(0, 26, 46 * g, 7 * g, C[1]); E(0, 26, 34 * g, 4.6 * g, C[2]); for (let i = 0; i < 3; i++) { const q = (u * 2.4 + i / 3) % 1; L(-40 * q, 26 - 2, 40 * q, 26 - 2, C[3], 1 - q); } }); },
    front: () => { const g = so(0.14, 0.3), q = s(0.42, 0.72); if (g > 0 && q < 1) for (let i = 0; i < 5; i++) { const x = (i - 2) * 16, H = (i % 2 ? 34 : 56) * g * (1 - q); P([[x - 8, 27], [x - 2, 27 - H], [x + 8, 27]], C[1]); P([[x - 5, 27], [x - 1, 31 - H], [x + 5, 27]], C[2]); drop(x - 2, 20 - H, 4.4 * (1 - q)); } contact(0.3, 0, 12, 14); splat(0.31, 0, 14, 12); },
  },
  barrel: {
    back: () => { const g = so(0.3, 0.46); F(1 - s(0.6, 0.86), () => column(0, 20 * g, -50, 27, so(0.26, 0.4))); roll(0.32, 0, 7, 72, C[1], C[3]); },
    front: () => { const f = si(0.02, 0.28); F(1 - s(0.5, 0.7), () => W(0, -88 + 40 * f, 1.1, PI * 0.9 + 0.4 * s(0.1, 0.3), () => { P([[-16, -18], [16, -18], [21, 0], [16, 18], [-16, 18], [-21, 0]], X.black); P([[-13, -15], [13, -15], [18, 0], [13, 15], [-13, 15], [-18, 0]], X.brown); for (const y of [-9, 9]) B(-19, y, 19, y, 3.4, X.steel); E(0, 18, 15, 4, C[2]); })); if (u > 0.14 && u < 0.5) swath((k) => [3 * sin(k * 8 + u * 30), -56 + 64 * k], 13 * (1 - s(0.4, 0.5)), 0, so(0.14, 0.28), C[2], WHITE, C[1], 14); contact(0.28, 0, -6, 15); splat(0.29, 0, 4, 18, 1.2); },
  },
};
export const waterKingMageStrike = dances("water_king_mage", "Roxy", roxyDances, "puddle", 8141);
const cloud = (g) => { for (const [x, y, r] of [[-70, -86, 18], [-40, -94, 26], [-4, -90, 30], [36, -96, 26], [68, -86, 20], [14, -78, 22], [-24, -78, 20]]) { D(x, y, (r + 3) * g, C[0]); D(x, y - 2, r * g, C[1]); D(x - 5, y - 7, r * 0.5 * g, C[2]); } };
const roxy = firstStar("water_king_mage", { by: "Roxy" }, {
  seeds: 8150,
  tell: () => { const g = so(0, 0.6); F(up(0, 0.1, 0.86, 1), () => { cloud(g); staff(-84, -6, -1.1, 1.2); const r = 62 * g; O(-60, -36, 16 * g, 2.4, C[3]); for (let i = 0; i < 10; i++) { const q = (u * 3 + h(i)) % 1; drop((h(i + 4) - 0.5) * 150, -70 + 92 * q, 2.8 + 2 * g); } E(0, 26, r, 7 * g, C[1]); }); },
  ult: {
    is: "Mây vũ tích cuộn đen trên trời, sét loé rồi một thác nước xoáy khổng lồ giáng thẳng xuống boss", d: 1.2,
    back: () => { hush(up(0, 0.06, 0.66, 0.9), 96); F(1 - s(0.76, 0.98), () => cloud(1.15)); const g = so(0.14, 0.34); F(1 - s(0.7, 0.92), () => column(0, 46 * g * (1 - 0.3 * s(0.55, 0.7)), -84, 27, so(0.1, HIT + 0.14))); for (let i = 0; i < 3; i++) { const t = 0.32 + i * 0.1, g = s(t, t + 0.3); if (g > 0 && g < 1) { E(0, 22, 20 + 96 * g, 5 + 17 * g, C[3], 0.7 * (1 - g)); O(0, -6, 18 + 80 * g, 5 * (1 - g) + 1, i % 2 ? WHITE : C[2], 1 - g); } } },
    front: () => { for (const [x, t] of [[-58, 0.06], [62, 0.16]]) if (u > t && u < t + 0.1) { L(x, -74, x - 8, -44, WHITE); L(x - 8, -44, x + 4, -40, WHITE); L(x + 4, -40, x - 6, -6, C[3]); } const f = s(0.1, 0.62); if (f > 0 && f < 1) for (const d of [-1, 1]) swath((k) => [d * (44 - 14 * k) * cos(k * 8 - u * 24), -80 + 104 * k], 8, max(0, f * 1.6 - 0.6), min(1, f * 1.6), C[2], WHITE, C[1], 24); contact(0.32, 0, -8, 24); splat(0.33, 0, 14, 24, 2); thrown(0.34, 18, -PI / 2, 4.2, 100, (x, y, i) => drop(x, y, 4 + (i % 3) * 1.6), { y: 14, fall: 110 }); roll(0.34, 0, 14, 112, C[2], C[3]); },
  },
  fin: {
    is: "Ba quả cầu nguyên tố bay vòng quanh gậy phép, chụm vào nhau và nổ ra vòng ba màu", d: 0.85,
    back: () => { const q = s(0.36, 0.7); if (q > 0 && q < 1) F(1 - q * q, () => { for (let i = 0; i < 3; i++) { const col = [X.orange, C[2], X.leaf][i]; for (let j = 0; j < 3; j++) { const an = i * TAU / 3 + j * 0.62 - 1.4; P([at(0, -10, an - 0.26, 14), at(0, -10, an, 40 + 56 * so(0.36, 0.6)), at(0, -10, an + 0.26, 14)], col); } } D(0, -10, 16 + 18 * q, WHITE, 1 - q); }); },
    front: () => { const g = so(0, 0.18), f = si(0.2, 0.36); if (f < 1) for (let i = 0; i < 3; i++) { const an = i * TAU / 3 + u * 14, r = 52 * (1 - f); const x = cos(an) * r, y = -12 + sin(an) * r * 0.7; const col = [X.orange, C[2], X.leaf][i]; D(x, y, 12 * g, col); D(x, y, 7 * g, WHITE); swath((k) => [cos(an - k * 1.6) * r, -12 + sin(an - k * 1.6) * r * 0.7], 7 * g, 0, 1, col, col, col, 8); } contact(0.36, 0, -10, 18); const q = s(0.36, 0.7); if (q > 0 && q < 1) { O(0, -10, 14 + 60 * q, 5 * (1 - q) + 1, WHITE, 1 - q); } thrown(0.37, 15, 0, TAU, 76, (x, y, i) => star(x, y, 5, i, [X.orange, C[3], X.leaf][i % 3], 4), { y: -10 }); roll(0.38, 0, 8, 80, C[1], C[3]); scar(0.38, -40, 40, 3); },
  },
});
export const waterKingMageStar1 = roxy.star1; export const waterKingMageFinish = roxy.finish;

// ---- auto_memory_doll: letters, typebars, silver hands
const typebar = (x, y, an, k = 1) => W(x, y, k, an, () => { B(-34, 0, 0, 0, 5, X.black); B(-34, 0, 0, 0, 2, X.steel); R3(); });
const R3 = () => { P([[-2, -9], [12, -9], [12, 9], [-2, 9]], X.black); P([[0, -7], [10, -7], [10, 7], [0, 7]], X.iron); L(5, -5, 5, 5, WHITE); L(2, -5, 8, -5, WHITE); };
const key = (x, y, r, down) => { E(x, y + 5, r, r * 0.45, X.black); D(x, y + 3 * down, r, X.black); D(x, y + 3 * down, r - 2, X.bone); D(x, y + 3 * down, r - 4.4, X.steel); };
const violetDances = {
  opener: {
    back: () => { const g = so(0.1, 0.27), q = s(0.3, 0.56); if (q < 1) swath((k) => [-92 + 124 * k, -8], 12 * (1 - q), q, g, X.steel, WHITE, C[1], 12); },
    front: () => { const f = si(0.04, 0.27); F(1 - s(0.56, 0.76), () => { W(-92 + 72 * f, -8, 1.2, 0, () => { P([[30, 0], [-8, -5], [-8, 5]], X.black); P([[27, 0], [-6, -3], [-6, 0]], WHITE); P([[27, 0], [-6, 0], [-6, 3]], X.steel); B(-8, 0, -24, 0, 6, C[2]); D(-10, 0, 4, X.leaf); }); }); contact(0.27, 0, -8, 13); for (const d of [-1, 1]) { const q = so(0.28, 0.6); if (u > 0.28) F(1 - s(0.62, 0.86), () => W(d * 4, -8 + d * 22 * q, 1, d * 0.6 * q, () => { P([[-17, 0], [0, d * 12], [17, 0]], X.black); P([[-14, d], [0, d * 9], [14, d]], X.bone); })); } },
  },
  carriage: {
    back: () => { const f = so(0.06, 0.34), q = s(0.56, 0.8); F(1 - q, () => { const x = 70 - 116 * f; P([[x - 30, -52], [x + 30, -52], [x + 30, 4], [x - 30, 4]], X.black); P([[x - 27, -49], [x + 27, -49], [x + 27, 2], [x - 27, 2]], X.bone); for (let i = 0; i < 5; i++) L(x - 20, -42 + i * 9, x + 20 - i * 4 % 13, -42 + i * 9, C[1]); B(x - 40, 8, x + 40, 8, 9, X.black); B(x - 38, 8, x + 38, 8, 5, X.iron); D(x - 42, 8, 6, X.steel); D(x + 42, 8, 6, X.steel); }); },
    front: () => { const g = so(0.24, 0.36), q = s(0.4, 0.66); if (q < 1) swath((k) => [50 - 108 * k, -12], 10 * (1 - q), q, g, C[2], WHITE, C[1], 14); for (let i = 0; i < 5; i++) { const t = 0.04 + i * 0.05; F(up(t, t + 0.02, t + 0.3, t + 0.4), () => key(-96 + i * 15, 16, 7, u < t + 0.08 ? 1 : 0)); } contact(0.28, 0, -12, 13); thrown(0.29, 9, PI, 2.4, 60, (x, y, i) => envelope(x, y, 0.55, i), { y: -12 }); },
  },
  keys: {
    back: () => { for (let i = 0; i < 5; i++) { const t = 0.12 + i * 0.07, g = s(t, t + 0.2); if (g > 0 && g < 1) O((i - 2) * 9, -6 + (i % 2) * 8, 6 + 22 * g, 2.4 * (1 - g) + 0.6, C[3], 1 - g); } },
    front: () => { for (let i = 0; i < 5; i++) { const t = 0.02 + i * 0.07, f = si(t, t + 0.12), x = (i - 2) * 12; const an = 0.5 + i * 0.5; if (f > 0 && u < t + 0.24) typebar(...at(x, -8 + (i % 2) * 10, an + 2.6, 46 * (1 - f) + 4), an - 0.5, 1.15); if (u > t + 0.12 && u < t + 0.2) star(x, -8 + (i % 2) * 10, 11, i, i % 2 ? WHITE : C[3], 5); } contact(0.42, 0, -6, 14); thrown(0.43, 10, -PI / 2, 4, 56, (x, y, i) => key(x, y, 4, 0), { y: -6, fall: 70 }); },
  },
  seal: {
    back: () => { const g = so(0.3, 0.46), q = s(0.5, 0.84); F(1 - q, () => { if (g > 0) { for (let i = 0; i < 12; i++) petal(...at(0, -8, i * TAU / 12, 18 * g), i * TAU / 12, 26 * g, 7, i % 2 ? C[2] : C[3], C[1]); } }); },
    front: () => { const f = si(0.04, 0.28), b = so(0.34, 0.56); F(1 - s(0.5, 0.66), () => W(0, -82 + 66 * f - 40 * b, 1.3, 0, () => { B(0, -30, 0, -6, 9, X.black); B(0, -30, 0, -6, 5, X.brown); D(0, -34, 8, X.black); D(0, -34, 6, X.gold); P([[-12, -6], [12, -6], [15, 6], [-15, 6]], X.black); P([[-10, -4], [10, -4], [12, 4], [-12, 4]], X.gold); })); contact(0.28, 0, -8, 13); if (u > 0.3) F(1 - s(0.66, 0.9), () => wax(0, -4, 13 * so(0.3, 0.4))); thrown(0.29, 10, -PI / 2, TAU, 46, (x, y, i) => D(x, y, 3.4, X.red), { y: -6 }); },
  },
};
export const autoMemoryDollStrike = dances("auto_memory_doll", "Violet", violetDances, "carriage", 8161);
const hand = (x, y, d, k) => W(x, y, k, 0, () => { B(-44, 6, -8, 0, 13, X.black); B(-44, 6, -8, 0, 9, X.steel); D(-22, 3, 6, X.iron); P([[-10, -11], [8, -12], [10, 8], [-8, 10]], X.black); P([[-8, -9], [6, -10], [8, 6], [-6, 8]], X.steel); for (let i = 0; i < 4; i++) { B(6, -8 + i * 5.4, 20, -12 + i * 7, 6, X.black); B(6, -8 + i * 5.4, 20, -12 + i * 7, 3, X.bone); D(14, -10 + i * 6.2, 2, X.iron); } }, 1, d < 0);
const violet = firstStar("auto_memory_doll", { by: "Violet" }, {
  seeds: 8170,
  tell: () => { const g = so(0, 0.5); F(up(0, 0.1, 0.86, 1), () => { for (let i = 0; i < 12; i++) { const q = so(i * 0.04, 0.5 + i * 0.04); const an = i * TAU / 12 + u * 3, r = 70 - 16 * g; if (q > 0) envelope(cos(an) * r * q - 80 * (1 - q), -34 + sin(an) * r * 0.55 * q, 0.9 * q, an * 0.3); } D(0, -34, 10 * g, X.leaf); O(0, -34, 16 * g, 3, X.gold); glint(0, -34, 14 * g, WHITE); }); },
  ult: {
    is: "Hàng chục lá thư bay rợp trời, hai bàn tay bạc khổng lồ gõ một phím, phong thư lớn đóng sáp nổ thành hoa tím", d: 1.2,
    back: () => { hush(up(0, 0.06, 0.66, 0.9), 96); const g = so(0.02, 0.26); F(1 - s(0.74, 0.96), () => { W(0, -40, 4.6 * g, 0, () => { P([[-22, -15], [22, -15], [22, 15], [-22, 15]], X.black); P([[-20.6, -13.6], [20.6, -13.6], [20.6, 13.6], [-20.6, 13.6]], X.bone); L(-20, -13, 0, 3, X.steel); L(0, 3, 20, -13, X.steel); L(-20, 13, -6, 0, X.steel); L(20, 13, 6, 0, X.steel); }); }); const q = so(0.34, 0.56); if (q > 0) F(1 - s(0.72, 0.96), () => { for (let i = 0; i < 14; i++) petal(...at(0, -18, i * TAU / 14 + u * 1.4, 34 * q), i * TAU / 14 + u * 1.4, 64 * q, 15, i % 2 ? C[2] : C[1], C[3]); }); for (let i = 0; i < 2; i++) { const t = 0.36 + i * 0.1, g = s(t, t + 0.3); if (g > 0 && g < 1) O(0, -18, 24 + 90 * g, 5 * (1 - g) + 1, i ? C[3] : WHITE, 1 - g); } },
    front: () => { const f = si(0.1, 0.34), o = so(0.42, 0.66); F(1 - s(0.6, 0.8), () => { for (const d of [-1, 1]) hand(d * (112 - 82 * f + 44 * o), -34, -d, 1.5); }); F(1 - s(0.5, 0.64), () => wax(0, -46, 16 * so(0.2, 0.34))); contact(0.34, 0, -36, 18); thrown(0.36, 20, -PI / 2, TAU, 92, (x, y, i, q) => (i % 2 ? envelope(x, y, 0.7, i + q * 6) : petal(x, y, i + q * 8, 12, 5, C[3], C[2])), { y: -22, fall: 60 }); roll(0.38, 0, 9, 92, C[1], C[2]); },
  },
  fin: {
    is: "Vòng thư xoáy sau lưng, bàn tay bạc đấm thẳng rồi đóng một dấu sáp đỏ lên", d: 0.85,
    back: () => { F(1 - s(0.66, 0.9), () => { for (let i = 0; i < 10; i++) { const an = i * TAU / 10 + u * 6, r = 20 + 34 * so(0, 0.3); envelope(cos(an) * r * 1.2, -12 + sin(an) * r * 0.75, 0.85, an); } }); const q = s(0.3, 0.62); if (q > 0 && q < 1) for (let i = 0; i < 12; i++) petal(...at(0, -8, i * TAU / 12, 16 + 30 * q), i * TAU / 12, 30 * (1 - q) + 6, 8, i % 2 ? C[2] : C[3], C[1]); },
    front: () => { const f = si(0.08, 0.3), b = so(0.34, 0.6); F(1 - s(0.52, 0.72), () => hand(-106 + 84 * f - 24 * b, -12, 1, 1.45)); const g = so(0.1, 0.3); if (u < 0.5) swath((k) => [-110 + 100 * k * f, -10], 11 * (1 - s(0.34, 0.5)), 0, g, C[2], WHITE, C[1], 10); contact(0.3, 0, -10, 18); if (u > 0.32) F(1 - s(0.7, 0.94), () => wax(0, -8, 16 * so(0.32, 0.42))); thrown(0.31, 14, 0, TAU, 72, (x, y, i) => (i % 2 ? envelope(x, y, 0.55, i) : glint(x, y, 5, WHITE)), { y: -10 }); roll(0.32, 0, 6, 66, C[1], C[2]); },
  },
});
export const autoMemoryDollStar1 = violet.star1; export const autoMemoryDollFinish = violet.finish;

import { aquaStrike, aquaStar1, aquaFinish } from "./d1-aqua.js";
export const waterGoddessStrike = aquaStrike;
export const waterGoddessStar1 = aquaStar1;
export const waterGoddessFinish = aquaFinish;
