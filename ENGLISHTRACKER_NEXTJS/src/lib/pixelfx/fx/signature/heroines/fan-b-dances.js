// Makima (control_devil), Nezuko (bamboo_demon), 2B (yorha_blade) and Hinata (byakugan_princess).
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, R, S as P, petal, glint, W, F, firstStar, dances, move, beast, sin, cos, PI, abs, min, max, TAU, clamp, WHITE } from "../heroes/_kit.js";
import { HIT, contact, hush, thrown, roll, scar, curve, swath } from "../heroes/_blow.js";

const chain = (a, b, n = 12, g = 1) => { for (let i = 0; i <= n * g; i++) { const k = i / n, x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k; O(x, y, i % 2 ? 3 : 4, 2, i % 2 ? X.iron : X.steel); } };
const sparks = (t0, n, y, c1, c2, v = 68) => thrown(t0, n, -PI / 2, TAU, v, (x, Y, i, q) => B(x, Y, x + 6 * cos(i * 2.3) * (1 - q), Y + 6 * sin(i * 2.3) * (1 - q), 2.4, i % 2 ? c1 : c2), { fall: 44, y });
const cracksV = (t0, c = C[2], reach = 56) => { const g = so(t0, t0 + 0.1); if (g > 0) F(1 - s(0.78, 0.96), () => { for (let i = 0; i < 7; i++) { const an = (i * PI) / 6, m = [cos(an) * reach * 0.5 * g, 25 + sin(an) * 7 - 3], e = [cos(an + 0.2 * (i % 2 ? 1 : -1)) * reach * g, 25 + sin(an) * 10 - 2]; B(0, 25, ...m, 3, X.black); B(...m, ...e, 2, X.black); L(0, 25, ...m, c); } }); };

// ---- control_devil
/** The collar: a band seen a little from above, with a hanging tag. */
const collar = (x, y, r, open, swing = 0) => { const n = 20; for (let i = 0; i < n; i++) { const a = -PI / 2 + open + (i / n) * (TAU - 2 * open), b = -PI / 2 + open + ((i + 1) / n) * (TAU - 2 * open); B(x + cos(a) * r, y + sin(a) * r * 0.36, x + cos(b) * r, y + sin(b) * r * 0.36, 9, X.black); B(x + cos(a) * r, y + sin(a) * r * 0.36, x + cos(b) * r, y + sin(b) * r * 0.36, 5.4, X.wine); if (i % 3 === 0) D(x + cos(a) * r, y + sin(a) * r * 0.36, 1.8, X.gold); } W(x, y + r * 0.36 + 2, 1, swing, () => { O(0, 3, 3.4, 1.8, X.steel); D(0, 11, 6.4, X.black); D(0, 11, 5, X.gold); D(-1.4, 9.6, 1.6, WHITE); }); };
/** Her pointing hand, muzzle along +x. */
const finger = (kick) => { P([[-36, -12], [-14, -10], [-14, 11], [-36, 15]], X.black); P([[-34, -9], [-18, -7.6], [-18, 8], [-34, 12]], X.bone); P([[-16, -10], [6, -10], [11, -4], [11, 8], [0, 13], [-16, 10]], X.black); P([[-14, -8], [5, -8], [9, -3], [9, 6], [0, 10], [-14, 8]], X.skin); W(7, -5, 1, -0.45 * kick, () => { B(0, 0, 24, 0, 8, X.black); B(0, 0, 23, 0, 4.6, X.skin); }); B(-6, -8, -1, -19, 7, X.black); B(-6, -8, -1, -18, 3.6, X.skin); for (let i = 0; i < 3; i++) L(2, -1 + i * 3.6, 9, -1 + i * 3.6, X.brown); };

