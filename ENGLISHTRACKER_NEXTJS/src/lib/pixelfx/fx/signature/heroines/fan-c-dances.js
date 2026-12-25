// Nami (storm_navigator), Hancock (stone_empress) and the Raiden Shogun (electro_archon).
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, R, S as P, petal, heart, glint, W, F, Z, puff, body, firstStar, dances, sin, cos, PI, abs, min, max, TAU, clamp, WHITE } from "../heroes/_kit.js";
import { HIT, contact, hush, thrown, roll, scar, curve, swath } from "../heroes/_blow.js";

const drops = (t0, n, y, v = 56) => thrown(t0, n, -PI / 2, 4.4, v, (x, Y, i) => { D(x, Y, 3, X.blue); D(x - 0.8, Y - 0.8, 1.6, X.ice); }, { fall: 66, y });

// ---- storm_navigator
/** A thundercloud, lit from inside by g. */
const cloud = (x, y, k, lit = 0) => { if (k < 0.1) return; const V = [[-30, 4, 14], [-14, -6, 18], [8, -9, 20], [28, 0, 15], [2, 6, 17]]; for (const [dx, dy, r] of V) D(x + dx * k, y + dy * k, r * k + 2, X.black); for (const [dx, dy, r] of V) D(x + dx * k, y + dy * k, r * k, X.iron); for (const [dx, dy, r] of V.slice(0, 4)) D(x + (dx - 3) * k, y + (dy - 4) * k, r * k * 0.6, lit > 0.5 ? X.bone : X.steel); };
/** One joint of her staff, lying along +x from the origin. */
const stick = (x, y, an, len) => W(x, y, 1, an, () => { B(0, 0, len, 0, 8, X.black); B(1, 0, len - 1, 0, 4.6, X.blue); L(3, -1, len - 3, -1, X.ice); for (const k of [0, len]) { D(k, 0, 5, X.black); D(k, 0, 3.4, X.gold); } });
const flash = (A, Q, seed, w = 1) => { Z(...A, ...Q, 11, seed, w, X.gold); };

const namiDances = {
  // Weather Staff: three joints click into one and the top one knocks.
  staff: {
    back: () => { const g = so(0.28, 0.44); if (g > 0) F(1 - s(0.6, 0.86), () => { for (let i = 0; i < 6; i++) { const [x, y] = at(0, -16, (i * TAU) / 6 + u * 3, 20 + 28 * g); O(x, y, 4 + 3 * (i % 2), 1.6, i % 2 ? X.ice : C[2]); glint(x - 1, y - 2, 2, WHITE); } }); },
    front: () => { const j = so(0, 0.14), f = si(0.1, 0.28), an = -2.3 + 2.55 * f, H = [-58, 10]; F(1 - s(0.6, 0.8), () => { let q = H; for (let i = 0; i < 3; i++) { const a = an + (i - 1) * 1.6 * (1 - j); stick(q[0], q[1], a, 25); q = at(q[0], q[1], a, 25 + 5 * (1 - j)); } D(...at(q[0], q[1], an, 4), 6, X.black); D(...at(q[0], q[1], an, 4), 4.4, X.orange); }); if (f > 0.1 && f < 1) swath((k) => { const a = -2.3 + 2.55 * k; return [-58 + 75 * cos(a), 10 + 75 * sin(a)]; }, 13, max(0, f - 0.45), f, X.ice, WHITE, X.blue, 10); contact(0.28, 6, -6, 15); drops(0.29, 10, -6); },
  },
  // Barometer Drops: the dial falls, the needle swings to storm, the storm agrees.
  baro: {
    back: () => { const g = so(0.16, 0.36); F(1 - s(0.66, 0.9), () => cloud(0, -66, g, up(0.38, 0.4, 0.5, 0.54))); if (u > 0.4 && u < 0.62) for (const d of [-1, 1]) flash([d * 20, -56], [d * 46, 24], d + 3, 1 - s(0.5, 0.62)); roll(0.42, 0, 6, 70, C[1], X.ice); },
    front: () => { const f = si(0, 0.24), b = s(0.24, 0.5), y = -86 + 60 * f - 26 * sin(PI * b); F(1 - s(0.36, 0.5), () => W(30 * b, y, 1, b * 2.4, () => { D(0, 0, 18, X.black); D(0, 0, 15.6, X.gold); D(0, 0, 12, X.bone); for (let i = 0; i < 7; i++) L(...at(0, 0, PI + (i * PI) / 6, 8), ...at(0, 0, PI + (i * PI) / 6, 11), X.black); const an = -2.7 + 2.3 * so(0.1, 0.24); B(0, 0, ...at(0, 0, an, 11), 2.4, X.red); D(0, 0, 2.6, X.black); })); contact(0.24, 0, -26, 10); if (u > 0.4 && u < 0.6) flash([0, -56], [0, 6], 1); contact(0.4, 0, -8, 15); drops(0.42, 12, -4); },
  },
};
export const stormNavigatorStrike = dances("storm_navigator", "Nami", namiDances, "baro", 6441);

