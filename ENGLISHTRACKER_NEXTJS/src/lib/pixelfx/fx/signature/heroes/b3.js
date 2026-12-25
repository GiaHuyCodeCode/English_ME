// Batch 3: pictures that replace the ones that could not be told apart with the hero and the logo hidden.
import { u, C, h, X, s, so, si, up, B, L, D, E, O, R, S as P, G, W, F, puff, petal, move, sin, cos, PI, abs, max, min, TAU, WHITE } from "./_kit.js";
import { HIT, contact, hush, thrown, roll, scar, swath } from "./_blow.js";

const out = (a, b) => 1 - s(a, b);
const gone = (a, b, fn) => F(out(a, b), fn);
const blow = (id, seed, d, is, back, front) => move(id, { is, d, back, front }, seed);

// ---- beast_tamer: Fang Over Fang. A spinning beast is a spindle of fur tufts with fangs and a red eye at the nose.
/** Head at (x, y), body trailing back against `an`. tone 0 is the white hound, 1 is Kiba. */
const twister = (x, y, an, k, tone = 0) => W(x, y, k, an, () => {
  const [a, b, c] = tone ? [X.brown, C[1], X.black] : [X.bone, X.straw, X.brown];
  for (let j = 6; j >= 0; j--) {
    const px = -8 - j * 9, r = 9 + j * 2.6, turn = u * 34 + j * 1.7;
    for (let i = 0; i < 6; i++) {
      const t = turn + i * TAU / 6, ca = cos(t), y0 = sin(t) * r;
      P([[px + 7, y0 * 0.45], [px - 3 + ca * 3, y0 * 1.05], [px - 15 - 4 * h(i + j), y0 * 1.3], [px - 5, y0 * 0.5]], ca > 0.25 ? a : ca > -0.45 ? b : c);
    }
  }
  P([[-10, -12], [-4, -22], [2, -10], [14, -5], [15, 0], [2, -1], [-10, 0]], a); P([[-10, 0], [2, 3], [12, 8], [2, 12], [-10, 10]], a);
  P([[-8, -12], [-5, -19], [-1, -11]], c); P([[-6, 0], [2, 0], [12, 6], [2, 4]], X.wine);
  for (let i = 0; i < 3; i++) { P([[2 + i * 4, -2], [3.6 + i * 4, 4], [5.4 + i * 4, -2]], WHITE); P([[1 + i * 4, 6], [3 + i * 4, 1], [4.6 + i * 4, 7]], WHITE); }
  D(1, -6, 2.4, X.red); D(15, -3, 2, X.black);
});
/** The fur thrown off and the claw furrows left behind. */
const fur = (t0, x, y, n, speed) => thrown(t0, n, -PI / 2, TAU, speed, (px, py, i, k) => B(px, py, px + 7 * cos(i + k * 8), py + 7 * sin(i + k * 8), 2.4, i % 3 ? X.bone : X.brown), { x, y, fall: 56 });
const claws = (t0, x, y, dir) => { const g = so(t0, t0 + 0.07); if (g > 0) F(out(0.62, 0.86), () => { for (let i = 0; i < 4; i++) swath((q) => [x + dir * (-26 + 52 * q) + (i - 1.5) * 9, y - 28 + 48 * q * q], 4.4, 0, g, i % 2 ? X.bone : C[3], WHITE, X.wine, 9); }); };

export const beastTamerFangs = blow("beast_tamer fangs", 9301, 0.8, "Người và chó cuộn thành hai lốc lông có nanh, khoan chéo nhau qua mục tiêu",
  () => { roll(0.3, 0, 7, 70, C[1], C[2]); gone(0.5, 0.7, () => { const f = si(0.04, 0.34); twister(-90 + 124 * f, -38 + 44 * f, 0.34, 0.95, 1); }); },
  () => { gone(0.56, 0.74, () => { const f = si(0.08, 0.34); twister(-96 + 130 * f, 18 - 34 * f, -0.26, 1.05, 0); }); contact(0.29, 0, -8, 14); claws(0.3, 0, -8, 1); claws(0.38, 0, -8, -1); fur(0.3, 0, -8, 18, 80); });