const devilDances = {
  // Kneel: nothing touches it. The air simply gets heavy, ring under ring.
  kneel: {
    back: () => { const g = so(0, 0.3); F(1 - s(0.66, 0.9), () => { for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 30, H = (46 + 16 * (i % 2)) * g; P([[x - 5, -84], [x + 5, -84], [x + 1, -84 + H * 1.5], [x - 1, -84 + H * 1.5]], i % 2 ? X.wine : C[1]); } }); cracksV(0.28, X.red, 60); },
    front: () => { F(1 - s(0.64, 0.86), () => { for (let i = 0; i < 3; i++) { const f = si(i * 0.07, 0.26 + i * 0.07), y = -80 + (62 + i * 18) * f, r = 34 + i * 9; if (f > 0) for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU, b = ((k + 1) / 16) * TAU; B(cos(a) * r, y + sin(a) * r * 0.22, cos(b) * r, y + sin(b) * r * 0.22, 4.6 - i, i ? X.red : C[3]); } } }); contact(0.28, 0, -20, 13); roll(0.3, 0, 8, 76, C[1], X.wine); },
  },
  // Leash: the chain finds the neck, clicks, and is pulled.
  leash: {
    back: () => { const g = so(0.3, 0.46); if (g > 0) F(1 - s(0.62, 0.86), () => { for (let i = 0; i < 8; i++) { const an = (i * TAU) / 8 + 0.2; P([at(0, -16, an - 0.12, 16), at(0, -16, an, 62 * g), at(0, -16, an + 0.12, 16)], i % 2 ? X.wine : X.black); } }); },
    front: () => { const f = si(0, 0.24), t = up(0.34, 0.42, 0.52, 0.66), x = -90 + 90 * f - 13 * t; F(1 - s(0.66, 0.84), () => { chain([-96, 8], [x - 18, -14], 12, 1); collar(x, -14, 22, 0.9 * (1 - so(0.2, 0.3)), sin(u * 24) * 0.5); }); contact(0.27, 0, -14, 12); sparks(0.28, 10, -14, X.gold, X.red, 56); },
  },
};
export const controlDevilStrike = dances("control_devil", "Makima", devilDances, "leash", 6371);

const devil = firstStar("control_devil", { by: "Makima" }, {
  seeds: 6380,
  tell: () => { // she raises the finger and waits; the room counts with her
    const g = so(0, 0.3), k = up(0, 0.14, 0.88, 1); F(k, () => { W(-84 + 16 * g, -10, 1.15, 0, () => finger(0)); for (let i = 0; i < 3; i++) { const t = 0.3 + i * 0.2; if (u > t) { O(-52, -16, 6 + 40 * s(t, t + 0.24), 1.8, X.red, 1 - s(t, t + 0.24)); D(-20 + i * 18, -62, 3.6, X.red); } } });
  },
  ult: {
    is: "Một tiếng 'bang' không thấy đạn: các vòng chấn nổ ngay trên mục tiêu, xích tỏa ra phía sau, sàn lõm xuống", d: 1.2,
    back: () => { hush(up(0, 0.08, 0.55, 0.84)); const g = so(HIT, HIT + 0.14); F(1 - s(0.74, 0.94), () => { if (g > 0) for (let i = 0; i < 6; i++) { const an = PI + (i * PI) / 5; chain(at(0, -10, an, 24), at(0, -10, an, 24 + 66 * g), 7); } const e = so(0.3, 0.46); if (e > 0) { O(0, -10, 50 * e, 4, X.wine); O(0, -10, 62 * e, 1.6, X.red); } }); cracksV(HIT, X.red, 62); },
    front: () => { const j = up(HIT - 0.05, HIT - 0.02, 0.2, 0.5); F(1 - s(0.5, 0.68), () => W(-68 - 10 * j, -10 - 3 * j, 1.15, -0.14 * j, () => finger(j))); contact(HIT, 0, -10, 19); for (let i = 0; i < 4; i++) { const g = s(HIT + i * 0.06, HIT + 0.3 + i * 0.06); if (g > 0 && g < 1) O(0, -10, 8 + 52 * g, (1 - g) * 6 + 0.6, i % 2 ? X.red : WHITE, 1 - g * g); } sparks(HIT, 14, -10, X.red, C[3], 84); roll(HIT, 0, 8, 82, C[1], X.wine); const c = so(0.44, 0.56); if (c > 0) F(1 - s(0.8, 0.96), () => { collar(0, -12, 34 - 12 * c, 0.9 * (1 - so(0.56, 0.62)), 0.6 * sin(u * 18) * (1 - u)); }); },
  },
  fin: {
    is: "Bóng chó săn khổng lồ hiện sau lưng, vòng cổ có thẻ tên khóa đúng nhịp, xích giật căng xuống sàn", d: 0.8,
    back: () => { const g = so(0, 0.24); F(1 - s(0.66, 0.9), () => W(4, -40 + 26 * (1 - g), 1, 0, () => { for (const [k, c] of [[1.1, X.wine], [1, X.black]]) { P([[-42 * k, -16], [-52 * k, -62 * k], [-22 * k, -36 * k], [0, -42 * k], [22 * k, -36 * k], [52 * k, -62 * k], [42 * k, -16], [30 * k, 8], [18 * k, 34 * k], [-18 * k, 34 * k], [-30 * k, 8]], c); } for (const d of [-1, 1]) { P([[d * 8, -16], [d * 26, -25], [d * 23, -12]], X.red); L(d * 10, -15, d * 22, -20, WHITE); } }, g)); },
    front: () => { const f = si(0.04, 0.26), y = -72 + 58 * f; F(1 - s(0.66, 0.84), () => { collar(0, y, 25, 1.2 * (1 - so(0.2, 0.28)), 0.8 * sin(u * 22) * (1 - s(0.3, 0.7))); const g = so(0.3, 0.42); if (g > 0) for (const d of [-1, 1]) chain([d * 22, y], [d * 72, 24], 9, g); }); contact(0.27, 0, -14, 16); sparks(0.28, 14, -14, X.gold, X.red, 70); roll(0.3, 0, 6, 70, C[1], X.wine); cracksV(0.3, X.red, 44); },
  },
});
export const controlDevilStar1 = devil.star1;
export const controlDevilFinish = devil.finish;

