// The first-star ultimate of the three heroines whose opening star was a stock effect, and the finisher of two of them.
// Same order as the heroes' (heroes/first-star.js): a tell, a held breath, one blow at HIT, and what the blow leaves.
import { u, C, h, a, X, s, so, si, up, at, B, L, D, E, O, S as P, petal, W, F, firstStar, sin, cos, PI, abs, min, max, TAU, WHITE, clamp } from "../heroes/_kit.js";
import { HIT, contact, hush, thrown, roll, scar, curve, swath } from "../heroes/_blow.js";

// ---- bamboo_demon: Nezuko Kamado
const PINK = X.pink;
/** Blood that burns: a hooked tongue, wine outside, pink, and a pale heart. */
const bloodFire = (x, y, H, lean = 0, t = 0) => { if (H < 3) return; const w = H * 0.3, n = lean + 5 * sin(u * 26 + t); for (const [k, c] of [[1, X.wine], [0.74, PINK], [0.4, C[3]]]) P([[x - w * k, y], [x - w * 0.9 * k, y - H * 0.36 * k], [x - w * 0.2 * k + n * 0.3, y - H * 0.62 * k], [x + n, y - H * k], [x + w * 0.45 * k + n * 0.4, y - H * 0.55 * k], [x + w * 0.95 * k, y - H * 0.42 * k], [x + w * k, y]], c); };
/** A stalk of bamboo standing on (x, 25), leaning by an; cut off slantwise at the top. */
const stalk = (x, H, an, w = 9) => W(x, 26, 1, an, () => { P([[-w / 2 - 1.5, 0], [-w / 2 - 1.5, -H], [w / 2 + 1.5, -H - w], [w / 2 + 1.5, 0]], X.black); P([[-w / 2, 0], [-w / 2, -H], [w / 2, -H - w + 1], [w / 2, 0]], X.green); P([[-w / 2 + 1, 0], [-w / 2 + 1, -H], [-w / 2 + 3, -H - 1], [-w / 2 + 3, 0]], X.leaf); for (let y = 14; y < H; y += 19) { B(-w / 2 - 1, -y, w / 2 + 1, -y, 3, X.black); L(-w / 2, -y - 2, w / 2, -y - 2, X.leaf); } P([[-w / 2, -H], [w / 2, -H - w + 1], [w / 2 - 2, -H - 1]], C[3]); });
const leaf = (x, y, an, k = 1) => petal(x, y, an, 14 * k, 3.4 * k, X.leaf, X.green);
/** Her leg, hip at the origin, foot down the +y axis: bare shin, white leg wrap, sandal; the kimono skirt flies behind. */
const leg = (len, trail) => {
  P([[-14, -10], [15, -12], [17, len * 0.34], [4, len * 0.42], [-16 - 26 * trail, len * 0.3], [-34 * trail - 14, len * 0.06]], X.black); P([[-11, -8], [12, -9], [14, len * 0.31], [3, len * 0.37], [-14 - 23 * trail, len * 0.26], [-30 * trail - 11, len * 0.05]], PINK);
  for (let i = 0; i < 5; i++) { const x = -20 * trail + i * 6, y = len * (0.06 + 0.05 * (i % 2) * 2); star6(x, y, 4.4); }
  P([[-10, len * 0.28], [10, len * 0.28], [8, len * 0.86], [-7, len * 0.86]], X.black); P([[-8, len * 0.28], [8, len * 0.28], [6, len * 0.84], [-5, len * 0.84]], X.skin);
  P([[-9, len * 0.5], [9, len * 0.5], [7, len * 0.86], [-7, len * 0.86]], X.bone); for (let i = 0; i < 4; i++) B(-8, len * (0.55 + i * 0.09), 8, len * (0.52 + i * 0.09), 2, X.wine);
  P([[-10, len * 0.84], [9, len * 0.84], [28, len * 0.95], [29, len + 1], [-11, len + 1]], X.black); P([[-8, len * 0.86], [8, len * 0.86], [25, len * 0.95], [25, len * 0.98], [-8, len * 0.98]], X.bone); B(8, len * 0.88, 17, len * 0.98, 3, X.red);
};
const star6 = (x, y, r) => { for (let i = 0; i < 3; i++) { const an = i * PI / 3 + PI / 6; L(...at(x, y, an, r), ...at(x, y, an, -r), C[1]); } };

