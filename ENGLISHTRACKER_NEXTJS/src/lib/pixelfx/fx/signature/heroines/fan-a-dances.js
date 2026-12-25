// Rem (frost_demon_maid), Zero Two (darling_pilot) and Yor (spy_thorn): a first star, a finisher and two techniques each.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, R, S as P, petal, heart, glint, W, F, firstStar, dances, sin, cos, PI, abs, min, max, TAU, clamp, WHITE } from "../heroes/_kit.js";
import { HIT, contact, hush, thrown, roll, scar, curve, swath } from "../heroes/_blow.js";
import { flake } from "./_ice.js";

// ---- frost_demon_maid
/** A spike of ice from (x, y), pointing along an. */
const spike = (x, y, an, len, w) => { if (len < 3) return; W(x, y, 1, an, () => { P([[-2, -w - 2], [len + 4, 0], [-2, w + 2]], C[1]); P([[0, -w], [len, 0], [0, 0]], X.ice); P([[0, w], [len, 0], [0, 0]], C[2]); L(1, -w * 0.4, len * 0.7, -w * 0.1, WHITE); }); };
/** Iron links from a to b, sagging by sag. */
const chain = (a, b, sag = 0, n = 11) => { for (let i = 0; i <= n; i++) { const k = i / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k + sag * sin(PI * k); O(x, y, i % 2 ? 3 : 4, 2, i % 2 ? X.iron : X.steel); } };
/** The morning star: an iron ball with eight spikes. */
const ball = (x, y, r, rot) => W(x, y, 1, rot, () => { for (let i = 0; i < 8; i++) { const an = (i * TAU) / 8; P([at(0, 0, an - 0.3, r), at(0, 0, an, r * 1.65), at(0, 0, an + 0.3, r)], X.iron); L(...at(0, 0, an, r), ...at(0, 0, an, r * 1.55), X.steel); } D(0, 0, r + 1.5, X.black); D(0, 0, r, X.iron); D(-r * 0.3, -r * 0.3, r * 0.45, X.steel); D(-r * 0.4, -r * 0.4, r * 0.15, WHITE); });
const chips = (t0, n, y = 0, v = 62) => thrown(t0, n, -PI / 2, 3.6, v, (x, Y, i, q) => P([at(x, Y, i + q * 7, 7), at(x, Y, i + q * 7 + 2.2, 4), at(x, Y, i + q * 7 + 4, 4)], i % 3 ? X.ice : C[2]), { fall: 58, y });
const bucket = (x, y, rot) => W(x, y, 1, rot, () => { P([[-18, -15], [18, -15], [24, 15], [-24, 15]], X.black); P([[-15.5, -12.5], [15.5, -12.5], [21, 12.5], [-21, 12.5]], X.steel); P([[-15.5, -12.5], [-6, -12.5], [-9, 12.5], [-21, 12.5]], WHITE); P([[7, -12.5], [15.5, -12.5], [21, 12.5], [10, 12.5]], X.iron); for (const Y of [-6, 8]) B(-20, Y, 20, Y, 2.4, X.iron); E(0, 15, 24, 4, X.black); for (let i = 0; i < 6; i++) L(...at(0, 15, PI + (i * PI) / 6, 21), ...at(0, 15, PI + ((i + 1) * PI) / 6, 21), X.iron); });