const nami = firstStar("storm_navigator", { by: "Nami" }, {
  seeds: 6450,
  tell: () => { // warm bubbles rise, cold ones follow, and the sky starts to fold
    const k = up(0, 0.1, 0.86, 1); F(k, () => { for (let i = 0; i < 9; i++) { const f = s(i * 0.05, 0.5 + i * 0.05), x = (i - 4) * 14 + 7 * sin(f * 8 + i), y = 22 - 84 * f; if (f > 0 && f < 1) { O(x, y, 4 + (i % 3) * 1.6, 1.8, i % 2 ? X.ice : X.orange); D(x - 1.6, y - 1.6, 1.4, WHITE); } } cloud(0, -64, so(0.4, 0.9) * 1.1, up(0.86, 0.9, 0.96, 1)); });
  },
  ult: {
    is: "Mây đen đè xuống, màn mưa dội nghiêng, một cột sét lớn đánh thẳng đỉnh đầu rồi nước loang thành vũng", d: 1.2,
    back: () => { hush(up(0, 0.08, 0.6, 0.86)); F(1 - s(0.74, 0.94), () => { cloud(-40, -66, 1); cloud(42, -70, 1.1); cloud(0, -72, 1.35, up(HIT - 0.03, HIT, 0.3, 0.36)); for (let i = 0; i < 18; i++) { const g = (u * 3.4 + h(i)) % 1, x = -74 + ((i * 29) % 150) - 14 * g, y = -56 + 80 * g; L(x, y, x - 3, y + 11, i % 2 ? X.blue : X.ice, 0.9); } }); const g = so(0.34, 0.6); if (g > 0) F(1 - s(0.82, 0.98), () => { E(0, 25, 68 * g, 6, X.blue); E(0, 24.4, 52 * g, 3.4, X.ice); for (let i = 0; i < 3; i++) { const r = ((u * 2.4 + i / 3) % 1); E((i - 1) * 34, 24, 16 * r, 3 * r, WHITE, 1 - r); } }); },
    front: () => { if (u > HIT - 0.04 && u < 0.34) { B(0, -62, 0, 6, 16 * (1 - s(HIT + 0.04, 0.34)), X.gold, 0.6); flash([0, -64], [0, 14], 2); flash([-8, -60], [-30, 22], 5, 0.8); flash([8, -60], [32, 20], 9, 0.8); } contact(HIT, 0, -10, 18); thrown(HIT, 14, -PI / 2, TAU, 74, (x, y, i, q) => B(x, y, x + 8 * cos(i * 2.1) * (1 - q), y + 8 * sin(i * 2.1) * (1 - q), 2.2, i % 2 ? X.gold : X.ice), { fall: 30, y: -10 }); drops(HIT + 0.02, 14, 6, 70); roll(HIT, 0, 8, 82, C[1], X.ice); if (u > 0.5 && u < 0.6) { flash([-34, -58], [-16, 20], 11); contact(0.5, -14, 6, 8); } if (u > 0.62 && u < 0.72) { flash([36, -60], [18, 18], 13); contact(0.62, 16, 4, 8); } scar(HIT, -30, 30, 3); },
  },
  fin: {
    is: "Xoáy mây cuộn sau lưng, sét đánh gãy khúc từ trên xuống, cờ báo bão bật lên", d: 0.8,
    back: () => { const g = so(0, 0.26); F(1 - s(0.66, 0.9), () => { for (let i = 0; i < 4; i++) body((k) => { const an = k * 4.4 + i * (TAU / 4) + u * 7, r = (12 + 54 * k) * g; return [cos(an) * r, -36 + sin(an) * r * 0.6]; }, 11, 0, 1, 12); }); const f = so(0.3, 0.46); if (f > 0) F(1 - s(0.76, 0.94), () => { for (const d of [-1, 1]) { B(d * 46, 27, d * 46, 27 - 56 * f, 4, X.brown); P([[d * 46, 27 - 56 * f], [d * (46 + 26 * f), 36 - 56 * f + 3 * sin(u * 30)], [d * 46, 45 - 56 * f]], X.red); R(d > 0 ? 50 : -58, 33 - 56 * f, 8, 6, X.black); } }); },
    front: () => { F(1 - s(0.4, 0.56), () => cloud(0, -68, so(0.02, 0.22), up(0.24, 0.26, 0.4, 0.5))); if (u > 0.22 && u < 0.5) { flash([0, -56], [-14, -28], 1); flash([-14, -28], [10, -16], 2); flash([10, -16], [0, 18], 3); } contact(0.26, 0, -8, 17); drops(0.28, 14, -2, 68); thrown(0.28, 10, -PI / 2, TAU, 66, (x, y, i) => glint(x, y, 4, i % 2 ? X.gold : WHITE), { fall: 24, y: -10 }); roll(0.28, 0, 8, 76, C[1], X.ice); scar(0.3, -34, 34, 3); },
  },
});
export const stormNavigatorStar1 = nami.star1;
export const stormNavigatorFinish = nami.finish;