// ---- crimson_magus: Rin Tohsaka
/** A cut ruby, table up: four flat tones, no blend. */
const ruby = (x, y, k, rot = 0, half = 0) => W(x, y, k, rot, () => {
  const f = half < 0 ? (v) => min(v, 0) : half > 0 ? (v) => max(v, 0) : (v) => v, q = (pts, c) => P(pts.map(([X0, Y]) => [f(X0), Y]), c);
  q([[-14, -11], [14, -11], [24, 0], [0, 27], [-24, 0]], X.black); q([[-12, -8.6], [12, -8.6], [20.5, 0], [0, 23], [-20.5, 0]], X.wine); q([[-20.5, 0], [-8, 0], [0, 23]], X.red); q([[-12, -8.6], [-4, -8.6], [-8, 0], [-20.5, 0]], PINK); q([[-4, -8.6], [5, -8.6], [9, 0], [-8, 0]], X.red); q([[-8, 0], [9, 0], [0, 23]], X.red); q([[-8, 0], [-2, 0], [0, 23]], PINK);
});
/** Her pointing hand: a red sleeve, a fist, one finger out along +x, the crest lit along the forearm. */
const gun = (kick, lit) => {
  P([[-44, -16], [-16, -11], [-14, 11], [-44, 19]], X.black); P([[-44, -13], [-18, -8], [-17, 8], [-44, 16]], X.red); B(-18, -10, -16, 10, 5, X.black);
  P([[-14, -10], [6, -12], [12, -6], [12, 9], [2, 14], [-13, 9]], X.black); P([[-12, -8], [5, -10], [10, -5], [10, 7], [1, 11], [-11, 7]], X.skin);
  W(8, -6, 1, -0.5 * kick, () => { P([[-3, -5], [24, -4], [29, 0], [24, 3], [-3, 5]], X.black); P([[-2, -3], [23, -2], [26, 0], [23, 1.4], [-2, 3]], X.skin); }); P([[-6, -8], [2, -9], [6, -21], [1, -23], [-5, -14]], X.black); P([[-4, -9], [1, -9], [4, -20], [1.4, -20.6], [-3, -13]], X.skin);
  for (let i = 0; i < 3; i++) B(3, -1 + i * 4, 10, -1 + i * 4, 1.6, X.brown);
  for (let i = 0; i < 4; i++) { const k = clamp(lit * 4 - i); if (k > 0) { L(-42 + i * 9, -6 + 5 * (i % 2), -42 + (i + k) * 9, -6 + 5 * ((i + 1) % 2), C[3]); L(-42 + i * 9, 6 - 4 * (i % 2), -42 + (i + k) * 9, 6 - 4 * ((i + 1) % 2), C[3]); } }
};
/** A Gandr: a black clot of sickness with a red skin and a dragging tail. */
const clot = (x, y, r, tail) => { P([[x - tail, y], [x - r * 0.4, y - r - 2.4], [x + r, y], [x - r * 0.4, y + r + 2.4]], X.red); D(x, y, r + 2.4, X.red); P([[x - tail * 0.8, y], [x, y - r], [x + r, y], [x, y + r]], X.black); D(x, y, r, X.black); D(x + r * 0.25, y - r * 0.3, r * 0.3, C[3]); };
const jewel = (x, y, r, c, hi, rot = 0) => W(x, y, r / 6, rot, () => { P([[-4, -5], [4, -5], [7, 0], [0, 8], [-7, 0]], X.black); P([[-3, -3.6], [3, -3.6], [5, 0], [0, 6], [-5, 0]], c); P([[-3, -3.6], [0, -3.6], [-1, 0], [-5, 0]], hi); });