// ---- bamboo_demon (her first star is in first-star.js)
const PINK = X.pink;
const flameAt = (x, y, H, lean = 0, t = 0) => { if (H < 3) return; const w = H * 0.3, n = lean + 4 * sin(u * 26 + t); for (const [k, c] of [[1, X.wine], [0.72, PINK], [0.38, C[3]]]) P([[x - w * k, y], [x - w * 0.9 * k, y - H * 0.36 * k], [x + n, y - H * k], [x + w * 0.95 * k, y - H * 0.42 * k], [x + w * k, y]], c); };
/** A joint of bamboo, lying along +x. */
const joint = (x, y, len, w, rot) => W(x, y, 1, rot, () => { P([[-len / 2, -w / 2 - 1.5], [len / 2, -w / 2 - 1.5], [len / 2, w / 2 + 1.5], [-len / 2, w / 2 + 1.5]], X.black); P([[-len / 2 + 1, -w / 2], [len / 2 - 1, -w / 2], [len / 2 - 1, w / 2], [-len / 2 + 1, w / 2]], X.green); L(-len / 2 + 2, -w / 4, len / 2 - 2, -w / 4, X.leaf); for (const d of [-0.28, 0.28]) B(len * d, -w / 2 - 1.5, len * d, w / 2 + 1.5, 3, X.black); E(len / 2, 0, w * 0.22, w / 2, X.straw); });
const leafAt = (x, y, i, q) => petal(x, y, q * 7 + i, 12, 4, i % 2 ? X.leaf : X.green, X.black);
const lidAt = (x, y, rot) => W(x, y, 1, rot, () => { P([[-25, -6], [25, -6], [25, 6], [-25, 6]], X.black); P([[-23, -4], [23, -4], [23, 4], [-23, 4]], X.brown); L(-23, -3, 23, -3, X.straw); for (const d of [-13, 13]) B(d, -5, d, 5, 2.4, X.black); });