const maidDances = {
  // Chain Sweep: the morning star comes round low and fast, the chain dragging behind it.
  chain: {
    back: () => { const g = so(0.1, 0.34), q = s(0.34, 0.6); if (q < 1) swath((k) => [-78 + 140 * k, 14 - 40 * sin(PI * k)], 22 * (1 - q), q * 0.8, g, X.ice, WHITE, C[1], 16); roll(0.3, 1, 5, 66, C[1], X.ice); },
    front: () => { const f = si(0, 0.26), o = so(0.3, 0.6), x = -84 + 82 * f + 44 * o, y = 16 - 26 * sin(PI * f * 0.7) - 14 * o; F(1 - s(0.6, 0.82), () => { chain([-92, -34], [x, y], 26 * (1 - f) + 6); ball(x, y, 12, f * 7 + o * 3); }); contact(0.26, -2, -2, 14); chips(0.27, 12, -4); },
  },
  // Iron Bucket: it was for mopping. It comes down upside down, and the water freezes where it lands.
  bucket: {
    back: () => { const g = so(0.26, 0.44); if (g > 0) F(1 - s(0.64, 0.88), () => { for (let i = 0; i < 9; i++) { const x = (i - 4) * 13, H = (44 - abs(i - 4) * 4 + 12 * h(i)) * g; P([[x - 6, 27], [x * 1.25, 27 - H], [x + 6, 27]], i % 2 ? X.ice : C[2]); D(x * 1.3, 24 - H - 7 * g, 2.4, WHITE); } }); },
    front: () => { const f = si(0, 0.26), b = so(0.26, 0.52), z = s(0.58, 0.78); F(1 - z, () => bucket(32 * b, -88 + 58 * f - 30 * sin(PI * b) * 0.9, -2.6 * (1 - f) + 1.7 * b)); contact(0.26, 0, -20, 13); thrown(0.27, 14, -PI / 2, 4.6, 54, (x, y, i) => { D(x, y, 3.4, C[2]); D(x - 1, y - 1, 1.8, WHITE); }, { fall: 76, y: -22 }); const g = so(0.34, 0.5); if (g > 0) F(1 - s(0.78, 0.96), () => { E(0, 25, 46 * g, 4.6, C[2]); E(-4, 24.4, 30 * g, 2.4, X.ice); for (const d of [-1, 1]) spike(d * 34 * g, 27, -PI / 2 + d * 0.3, 16 * g, 5); }); },
  },
};
export const frostDemonMaidStrike = dances("frost_demon_maid", "Rem", maidDances, "chain", 6311);

const maid = firstStar("frost_demon_maid", { by: "Rem" }, {
  seeds: 6320,
  tell: () => { // one blue horn of light stands up, and the cold is drawn into it
    const g = so(0, 0.4), k = up(0, 0.2, 0.86, 1); F(k, () => { D(0, -54, 17 * g, C[1]); P([[-8, -40], [0, -40 - 36 * g], [9, -40]], C[2]); P([[-4, -40], [0, -40 - 31 * g], [1, -40]], X.ice); glint(0, -40 - 36 * g, 8 * s(0.4, 0.7), WHITE); for (let i = 0; i < 10; i++) { const f = s(0.06 * i, 0.4 + 0.06 * i); if (f > 0 && f < 1) flake(...at(0, -54, i * 2.3, 58 * (1 - f)), 4, i + u * 4); } });
  },
  ult: {
    is: "Ba cây thương băng khổng lồ cắm chéo xuống: hai cây sau lưng, một cây trước mặt, rồi hoa băng mọc khắp sàn", d: 1.2,
    back: () => { hush(up(0, 0.08, 0.6, 0.86)); for (const [x, an, t] of [[-42, -0.4, 0.2], [44, 0.42, 0.26]]) { const f = si(t - 0.1, t); if (f > 0) F(1 - s(0.74, 0.94), () => spike(x + an * 130 * (1 - f) - an * 26, 27 - 96 - 70 * (1 - f), PI / 2 - an, 96, 12)); } const g = so(HIT + 0.08, 0.44); if (g > 0) F(1 - s(0.78, 0.96), () => { for (let i = 0; i < 10; i++) { const x = (i - 4.5) * 17, H = (22 + 26 * h(i)) * g; spike(x, 28, -PI / 2 + x / 190, H, 7); } }); },
    front: () => { const f = si(0, HIT), z = s(0.62, 0.72); if (f > 0 && f < 1) for (let i = 0; i < 4; i++) L(-92 + i * 9 + 60 * f, -96 + 70 * f, -70 + i * 9 + 60 * f, -72 + 70 * f, X.ice); F(1 - z, () => spike(-76 + 56 * f, -100 + 84 * f, 0.93, 34, 11)); contact(HIT, 0, 4, 17); const g = so(HIT, HIT + 0.1); if (g > 0) F(1 - s(0.66, 0.86), () => { for (let i = 0; i < 6; i++) { const an = (i * TAU) / 6; spike(0, 22, an, (i % 3 ? 20 : 34) * g, 6); } }); chips(HIT, 14, 8, 70); chips(0.64, 10, -6, 50); roll(HIT, 0, 8, 80, C[1], X.ice); scar(HIT, -46, 46, 3); },
  },
  fin: {
    is: "Cổng băng dựng lên sau lưng, quả chùy gai từ trên cao giáng xuống giữa cổng", d: 0.8,
    back: () => { const g = so(0, 0.24); F(1 - s(0.68, 0.9), () => { for (const d of [-1, 1]) { spike(d * 44, 28, -PI / 2, 74 * g, 12); spike(d * 62, 28, -PI / 2 + d * 0.12, 48 * g, 8); spike(d * 44, 28 - 70 * g, -PI / 2 - d * 0.95, 40 * so(0.12, 0.28), 8); } }); roll(0.28, 0, 8, 76, C[1], X.ice); },
    front: () => { const f = si(0.04, 0.26), b = so(0.26, 0.5), y = -90 + 88 * f - 16 * sin(PI * b); F(1 - s(0.62, 0.82), () => { chain([-78, -70], [0, y], 18 * (1 - f) + 4); ball(0, y, 15, f * 5); }); contact(0.26, 0, 6, 16); const g = so(0.26, 0.36); if (g > 0) F(1 - s(0.7, 0.92), () => { for (const d of [-1, 1]) for (let i = 0; i < 3; i++) spike(d * (16 + i * 13), 28, -PI / 2 + d * (0.3 + 0.2 * i), (26 - i * 6) * g, 6); }); chips(0.27, 14, 0, 72); scar(0.27, -40, 40, 3); },
  },
});
export const frostDemonMaidStar1 = maid.star1;
export const frostDemonMaidFinish = maid.finish;