export const beastTamerStar1 = move("beast_tamer star 1", {
  is: "Song Nha: hai lốc lông có nanh, người và chó, lao từ hai phía khoan vào giữa rồi để lại vết vuốt chữ X", d: 1.2,
  tell: () => { gone(0.88, 1, () => { const f = so(0, 0.7), y = 6 + 5 * sin(u * 26); twister(-86 + 58 * f, y - 26, 0, 0.8, 1); twister(-66 + 52 * f, y + 6, 0, 0.8, 0); for (let i = 1; i < 5; i++) puff(-80 - 8 * i + 50 * f, 23, 7 - i, C[1], C[2]); }); },
  back: () => { hush(up(0, 0.08, 0.6, 0.9)); roll(HIT + 0.04, 0, 10, 96, C[1], C[2]); gone(0.68, 0.86, () => { for (let i = 0; i < 4; i++) swath((q) => { const an = q * TAU * 0.8 + i * PI / 2 + u * 22; return [cos(an) * 44, -8 + sin(an) * 18 + (i - 1.5) * 13]; }, 6, 0, so(HIT, HIT + 0.2), i % 2 ? X.brown : C[2], X.bone, C[0], 14); }); },
  front: () => { const f = si(0.02, HIT), back = so(HIT + 0.05, 0.5), x = 100 - 92 * f + 42 * back; gone(0.56, 0.74, () => { twister(-x, -18 + 10 * f, 0.12, 1.25, 1); W(x, -2 - 10 * f, 1, 0, () => twister(0, 0, PI - 0.12, 1.25, 0)); }); contact(HIT, 0, -8, 16); claws(HIT + 0.02, -6, -8, 1); claws(HIT + 0.09, 6, -8, -1); fur(HIT, 0, -8, 30, 100); scar(0.5, -60, 60, 4); },
}, 9302);
export const beastTamerStar2 = move("beast_tamer star 2", { is: "Hai lốc lông có nanh đan chéo nhau hai lần qua mục tiêu", d: 1.05, tell: () => {}, back: () => {}, front: () => {
  for (let i = 0; i < 2; i++) for (const d of [-1, 1]) { const t = 0.05 + i * 0.27, f = s(t, t + 0.26); if (f > 0 && f < 1) W((-108 + 216 * f) * d, (-34 + 62 * f) * (i ? -d : d) - 6, 1, 0, () => twister(0, 0, d > 0 ? 0.28 * (i ? -1 : 1) : PI - 0.28 * (i ? -1 : 1), 1, d > 0 ? 0 : 1)); if (d > 0) claws(t + 0.13, 0, -8, i ? -1 : 1); }
  contact(0.55, 0, -8, 18); fur(0.55, 0, -8, 30, 104); roll(0.55, 0, 9, 90, C[1], C[2]);
} }, 9303);

// ---- mecha_pilot: Giga Drill Break. Steel with spiral grooves, a red collar, green spiral energy.
/** Base at (x, y), tip `len` further along +x, half-width r at the base. */
const drillBit = (x, y, len, r) => {
  if (len < 6) return;
  const w = (k) => r * (1 - k), edge = (k, side) => [x + len * k, y + side * w(k)];
  P([edge(0, -1.1), [x + len + 3, y], edge(0, 1.1)], X.black); P([edge(0, -1), [x + len, y], edge(0, 1)], X.steel);
  for (let i = 0; i < 6; i++) { const k = ((i + u * 9) % 6) / 7.2, q = min(0.96, k + 0.1); P([edge(k, -1), edge(k + 0.045, -1), edge(q + 0.045, 1), edge(q, 1)], X.iron); L(...edge(k + 0.05, -1), ...edge(q + 0.05, 1), WHITE); }
  R(x - 9, y - r - 3, 10, r * 2 + 6, X.black); R(x - 7, y - r - 1, 6, r * 2 + 2, X.red); R(x - 20, y - r * 0.55, 12, r * 1.1, X.iron);
};
const spiral = (x, y, r, turn, w = 3, c = X.leaf) => { let last = [x, y]; for (let i = 1; i <= 34; i++) { const an = turn + i * 0.42, d = r * i / 34, n = [x + cos(an) * d, y + sin(an) * d * 0.82]; B(...last, ...n, w, c); last = n; } };
export const mechaPilotStar1 = move("mecha_pilot star 1", {
  is: "Mũi khoan rãnh xoắn lớn dần gấp mấy lần rồi phóng thẳng xuyên mục tiêu, xoắn ốc lục của tinh thần nổ ra", d: 1.2,
  tell: () => { gone(0.88, 1, () => { const g = so(0, 0.8); spiral(-62, -12, 20 + 26 * g, -u * 24, 2.6); drillBit(-70, -12, 26 + 52 * g, 8 + 18 * g); for (let i = 0; i < 6; i++) D(-62 + cos(i + u * 18) * (48 - 30 * g), -12 + sin(i + u * 18) * (34 - 20 * g), 2, X.leaf); }); },
  back: () => { hush(up(0, 0.08, 0.66, 0.92), 100); gone(0.66, 0.9, () => spiral(0, -10, 76 * so(HIT, HIT + 0.2), u * 20, 5)); gone(0.6, 0.8, () => { for (let j = 0; j < 2; j++) swath((q) => [-100 + 96 * q * so(0, HIT), -10 + sin(q * 13 - u * 40 + j * PI) * 24 * q], 4, 0, 1, X.leaf, X.gold, C[0], 20); }); roll(HIT, 0, 9, 96, C[1], C[2]); },
  front: () => { const f = si(0.04, HIT), go = so(HIT, 0.56); gone(0.62, 0.78, () => drillBit(-90 + 26 * f + 30 * go, -10, 52 + 40 * f + 8 * go, 18 + 12 * f)); contact(HIT, 0, -10, 18); thrown(HIT, 22, 0, 2.4, 110, (x, y, i, k) => B(x, y, x - 8 * (1 - k), y, 2.6, i % 2 ? X.gold : X.leaf), { y: -10, fall: 40 }); if (u > 0.5) gone(0.72, 0.94, () => { spiral(4, -10, 34 * so(0.5, 0.66), -u * 26, 3, X.gold); O(0, -10, 72 * so(0.5, 0.8), 3, X.leaf); }); scar(HIT, -40, 70, 4); },
}, 9304);