const bambooDances = {
  // Bamboo Muzzle: the stick she bites, grown large, swung end over end.
  muzzle: {
    back: () => { const g = so(0.08, 0.3); F(1 - s(0.62, 0.86), () => { for (const [x, H] of [[-30, 64], [30, 76], [46, 50]]) { const l = H * g; if (l > 6) joint(x, 26 - l / 2, l, 7, -PI / 2); } }); },
    front: () => { const f = si(0, 0.26), b = so(0.28, 0.56), x = -90 + 90 * f - 30 * b, y = -8 - 26 * sin(PI * f) - 34 * sin(PI * b * 0.8); F(1 - s(0.6, 0.8), () => { joint(x, y, 54, 16, f * 9.6 - b * 5); for (const d of [-1, 1]) B(x, y, x - 22 - 8 * sin(u * 20), y + d * 9, 2.4, X.red); }); contact(0.27, 0, -8, 15); thrown(0.28, 12, -PI / 2, 4, 66, leafAt, { fall: 54, y: -8 }); },
  },
  // Box Lid Kick: the lid of her box bangs open from below.
  lid: {
    back: () => { const g = so(0.02, 0.16); F(1 - s(0.62, 0.84), () => { R(-26, 27 - 24 * g, 52, 24 * g, X.black); R(-23, 29 - 24 * g, 46, max(0, 22 * g - 2), X.brown); for (const x of [-12, 0, 12]) L(x, 29 - 22 * g, x, 25, X.black); for (const d of [-1, 1]) B(d * 17, 29 - 22 * g, d * 17, 25, 3, X.straw); }); const q = so(0.18, 0.36); if (q > 0) F(1 - s(0.5, 0.74), () => { for (let i = 0; i < 5; i++) flameAt((i - 2) * 11, 6, (34 - abs(i - 2) * 7) * q, (i - 2) * 3, i); }); },
    front: () => { const f = si(0.12, 0.28), b = so(0.28, 0.7); F(1 - s(0.66, 0.84), () => lidAt(26 * b, 4 - 30 * f - 46 * sin(PI * b * 0.7), -0.2 + 6 * b)); contact(0.28, 0, -24, 13); sparks(0.29, 12, -24, X.straw, PINK, 62); },
  },
  // Head-Butt: forehead first. Stars.
  head: {
    back: () => { const g = so(0.28, 0.44); if (g > 0) F(1 - s(0.58, 0.84), () => { for (let i = 0; i < 10; i++) { const an = (i * TAU) / 10, l = (i % 2 ? 44 : 64) * g; P([at(0, -16, an - 0.16, 18), at(0, -16, an, l), at(0, -16, an + 0.16, 18)], i % 2 ? PINK : X.wine); } }); },
    front: () => { const f = si(0.02, 0.27), q = s(0.3, 0.54), x = -102 + 96 * f; if (f > 0 && q < 1) { for (const [y, w] of [[-24, 8], [-14, 14], [-4, 8]]) swath((k) => [-102 + (x + 92) * k, y + 3 * sin(k * 6)], w * (1 - q), q, 1, PINK, C[3], X.wine, 10); F(1 - q, () => { D(x, -16, 15, X.black); D(x, -16, 12.6, X.skin); P([[x - 14, -18], [x - 10, -30], [x + 6, -29], [x + 12, -22], [x - 2, -22]], X.black); B(x - 24, -20, x - 8, -26, 8, X.black); B(x - 24, -20, x - 8, -26, 4, PINK); }); } contact(0.28, 2, -16, 18); if (u > 0.34 && u < 0.86) F(1 - s(0.7, 0.86), () => { for (let i = 0; i < 4; i++) { const an = u * 14 + (i * TAU) / 4, x0 = cos(an) * 26, y0 = -38 + sin(an) * 7; for (let k = 0; k < 4; k++) B(x0, y0, ...at(x0, y0, (k * PI) / 2, 7), 2.2, X.gold); D(x0, y0, 2.4, WHITE); } }); },
  },
};
export const bambooDemonStrike = dances("bamboo_demon", "Nezuko", bambooDances, "head", 6391);

export const bambooDemonFinish = move("bamboo_demon finish", {
  is: "Tường lửa máu hồng dựng lên sau lưng, hai bộ vuốt lửa khép từ hai bên che chắn rồi cào chéo", d: 0.8,
  back: () => { const g = so(0, 0.3), z = 1 - s(0.64, 0.9); F(z, () => { for (let i = 0; i < 9; i++) { const x = (i - 4) * 18; flameAt(x, 27, (40 + 40 * abs(i - 4) / 4 + 12 * h(i)) * g, x / 9, i); } }); roll(0.28, 0, 8, 80, X.wine, C[1]); },
  front: () => { const f = si(0.06, 0.26), q = s(0.44, 0.7); for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const off = (i - 1) * 14; if (f > 0 && q < 1) swath((k) => [d * (66 - 100 * k), -50 + off + 62 * k - 14 * sin(PI * k)], 8 * (1 - q * 0.7), q, f, PINK, C[3], X.wine, 10); } contact(0.27, 0, -12, 17); thrown(0.28, 16, -PI / 2, TAU, 70, (x, y, i, k) => flameAt(x, y, 11 * (1 - k) + 3, 0, i), { fall: 24, y: -12 }); const b = so(0.34, 0.5) * (1 - s(0.66, 0.9)); for (const x of [-32, 32]) flameAt(x, 27, 30 * b, x / 8, x); },
}, 6395);