// ---- frost_spirit: Emilia
/** One lump of cut ice: rim, shaded face, lit face, ridge. pts runs round the outline from the top; ridge is the inner line. */
const block = (pts, ridge) => { const m = pts.length; P(pts, C[1]); const c = pts.reduce(([X0, Y], [x, y]) => [X0 + x / m, Y + y / m], [0, 0]), v = pts.map(([x, y]) => [x + (c[0] - x) * 0.1, y + (c[1] - y) * 0.06]); P(v, X.ice); P([...v.slice(0, (m >> 1) + 1), ...ridge.slice().reverse()], C[2]); for (let i = 1; i < ridge.length; i++) L(...ridge[i - 1], ...ridge[i], C[4]); };
/** Weapons of ice, all pointing down, tip at the origin. */
const ICE = {
  sword: () => { block([[0, 0], [11, -16], [9, -74], [-9, -74], [-11, -16]], [[0, -2], [0, -74]]); P([[-30, -80], [0, -73], [30, -80], [22, -68], [0, -64], [-22, -68]], C[1]); P([[-25, -77], [0, -71], [25, -77], [20, -70], [0, -67], [-20, -70]], X.ice); B(0, -78, 0, -98, 7, C[1]); B(0, -79, 0, -97, 3.4, X.ice); P([[0, -112], [8, -103], [0, -94], [-8, -103]], C[2]); },
  spear: () => { B(0, -26, 0, -100, 5, C[1]); B(0, -26, 0, -100, 2.4, X.ice); block([[0, 0], [10, -20], [4, -36], [-4, -36], [-10, -20]], [[0, -2], [0, -36]]); },
  axe: () => { B(0, -8, 0, -86, 6, C[1]); B(0, -8, 0, -86, 3, X.ice); block([[4, -12], [28, -2], [33, -20], [28, -40], [4, -32]], [[4, -22], [31, -20]]); P([[-3, -14], [-14, -22], [-3, -30]], C[2]); },
  hammer: () => { B(0, -18, 0, -88, 7, C[1]); B(0, -18, 0, -88, 3, X.ice); block([[-24, 0], [24, 0], [27, -12], [24, -26], [-24, -26], [-27, -12]], [[-26, -13], [26, -13]]); },
};
const flake = (x, y, r, rot) => { for (let i = 0; i < 3; i++) { const an = rot + i * PI / 3; L(...at(x, y, an, r), ...at(x, y, an, -r), i ? X.ice : WHITE); } };
/** Ice that has climbed the target: a jagged coffin around it, its lower edge on the floor. */
const coffin = (g, split, side) => W(side * 10 * split, 0, 1, side * 0.34 * split, () => { const V = side < 0 ? [[0, -58], [-12, -50], [-18, -34], [-30, -26], [-26, -4], [-36, 26], [2, 26], [-4, 6], [5, -12], [-3, -34]] : [[0, -58], [10, -44], [22, -40], [24, -18], [33, -8], [35, 26], [2, 26], [-4, 6], [5, -12], [-3, -34]]; const q = V.map(([x, y]) => [x * (0.6 + 0.4 * g), 26 + (y - 26) * 0.8 * g]); P(q, C[1]); P(q.map(([x, y]) => [x * 0.88 + side * 1.4, 26 + (y - 26) * 0.94 - 1]), side < 0 ? X.ice : C[2]); P([q[1], q[2], q[4], [q[4][0] * 0.4, q[4][1]]], side < 0 ? C[4] : X.ice, 0.9); L(...q[9], ...q[7], C[4]); });

const seeds = { bamboo_demon: 5960, crimson_magus: 5970, frost_spirit: 5980 };
const make = (id, by, moves) => firstStar(id, { by }, { ...moves, seeds: seeds[id] });