// ---- phoenix_saint: the bird gathers out of ash; its tail is three long plumes.
const plume = (path, w, from, to) => swath(path, w, from, to, X.orange, X.gold, X.wine, 18);
/** A phoenix flying towards +x, k = 1 about 70 px of wing. */
const bird = (x, y, k, rot = 0) => W(x, y, k, rot, () => {
  const flap = sin(u * 26);
  for (let i = -1; i <= 1; i++) plume((q) => [-8 - 66 * q, i * 16 * q + 6 * sin(q * 7 - u * 30 + i)], 5, 0, 1);
  for (const d of [-1, 1]) for (let i = 0; i < 5; i++) { const sx = 6 - i * 6, ex = -10 - i * 9, ey = d * (44 - i * 6) * (1 + 0.22 * flap * d); P([[sx + 3, d * 3], [ex, ey - d * 3], [ex - 9, ey], [sx - 7, d * 3]], X.wine); P([[sx, d * 3], [ex - 1, ey - d * 6], [ex - 6, ey - d * 2], [sx - 6, d * 3]], i % 2 ? X.orange : X.red); L(sx - 2, d * 3, ex - 2, ey - d * 6, X.gold); }
  E(0, 0, 13, 7, X.orange); E(3, 0, 8, 4, X.gold); D(13, -1, 5, X.gold); P([[17, -3], [25, 0], [17, 2]], X.wine); D(14, -2, 1.4, X.black);
  for (let i = 0; i < 3; i++) B(10 - i * 2, -5, -2 - i * 6, -12 - i * 3, 2, i % 2 ? X.gold : X.red);
});
const ash = (n, x, y, g, r) => { for (let i = 0; i < n; i++) { const an = h(i) * TAU + g * 4, d = r * (1 - g) * (0.4 + h(i + 2)) + 4; D(x + cos(an) * d, y + sin(an) * d * 0.7, 2.4 - g, i % 3 === 0 ? X.iron : i % 2 ? X.gold : X.orange); } };
const feathers = (t0, x, y, n, speed) => thrown(t0, n, -PI / 2, TAU, speed, (px, py, i, k) => petal(px, py, k * 7 + i, 12, 3.4, i % 2 ? X.orange : X.gold, WHITE), { x, y, fall: 44 });
export const phoenixSaintStar1 = move("phoenix_saint star 1", {
  is: "Tro tàn xoáy tụ lại thành chim phượng đuôi dài, phượng bổ xuyên qua mục tiêu rồi lửa dựng thành hai cánh", d: 1.25,
  tell: () => { gone(0.9, 1, () => { const g = so(0, 0.6); ash(46, -66, -34, g, 70); if (g > 0.55) F(s(0.4, 0.62), () => bird(-66, -34 + 3 * sin(u * 20), 0.75)); }); },
  back: () => { hush(up(0, 0.08, 0.66, 0.92), 100); gone(0.74, 0.94, () => { const g = so(HIT + 0.04, HIT + 0.22); for (const d of [-1, 1]) for (let i = 0; i < 4; i++) plume((q) => [d * (6 + (30 + i * 13) * q), 24 - (78 - i * 14) * sin(q * PI * 0.62)], 8 - i, 0, g); }); roll(HIT, 0, 9, 90, X.wine, X.orange); },
  front: () => { const f = si(0.04, HIT), go = so(HIT, 0.5); if (u < 0.6) gone(0.48, 0.6, () => bird(-76 + 76 * f + 48 * go, -40 + 30 * f - 26 * go, 0.8 + 0.25 * f, 0.34 - 0.8 * go)); contact(HIT, 0, -10, 18); feathers(HIT, 0, -10, 24, 100); ash(30, 0, -14, 1 - so(HIT + 0.1, 0.9), 74); scar(HIT, -54, 54, 4); },
}, 9305);
/** The phantom fist: a needle of light into the brow, and what the target sees shatters like a mirror. */
export const phoenixSaintStar2 = move("phoenix_saint star 2", { is: "Phượng hoàng ảo ma quyền: tia kim đâm trán, ảnh ảo vỡ như gương, phượng hoàng hiện trong từng mảnh", d: 1.1, tell: () => {}, back: () => {}, front: () => {
  const g = so(0.02, 0.22), broke = so(0.42, 0.62);
  gone(0.34, 0.46, () => { B(-100, -30, -100 + 100 * g, -30 + 8 * g, 3.4, X.gold); L(-100, -30, -100 + 100 * g, -30 + 8 * g, WHITE); });
  contact(0.22, 0, -22, 12);
  F(up(0.2, 0.3, 0.72, 0.9), () => { for (let i = 0; i < 9; i++) { const a0 = i * TAU / 9, a1 = a0 + TAU / 9, am = a0 + TAU / 18, dx = cos(am) * 30 * broke, dy = sin(am) * 22 * broke + 30 * broke * broke, pts = [[dx, -14 + dy], [cos(a0) * 46 + dx, -14 + sin(a0) * 34 + dy], [cos(a1) * 46 + dx, -14 + sin(a1) * 34 + dy]]; F(0.42, () => P(pts, i % 2 ? X.ice : X.purple)); for (let j = 0; j < 3; j++) L(...pts[j], ...pts[(j + 1) % 3], WHITE); } });
  if (u > 0.26) F(up(0.26, 0.38, 0.62, 0.82), () => bird(-4, -16, 0.7, -PI / 2));
  feathers(0.56, 0, -14, 22, 90);
} }, 9306);

