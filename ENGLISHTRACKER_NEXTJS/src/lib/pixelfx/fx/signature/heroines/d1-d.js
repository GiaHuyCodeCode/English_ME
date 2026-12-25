// Ordinary heroines, batch 1 (D): Rukia, Yamato, Android 18, Sakura, Diane.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, S as P, W, F, Z, glint, star, petal, puff, move, firstStar, dances, sin, cos, PI, abs, min, max, TAU, clamp, WHITE } from "../heroes/_kit.js";
import { contact, hush, thrown, roll, scar, swath } from "../heroes/_blow.js";

const burst = (x, y, r0, r1, n, c, c2 = c) => { for (let i = 0; i < n; i++) P([at(x, y, i * TAU / n - 0.14, r0), at(x, y, i * TAU / n, r1), at(x, y, i * TAU / n + 0.14, r0)], i % 2 ? c2 : c); };
const ringFx = (t0, x, y, r, c, w = 3.4, life = 0.3) => { const g = s(t0, t0 + life); if (g > 0 && g < 1) O(x, y, 8 + r * g, w * (1 - g) + 0.6, c, 1 - g * g); };
/** A bare fist, knuckles towards +x, about 34 px at k = 1, with a band of `cuff` at the wrist. */
const fistT = (x, y, k, rot, cuff) => W(x, y, k, rot, () => { P([[-16, -12], [6, -15], [15, -10], [15, 10], [6, 15], [-16, 13]], X.black); P([[-14, -10], [5, -13], [12, -8], [12, 8], [5, 13], [-14, 11]], X.skin); for (let i = 0; i < 4; i++) { D(12, -9 + i * 6, 4.4, X.black); D(12, -9 + i * 6, 3, X.skin); } B(-6, 6, 6, 10, 6, X.black); B(-6, 6, 6, 10, 3.4, X.skin); B(-16, -12, -16, 13, 7, cuff); L(-4, -9, 6, -10, WHITE); });
const rock = (x, y, i, k = 1) => W(x, y, k, i * 1.9 + u * 5, () => { P([[-9, -4], [2, -9], [10, -1], [4, 8], [-7, 6]], X.black); P([[-6, -3], [2, -6], [7, -1], [3, 5], [-5, 4]], X.brown); P([[-5, -3], [1, -5], [3, -1], [-3, 0]], X.straw); });