const bamboo = make("bamboo_demon", "Nezuko", {
  tell: () => { // the moon, a heel drawn up across it, and one bamboo leaf falling past
    const g = so(0, 0.4), k = up(0.02, 0.2, 0.86, 1); F(k, () => { D(-6, -30, 30 * g, C[1]); D(-6, -30, 27 * g, C[3]); D(-14, -38, 5, C[2]); D(4, -24, 3.4, C[2]); W(-28, -6, 0.62, -2.5 + 0.2 * s(0.5, 1), () => leg(74, 0.6)); }); leaf(36 - 24 * s(0, 1) + 8 * sin(u * 9), -46 + 66 * s(0, 1), u * 7, 1.1);
  },
  ult: {
    is: "Gót chân bổ từ trên trăng xuống như lưỡi rìu, nền gãy hình chữ V; rừng tre sau lưng bị phạt xéo, máu bén lửa hồng dọc theo vết gãy", d: 0.75,
    back: () => {
      hush(up(0, 0.1, 0.5, 0.86)); const g = so(HIT - 0.04, HIT + 0.12), fall = si(0.42, 0.84); F(1 - s(0.72, 0.92), () => { [[-66, 58, -0.1], [-40, 78, 0.05], [-16, 66, -0.03], [22, 84, 0.06], [46, 62, -0.05], [64, 74, 0.12]].forEach(([x, H, an], i) => stalk(x, H * g, an + (an > 0 ? 0.5 : -0.5) * fall * (0.6 + 0.4 * h(i)), 9 + (i % 3) * 2)); });
      const f = so(HIT + 0.02, 0.44) * (1 - 0.8 * s(0.6, 0.94)); F(1 - s(0.84, 0.98), () => { [-54, -33, 30, 52].forEach((x, i) => bloodFire(x, 27, (44 + 22 * h(i + 3)) * f, x > 0 ? 8 : -8, i)); }); roll(HIT, 0, 8, 80, X.wine, C[1]);
    },
    front: () => {
      const f = si(0, HIT), z = s(0.44, 0.62), an = -3 + 2.05 * f; // the heel comes down in front of her and stays planted
      if (f > 0.1) swath((k) => { const t = -3 + 2.05 * k + PI / 2; return [-60 + 76 * cos(t), -44 + 76 * sin(t)]; }, 22 * (1 - s(0.3, 0.52)), max(0, s(0.12, 0.5)), f, PINK, C[3], X.wine, 16);
      F(1 - z, () => W(-60, -44, 1, an, () => leg(80, 1 - 0.5 * s(HIT, 0.4))));
      contact(HIT, 3, 0, 17);
      const g = so(HIT, HIT + 0.08); if (g > 0) F(1 - s(0.82, 0.98), () => { for (const d of [-1, 1]) { P([[d * 2, 27], [d * 20, 27 - 22 * g], [d * 46, 27 - 15 * g], [d * 62, 27]], X.black); P([[d * 6, 27], [d * 21, 27 - 18 * g], [d * 43, 27 - 12 * g], [d * 54, 27]], X.brown); P([[d * 20, 27 - 22 * g], [d * 46, 27 - 15 * g], [d * 43, 27 - 11 * g], [d * 21, 27 - 17 * g]], C[2]); } });
      const b = so(0.26, 0.46) * (1 - 0.7 * s(0.62, 0.92)); F(1 - s(0.8, 0.96), () => { [[-13, 1.1], [12, 0.9], [0, 1.35]].forEach(([x, k], i) => bloodFire(x, 26, 44 * k * b, i === 1 ? 7 : -5, i + 5)); });
      thrown(HIT, 12, -PI / 2, 3.4, 74, (x, y, i, k) => leaf(x, y, k * 8 + i, 1.1), { fall: 60, life: 0.8 });
    },
  },
});