// ---- stone_empress
const PINK = X.pink;
const lovely = (x, y, r) => { if (r < 1.6) return; heart(x, y, r + 2.4, X.wine); heart(x, y, r, PINK); heart(x - r * 0.12, y - r * 0.12, r * 0.55, C[2]); D(x - r * 0.45, y - r * 0.4, r * 0.14, WHITE); };
/** Stone that has crept up the target from the floor to height H: two flanks and cracks, the middle left to be seen. */
const stone = (H, z) => { if (H < 4) return; F(1 - z, () => { for (const d of [-1, 1]) { P([[d * 4, 27], [d * 28, 27], [d * 23, 27 - H * 0.5], [d * 17, 27 - H], [d * 8, 27 - H * 0.72], [d * 11, 27 - H * 0.36]], X.black); P([[d * 7, 26], [d * 25, 26], [d * 21, 27 - H * 0.5], [d * 16, 30 - H], [d * 10, 27 - H * 0.68], [d * 14, 27 - H * 0.36]], d < 0 ? X.steel : X.iron); L(d * 18, 24, d * 14, 27 - H * 0.6, X.bone); L(d * 14, 27 - H * 0.6, d * 21, 27 - H * 0.45, X.black); } }); };
const pebbles = (t0, n, y) => thrown(t0, n, -PI / 2, 3.4, 62, (x, Y, i, q) => P([at(x, Y, i + q * 8, 6), at(x, Y, i + q * 8 + 2, 5), at(x, Y, i + q * 8 + 4, 5)], i % 2 ? X.steel : X.iron), { fall: 68, y });
const hearts = (t0, n, y, v = 58) => thrown(t0, n, -PI / 2, TAU, v, (x, Y, i) => lovely(x, Y, 4 + (i % 3)), { fall: 20, y });
/** Her hand cocked like a pistol, barrel along +x. */
const hand = () => { P([[-30, -7], [-10, -8], [-9, 9], [-30, 10]], X.black); P([[-28, -4.6], [-11, -5.4], [-11, 6.6], [-28, 7.4]], X.wine); P([[-11, -9], [5, -9], [10, -3], [9, 8], [0, 12], [-11, 8]], X.black); P([[-9, -7], [4, -7], [8, -2], [7, 6], [0, 9], [-9, 6]], X.skin); B(4, -5, 23, -5, 7, X.black); B(4, -5, 22, -5, 4, X.skin); B(-4, -7, 0, -18, 6.4, X.black); B(-4, -7, 0, -17, 3.4, X.skin); D(20, -6, 1.4, X.red); };