// ---- yorha_blade
/** The pod: a squat black box with a red lens and two little arms. */
const pod = (x, y) => W(x, y, 1, 0, () => { for (const d of [-1, 1]) { B(d * 13, 2, d * 20, 14, 4, X.black); D(d * 20, 15, 3, X.steel); } P([[-15, -11], [15, -11], [18, 6], [-18, 6]], X.black); P([[-12, -8], [12, -8], [14, 3], [-14, 3]], X.iron); L(-12, -8, 12, -8, X.bone); D(6, -2, 4.6, X.black); D(6, -2, 3, X.red); D(5, -3, 1, WHITE); });
/** A plain straight blade, tip at the origin pointing along +x. */
const katana = (x, y, an, len, c) => W(x, y, 1, an, () => { P([[6, 0], [-9, -5], [-len, -5], [-len, 3], [-10, 3]], X.black); P([[2, 0], [-10, -3], [-len + 2, -3], [-len + 2, 1], [-10, 1]], c); L(-10, -2.4, -len + 2, -2.4, WHITE); B(-len, -9, -len, 7, 4, X.iron); B(-len, -1, -len - 16, -1, 5, X.black); });
const feather = (x, y, i, q) => petal(x, y, q * 4 + i, 14, 3.6, i % 2 ? X.bone : X.black, i % 2 ? X.steel : X.iron);
const squares = (t0, n, y, v = 62) => thrown(t0, n, -PI / 2, TAU, v, (x, Y, i, q) => { const r = 5 * (1 - q) + 1.6; R(x - r / 2, Y - r / 2, r, r, i % 3 ? X.bone : X.black); }, { fall: 26, y });

const yorhaDances = {
  // Pod Grapple: the pod throws its claw on a wire and reels in.
  wire: {
    back: () => { const g = so(0.28, 0.44); if (g > 0) F(1 - s(0.62, 0.86), () => { for (const r of [26, 42]) for (let i = 0; i < 6; i++) B(...at(0, -8, (i * TAU) / 6 + u * 2, r * g), ...at(0, -8, ((i + 1) * TAU) / 6 + u * 2, r * g), 2, r > 30 ? X.iron : X.bone); }); },
    front: () => { const f = si(0.02, 0.26), pull = up(0.36, 0.46, 0.56, 0.7), x = -74 + 74 * f - 12 * pull; F(1 - s(0.66, 0.86), () => { pod(-78 - 6 * pull, -46); if (f > 0) { B(-64, -44, x - 10, -8, 3.4, X.black); L(-64, -44, x - 10, -8, X.steel); const c = so(0.24, 0.32); for (const d of [-1, 1]) { B(x - 10, -8, x + 6, -8 + d * (24 - 6 * c), 5, X.black); B(x + 6, -8 + d * (24 - 6 * c), x + 20 - 4 * c, -8 + d * (12 - 6 * c), 5, X.black); B(x - 10, -8, x + 6, -8 + d * (24 - 6 * c), 2.4, X.steel); B(x + 6, -8 + d * (24 - 6 * c), x + 20 - 4 * c, -8 + d * (12 - 6 * c), 2.4, X.bone); } D(x - 10, -8, 4, X.red); } }); contact(0.28, 2, -8, 13); sparks(0.3, 12, -8, X.bone, X.gold, 56); },
  },
  // Black Box Cut: a black cube opens behind, one white line comes down.
  box: {
    back: () => { const g = so(0, 0.24), o = so(0.28, 0.46); F(1 - s(0.62, 0.86), () => { const r = 26 * g + 6 * o; for (const d of [-1, 1]) W(d * 20 * o, -14, 1, d * 0.3 * o, () => { const q = d < 0 ? [[-r, -r], [0, -r], [0, r], [-r, r]] : [[0, -r], [r, -r], [r, r], [0, r]]; P(q, X.black); for (let i = 0; i < 4; i++) L(...q[i], ...q[(i + 1) % 4], X.bone); L(d * r * 0.5, -r, d * r * 0.5, r, X.iron); }); }); },
    front: () => { const f = si(0.12, 0.28), q = s(0.36, 0.64); if (f > 0 && q < 1) swath((k) => { const an = -2.5 + 3.4 * k; return [-20 + 34 * cos(an), -14 + 52 * sin(an)]; }, 13 * (1 - q), q, f, X.bone, WHITE, X.black, 16); const a = -2.5 + 3.4 * f; F(s(0.04, 0.12) * (1 - s(0.5, 0.72)), () => katana(-20 + 34 * cos(a), -14 + 52 * sin(a), a + 0.5, 46, X.bone)); contact(0.28, 4, -10, 15); squares(0.29, 16, -10); },
  },
};
export const yorhaBladeStrike = dances("yorha_blade", "2B", yorhaDances, "wire", 6401);