// ---- darling_pilot
/** Her horn of light, curving up, tip leading along +x. */
const horn = (x, y, k, rot = 0, flip = false) => W(x, y, k, rot, () => { P([[-34, 6], [-12, -3], [8, -9], [24, -24], [20, -2], [4, 9], [-18, 11]], X.black); P([[-30, 6], [-11, -0.5], [9, -6], [21, -18], [17, -2], [3, 6], [-17, 8]], X.red); P([[-24, 4], [-8, -0.5], [10, -5], [19, -13], [10, -2], [-6, 3]], X.pink); L(-18, 3, 9, -4, WHITE); }, 1, flip);
const shardHeart = (x, y, i, r) => { heart(x, y, r + 1.4, X.wine); heart(x, y, r, i % 2 ? X.red : X.pink); };
/** A lance, tip at the origin pointing along +x. */
const lance = (len, w) => { P([[5, 0], [-len * 0.4, -w - 2], [-len * 0.4, w + 2]], X.black); P([[1, 0], [-len * 0.38, -w], [-len * 0.38, 0]], X.bone); P([[1, 0], [-len * 0.38, 0], [-len * 0.38, w]], X.steel); for (let i = 0; i < 4; i++) { const x = -len * (0.09 + 0.08 * i); L(x, -w * (0.3 + 0.2 * i), x - 6, w * (0.3 + 0.2 * i), X.red); } B(-len * 0.4, -w - 4, -len * 0.4, w + 4, 5, X.red); B(-len * 0.4, 0, -len, 0, 7, X.black); B(-len * 0.4, 0, -len, 0, 3.4, X.iron); };

const darlingDances = {
  // Red Horns: two of them, lowered, at a run.
  horns: {
    back: () => { const g = so(0.06, 0.3), q = s(0.3, 0.56); if (q < 1) for (const [y, w] of [[-20, 9], [2, 13]]) swath((k) => [-98 + 118 * k, y + 4 * sin(k * 5)], w * (1 - q), q, g, X.red, X.pink, X.wine, 10); },
    front: () => { const f = si(0, 0.26), b = so(0.3, 0.6), x = -96 + 76 * f - 16 * b; F(1 - s(0.58, 0.8), () => { horn(x, -16, 1.05, -0.1); horn(x + 6, 2, 0.95, 0.24); }); contact(0.27, -2, -8, 15); thrown(0.28, 10, 0, 3, 62, (X0, y, i) => shardHeart(X0, y, i, 3.4), { fall: 40, y: -8 }); },
  },
  // Honey On Everything: the whole jar, over the top.
  honey: {
    back: () => { const g = so(0.28, 0.46); if (g > 0) F(1 - s(0.64, 0.9), () => { for (const [x, y] of [[-36, -26], [-44, -6], [-26, -46], [34, -36], [44, -14], [28, -54]]) { const r = 11 * g; P(curve((k) => at(x, y, k * TAU, r + 2), 6), C[1]); P(curve((k) => at(x, y, k * TAU, r), 6), X.gold); L(x - r * 0.5, y - r * 0.4, x + r * 0.2, y - r * 0.6, WHITE); } }); },
    front: () => { const t = so(0, 0.18), z = 1 - s(0.56, 0.76); F(z, () => W(-28 + 8 * t, -50, 1, 2.1 * t, () => { P([[-10, -14], [10, -14], [15, -6], [14, 12], [8, 16], [-8, 16], [-14, 12], [-15, -6]], X.black); P([[-8, -11], [8, -11], [12, -5], [11, 10], [7, 13], [-7, 13], [-11, 10], [-12, -5]], X.orange); R(-10, -3, 20, 9, X.bone); heart(0, 1, 3.6, X.red); R(-11, -19, 22, 6, X.brown); })); const g = so(0.16, 0.28), q = s(0.4, 0.62); if (q < 1) swath((k) => [-14 + 20 * sin(PI * k * 0.6), -50 + 34 * k + 2 * sin(k * 12 + u * 14)], 11 * (1 - q), q, g, X.gold, WHITE, X.orange, 10); contact(0.28, 2, -18, 9); const m = so(0.28, 0.58); if (m > 0) F(1 - s(0.8, 0.96), () => { E(3, -18, 19 * min(1, m * 2), 6.6, X.orange); E(3, -19, 16 * min(1, m * 2), 4.6, X.gold); [[-13, 26], [-3, 14], [8, 32], [18, 18]].forEach(([x, H], i) => { const y = -17 + H * clamp(m * 1.4 - i * 0.1); B(x, -17, x, y, 4.4, X.orange); D(x, y, 3.6, X.orange); D(x, y, 2.4, X.gold); }); L(-10, -20, 2, -22, WHITE); E(0, 25, 34 * so(0.45, 0.7), 4, X.orange); E(0, 24.6, 26 * so(0.45, 0.7), 2.4, X.gold); }); },
  },
};
export const darlingPilotStrike = dances("darling_pilot", "Zero Two", darlingDances, "honey", 6331);