// ---- snow_dancer: a white blade that writes circles of frost
const spike = (x, y, an, len, w) => { if (len < 3) return; W(x, y, 1, an, () => { P([[-3, -w - 2], [len + 4, 0], [-3, w + 2]], C[1]); P([[0, -w], [len, 0], [0, 0]], X.ice); P([[0, w], [len, 0], [0, 0]], C[2]); L(2, -w * 0.4, len * 0.7, -w * 0.1, WHITE); }); };
const flake = (x, y, r, turn) => { for (let i = 0; i < 6; i++) { const an = turn + i * TAU / 6; L(x, y, ...at(x, y, an, r), WHITE); } D(x, y, 1.6, X.ice); };
const whiteBlade = (x, y, rot, k) => W(x, y, k, rot, () => { P([[0, -3], [34, -2.6], [46, -5], [40, 1.6], [0, 3]], X.black); P([[1, -1.6], [34, -1.2], [42, -3], [38, 0.4], [1, 1.6]], WHITE); O(-3, 0, 5, 2.4, X.ice); B(-4, 0, -17, 0, 4.4, X.bone); });
const scarf = (pts, w, from, to) => swath(pts, w, from, to, X.bone, WHITE, C[2], 20);
const moon = (x, y, rx, ry, g, c = WHITE) => { for (let i = 0; i < 30 * g; i++) { const a0 = i * TAU / 30 - PI / 2, a1 = a0 + TAU / 30; B(x + cos(a0) * rx, y + sin(a0) * ry, x + cos(a1) * rx, y + sin(a1) * ry, 4, C[2]); L(x + cos(a0) * rx, y + sin(a0) * ry, x + cos(a1) * rx, y + sin(a1) * ry, c); } };
const rukiaDances = {
  ribbon: {
    back: () => { const g = so(0.04, 0.34), q = s(0.4, 0.68); if (q < 1) scarf((k) => [-96 + 130 * k, -10 + 22 * sin(k * 8 - u * 12)], 9 * (1 - q), q, g); },
    front: () => { const f = si(0.08, 0.28); F(1 - s(0.5, 0.7), () => whiteBlade(-84 + 46 * f, -6, -0.1, 1.2)); contact(0.28, 0, -8, 12); thrown(0.29, 12, 0, TAU, 52, (x, y, i) => flake(x, y, 6, i), { y: -8, fall: 30 }); },
  },
  sleeve: {
    back: () => { const g = so(0.08, 0.28), q = s(0.34, 0.66); if (q < 1) swath((k) => { const an = -2.2 + k * 3.1; return [-22 + cos(an) * 52, -6 + sin(an) * 42]; }, 17 * (1 - q), q, g, X.ice, WHITE, C[2], 18); },
    front: () => { const f = so(0.06, 0.3), an = -2.2 + f * 3.1; F(1 - s(0.46, 0.66), () => whiteBlade(-22 + cos(an) * 24, -6 + sin(an) * 20, an + 0.15, 1.15)); contact(0.27, 2, -4, 13); thrown(0.3, 8, PI / 2, 2.6, 36, (x, y, i) => spike(x, y, i * 2, 10, 3.4), { y: -10, fall: 40 }); },
  },
  circle: {
    back: () => { const g = so(0.06, 0.3), q = s(0.44, 0.74), p0 = so(0.28, 0.42); F(1 - q, () => { if (p0 > 0) { P([[-24 * p0, -96], [24 * p0, -96], [30 * p0, 25], [-30 * p0, 25]], X.ice, 0.55); P([[-11 * p0, -96], [11 * p0, -96], [15 * p0, 25], [-15 * p0, 25]], WHITE); } moon(0, 24, 42, 11, g); }); },
    front: () => { const g = so(0.28, 0.4); F(1 - s(0.56, 0.78), () => { for (const d of [-1, 1]) for (let i = 0; i < 2; i++) spike(d * (30 + i * 13), 28, -PI / 2 + d * (0.2 + i * 0.2), (26 - i * 8) * g, 6); }); contact(0.3, 0, 10, 13); thrown(0.31, 12, -PI / 2, 2.6, 66, (x, y, i) => flake(x, y, 5, i), { y: 8, fall: -10 }); },
  },
  breath: {
    back: () => { const g = so(0.26, 0.42), q = s(0.52, 0.8); if (g > 0) F(1 - q, () => burst(0, -6, 18, 20 + 38 * g, 10, X.ice, C[2])); },
    front: () => { const g = so(0, 0.26); for (let i = 0; i < 3; i++) { const t = i * 0.07, q = s(t, t + 0.26); if (q > 0 && q < 1) O(0, -6, 6 + 52 * (1 - q), 2.6, i % 2 ? WHITE : X.ice, q); } contact(0.28, 0, -8, 13); F(1 - s(0.5, 0.7), () => { if (u > 0.28) { for (let i = 0; i < 6; i++) flake(...at(0, -6, i * TAU / 6 + u * 3, 30), 7, -u * 4); } }); },
  },
};
export const snowDancerStrike = dances("snow_dancer", "Rukia", rukiaDances, "circle", 8301);
export const snowDancerFinish = move("snow_dancer finish", {
  is: "Ba điệu múa liền nhau: vòng trăng dưới sàn, sóng băng quét ngang, rồi mũi kiếm trắng đâm thẳng", d: 0.85,
  back: () => { const g = so(0.02, 0.22); F(1 - s(0.66, 0.9), () => { moon(0, 24, 56, 14, g); const p0 = so(0.18, 0.3) * (1 - s(0.36, 0.52)); if (p0 > 0) P([[-26 * p0, -100], [26 * p0, -100], [34 * p0, 25], [-34 * p0, 25]], X.ice, 0.55); const w = so(0.34, 0.48); if (w > 0) for (let i = 0; i < 8; i++) { const x = -76 + i * 22; if (x < -76 + 160 * w) spike(x, 29, -PI / 2 + 0.3, 30 + 34 * sin(i * 0.5), 10); } }); },
  front: () => { const f = si(0.48, 0.58); if (u > 0.36) F(1 - s(0.72, 0.92), () => { whiteBlade(-92 + 66 * f, -8, 0, 1.6); if (f > 0) swath((k) => [-106 + 172 * k * f, -8], 10, 0, 1, X.ice, WHITE, C[2], 12); }); contact(0.22, 0, 14, 10); contact(0.58, 0, -8, 18); thrown(0.59, 16, 0, TAU, 72, (x, y, i) => (i % 2 ? flake(x, y, 7, i) : spike(x, y, i * 2.4, 12, 4)), { y: -8 }); roll(0.36, 0, 7, 72, C[1], X.ice); scar(0.58, -44, 44, 3); },
}, 8302);