const empressDances = {
  // Kiss Pistol: a blown heart, fired. Where it goes in, stone comes out.
  pistol: {
    back: () => { stone(56 * so(0.3, 0.5), s(0.66, 0.88)); roll(0.34, 0, 6, 66, X.iron, X.steel); },
    front: () => { F(1 - s(0.4, 0.56), () => W(-70 - 5 * up(0.1, 0.13, 0.16, 0.24), -10, 1, -0.3 * up(0.1, 0.13, 0.16, 0.24), hand)); const f = si(0.1, 0.27); if (f > 0 && f < 1) { for (let i = 1; i < 4; i++) lovely(-44 + 44 * f - i * 13, -15 + 3 * sin(i + u * 20), 6 - i); lovely(-44 + 44 * f, -15, 10); } else if (f === 0) lovely(-44, -16, 9 * so(0, 0.1)); contact(0.27, 0, -14, 13); const g = s(0.28, 0.52); if (g > 0 && g < 1) { O(0, -14, 8 + 34 * g, 3 * (1 - g) + 0.6, PINK, 1 - g); } hearts(0.29, 9, -14, 48); pebbles(0.5, 8, -20); },
  },
  // Perfumed Kick: a rising pink arc, and the petals smell of trouble.
  kick: {
    back: () => { const g = so(0.2, 0.46); if (g > 0) F(1 - s(0.6, 0.86), () => { for (let i = 0; i < 6; i++) puff((i - 2.5) * 17, 6 - 34 * g * (0.4 + 0.6 * h(i)) - 10 * s(0.5, 1), 6 + 8 * g, X.wine, PINK); }); },
    front: () => { const f = si(0.04, 0.3), q = s(0.34, 0.62); if (f > 0 && q < 1) { const V = (k) => { const an = 2.5 - 3.6 * k; return [-22 + 38 * cos(an), -6 + 40 * sin(an)]; }; swath(V, 17 * (1 - q * 0.7), q, f, PINK, WHITE, X.wine, 16); F(1 - q, () => { const [x, y] = V(f), [x0, y0] = V(max(0, f - 0.08)); W(x, y, 1, Math.atan2(y - y0, x - x0), () => { P([[-14, -5], [2, -6], [12, 1], [12, 5], [-14, 5]], X.black); P([[-12, -3], [1, -4], [9, 2], [-12, 2]], X.red); B(-9, 3, -11, 12, 3, X.black); B(10, 3, -12, 3, 2.6, X.gold); }); }); } contact(0.28, 2, -12, 14); thrown(0.29, 16, -PI / 3, 3, 64, (x, y, i, g) => petal(x, y, g * 8 + i, 10, 4, i % 2 ? PINK : X.red, X.wine), { fall: 48, y: -12, life: 0.66 }); pebbles(0.3, 8, 0); },
  },
};
export const stoneEmpressStrike = dances("stone_empress", "Hancock", empressDances, "kick", 6461);

/** A great serpent: its neck along f, the head opening by jaw. */
const serpent = (f, to, jaw) => { const [x, y] = body(f, 13, 0, to, 20), [x0, y0] = f(max(0, to - 0.06)); W(x, y, 1, Math.atan2(y - y0, x - x0), () => { const o = 4 + 12 * jaw; P([[-10, -12], [10, -11], [30, -o], [14, -o * 0.4], [-4, -2]], X.black); P([[-10, 12], [8, 10], [25, o], [12, o * 0.4], [-4, 2]], X.black); P([[-8, -9], [9, -8], [26, -o - 0.6], [13, -o * 0.55], [-4, -4]], X.bone); P([[-8, 9], [7, 7], [21, o], [11, o * 0.6], [-4, 4]], X.bone); for (const d of [-1, 1]) P([[18, d * o], [20, d * (o - 8)], [23, d * o]], WHITE); D(2, -7, 2.8, X.red); B(14, 0, 32, 0, 2, X.red); for (const d of [-1, 1]) B(32, 0, 38, d * 4, 1.6, X.red); }); };