const crimson = make("crimson_magus", "Rin", {
  tell: () => { // she takes aim: the crest lights up the arm, line by line, and the clot gathers on the fingertip
    const g = so(0, 0.24), k = up(0, 0.16, 0.88, 1); F(k, () => { W(-76 - 14 * (1 - g), -4, 1, 0, () => gun(0, s(0.14, 0.76))); const c = so(0.3, 0.9); D(-36, -10, 8 * c + 2, X.red); D(-36, -10, 7 * c, X.black); for (let i = 0; i < 6; i++) { const f = s(0.24 + i * 0.08, 0.5 + i * 0.08), an = i * 2.4; if (f > 0 && f < 1) D(...at(-36, -10, an, 26 * (1 - f)), 2.6, i % 2 ? X.red : C[3]); } });
  },
  ult: {
    is: "Ngón tay chĩa thẳng như nòng súng, dấu phép sáng dọc cánh tay; một viên nguyền đen viền đỏ khoan thủng bóng con mồi, bóng ma sau lưng gục theo", d: 1.2,
    back: () => { // the target's own shadow stands up behind it, takes the hole, and slumps
      hush(up(0, 0.08, 0.5, 0.8)); const g = so(HIT, HIT + 0.12), z = si(0.5, 0.84); F(1 - s(0.72, 0.92), () => W(6, 27, 1, 0.5 * z, () => { const H = g * (1 - 0.6 * z); for (const [k, c] of [[1, X.black], [0.92, X.wine]]) { P([[-44 * k, 2], [-52 * k, -42 * H], [-30 * k, -58 * H * k], [-20 * k, -86 * H * k], [0, -78 * H * k], [20 * k, -86 * H * k], [30 * k, -58 * H * k], [56 * k, -38 * H], [44 * k, 2]], c); for (const d of [-1, 1]) for (let i = 0; i < 3; i++) P([[d * 44 * k, -(34 - i * 6) * H], [d * (66 + 5 * i) * k, (-46 + i * 16) * H], [d * 42 * k, -(20 - i * 6) * H]], c); } for (const d of [-1, 1]) P([[d * 5, -62 * H], [d * 14, -69 * H], [d * 13, -60 * H]], C[3]); }));
      const t = so(HIT + 0.01, HIT + 0.2), q = s(0.34, 0.56); if (t > 0 && q < 1) swath((k) => [10 + 74 * k, -10 + 6 * sin(k * 4)], 20 * (1 - q), q, t, X.black, C[3], X.red, 10);
    },
    front: () => {
      const j = up(HIT - 0.06, HIT - 0.03, 0.2, 0.5), z = s(0.52, 0.68); F(1 - z, () => W(-76 - 12 * j, -4 - 3 * j, 1, -0.16 * j, () => gun(j, 1 - s(0.3, 0.52))));
      const f = s(HIT - 0.06, HIT); if (f > 0 && f < 1) clot(-40 + 40 * f, -10, 12, 46); if (u < HIT - 0.06) { D(-36, -10, 11 + 2 * sin(u * 90), X.red); D(-36, -10, 9, X.black); }
      for (let i = 0; i < 4; i++) { const t = HIT + 0.05 + i * 0.045, k = s(t, t + 0.055), y = [-22, 4, -30, -4][i]; if (k > 0 && k < 1) clot(-44 + 44 * k, -10 + (y + 10) * k, 6, 30); contact(t + 0.05, 2, y, 6); } // the small ones nobody counts
      contact(HIT, 0, -10, 17);
      const g = so(HIT, HIT + 0.08), c = si(0.5, 0.74); F(1 - s(0.68, 0.84), () => { const r = 17 * g * (1 - 0.7 * c); if (r > 1) { P(curve((k) => at(0, -10, k * TAU, r * (1.5 + (((k * 14) | 0) % 2 ? 0.45 : -0.1))), 14).slice(0, 14), X.red); D(0, -10, r * 1.28, X.black); O(0, -10, r * 0.8, 1.8, C[3]); O(0, -10, r * 0.44, 1.4, X.red); } });
      const v = so(0.3, 0.6); if (v > 0) F(1 - s(0.78, 0.94), () => { for (let i = 0; i < 7; i++) { const an = i * TAU / 7 + 0.3, m = at(0, -8, an, 19 * v), e0 = at(m[0], m[1], an + (i % 2 ? 0.8 : -0.8), 14 * v); B(...at(0, -8, an, 8), ...m, 3.4, X.black); B(...m, ...e0, 2.4, X.red); } }); // sickness spreading in the body
      const m = [[X.red, PINK], [X.blue, X.ice], [X.leaf, C[3]], [C[2], C[3]], [X.purple, X.pink]]; for (let i = 0; i < 5; i++) { const t = 0.32 + 0.05 * i, k = s(t, t + 0.22), b = k < 1 ? 22 - 100 * k * (1 - k) * (0.7 + 0.3 * h(i)) : 22; if (k > 0) F(1 - s(0.84, 0.98), () => jewel(-62 + i * 7 - 14 * k * (2 - i) * 0.7, b, 7, ...m[i], k < 1 ? k * 9 : 0.4 * (i - 2))); } // spent jewels drop out of her sleeve like cartridges
      scar(HIT + 0.02, -30, 34, 4);
    },
  },
  fin: {
    is: "Mặt dây hồng ngọc gia truyền văng qua như quả lắc, vỡ làm đôi đúng nhát đập và trút hết của để dành xuống sàn", d: 0.8,
    back: () => { const g = so(0.26, 0.4), z = 1 - s(0.6, 0.86); F(z, () => { P([[-17 * g, 27], [-34 * g, -20], [-19 * g, -70], [19 * g, -70], [34 * g, -20], [17 * g, 27]], X.wine); P([[-10 * g, 27], [-22 * g, -20], [-12 * g, -70], [2 * g, -70], [5 * g, -20], [2 * g, 27]], X.red); for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const x = d * (38 + i * 13), H = (54 - i * 13) * g; P([[x - 6, 27], [x - 9, 27 - H * 0.7], [x + d * 4, 27 - H], [x + 9, 27 - H * 0.6], [x + 6, 27]], i % 2 ? X.red : X.wine); } }); roll(0.28, 0, 6, 74, C[1], C[2]); },
    front: () => {
      const f = si(0, 0.26), an = 1.35 * (1 - f), [x, y] = [-4 - 96 * sin(an) * 0.95, -74 + 70 * cos(an) - 2], k = so(0.26, 0.5), z = s(0.54, 0.74);
      if (u < 0.3) { const n = 9; for (let i = 0; i < n; i++) { const t = i / n; D(-4 + (x + 4) * t, -84 + (y + 74) * t, 3, X.brown); D(-4 + (x + 4) * t, -84 + (y + 74) * t, 1.8, X.gold); } }
      if (k === 0) { swath((t) => { const b = 1.35 * (1 - t); return [-4 - 91 * sin(b), -76 + 70 * cos(b)]; }, 22, max(0, f - 0.5), f, X.red, PINK, X.wine, 12); ruby(x, y, 1.12, -an * 0.8); }
      else F(1 - z, () => { ruby(-6 - 30 * k, -6 - 12 * k + 30 * z, 1.12, -0.7 * k, -1); ruby(2 + 30 * k, -6 - 12 * k + 30 * z, 1.12, 0.7 * k, 1); });
      contact(0.26, 0, -4, 17);
      const m = [[X.gold, C[3]], [X.blue, X.ice], [X.gold, C[3]], [X.leaf, C[3]], [X.gold, C[3]], [X.purple, X.pink]]; for (let i = 0; i < 18; i++) { const t = 0.27 + 0.1 * h(i), b = s(t, t + 0.34 + 0.14 * h(i + 2)), X0 = (h(i + 5) - 0.5) * 120 * b; if (b <= 0) continue; const Y = min(22, -8 + 30 * b * b - (60 + 50 * h(i + 7)) * b * (1 - b)); F(1 - s(0.84, 0.98), () => { if (i % 3) { E(X0, Y, 5.4 * (0.35 + 0.65 * abs(cos(b * 12 + i))) + 1, 5.6, X.brown); E(X0, Y, 5.4 * (0.35 + 0.65 * abs(cos(b * 12 + i))), 4.4, X.gold); L(X0 - 1, Y - 2, X0 - 1, Y + 2, C[3]); } else jewel(X0, Y, 7, ...m[i % 6], b * 5 + i); }); }
    },
  },
});