// ---- oni_princess: a studded club, lightning and a white wolf
const club = (x, y, rot, k) => W(x, y, k, rot, () => { B(-24, 0, -4, 0, 7, X.black); B(-24, 0, -4, 0, 3.4, X.red); D(-26, 0, 4, X.gold); P([[-6, -6], [44, -12], [50, 0], [44, 12], [-6, 6]], X.black); P([[-3, -4], [42, -9], [46, 0], [42, 9], [-3, 4]], X.iron); L(0, -3, 42, -7, X.steel); for (let i = 0; i < 4; i++) for (const d of [-1, 1]) { const px = 8 + i * 10; P([[px - 3, d * 8], [px, d * 17], [px + 3, d * 8]], X.bone); } });
const sparks = (x, y, r, n, seed, c = X.gold) => { for (let i = 0; i < n; i++) { const an = i * TAU / n + seed; Z(x, y, x + cos(an) * r, y + sin(an) * r, 9, seed + i + ((u * 20) | 0), 1, c); } };
const wolfHead = (x, y, k, jaw) => W(x, y, k, 0, () => { P([[-30, -14], [-34, -34], [-18, -22], [-6, -34], [-2, -20], [14, -14], [32, -4 - 8 * jaw], [6, -2], [-8, 2], [6, 6], [28, 8 + 8 * jaw], [4, 18], [-20, 14], [-32, 2]], C[1]); P([[-27, -13], [-30, -28], [-18, -18], [-8, -29], [-5, -17], [12, -11], [27, -5 - 8 * jaw], [4, -5], [-12, 2], [4, 9], [24, 10 + 8 * jaw], [3, 15], [-19, 11], [-29, 1]], X.bone); for (let i = 0; i < 3; i++) { P([[4 + i * 7, -5 - i * 2.4 * jaw], [6 + i * 7, 1], [8 + i * 7, -5]], WHITE); P([[4 + i * 7, 8 + i * 2.4 * jaw], [6 + i * 7, 2], [8 + i * 7, 9]], WHITE); } P([[-12, -15], [-3, -13], [-10, -9]], C[2]); });
const yamatoDances = {
  club: {
    back: () => { const g = so(0.08, 0.3), q = s(0.34, 0.66); if (q < 1) swath((k) => { const an = -2.6 + k * 3.3; return [-26 + cos(an) * 56, -2 + sin(an) * 44]; }, 24 * (1 - q), q, g, C[2], WHITE, C[1], 18); },
    front: () => { const f = so(0.06, 0.3), an = -2.6 + f * 3.3; F(1 - s(0.5, 0.72), () => club(-26 + cos(an) * 22, -2 + sin(an) * 18, an, 1.3)); contact(0.28, 2, -2, 14); if (u > 0.28 && u < 0.54) sparks(2, -2, 38 * (1 - s(0.3, 0.54)) + 10, 6, 3); thrown(0.29, 10, 0, 2.8, 60, rock, { y: -4 }); },
  },
  fists: {
    back: () => { const q = s(0.3, 0.62); if (q > 0 && q < 1) for (let i = 0; i < 3; i++) O(0, -6, 10 + 42 * q - i * 6, 2.6 * (1 - q) + 0.6, i % 2 ? C[2] : C[3], 1 - q); },
    front: () => { for (let i = 0; i < 4; i++) { const t = 0.02 + i * 0.06, f = si(t, t + 0.1); if (f > 0 && u < t + 0.17) { const y = [-24, 8, -10, 18][i]; fistT(-58 + 44 * f, y * (1 - f * 0.4), 1.15, 0, X.red); if (u > t + 0.1) star(0, y * 0.6, 12, i, WHITE, 6); } } contact(0.3, 0, -6, 15); thrown(0.31, 12, 0, TAU, 62, (x, y, i) => petal(x, y, i * 2 + u * 6, 9, 3.6, X.pink, C[1]), { y: -6, fall: 30 }); },
  },
  stomp: {
    back: () => { const g = so(0.28, 0.42), q = s(0.54, 0.84); if (g > 0 && q < 1) F(1 - q, () => { for (let i = 0; i < 8; i++) { const d = i % 2 ? 1 : -1, x = d * (16 + 8 * i) * g; P([[x - 8, 28], [x + d * 6, 28 - (38 - i * 4) * g], [x + 8, 28]], i % 3 ? X.iron : X.steel); } }); roll(0.3, 0, 8, 80, C[1], C[2]); },
    front: () => { const f = si(0.06, 0.28); F(1 - s(0.46, 0.64), () => W(-8, -60 + 66 * f, 1.3, 0, () => { B(0, -34, 0, -4, 13, X.black); B(0, -34, 0, -4, 9, X.skin); P([[-9, -5], [8, -5], [17, 3], [17, 8], [-9, 8]], X.black); P([[-7, -3], [6, -3], [14, 4], [-7, 5]], X.skin); B(-12, 10, 19, 10, 6, X.black); B(-11, 10, 18, 10, 3, X.brown); B(-5, 12, -5, 18, 5, X.brown); B(10, 12, 10, 18, 5, X.brown); B(-2, -4, 8, 3, 3, X.red); })); contact(0.28, 0, 14, 16); if (u > 0.28 && u < 0.52) for (const d of [-1, 1]) Z(0, 24, d * 60 * so(0.28, 0.4), 22, 10, 5 + d, 1, X.gold); thrown(0.29, 12, -PI / 2, 3, 62, rock, { y: 18, fall: 80 }); },
  },
  wolf: {
    back: () => { const g = so(0.04, 0.3), q = s(0.34, 0.6); if (q < 1) for (const d of [-1, 0, 1]) swath((k) => [-106 + 80 * k, -8 + d * 14], (d ? 7 : 16) * (1 - q), q, g, X.ice, WHITE, C[1], 12); },
    front: () => { const f = si(0.04, 0.28); F(1 - s(0.48, 0.68), () => wolfHead(-84 + 62 * f, -8, 1.2, 1 - s(0.24, 0.3))); contact(0.29, 2, -6, 13); if (u > 0.29) F(1 - s(0.44, 0.6), () => { for (let i = 0; i < 4; i++) { spike(-4 + i * 6, -26, PI / 2, 14, 4); spike(-4 + i * 6, 14, -PI / 2, 14, 4); } }); thrown(0.3, 12, 0, 3.4, 58, (x, y, i) => flake(x, y, 5, i), { y: -8 }); },
  },
};
export const oniPrincessStrike = dances("oni_princess", "Yamato", yamatoDances, "stomp", 8321);
export const oniPrincessFinish = move("oni_princess finish", {
  is: "Gậy gai giương cao tụ sấm rồi quét một đường sấm sét ngang trời", d: 0.85,
  back: () => { const g = so(0.3, 0.44); F(1 - s(0.6, 0.86), () => { if (g > 0) burst(0, -8, 22, 30 + 56 * g, 12, C[2], X.gold); }); if (u < 0.6) swath((k) => { const an = -2.8 + k * 3.5; return [-30 + cos(an) * 78, -4 + sin(an) * 62]; }, 34 * (1 - s(0.34, 0.6)), s(0.36, 0.6), so(0.2, 0.34), C[2], WHITE, C[1], 22); roll(0.34, 0, 9, 88, C[1], C[2]); },
  front: () => { const g = so(0, 0.14), f = si(0.2, 0.32), an = -2.6 + f * 3.2; F(1 - s(0.52, 0.72), () => club(-40 + cos(an) * 16, -14 + sin(an) * 16, an, 1.9 * g)); if (u < 0.22) sparks(-58, -52, 24 * g, 5, 11); contact(0.32, 0, -10, 19); if (u > 0.32 && u < 0.66) { const q = s(0.32, 0.66); F(1 - q * q, () => sparks(0, -8, 22 + 56 * so(0.32, 0.46), 8, 7)); ringFx(0.32, 0, -8, 62, WHITE, 5); } thrown(0.33, 16, -PI / 2, TAU, 76, rock, { y: -4 }); scar(0.33, -52, 52, 4); },
}, 8322);