const yorha = firstStar("yorha_blade", { by: "2B" }, {
  seeds: 6410,
  tell: () => { // the pod scans: four corners close and lock
    const g = so(0, 0.56), k = up(0, 0.1, 0.86, 1); F(k, () => { pod(-72, -48); const r = 62 - 36 * g, c = u > 0.58 ? X.red : X.bone; for (const dx of [-1, 1]) for (const dy of [-1, 1]) { B(dx * r, -6 + dy * r, dx * (r - 14), -6 + dy * r, 3.4, c); B(dx * r, -6 + dy * r, dx * r, -6 + dy * (r - 14), 3.4, c); } const y = -6 - 30 + 60 * ((u * 3) % 1); L(-r, y, r, y, c); L(-66, -42, -r, -6 - r, X.red, 0.6); });
  },
  ult: {
    is: "Ba thanh kiếm dựng quanh sau lưng rồi lần lượt đâm vào, một vệt cắt trắng chém dọc cả sân, lông vũ đen trắng rơi", d: 1.2,
    back: () => { hush(up(0, 0.08, 0.55, 0.84)); const g = so(HIT, HIT + 0.12); if (g > 0) F(1 - s(0.66, 0.9), () => { D(0, -16, 52 * g, X.bone); D(0, -16, 47 * g, X.black); O(0, -16, 58 * g, 1.6, X.iron); for (let i = 0; i < 12; i++) petal(0, -16, (i * TAU) / 12 + u, 46 * g, 7, X.iron, X.bone); }); },
    front: () => { [[-2.5, 0.04], [-0.6, 0.11], [-1.6, 0.18]].forEach(([an, t], i) => { const f = si(t, t + 0.09), q = s(0.5 + i * 0.04, 0.7), d = 70 - 62 * f; if (s(0, t) > 0.2 && q < 1) F(1 - q, () => katana(...at(0, -8, an, d), an + PI, 40, i % 2 ? X.black : X.bone)); contact(t + 0.09, ...at(0, -8, an, 8), 7); }); const f = si(0.34, 0.4), q = s(0.48, 0.74); if (f > 0 && q < 1) { swath((k) => [6 - 12 * k, -104 + 130 * k], 15 * (1 - q), q * 0.6, f, X.bone, WHITE, X.black, 14); } contact(0.4, 0, -8, 18); squares(0.41, 18, -8, 82); thrown(0.44, 12, -PI / 2, 3, 46, feather, { fall: 62, y: -30, life: 0.56 }); roll(0.4, 0, 8, 80, C[1], X.bone); scar(0.4, -40, 40, 3); },
  },
  fin: {
    is: "Trăng trắng viền đen dâng sau lưng, hai thanh kiếm trắng và đen chém bắt chéo, lông vũ tung lên", d: 0.8,
    back: () => { const g = so(0, 0.24); F(1 - s(0.64, 0.88), () => { D(0, -30 + 14 * (1 - g), 44 * g, X.black); D(0, -30 + 14 * (1 - g), 40 * g, X.bone); D(12, -40 + 14 * (1 - g), 32 * g, C[2]); }); },
    front: () => { const f = si(0.08, 0.26), q = s(0.4, 0.68); for (const d of [-1, 1]) { const A = [d * 62, -62], Z0 = [-d * 40, 22], x = A[0] + (Z0[0] - A[0]) * f, y = A[1] + (Z0[1] - A[1]) * f; if (f > 0 && q < 1) { swath((k) => [A[0] + (Z0[0] - A[0]) * k, A[1] + (Z0[1] - A[1]) * k], 11 * (1 - q), q, f, d < 0 ? X.bone : X.black, d < 0 ? WHITE : X.steel, d < 0 ? X.black : X.bone, 12); F(1 - q, () => katana(x, y, Math.atan2(Z0[1] - A[1], Z0[0] - A[0]), 44, d < 0 ? X.bone : X.iron)); } } contact(0.26, 0, -18, 17); squares(0.28, 14, -18, 70); thrown(0.3, 14, -PI / 2, 4, 56, feather, { fall: 60, y: -20, life: 0.66 }); },
  },
});
export const yorhaBladeStar1 = yorha.star1;
export const yorhaBladeFinish = yorha.finish;