const frost = make("frost_spirit", "Emilia", {
  tell: () => { // one great snowflake is drawn over the target, arm by arm; its centre is where the sword will come from
    const k = up(0, 0.1, 0.8, 1); F(k, () => { for (let i = 0; i < 6; i++) { const g = so(i * 0.09, 0.24 + i * 0.09), an = i * PI / 3 + PI / 6 + u * 0.4, q = at(0, -36, an, 36 * g); B(0, -36, ...q, 5, C[1]); B(0, -36, ...q, 2.4, X.ice); for (const [d, l] of [[17, 11], [27, 8]]) if (36 * g > d) for (const b of [-1, 1]) B(...at(0, -36, an, d), ...at(...at(0, -36, an, d), an + b, l), 2.4, C[2]); } D(0, -36, 5, C[2]); }); const f = s(0.3, 1); for (let i = 0; i < 7; i++) flake(-50 + i * 17 + 5 * sin(f * 6 + i), -50 + 72 * f * (0.7 + 0.3 * h(i)), 3 + 2 * h(i + 4), f * 3 + i);
  },
  ult: {
    is: "Một thanh đại kiếm băng rơi thẳng xuống, đông con mồi thành quan tài băng; thương, rìu, búa băng cắm quanh sau lưng, rồi khối băng nứt làm đôi", d: 1.2,
    back: () => {
      hush(up(0, 0.08, 0.6, 0.86)); [["spear", -64, -0.32, 0.9], ["axe", -36, -0.14, 0.9], ["hammer", 38, 0.16, 0.86], ["spear", 66, 0.34, 0.86]].forEach(([w, x, an, k], i) => { const t = HIT + 0.07 + [0.1, 0, 0.05, 0.15][i], f = si(t - 0.08, t); if (f > 0) F(1 - s(0.76, 0.94), () => { W(x + (x > 0 ? 40 : -40) * (1 - f), 24 - 100 * (1 - f), k, an, ICE[w]); if (f === 1) for (const d of [-1, 1]) P([[x + d * 3, 27], [x + d * 8, 12], [x + d * 16, 27]], C[2]); }); });
      const g = so(HIT, 0.4); F(1 - s(0.8, 0.96), () => { for (const d of [-1, 1]) for (let i = 0; i < 5; i++) { const x = d * (30 + i * 13), H = (30 - i * 4.4 + 9 * h(i + d + 3)) * clamp(g * 1.6 - i * 0.12); P([[x - 7, 27], [x + d * 6, 27 - H], [x + 7, 27]], C[1]); P([[x - 5, 27], [x + d * 5, 27 - H * 0.88], [x, 27]], X.ice); } });
    },
    front: () => {
      const f = si(0, HIT), z = s(0.6, 0.66); F(1 - z, () => W(0, 14 - 112 * (1 - f), 0.78, 0, ICE.sword)); if (f < 1) for (let i = 0; i < 4; i++) L(-15 + i * 10, -70, -15 + i * 10, -8 - 60 * (1 - f), X.ice);
      contact(HIT, 0, 4, 17);
      const g = so(HIT + 0.02, HIT + 0.12), k = si(0.62, 0.88); if (g > 0) F(1 - s(0.84, 0.98), () => { coffin(g, k, -1); coffin(g, k, 1); }); if (u > 0.5 && u < 0.66) { const c = so(0.5, 0.6), V = [[0, -41], [-3, -22], [5, -4], [-4, 10], [2, 26]]; for (let i = 0; i < 4; i++) if (c * 4 > i) B(...V[i], ...V[i + 1], 3.4, C[0]); }
      contact(0.62, 0, -14, 10); thrown(HIT, 10, -PI / 2, 2.8, 66, (x, y, i, q) => P([at(x, y, i + q * 7, 7), at(x, y, i + q * 7 + 2.2, 4), at(x, y, i + q * 7 + 4, 4)], i % 3 ? X.ice : C[2]), { fall: 70, y: 16, life: 0.5 });
      thrown(0.63, 12, -PI / 2, 3, 60, (x, y, i, q) => P([at(x, y, i + q * 7, 7), at(x, y, i + q * 7 + 2.2, 4), at(x, y, i + q * 7 + 4, 4)], i % 3 ? X.ice : C[2]), { fall: 54, y: -14, life: 0.36 });
    },
  },
  fin: {
    is: "Bóng mèo tinh linh khổng lồ hiện sau lưng, hai hàm răng băng táp lại một tiếng rồi rơi vụn thành tuyết", d: 0.8,
    back: () => { // the spirit she made the pact with, as large as it really is
      const g = so(0, 0.2), z = 1 - s(0.62, 0.86); F(z, () => W(0, 26, 1, 0, () => { const H = g, q = (pts, c) => P(pts.map(([x, y]) => [x, y * H]), c); q([[-58, 0], [-66, -44], [-58, -92], [-36, -72], [36, -72], [58, -92], [66, -44], [58, 0]], C[1]); q([[-54, 0], [-61, -44], [-54, -83], [-36, -66], [36, -66], [54, -83], [61, -44], [54, 0]], C[2]); q([[-52, -56], [-51, -74], [-39, -62]], X.pink); q([[52, -56], [51, -74], [39, -62]], X.pink); const o = 1 - si(0.2, 0.28) * (1 - s(0.36, 0.44)); for (const d of [-1, 1]) { E(d * 41, -44 * H, 10, 9 * o + 1, X.black); E(d * 41, -44 * H, 7.6, 7 * o, C[3]); E(d * 41, -44 * H, 2.4, 6.4 * o, X.black); for (const y of [-26, -18]) L(d * 40, y * H, d * 78, (y - 5 + (y + 22) * 2) * H, C[3]); } }));
    },
    front: () => {
      const f = si(0.1, 0.27), k = so(0.27, 0.34) * (1 - so(0.34, 0.44)), z = si(0.54, 0.84), y = 46 * (1 - f) + 4 * k; F(s(0.03, 0.09) * (1 - s(0.7, 0.88)), () => { for (const d of [-1, 1]) for (let i = 0; i < 7; i++) { const x = (i - 3) * 13 + (d > 0 ? 6 : 0), H = [22, 34, 30, 40, 30, 34, 22][i], b = d > 0 ? 27 + y * 0.6 : -46 - y, t = b - d * H, dy = 40 * z * z * (0.5 + h(i)); P([[x - 8, b + dy], [x, t + dy], [x + 8, b + dy]], C[1]); P([[x - 6, b + dy], [x, t + d * 4 + dy], [x + 6, b + dy]], X.ice); P([[x + 1, b + dy], [x, t + d * 4 + dy], [x + 6, b + dy]], C[2]); } const b = -46 - y + 40 * z * z; P([[-54, b + 1], [-46, b - 10], [46, b - 10], [54, b + 1]], C[1]); P([[-48, b - 1], [-43, b - 8], [43, b - 8], [48, b - 1]], C[2]); });
      contact(0.27, 0, -10, 18); thrown(0.28, 14, 0, TAU, 66, (x, Y, i, q) => (i % 2 ? flake(x, Y, 5, q * 5 + i) : P([at(x, Y, i + q * 7, 7), at(x, Y, i + q * 7 + 2.2, 4), at(x, Y, i + q * 7 + 4, 4)], X.ice)), { fall: 40, y: -10 });
      const l = so(0.29, 0.6); F(1 - s(0.8, 0.96), () => { if (l > 0) { E(0, 25, 72 * l, 4, C[1]); E(0, 24.6, 62 * l, 2.6, X.ice); } });
    },
  },
});

export const bambooDemonStar1 = bamboo.star1;
export const crimsonMagusStar1 = crimson.star1;
export const crimsonMagusFinish = crimson.finish;
export const frostSpiritStar1 = frost.star1;
export const frostSpiritFinish = frost.finish;