// ---- cyborg_eighteen: cool ki and a disc with an edge
const ki = (x, y, r) => { if (r < 1) return; D(x, y, r + 3, C[1]); D(x, y, r, C[2]); D(x - r * 0.16, y - r * 0.18, r * 0.66, C[3]); D(x - r * 0.26, y - r * 0.3, r * 0.34, WHITE); };
const disc = (x, y, r, k) => { E(x, y, r + 3, r * 0.28 + 3, C[1]); E(x, y, r, r * 0.28, C[3]); E(x, y, r * 0.55, r * 0.14, WHITE); for (let i = 0; i < 10; i++) { const an = k + i * TAU / 10; P([[x + cos(an - 0.2) * r, y + sin(an - 0.2) * r * 0.28], [x + cos(an) * (r + 7), y + sin(an) * (r * 0.28 + 3)], [x + cos(an + 0.2) * r, y + sin(an + 0.2) * r * 0.28]], WHITE); } };
const boot = (x, y, rot, k) => W(x, y, k, rot, () => { B(-28, 0, -4, 0, 12, X.black); B(-28, 0, -4, 0, 8, X.blue); P([[-6, -8], [8, -8], [10, 0], [20, 4], [20, 10], [-6, 10]], X.black); P([[-4, -6], [6, -6], [8, 2], [17, 5], [17, 8], [-4, 8]], X.brown); L(-3, -4, 5, -4, X.straw); });
const androidDances = {
  palm: {
    back: () => { const g = so(0.24, 0.34), q = s(0.42, 0.66); if (g > 0 && q < 1) swath((k) => [-72 + 96 * k, -8], 26 * (1 - q), q * 0.6, g, C[2], WHITE, C[1], 14); },
    front: () => { const g = so(0, 0.22); F(1 - s(0.5, 0.68), () => { W(-78, -8, 1.3, 0, () => { P([[-18, -5], [-2, -7], [2, -14], [7, -13], [6, -5], [10, 0], [6, 9], [-18, 7]], X.black); P([[-16, -3], [-1, -5], [3, -11], [5, -11], [4, -4], [8, 0], [5, 7], [-16, 5]], X.skin); }); }); if (u < 0.3) ki(-60 + 60 * si(0.18, 0.28), -8, 11 * g); contact(0.28, 0, -8, 15); ringFx(0.28, 0, -8, 36, C[3]); thrown(0.29, 10, 0, TAU, 50, (x, y, i) => ki(x, y, 3), { y: -8, fall: 0 }); },
  },
  kick: {
    back: () => { const g = so(0.08, 0.28), q = s(0.32, 0.6); if (q < 1) swath((k) => { const an = 2.5 + k * 2.8; return [-14 + cos(an) * 52, -6 + sin(an) * 40]; }, 18 * (1 - q), q, g, C[2], C[3], C[1], 16); },
    front: () => { const f = so(0.06, 0.3), an = 2.5 + f * 2.8; F(1 - s(0.46, 0.66), () => boot(-14 + cos(an) * 40, -6 + sin(an) * 30, an + PI / 2, 1.3)); contact(0.27, 2, -10, 14); ringFx(0.27, 2, -10, 42, WHITE, 4); thrown(0.28, 9, -0.3, 2, 62, (x, y, i) => B(x, y, x - 9, y + 2, 2.6, i % 2 ? WHITE : C[3]), { y: -10, fall: 12 }); },
  },
  jabs: {
    back: () => { for (let i = 0; i < 4; i++) { const t = 0.14 + i * 0.07, g = s(t, t + 0.2); if (g > 0 && g < 1) O([-6, 7, -2, 4][i], [-16, -2, 10, -8][i], 6 + 20 * g, 2.6 * (1 - g) + 0.6, C[3], 1 - g); } },
    front: () => { for (let i = 0; i < 5; i++) { const t = 0.02 + i * 0.06, f = si(t, t + 0.09); if (f > 0 && u < t + 0.15) { const y = [-20, 6, -6, 14, -14][i]; for (let j = 0; j < 3; j++) L(-86 + 60 * f, y - 5 + j * 5, -66 + 60 * f, y - 5 + j * 5, C[3]); fistT(-52 + 38 * f, y, 0.95, 0, X.black); if (u > t + 0.09) glint(2, y, 10, WHITE); } } contact(0.36, 0, -6, 13); },
  },
  tuck: {
    back: () => { const g = so(0.04, 0.3), q = s(0.34, 0.6); if (q < 1) swath((k) => [-90 + 100 * k, -20 + 12 * k], 9 * (1 - q), q, g, C[2], WHITE, C[1], 12); },
    front: () => { const f = so(0.04, 0.3), o = so(0.3, 0.62); F(1 - s(0.56, 0.74), () => disc(-86 + 86 * f + 74 * o, -20 + 12 * f - 30 * o, 25, u * 40)); contact(0.28, 0, -8, 12); if (u > 0.3) F(1 - s(0.46, 0.66), () => swath((k) => [-30 + 60 * k, 2 - 18 * k], 7, 0, so(0.3, 0.36), C[3], WHITE, C[2], 8)); thrown(0.31, 9, 0, 3, 46, (x, y, i) => glint(x, y, 5, WHITE), { y: -8 }); },
  },
};
export const cyborgEighteenStrike = dances("cyborg_eighteen", "Android 18", androidDances, "kick", 8341);
const android = firstStar("cyborg_eighteen", { by: "Android 18" }, {
  seeds: 8350,
  tell: () => { const g = so(0, 0.6); F(up(0, 0.1, 0.86, 1), () => { ki(-78, -20, 18 * g); disc(0, -84, 34 * g, u * 26); for (let i = 0; i < 12; i++) { const an = i * TAU / 12 + h(i), r = 52 * (1 - so(h(i + 4) * 0.5, 0.9)) + 6; L(...at(-78, -20, an, r), ...at(-78, -20, an, r + 12), i % 2 ? C[2] : C[3]); } E(0, 26, 62 * g, 8 * g, C[1]); }); },
  ult: {
    is: "Cơn mưa đạn khí dội từ hai bên, đĩa cắt khổng lồ lướt ngang, rồi vụ nổ vòm năng lượng phủ cả sân", d: 1.2,
    back: () => { hush(up(0, 0.06, 0.66, 0.9), 96); const g = so(0.34, 0.54); if (g > 0) F(1 - s(0.74, 0.96), () => { D(0, -4, 72 * g, C[1], 0.85); D(0, -4, 60 * g, C[2], 0.85); O(0, -4, 72 * g, 5, WHITE); burst(0, -4, 64 * g, 118 * g, 14, C[3], C[2]); }); for (let i = 0; i < 2; i++) ringFx(0.42 + i * 0.1, 0, -6, 104, i ? C[3] : WHITE, 6); roll(0.36, 0, 14, 112, C[1], C[2]); },
    front: () => { for (let i = 0; i < 12; i++) { const t = 0.02 + i * 0.022, f = si(t, t + 0.14), d = i % 2 ? 1 : -1; const x0 = d * 112, y0 = -90 + (i % 5) * 22, x = x0 * (1 - f) + d * 8 * f, y = y0 * (1 - f) + (-30 + (i % 4) * 14) * f; if (f > 0 && f < 1) { swath((k) => [x0 + (x - x0) * (0.6 + 0.4 * k), y0 + (y - y0) * (0.6 + 0.4 * k)], 7, 0, 1, C[2], C[3], C[1], 5); ki(x, y, 8); } else if (f >= 1) ringFx(t + 0.14, d * 10, -30 + (i % 4) * 14, 18, C[3], 3, 0.16); } const f = s(0.24, 0.52); if (f > 0 && f < 1) disc(-112 + 224 * f, -14 + 6 * sin(f * 9), 46, u * 60); contact(0.38, 0, -12, 24); thrown(0.4, 22, -PI / 2, TAU, 104, (x, y, i) => ki(x, y, 3 + (i % 3)), { y: -8, fall: 40 }); scar(0.42, -72, 72, 5); },
  },
});
export const cyborgEighteenStar1 = android.star1;