const boa = firstStar("stone_empress", { by: "Hancock" }, {
  seeds: 6470,
  tell: () => { // two hands meet and make a heart over the field
    const g = so(0, 0.46), k = up(0, 0.12, 0.86, 1); F(k, () => { const d = 30 * (1 - g); W(-30 - d, -44, 1, 0.5, hand); W(30 + d, -44, 1, -0.5, hand, 1, true); lovely(0, -54, 15 * so(0.4, 0.62) * (1 + 0.15 * max(0, sin(u * 30)))); glint(-4, -60, 10 * up(0.6, 0.72, 0.82, 0.95), WHITE); });
  },
  ult: {
    is: "Một trái tim khổng lồ phóng chùm sáng hồng qua sân; chạm tới đâu đá bò lên tới đó, rồi lớp đá nứt vỡ", d: 1.2,
    back: () => { hush(up(0, 0.08, 0.55, 0.84)); const g = so(HIT, HIT + 0.14); if (g > 0) F(1 - s(0.62, 0.86), () => lovely(8, -26, 44 * g * (1 + 0.04 * sin(u * 30)))); stone(62 * so(HIT + 0.04, 0.42), s(0.66, 0.68)); },
    front: () => { const f = si(0, HIT), q = s(0.34, 0.56); if (f > 0 && q < 1) for (const [w, c] of [[24, X.wine], [17, PINK], [6, WHITE]]) B(-96 + 90 * q, -12, -96 + 96 * f, -12, w * (1 - q), c); F(1 - s(0.3, 0.42), () => { if (f < 1) lovely(-96 + 96 * f, -12, 14); for (let i = 0; i < 4; i++) { const k = (u * 4 + i / 4) % 1; if (-96 + 96 * f > -96 + 96 * k) lovely(-96 + 96 * k, -12 + 10 * sin(k * 9 + i), 5); } }); contact(HIT, 0, -12, 17); hearts(HIT + 0.02, 14, -14, 78); roll(HIT, 1, 8, 84, X.wine, PINK); if (u > 0.54 && u < 0.68) for (const d of [-1, 1]) { const V = [[d * 18, -30], [d * 12, -14], [d * 22, -2], [d * 14, 12], [d * 20, 24]]; for (let i = 0; i < 4; i++) if (so(0.54, 0.64) * 4 > i) B(...V[i], ...V[i + 1], 2.6, X.black); } contact(0.66, 0, 4, 11); pebbles(0.66, 18, -6); scar(HIT, -44, 40, 3); },
  },
  fin: {
    is: "Trái tim như ngai vàng dựng sau lưng, rắn lớn vươn qua đầu rồi mổ xuống bắt mục tiêu cúi đầu", d: 0.8,
    back: () => { const g = so(0, 0.26); F(1 - s(0.66, 0.9), () => { lovely(0, -40 + 20 * (1 - g), 40 * g); P([[-16, -74 * g], [-22, -94 * g], [-9, -84 * g], [0, -100 * g], [9, -84 * g], [22, -94 * g], [16, -74 * g]], X.gold); }); roll(0.3, 0, 8, 76, C[1], C[2]); },
    front: () => { const t = so(0, 0.2), f = si(0.14, 0.27), V = (k) => [-92 + 86 * k, 24 - 112 * sin(PI * k * 0.78) * (1 - 0.2 * f)]; F(1 - s(0.58, 0.8), () => serpent(V, max(0.08, 0.6 * t + 0.4 * f), 1 - s(0.25, 0.3))); contact(0.27, 0, -14, 16); hearts(0.29, 8, -12, 62); pebbles(0.29, 12, 10); const g = so(0.28, 0.36); if (g > 0) F(1 - s(0.74, 0.94), () => { for (let i = 0; i < 7; i++) { const an = (i * PI) / 6; B(0, 25, cos(an) * 46 * g, 24 + sin(an) * 8, 2.6, X.black); } }); },
  },
});
export const stoneEmpressStar1 = boa.star1;
export const stoneEmpressFinish = boa.finish;