// ---- sprout_guardian: three more shapes of Wood Release, so that its blows are not all one dragon.
const trunk = (x0, y0, x1, y1, w) => { B(x0, y0, x1, y1, w + 3, C[0]); B(x0, y0, x1, y1, w, X.brown); L(x0 - w * 0.2, y0, x1 - w * 0.2, y1, X.straw); };
const leaf = (x, y, an, len = 11) => petal(x, y, an, len, len * 0.36, X.leaf, X.green);
export const sproutGuardianSpikes = blow("sprout_guardian spikes", 9311, 0.75, "Cọc gỗ nhọn có lá đâm xiên từ sàn lên, lần lượt từ trái sang",
  () => { roll(0.2, 0, 7, 70, X.brown, X.straw); gone(0.64, 0.86, () => { for (const [x, ht, t] of [[-30, 44, 0.1], [22, 56, 0.2], [44, 36, 0.26]]) { const g = so(t, t + 0.12); P([[x - 8, 26], [x + 7 - ht * 0.16 * g, 26 - ht * g], [x + 8, 26]], C[1]); } }); },
  () => { gone(0.62, 0.84, () => { for (let i = 0; i < 4; i++) { const x = -46 + i * 17, t = 0.05 + i * 0.05, g = so(t, t + 0.12), tx = x + 30 * g, ty = 26 - (36 + i * 9) * g; if (g > 0) { P([[x - 9, 27], [tx, ty], [x + 9, 27]], C[0]); P([[x - 6, 26], [tx, ty + 4], [x + 6, 26]], X.brown); L(x - 2, 24, tx, ty + 7, X.straw); leaf(x + 14 * g, 26 - (18 + i * 4) * g, -2.4); } } }); contact(0.26, 0, -10, 12); scar(0.1, -54, 40, 3); thrown(0.28, 12, -PI / 2, 3, 70, (x, y, i, k) => leaf(x, y, i + k * 8, 9), { y: -10 }); });