// ---- blossom_medic: green chakra in a fist and petals off the impact
const chakra = (x, y, r) => { if (r < 2) return; D(x, y, r, X.green, 0.7); D(x, y, r * 0.68, X.leaf); for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + u * 14; petal(...at(x, y, an, r * 0.6), an, r * 0.9, r * 0.24, X.leaf, X.green); } D(x, y, r * 0.3, WHITE); };
const petals = (t0, n, y, v = 62) => thrown(t0, n, -PI / 2, TAU, v, (x, Y, i, q) => petal(x, Y, i * 2 + q * 7, 11, 4.4, i % 2 ? X.pink : C[3], C[2]), { y, fall: 46 });
const splitFloor = (t0, n, len) => { const g = so(t0, t0 + 0.14); if (g <= 0) return; F(1 - s(0.76, 1), () => { for (let i = 0; i < n; i++) { let x = 0, y = 25; const d = i % 2 ? 1 : -1; for (let j = 1; j <= 4; j++) { const nx = d * (len / 4) * j * g * (0.5 + 0.6 * h(i)), ny = 25 + (h(i * 7 + j) - 0.5) * 12 * g; B(x, y, nx, ny, 5.4 - j, X.black); L(x, y, nx, ny, C[3]); x = nx; y = ny; } } }); };
const sakuraDances = {
  jabs: {
    back: () => { petals(0.3, 10, -6, 56); },
    front: () => { for (let i = 0; i < 3; i++) { const t = 0.02 + i * 0.08, f = si(t, t + 0.11); if (f > 0 && u < t + 0.19) { const y = [-20, 8, -6][i]; chakra(-44 + 44 * f, y, 13); fistT(-58 + 44 * f, y, 1.15, 0, X.red); if (u > t + 0.11) star(2, y, 14, i, WHITE, 6); } } contact(0.3, 0, -6, 14); },
  },
  chalk: {
    back: () => { const g = so(0.28, 0.44); if (g > 0) F(1 - s(0.56, 0.84), () => { for (let i = 0; i < 7; i++) { const x = (i - 3) * 16; P([[x - 8, 27], [x + 2, 27 - (44 - abs(i - 3) * 9) * g], [x + 9, 27]], i % 2 ? X.iron : X.steel); } }); roll(0.3, 0, 7, 72, C[1], C[2]); },
    front: () => { const f = s(0.02, 0.28); F(1 - s(0.6, 0.82), () => { for (let i = 0; i < 9; i++) if (i / 9 < f) B(-88 + i * 11, 25, -82 + i * 11, 25, 4, WHITE); if (f < 1) { W(-88 + 88 * f, 17, 1.2, 0.7, () => { P([[-4, -14], [4, -14], [4, 6], [-4, 6]], X.black); P([[-2.4, -12], [2.4, -12], [2.4, 4], [-2.4, 4]], X.bone); }); } }); contact(0.3, 0, 14, 14); splitFloor(0.3, 6, 56); thrown(0.31, 11, -PI / 2, 2.6, 64, rock, { y: 18, fall: 80 }); },
  },
  gloves: {
    back: () => { const g = so(0.26, 0.4), q = s(0.48, 0.76); if (g > 0 && q < 1) F(1 - q, () => burst(0, -8, 18, 22 + 36 * g, 10, X.green, X.leaf)); },
    front: () => { const f = si(0.14, 0.28); F(1 - s(0.5, 0.7), () => { const x = -70 + 56 * f; chakra(x + 8, -8, 12 * so(0.02, 0.16) + 8 * f); W(x, -8, 1.45, 0, () => { P([[-16, -9], [2, -11], [12, -6], [13, 7], [3, 11], [-16, 10]], X.black); P([[-14, -7], [1, -9], [10, -4], [10, 5], [2, 9], [-14, 8]], X.brown); for (let i = 0; i < 3; i++) L(7, -4 + i * 4, 12, -4 + i * 4, X.black); B(-14, -8, -14, 9, 4, X.red); }); }); contact(0.28, 0, -8, 14); ringFx(0.28, 0, -8, 40, X.leaf, 4); petals(0.29, 10, -8); },
  },
  roof: {
    back: () => { const g = so(0.3, 0.44); if (g > 0) F(1 - s(0.58, 0.86), () => { for (let i = 0; i < 8; i++) { const d = i % 2 ? 1 : -1, x = d * (16 + 8 * i) * g; P([[x - 9, 28], [x + d * 6, 28 - (46 - i * 4) * g], [x + 9, 28]], i % 3 ? X.iron : X.steel); } }); roll(0.32, 0, 8, 80, C[1], C[2]); },
    front: () => { const f = si(0.04, 0.3); F(1 - s(0.46, 0.64), () => { chakra(-44 + 44 * f, -74 + 70 * f, 17); fistT(-56 + 44 * f, -88 + 70 * f, 1.5, 0.95, X.red); }); if (f > 0 && u < 0.5) swath((k) => [-70 + 66 * k * f, -102 + 92 * k * f], 16 * (1 - s(0.34, 0.5)), 0, 1, X.leaf, WHITE, X.green, 10); contact(0.3, 0, -6, 17); splitFloor(0.3, 8, 70); thrown(0.31, 12, -PI / 2, 3, 74, rock, { y: 18, fall: 90 }); },
  },
};
export const blossomMedicStrike = dances("blossom_medic", "Sakura", sakuraDances, "jabs", 8361);
export const blossomMedicFinish = move("blossom_medic finish", {
  is: "Chakra xanh dồn vào nắm đấm, một cú đấm nổ tung cả sàn lẫn hoa anh đào", d: 0.85,
  back: () => { const g = so(0.32, 0.46); F(1 - s(0.64, 0.9), () => { if (g > 0) { for (let i = 0; i < 10; i++) petal(...at(0, -10, i * TAU / 10, 22 * g), i * TAU / 10, 56 * g, 16, i % 2 ? X.pink : C[3], C[1]); for (let i = 0; i < 8; i++) { const d = i % 2 ? 1 : -1, x = d * (22 + 9 * i) * g; P([[x - 10, 29], [x + d * 8, 29 - (58 - i * 5) * g], [x + 10, 29]], i % 3 ? X.iron : X.steel); } } }); },
  front: () => { const g = so(0, 0.2), f = si(0.2, 0.32), b = so(0.36, 0.6); F(1 - s(0.52, 0.72), () => { const x = -74 - 8 * g * (1 - f) + 56 * f - 24 * b; chakra(x + 14, -10, 10 + 14 * g); fistT(x, -10, 2, 0, X.red); }); if (u < 0.54) for (let i = 0; i < 6; i++) B(-126 + 70 * f, -34 + i * 9, -84 + 62 * f, -34 + i * 9, 3, i % 2 ? X.leaf : C[3], f * (1 - s(0.34, 0.54))); contact(0.32, 0, -10, 19); ringFx(0.32, 0, -10, 66, WHITE, 5); splitFloor(0.32, 9, 82); petals(0.34, 16, -10, 88); thrown(0.33, 14, -PI / 2, 3, 80, rock, { y: 18, fall: 90 }); },
}, 8362);