// ---- electro_archon
const VIO = X.purple;
const volt = (x0, y0, x1, y1, seed, w = 1) => Z(x0, y0, x1, y1, 10, seed, w, VIO);
/** Three flames chasing each other: the mark on her drums. */
const tomoe = (x, y, r, rot) => { D(x, y, r + 3, X.black); D(x, y, r, X.wine); for (let i = 0; i < 3; i++) { const an = rot + (i * TAU) / 3, [cx, cy] = at(x, y, an, r * 0.48); D(cx, cy, r * 0.3, X.bone); B(cx, cy, ...at(x, y, an + 1.5, r * 0.78), r * 0.18, X.bone); } O(x, y, r + 1.4, 2, X.gold); };
/** Her polearm, blade tip at the origin pointing along +x. */
const naginata = () => { B(-34, 0, -100, 0, 7, X.black); B(-34, 0, -100, 0, 3.4, X.wine); for (const x of [-44, -52, -60]) L(x, -3, x - 4, 3, X.gold); B(-35, -8, -35, 8, 5, X.gold); P([[12, -7], [-6, -12], [-35, -6], [-35, 6], [-8, 6]], X.black); P([[7, -6], [-7, -9], [-33, -4], [-33, 3], [-9, 3]], C[2]); L(6, -5, -32, 1, WHITE); };
const bits = (t0, n, y, v = 74) => thrown(t0, n, -PI / 2, TAU, v, (x, Y, i, q) => B(x, Y, x + 9 * cos(i * 1.9) * (1 - q), Y + 9 * sin(i * 1.9) * (1 - q), 2.2, i % 2 ? VIO : C[3]), { fall: 22, y });

const archonDances = {
  // Naginata Reach: she does not step in. The blade does.
  naginata: {
    back: () => { const g = so(0.1, 0.3), q = s(0.32, 0.6); if (q < 1) swath((k) => [-104 + 132 * k, -12 + 3 * sin(k * 7)], 20 * (1 - q), q, g, VIO, C[3], X.black, 12); if (u > 0.3 && u < 0.56) for (const d of [-1, 1]) volt(10, -12, 46, -12 + d * 34, d + 4, 1 - s(0.44, 0.56)); },
    front: () => { const f = si(0, 0.26), b = so(0.34, 0.66), x = -40 + 54 * f - 44 * b; F(1 - s(0.58, 0.8), () => W(x, -12, 1, 0, naginata)); contact(0.27, 4, -12, 15); bits(0.28, 12, -12, 62); },
  },
  // Plain Of Thunder: the floor splits, and the lightning goes up.
  plain: {
    back: () => { for (let i = 0; i < 5; i++) { const t = 0.16 + [0.08, 0.02, 0.1, 0, 0.06][i], x = (i - 2) * 27, g = up(t, t + 0.05, t + 0.24, t + 0.36); if (g > 0) { B(x, 26, x, 26 - 70, 8 * g, VIO, 0.5); volt(x, 26, x + 6 * (i - 2), -52 - 14 * h(i), i + 1, g); } } },
    front: () => { const g = so(0, 0.2); F(1 - s(0.66, 0.9), () => { E(0, 25, 70 * g, 6, X.black, 0.7); for (let i = 0; i < 9; i++) { const an = (i * TAU) / 9, m = [cos(an) * 34 * g, 25 + sin(an) * 4], e = [cos(an + 0.3) * 72 * g, 25 + sin(an + 0.3) * 7]; B(0, 25, ...m, 3.4, VIO); B(...m, ...e, 2.2, VIO); L(0, 25, ...m, C[3]); } }); if (u > 0.24 && u < 0.46) { volt(0, 24, -6, -14, 8); volt(-6, -14, 4, -40, 9); } contact(0.26, 0, -6, 16); bits(0.28, 14, 6, 66); },
  },
};
export const electroArchonStrike = dances("electro_archon", "Raiden", archonDances, "plain", 6481);