export const sproutGuardianBind = blow("sprout_guardian bind", 9312, 0.8, "Hai thân cây mọc hai bên rồi quấn xoắn siết chặt quanh thân mục tiêu",
  () => { const g = so(0.02, 0.3); gone(0.68, 0.88, () => { for (let i = 0; i < 3; i++) { const y = 14 - i * 15; swath((q) => [cos(PI + PI * q) * 24, y + sin(PI + PI * q) * 6], 7, 0, so(0.18 + i * 0.07, 0.36 + i * 0.07), C[1], C[2], C[0], 14); } for (const d of [-1, 1]) trunk(d * 44, 27, d * 34, 27 - 56 * g, 11); }); roll(0.1, 0, 6, 60, X.brown, X.straw); },
  () => { gone(0.68, 0.88, () => { const squeeze = 1 - 0.18 * so(0.5, 0.62); for (let i = 0; i < 3; i++) { const y = 14 - i * 15, d = i % 2 ? -1 : 1, g = so(0.18 + i * 0.07, 0.36 + i * 0.07); swath((q) => [d * cos(q * PI) * -26 * squeeze, y + sin(q * PI) * 8 - 6 * q], 8, 0, g, X.brown, X.straw, C[0], 14); if (g > 0.9) { leaf(d * 26 * squeeze, y - 6, d > 0 ? -0.7 : -2.4, 13); } } }); contact(0.52, 0, -8, 11); thrown(0.53, 12, -PI / 2, TAU, 60, (x, y, i, k) => leaf(x, y, i + k * 9, 9), { y: -8 }); });
export const sproutGuardianFist = blow("sprout_guardian fist", 9313, 0.75, "Bàn tay gỗ vân lớn vươn từ thân cây xiên, giáng nắm đấm xuống",
  () => { hush(up(0, 0.08, 0.5, 0.8), 70); roll(0.3, 0, 8, 80, X.brown, X.straw); },
  () => { const f = si(0.04, 0.3), x = -52 + 44 * f, y = -62 + 52 * f * f; gone(0.6, 0.82, () => { trunk(-96, 26, -72, -40, 17); trunk(-72, -40, x, y, 14); leaf(-72, -42, -2, 16); leaf(-60, -46, -1, 13); W(x + 6, y + 2, 1, 0.5, () => { R(-14, -16, 30, 32, C[0]); R(-12, -14, 26, 28, X.brown); for (let i = 0; i < 4; i++) { R(14, -14 + i * 7.2, 9, 6, C[0]); R(14, -13 + i * 7.2, 7, 4.4, X.straw); } L(-9, -6, 9, -6, C[0]); L(-9, 4, 9, 4, C[0]); }); }); contact(0.3, 6, -6, 15); scar(0.32, -34, 44, 4); thrown(0.31, 14, -PI / 2, 4, 80, (px, py, i, k) => (i % 2 ? leaf(px, py, i + k * 8, 10) : B(px, py, px + 8 * cos(i), py + 6, 3.4, X.brown)), { y: -6, fall: 70 }); });

// ---- story_reader: the water cradle that holds, rocks and then bursts.
export const storyReaderStar2 = move("story_reader star 2", { is: "Nôi nước hai quai bọc kín mục tiêu, rồng nước nhỏ lượn quanh rồi kén vỡ thành sóng", d: 1.1, tell: () => {}, back: () => {}, front: () => {
  const g = so(0, 0.3), burst = so(0.6, 0.72), rock = 0.12 * sin(u * 16) * (1 - burst);
  gone(0.62, 0.74, () => W(0, -8, g, rock, () => { F(0.34, () => E(0, 0, 40, 34, X.blue)); O(0, 0, 37, 4, C[2]); O(0, 0, 31, 1.6, X.ice); for (const d of [-1, 1]) swath((q) => [d * (38 + 18 * sin(q * PI)), -26 + 54 * q], 7, 0, 1, C[2], WHITE, C[1], 12); for (let i = 0; i < 6; i++) D(-24 + i * 9, 20 - ((u * 2 + h(i)) % 1) * 44, 2.4, X.ice); }));
  gone(0.6, 0.7, () => { const head = u * 14; swath((q) => { const an = head - 3 * (1 - q); return [cos(an) * 50, -8 + sin(an) * 26]; }, 8, 0, g, C[2], X.ice, C[0], 18); W(cos(head) * 50, -8 + sin(head) * 26, 1, head + PI / 2, () => { P([[-6, -8], [14, -2], [14, 4], [-6, 8]], C[2]); P([[-4, -8], [-14, -16], [2, -7]], X.ice); D(3, -3, 2, WHITE); }); });
  contact(0.62, 0, -8, 16); if (burst > 0) { O(0, -8, 30 + 62 * burst, 6 * (1 - burst) + 1, X.ice, 1 - burst); thrown(0.62, 30, -PI / 2, TAU, 100, (x, y, i) => petal(x, y, -PI / 2, 9, 3.4, i % 2 ? C[2] : X.ice, WHITE), { y: -8, fall: 74 }); roll(0.64, 0, 8, 90, C[2], X.ice); }
} }, 9314);