const darling = firstStar("darling_pilot", { by: "Zero Two" }, {
  seeds: 6340,
  tell: () => { // the cockpit sight finds the target while two hearts come into step
    const g = so(0, 0.5), k = up(0, 0.12, 0.86, 1); F(k, () => { const r = 56 - 30 * g; O(0, -6, r, 2.4, C[3]); for (let i = 0; i < 4; i++) { const an = (i * PI) / 2 + 2 * (1 - g); B(...at(0, -6, an, r - 8), ...at(0, -6, an, r + 10), 3, X.red); } const d = 26 * (1 - so(0.3, 0.8)), b = 1 + 0.2 * max(0, sin(u * 28)); shardHeart(-d - 6, -48, 0, 7 * b); shardHeart(d + 6, -48, 1, 7 * b); });
  },
  ult: {
    is: "Ngọn thương khoan khổng lồ của cơ giáp đâm ngang từ mép sân, hai luồng phản lực đỏ xé phía sau, sàn cháy thành rãnh", d: 1.2,
    back: () => { hush(up(0, 0.08, 0.5, 0.82)); const g = so(HIT - 0.06, HIT + 0.06), q = s(0.3, 0.56); if (q < 1) for (const [y, w] of [[-32, 13], [6, 13]]) swath((k) => [-112 + 196 * k, y + (y > -10 ? 1 : -1) * 10 * k], w * (1 - q), q, g, X.red, X.gold, X.wine, 16); const m = so(HIT, HIT + 0.12); if (m > 0) F(1 - s(0.72, 0.94), () => { for (const d of [-1, 1]) for (let i = 0; i < 3; i++) P([[d * 12, -8], [d * (48 + 16 * i) * m, -52 + i * 17], [d * (34 + 10 * i) * m, -30 + i * 17]], i % 2 ? X.red : X.wine); }); },
    front: () => { const f = si(0, HIT), b = so(HIT + 0.04, 0.6), x = -130 + 138 * f - 26 * b; F(1 - s(0.56, 0.76), () => { W(x, -8, 1, 0, () => { lance(92, 14); for (let i = 0; i < 3; i++) O(-10 - 13 * i + 4 * sin(u * 60 + i), 0, 5 + 3 * i, 1.6, i % 2 ? C[3] : WHITE); }); }); contact(HIT, 4, -8, 18); thrown(HIT, 16, 0, 2.8, 86, (X0, y, i, q) => B(X0, y, X0 - 7 * (1 - q), y, 2.6, i % 2 ? X.gold : X.red), { fall: 30, y: -8 }); thrown(0.24, 8, -PI / 2, 4, 56, (X0, y, i) => shardHeart(X0, y, i, 4.4), { fall: 50, y: -16 }); roll(HIT, 1, 8, 84, X.wine, C[1]); scar(HIT, -70, 52, 4); },
  },
  fin: {
    is: "Đôi cánh đỏ đen bung sau lưng, ngọn thương bổ chéo từ trên xuống, mảnh tim vỡ rơi", d: 0.8,
    back: () => { const g = so(0.08, 0.3); F(1 - s(0.64, 0.86), () => { for (const d of [-1, 1]) for (let i = 0; i < 5; i++) { const an = -PI / 2 + d * (0.55 + i * 0.36), l = (78 - i * 9) * g; petal(d * 8, -14, an, l, 9, X.black); petal(d * 8, -14, an, l * 0.9, 6, i % 2 ? X.red : X.wine); } }); },
    front: () => { const f = si(0.02, 0.26), z = s(0.6, 0.8); F(1 - z, () => W(-84 + 88 * f, -80 + 82 * f, 0.9, 0.76, () => lance(72, 9))); if (f > 0.1 && f < 1) swath((k) => [-84 + 88 * k, -80 + 82 * k], 12, max(0, f - 0.5), f, X.red, X.pink, X.wine, 8); contact(0.26, 4, 2, 15); thrown(0.27, 14, -PI / 2, 4.2, 66, (x, y, i) => shardHeart(x, y, i, 4), { fall: 62, y: 0, life: 0.7 }); roll(0.27, 0, 6, 70, X.wine, C[1]); scar(0.28, -24, 36, 3); },
  },
});
export const darlingPilotStar1 = darling.star1;
export const darlingPilotFinish = darling.finish;