const archon = firstStar("electro_archon", { by: "Raiden" }, {
  seeds: 6490,
  tell: () => { // one violet eye opens behind the sky, and her drums light one by one
    const o = so(0.12, 0.44), k = up(0, 0.1, 0.86, 1); F(k, () => { R(-112, -104, 224, 130, X.black, 0.35); P([[-52, -58], [-20, -58 - 20 * o], [20, -58 - 20 * o], [52, -58], [20, -58 + 20 * o], [-20, -58 + 20 * o]], X.wine); P([[-44, -58], [-18, -58 - 15 * o], [18, -58 - 15 * o], [44, -58], [18, -58 + 15 * o], [-18, -58 + 15 * o]], VIO); D(0, -58, 12 * o, X.black); B(0, -58 - 10 * o, 0, -58 + 10 * o, 4, C[3]); for (let i = 0; i < 4; i++) { const g = so(0.36 + i * 0.12, 0.48 + i * 0.12), x = [-76, -48, 48, 76][i]; if (g > 0) tomoe(x, -30 - (abs(x) < 60 ? 6 : 0), 11 * g, u * 8 + i); } });
  },
  ult: {
    is: "Vòng trống sấm quay sau lưng, một nhát chéo duy nhất xé trời; nửa nhịp sau sét dọc theo vết cắt nổ ra", d: 1.2,
    back: () => { hush(up(0, 0.08, 0.62, 0.86), 88); const g = so(0, HIT); F(1 - s(0.7, 0.92), () => { O(0, -20, 62 * g, 2.6, X.gold); for (let i = 0; i < 8; i++) tomoe(...at(0, -20, (i * TAU) / 8 + u * 2, 62 * g), 9 * g, u * 10 + i); }); const o = so(0.32, 0.46) * (1 - so(0.6, 0.86)); if (o > 0) { P([[-74, -86], [-6, -10 - 13 * o], [70, 46], [6, -10 + 13 * o]], VIO); P([[-70, -82], [-4, -10 - 6 * o], [66, 43], [4, -10 + 6 * o]], X.black); } },
    front: () => { const f = si(HIT - 0.07, HIT), q = s(0.26, 0.5); if (f > 0 && q < 1) swath((k) => [-84 + 164 * k, -94 + 144 * k], 13 * (1 - q), q, f, C[2], WHITE, X.black, 16); contact(HIT, 0, -20, 17); if (u > 0.36 && u < 0.62) for (let i = 0; i < 5; i++) { const t = 0.16 + i * 0.17, p0 = [-84 + 164 * t, -94 + 144 * t]; volt(...p0, p0[0] + (i % 2 ? 28 : -28), p0[1] + (i % 2 ? -22 : 24), i + 2, 1 - s(0.5, 0.62)); } contact(0.37, 0, -12, 12); bits(0.38, 18, -12, 86); thrown(0.42, 14, -PI / 2, TAU, 60, (x, y, i, k) => petal(x, y, k * 8 + i, 9, 4, i % 2 ? PINK : VIO, X.wine), { fall: 44, y: -20, life: 0.56 }); roll(0.37, 0, 8, 80, C[1], VIO); scar(0.38, -36, 44, 3); },
  },
  fin: {
    is: "Xiên dango ba viên cắm xuống như kiếm lệnh, ấn tím đóng bẹp xuống sàn: lệnh về món tráng miệng đã ban", d: 0.8,
    back: () => { const g = so(0.26, 0.4); if (g > 0) F(1 - s(0.66, 0.9), () => { for (const d of [-1, 1]) volt(d * 16, -16, d * 70, -60, d + 6, 1 - s(0.4, 0.6)); E(0, 25, 64 * g, 9 * g, X.wine); E(0, 25, 54 * g, 7 * g, VIO); E(0, 25, 42 * g, 5 * g, X.black); for (let i = 0; i < 3; i++) { const x = (i - 1) * 20 * g; L(x - 6, 25, x + 6, 25, C[3]); L(x, 22, x, 28, C[3]); } }); },
    front: () => { const f = si(0.02, 0.26), b = so(0.3, 0.44); F(1 - s(0.6, 0.82), () => W(0, -92 + 68 * f + 3 * sin(PI * b), 1, 0.12 * (1 - f), () => { B(0, -66, 0, 24, 5, X.black); B(0, -66, 0, 23, 2.4, X.straw); for (const [y, c, hi] of [[-52, PINK, WHITE], [-30, X.bone, WHITE], [-8, X.leaf, C[3]]]) { D(0, y, 13.6, X.black); D(0, y, 11.6, c); D(-4, y - 4, 3.4, hi); } })); contact(0.27, 0, -2, 16); bits(0.28, 16, -6, 70); roll(0.28, 0, 8, 76, X.wine, VIO); scar(0.3, -30, 30, 3); },
  },
});
export const electroArchonStar1 = archon.star1;
export const electroArchonFinish = archon.finish;