// ---- byakugan_princess
/** A palm print of chakra: heel, four fingers and a thumb, fingers along -y. */
const palmAt = (x, y, k, rot, c = C[2]) => W(x, y, k, rot, () => { for (const [grow, col] of [[2, X.black], [0, c]]) { E(0, 3, 9 + grow, 8 + grow, col); for (const [dx, len] of [[-7, 12], [-2.4, 15], [2.4, 14], [7, 11]]) B(dx, -2, dx * 1.25, -2 - len, 4.2 + grow, col); B(-7, 6, -15, -2, 4.6 + grow, col); } D(0, 3, 3.6, C[3]); D(0, 3, 1.6, WHITE); });
/** The eight trigrams, flat on (x, y). */
const bagua = (x, y, r, sq, rot, c) => { for (let i = 0; i < 8; i++) { const an = (i * TAU) / 8 + rot, q = (a, d) => [x + cos(a) * d, y + sin(a) * d * sq]; B(...q(an - PI / 8, r), ...q(an + PI / 8, r), 2.4, c); for (let k = 0; k < 3; k++) { const d = r * (0.6 + 0.11 * k); if ((i >> k) & 1) B(...q(an - 0.2, d), ...q(an + 0.2, d), 2, c); else { B(...q(an - 0.2, d), ...q(an - 0.05, d), 2, c); B(...q(an + 0.05, d), ...q(an + 0.2, d), 2, c); } } } };
/** Her eye: pale, no pupil, veins at the corner. */
const eye = (x, y, o, flip) => W(x, y, 1, 0, () => { P([[-20, 0], [-6, -9 * o], [10, -8 * o], [20, 0], [8, 7 * o], [-8, 7 * o]], X.black); P([[-16, 0], [-5, -6.6 * o], [9, -6 * o], [16, 0], [7, 5 * o], [-7, 5 * o]], X.bone); O(0, 0, 4.6 * o, 1.6, C[2]); for (const [dx, dy] of [[-27, -6], [-29, 1], [-26, 7]]) L(-19, 0, dx, dy, C[3]); }, 1, flip);

const byakuganDances = {
  // Soft Taps: two fingers, very quickly, on points only she can see.
  taps: {
    back: () => { const g = so(0, 0.3); F(1 - s(0.66, 0.9), () => bagua(0, 24, 58 * g, 0.2, u * 1.4, C[2])); },
    front: () => { const P0 = [[-6, -28], [9, -12], [-10, -4], [6, -34], [-3, 8], [12, 2], [-12, -18]]; P0.forEach(([x, y], i) => { const t = 0.05 + i * 0.045, g = s(t, t + 0.18), f = s(t - 0.05, t); if (f > 0 && f < 1) { B(x - 34 + 34 * f, y - 2, x - 12 + 12 * f, y, 4.6, X.black); B(x - 34 + 34 * f, y - 2, x - 12 + 12 * f, y, 2.4, C[3]); } if (g > 0 && g < 1) { D(x, y, 4 * (1 - g) + 1, WHITE); O(x, y, 3 + 13 * g, 2.4 * (1 - g) + 0.6, i % 2 ? C[2] : C[3], 1 - g * g); } }); F(up(0.36, 0.44, 0.62, 0.8), () => { for (let i = 0; i < 6; i++) L(...P0[i], ...P0[i + 1], C[3]); for (const q of P0) D(...q, 2.4, WHITE); }); contact(0.4, 0, -12, 9); },
  },
  // Polite Palm: one open hand, and the force goes right on through.
  push: {
    back: () => { for (let i = 0; i < 4; i++) { const g = s(0.27 + i * 0.05, 0.56 + i * 0.05); if (g > 0 && g < 1) E(10 + 62 * g, -10, 5 + 6 * g, 16 + 26 * g, i % 2 ? C[2] : C[3], 0.8 * (1 - g)); } },
    front: () => { const f = si(0, 0.26), x = -90 + 80 * f; F(1 - s(0.52, 0.74), () => { for (let i = 1; i < 4; i++) if (f < 1) palmAt(x - i * 16, -10, 1.4 - i * 0.25, PI / 2, C[1]); palmAt(x - 8 * s(0.3, 0.5), -10, 1.9, PI / 2); }); contact(0.27, 2, -10, 15); sparks(0.28, 10, -10, C[3], WHITE, 60); roll(0.3, 1, 5, 66, C[1], C[2]); },
  },
};
export const byakuganPrincessStrike = dances("byakugan_princess", "Hinata", byakuganDances, "taps", 6421);