// ---- spy_thorn
/** A gold stiletto, tip at the origin pointing along +x. */
const pin = (x, y, an, len = 34, w = 3.4) => W(x, y, 1, an, () => { P([[4, 0], [-len * 0.62, -w - 1.5], [-len * 0.62, w + 1.5]], X.black); P([[1, 0], [-len * 0.6, -w], [-len * 0.6, 0]], WHITE); P([[1, 0], [-len * 0.6, 0], [-len * 0.6, w]], X.gold); B(-len * 0.62, -w - 3, -len * 0.62, w + 3, 3, X.gold); B(-len * 0.62, 0, -len, 0, 4.4, X.black); D(-len, 0, 3, X.red); });
const rose = (x, y, r, rot = 0) => { if (r < 2) return; for (const [k, n, c] of [[1, 7, X.black], [0.9, 7, X.wine], [0.64, 6, X.red], [0.34, 5, X.wine]]) { for (let i = 0; i < n; i++) D(...at(x, y, rot + (i * TAU) / n + k * 4, r * k * 0.56), r * k * 0.46, c); D(x, y, r * k * 0.6, c); } D(x, y, r * 0.1, X.pink); };
const petals = (t0, n, y, v = 66) => thrown(t0, n, -PI / 2, TAU, v, (x, Y, i, q) => petal(x, Y, q * 7 + i, 9, 4, i % 3 ? X.red : C[3], X.wine), { fall: 46, y, life: 0.7 });
/** A thorny vine along f(0..1), grown to g. */
const vine = (f, g) => { if (g <= 0.04) return; const n = 12; for (let i = 0; i < n * g; i++) { const a = f(i / n), b = f(min(g, (i + 1) / n)); B(...a, ...b, 5, X.black); B(...a, ...b, 2.6, X.green); if (i % 2) P([[a[0] - 2, a[1]], [a[0] + (i % 4 === 1 ? 9 : -9), a[1] - 4], [a[0] + 2, a[1] - 3]], X.leaf); } };

const spyDances = {
  // Needle Flurry: five pins from five sides, each one a tick.
  needle: {
    back: () => { const g = so(0.3, 0.5); if (g > 0) F(1 - s(0.6, 0.86), () => { for (let i = 0; i < 8; i++) petal(0, -8, (i * TAU) / 8 + u, 46 * g, 8, i % 2 ? X.wine : X.black); }); },
    front: () => { [[PI - 0.1, -18], [0.5, 6], [PI + 0.6, -2], [-0.55, -22], [PI - 0.55, 10]].forEach(([an, y], i) => { const t = 0.05 + i * 0.055, f = si(t - 0.05, t + 0.02), q = s(t + 0.1, t + 0.22), d = 74 * (1 - f); if (f > 0 && q < 1) F(1 - q, () => { L(...at(2, y, an + PI, d + 46), ...at(2, y, an + PI, d), X.gold); pin(...at(2, y, an + PI, d), an, 30); }); contact(t + 0.02, 0, y, 6); }); petals(0.32, 12, -8, 54); },
  },
  // Assassin's Bloom: one pin from above, and a rose opens where it went in.
  bloom: {
    back: () => { const g = so(0.26, 0.48); F(1 - s(0.66, 0.9), () => rose(0, -26, 44 * g, u * 2)); },
    front: () => { const f = si(0, 0.26), z = 1 - s(0.5, 0.7); if (f < 1) for (const x of [-6, 7]) L(x, -100 + 80 * f, x, -76 + 80 * f, X.gold); F(z, () => pin(0, -88 + 86 * f, PI / 2, 44, 4.4)); contact(0.26, 0, -4, 13); const g = so(0.28, 0.44); F(1 - s(0.68, 0.9), () => { vine((k) => [-48 + 96 * k, 24 - 7 * abs(sin(k * PI * 3))], g); for (const d of [-1, 1]) rose(d * 40, 18, 8 * g); }); petals(0.3, 10, -14); },
  },
};
export const spyThornDance = dances("spy_thorn", "Yor", spyDances, "bloom", 6351);