// ---- giant_maiden: stone that does what a very big big-sister says
const stoneHand = (x, y, k, d) => W(x, y, k, 0, () => { P([[-20, -12], [2, -16], [8, -8], [8, 10], [0, 16], [-20, 12]], X.black); P([[-18, -10], [1, -13], [5, -7], [5, 8], [-1, 13], [-18, 10]], X.brown); for (let i = 0; i < 4; i++) { B(4, -11 + i * 7, 17, -12 + i * 7.6, 8, X.black); B(4, -11 + i * 7, 16, -12 + i * 7.6, 5, X.straw); } L(-15, -6, -2, -9, X.straw); L(-12, 2, -4, 8, X.black); L(-4, -2, 2, 3, X.black); }, 1, d < 0);
const boulderB = (x, y, r, turn) => { const pts = (rr) => Array.from({ length: 8 }, (_, i) => at(x, y, turn + i * TAU / 8, rr * (0.82 + 0.26 * h(i + 3)))); P(pts(r + 3), X.black); P(pts(r), X.brown); P([at(x, y, turn + PI, r * 0.7), at(x, y, turn + PI * 1.4, r * 0.8), at(x, y, turn + PI * 1.7, r * 0.6), [x, y]], X.straw); L(x, y, ...at(x, y, turn + 0.6, r * 0.7), X.black); };
const pillars = (g, n, H) => { for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 17, hh = (H - abs(i - (n - 1) / 2) * 9 + 14 * h(i)) * g; P([[x - 10, 29], [x - 6, 29 - hh], [x + 2, 24 - hh], [x + 8, 30 - hh], [x + 10, 29]], X.black); P([[x - 7, 29], [x - 4, 31 - hh], [x + 2, 28 - hh], [x + 5, 32 - hh], [x + 7, 29]], i % 2 ? X.brown : X.iron); L(x - 3, 29, x - 2, 36 - hh, X.straw); } };
const dianeDances = {
  rocks: {
    back: () => { const q = s(0.32, 0.64); if (q > 0 && q < 1) for (let i = 0; i < 3; i++) puff((i - 1) * 24 * (0.5 + q), -4 - 16 * q, 9 + 10 * q, C[1], C[2]); roll(0.3, 1, 6, 66, X.brown, X.straw); },
    front: () => { for (let i = 0; i < 3; i++) { const t = 0.02 + i * 0.07, f = si(t, t + 0.14); if (f > 0 && f < 1) { const y = [-30, 10, -10][i]; for (let j = 0; j < 3; j++) L(-100 + 80 * f, y - 6 + j * 6, -80 + 80 * f, y - 6 + j * 6, C[3]); boulderB(-84 + 82 * f, y * (1 - f * 0.5), 12, u * 14 + i); } else if (f >= 1) ringFx(t + 0.14, 0, [-15, 5, -5][i], 26, X.straw, 3, 0.2); } contact(0.3, 0, -6, 15); thrown(0.3, 14, 0, TAU, 66, rock, { y: -6 }); },
  },
  hammer: {
    back: () => { const q = s(0.34, 0.66); if (q > 0 && q < 1) F(1 - q, () => burst(0, -8, 20, 24 + 40 * q, 10, X.straw, C[2])); },
    front: () => { const f = si(0.06, 0.28); F(1 - s(0.48, 0.66), () => { for (const d of [-1, 1]) stoneHand(d * (62 - 44 * f), -60 + 46 * f, 1.3, -d); }); contact(0.28, 0, -14, 16); thrown(0.29, 12, -PI / 2, TAU, 60, rock, { y: -12, fall: 70 }); },
  },
  clay: {
    back: () => { const g = so(0.12, 0.3); F(1 - s(0.6, 0.86), () => pillars(g, 5, 74)); roll(0.24, 0, 8, 80, X.brown, X.straw); },
    front: () => { const g = so(0.16, 0.3); F(1 - s(0.56, 0.8), () => { for (const d of [-1, 1]) P([[d * 24, 29], [d * 34, 29 - 30 * g], [d * 46, 29]], X.brown); }); contact(0.28, 0, 12, 15); thrown(0.3, 12, -PI / 2, 2.4, 80, rock, { y: 4, fall: 90 }); },
  },
  sit: {
    back: () => { const g = so(0.3, 0.44); if (g > 0) F(1 - s(0.58, 0.86), () => { for (const d of [-1, 1]) for (let i = 0; i < 3; i++) P([[d * (24 + i * 15), 28], [d * (36 + i * 22) * g, 28 - (38 - i * 9) * g], [d * (42 + i * 16), 28]], i % 2 ? X.iron : X.brown); }); roll(0.3, 0, 10, 92, X.brown, X.straw); },
    front: () => { const f = si(0.04, 0.28); F(1 - s(0.48, 0.66), () => boulderB(0, -86 + 54 * f, 26, 0.4)); if (f > 0 && f < 1) for (let i = 0; i < 4; i++) L(-24 + i * 16, -104, -24 + i * 16, -92 + 40 * f, C[3]); contact(0.29, 0, -12, 18); thrown(0.3, 16, -PI / 2, 4, 70, (x, y, i) => rock(x, y, i, 1.2), { y: -24, fall: 96 }); scar(0.3, -52, 52, 4); },
  },
};
export const giantMaidenStrike = dances("giant_maiden", "Diane", dianeDances, "clay", 8381);
export const giantMaidenFinish = move("giant_maiden finish", {
  is: "Hai bàn tay đá khổng lồ mọc hai bên rồi khép lại, cột đất dựng lên sau lưng", d: 0.85,
  back: () => { const g = so(0.04, 0.3); F(1 - s(0.66, 0.92), () => { pillars(g, 9, 88); if (u > 0.34) burst(0, -8, 30, 34 + 60 * so(0.34, 0.48), 12, X.straw, C[2]); }); roll(0.36, 0, 10, 96, X.brown, X.straw); },
  front: () => { const g = so(0, 0.18), f = si(0.2, 0.34), b = so(0.42, 0.66); F(1 - s(0.6, 0.82), () => { for (const d of [-1, 1]) stoneHand(d * (100 - 50 * f + 22 * b), -10, 2.2 * g, -d); }); contact(0.34, 0, -10, 20); ringFx(0.34, 0, -10, 70, WHITE, 5); thrown(0.35, 18, -PI / 2, TAU, 88, (x, y, i) => rock(x, y, i, 1.3), { y: -10, fall: 90 }); scar(0.35, -56, 56, 4); },
}, 8382);