const byakugan = firstStar("byakugan_princess", { by: "Hinata" }, {
  seeds: 6430,
  tell: () => { // her eyes open over the field, and the circle is drawn on the ground
    const o = so(0.16, 0.42), k = up(0, 0.12, 0.86, 1); F(k, () => { bagua(0, 24, 78 * so(0, 0.6), 0.2, u, C[2]); eye(-26, -54, o, false); eye(26, -54, o, true); glint(-26, -54, 9 * up(0.42, 0.55, 0.66, 0.85), WHITE); glint(26, -54, 9 * up(0.46, 0.59, 0.7, 0.89), WHITE); });
  },
  ult: {
    is: "Trận bát quái hiện sau lưng; chưởng đánh vào từ mọi phía theo cấp số 2, 4, 8, rồi một chưởng cuối đẩy bung cả trận", d: 1.2,
    back: () => { hush(up(0, 0.08, 0.6, 0.86)); const g = so(0, HIT), z = so(0.55, 0.7); F(1 - s(0.72, 0.94), () => { bagua(0, -14, (56 + 14 * z) * g, 1, u * 2.4, C[2]); bagua(0, -14, (38 + 26 * z) * g, 1, -u * 3, C[1]); bagua(0, 24, 76 * g, 0.2, u, C[3]); }); },
    front: () => { for (let i = 0; i < 14; i++) { const t = 0.08 + i * 0.03, an = (i % 2 ? PI : 0) + ((((i * 5) % 7) - 3) * 0.34), f = si(t - 0.06, t), q = s(t, t + 0.1), d = 50 - 36 * f; if (f > 0 && q < 1) F(1 - q, () => palmAt(...at(0, -10, an, d), 0.78, an - PI / 2)); contact(t, ...at(0, -10, an, 12), 5); } const f = si(0.5, 0.56), q = s(0.62, 0.8); if (f > 0 && q < 1) F(1 - q, () => palmAt(-70 + 62 * f, -10, 2.1, PI / 2)); contact(0.56, 0, -10, 18); for (let i = 0; i < 3; i++) { const g = s(0.56 + i * 0.05, 0.84 + i * 0.05); if (g > 0 && g < 1) O(0, -10, 14 + 60 * g, 4 * (1 - g) + 0.6, i % 2 ? C[2] : WHITE, 1 - g); } sparks(0.57, 16, -10, C[3], C[2], 80); roll(0.56, 0, 8, 82, C[1], C[2]); },
  },
  fin: {
    is: "Hai đầu sư tử chakra gầm sau lưng, song chưởng ập vào từ hai phía", d: 0.8,
    back: () => { const g = so(0, 0.24), j = up(0.14, 0.26, 0.4, 0.6); F(1 - s(0.66, 0.9), () => { for (const d of [-1, 1]) beast(d * (50 - 8 * j), -26 + 22 * (1 - g), 24 * g, -d, 0.3 + 0.7 * j); }); },
    front: () => { const f = si(0.08, 0.26), q = s(0.46, 0.68); for (const d of [-1, 1]) if (f > 0 && q < 1) F(1 - q, () => { for (let i = 1; i < 4; i++) if (f < 1) palmAt(d * (72 - 56 * f + i * 13), -10, 1.3 - i * 0.22, -d * PI / 2, C[1]); palmAt(d * (72 - 56 * f), -10, 1.45, -d * PI / 2); }); contact(0.27, 0, -10, 18); for (let i = 0; i < 2; i++) { const g = s(0.28 + i * 0.07, 0.6 + i * 0.07); if (g > 0 && g < 1) O(0, -10, 16 + 46 * g, 4 * (1 - g) + 0.6, i ? C[2] : WHITE, 1 - g); } sparks(0.29, 14, -10, C[3], C[2], 72); roll(0.3, 0, 8, 76, C[1], C[2]); scar(0.3, -34, 34, 3); },
  },
});
export const byakuganPrincessStar1 = byakugan.star1;
export const byakuganPrincessFinish = byakugan.finish;