const spy = firstStar("spy_thorn", { by: "Yor" }, {
  seeds: 6360,
  tell: () => { // the lamps go out; one moon, one glint of gold
    const k = up(0, 0.2, 0.86, 1); F(k, () => { R(-112, -104, 224, 132, X.black, 0.62); D(30, -52, 21, C[1]); D(30, -52, 18, X.bone); D(39, -58, 15, X.black); const g = so(0.2, 0.6); pin(-70 + 14 * g, -20, -0.08, 34); glint(-68 + 14 * g, -21, 12 * up(0.45, 0.6, 0.7, 0.9), WHITE); });
  },
  ult: {
    is: "Một đường kim lặng lẽ xuyên ngang bóng tối, chậm nửa nhịp sau lưng boss nở một đóa hồng khổng lồ, gai quấn lên sàn", d: 1.2,
    back: () => { F(up(0, 0.05, 0.3, 0.5), () => R(-112, -104, 224, 132, X.black, 0.7)); const g = so(HIT + 0.05, HIT + 0.26); F(1 - s(0.74, 0.96), () => { rose(0, -20, 58 * g, u * 1.4); for (const d of [-1, 1]) for (let i = 0; i < 2; i++) petal(d * 30 * g, -4 + i * 16, PI / 2 - d * (1.5 - i * 0.5), 34 * g, 9, X.green, X.leaf); }); },
    front: () => { const f = si(HIT - 0.07, HIT), q = s(0.34, 0.56); if (f > 0 && q < 1) { B(-112 + 118 * q, -8, -112 + 210 * f, -8, 3 * (1 - q) + 1, X.gold); L(-112 + 118 * q, -9, -112 + 210 * f, -9, WHITE); pin(-86 + 170 * f, -8, 0, 46, 4.4); } contact(HIT, 0, -8, 17); petals(HIT + 0.04, 22, -12, 82); const g = so(0.3, 0.52); F(1 - s(0.72, 0.94), () => { for (const d of [-1, 1]) vine((k) => [d * (62 - 40 * k), 26 - 30 * k * k], g); }); scar(HIT, -44, 44, 3); },
  },
  fin: {
    is: "Hai dây gai dựng lên sau lưng, hai trâm vàng bắt chéo trước ngực rồi một đóa hồng bung ra", d: 0.8,
    back: () => { const g = so(0, 0.26); F(1 - s(0.68, 0.9), () => { for (const d of [-1, 1]) vine((k) => [d * (52 - 34 * k + 14 * sin(k * 7)), 27 - 88 * k], g); rose(0, -48, 26 * so(0.28, 0.46), u * 2); }); },
    front: () => { const f = si(0.06, 0.26), q = s(0.4, 0.66); for (const d of [-1, 1]) { const A = [d * 72, -52], Z0 = [-d * 34, 18], x = A[0] + (Z0[0] - A[0]) * f, y = A[1] + (Z0[1] - A[1]) * f, an = Math.atan2(Z0[1] - A[1], Z0[0] - A[0]); if (f > 0 && q < 1) F(1 - q, () => { L(...A, x, y, WHITE); L(A[0], A[1] + 1.6, x, y + 1.6, X.red); pin(x, y, an, 38, 4); }); } contact(0.26, 0, -14, 15); petals(0.28, 18, -14, 74); roll(0.3, 0, 6, 66, X.wine, C[1]); },
  },
});
export const spyThornStar1 = spy.star1;
export const spyThornFinish = spy.finish;
