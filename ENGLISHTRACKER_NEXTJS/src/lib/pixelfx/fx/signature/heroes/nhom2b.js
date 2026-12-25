// Group 2B heroines who already have a stroke of their own: Asuna, Miku, Mitsuri (first star, finisher and two signature
// blows) and Usagi (four signature blows; her first star and finisher are in first-star.js).
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, R, S as P, petal, glint, star, heart, flower, W, F, firstStar, sin, cos, PI, abs, min, max, TAU, clamp, WHITE } from "./_kit.js";
import { HIT, contact, hush, thrown, roll, scar, curve, swath } from "./_blow.js";

const sparks = (t0, n, y, c1, c2, v = 68) => thrown(t0, n, -PI / 2, TAU, v, (x, Y, i, q) => B(x, Y, x + 6 * cos(i * 2.3) * (1 - q), Y + 6 * sin(i * 2.3) * (1 - q), 2.4, i % 2 ? c1 : c2), { fall: 44, y });
const waves = (t0, y, c1, c2, r = 50) => { for (let i = 0; i < 3; i++) { const g = s(t0 + i * 0.05, t0 + 0.3 + i * 0.05); if (g > 0 && g < 1) O(0, y, 10 + r * g, 4 * (1 - g) + 0.6, i % 2 ? c2 : c1, 1 - g * g); } };
const twinkle = (t0, n, y, c1, c2, v = 66) => thrown(t0, n, -PI / 2, TAU, v, (x, Y, i, k) => star(x, Y, 6 * (1 - k) + 1, k * 6 + i, i % 2 ? c1 : c2, 5, 0.42), { fall: 34, y });
const petals = (t0, n, y, c1, c2, v = 60) => thrown(t0, n, -PI / 2, TAU, v, (x, Y, i, k) => petal(x, Y, k * 7 + i, 10, 3.6, i % 2 ? c1 : c2, WHITE), { fall: 40, y });

// ---- aurora_valkyrie
const rapier = (x, y, an) => W(x, y, 1, an, () => { B(-46, 0, 4, 0, 5, X.black); B(-44, 0, 2, 0, 2.4, X.bone); L(-44, -1, 0, -1, WHITE); O(-48, 0, 6, 2.4, X.gold); B(-52, 0, -62, 0, 5, C[1]); });
const rose = (x, y, r, t) => { if (r < 2) return; flower(x, y, r, 6, t, X.pink, WHITE, X.pink); flower(x, y, r * 0.66, 5, t + 0.6, C[2], C[3], C[2]); D(x, y, r * 0.22, X.gold); };
const curtain = (al) => F(al, () => { for (let i = 0; i < 17; i++) { const x = -96 + i * 12, y = -94 + 10 * sin(i * 0.8 + u * 8); B(x, y, x + 4, y + 30 + 16 * sin(i * 1.4 + u * 5), 10, [C[2], X.leaf, X.ice][i % 3], 0.5); } });
const aurora = {
  dances: {
    // Lightning Flash: a single thrust faster than the eye.
    flash: {
      back: () => { const g = so(0.22, 0.32); if (g > 0) F(1 - s(0.52, 0.82), () => { for (let i = 0; i < 4; i++) { const an = -0.7 + i * 0.47; let p0 = [8, -10]; for (let k = 1; k < 4; k++) { const n = at(8, -10, an + (k % 2 ? 0.2 : -0.2), k * 18 * g); B(...p0, ...n, 4 - k, k % 2 ? X.ice : C[3]); p0 = n; } } }); },
      front: () => { const f = si(0.14, 0.24), q = s(0.3, 0.56); F(s(0.02, 0.1) * (1 - s(0.14, 0.2)), () => { rapier(-58, -10, 0); glint(-52, -10, 14, WHITE); }); if (f > 0 && q < 1) { swath((k) => [-96 + 112 * k, -10], 11 * (1 - q), q, f, X.ice, WHITE, C[1], 12); F(1 - q, () => rapier(-52 + 54 * f, -10, 0)); } contact(0.23, 0, -10, 15); sparks(0.24, 14, -10, WHITE, X.ice, 70); roll(0.26, 0, 6, 62, C[1], X.ice); },
    },
    // Rose Thorn Rapier: thorns climb behind while three thrusts bloom.
    rose: {
      back: () => { const g = so(0, 0.3); F(1 - s(0.64, 0.9), () => { for (const d of [-1, 1]) { let p0 = [d * 40, 26]; for (let i = 1; i <= 9 * g; i++) { const n = [d * (40 - i * 2 + 8 * sin(i * 1.4)), 26 - i * 8]; B(...p0, ...n, 4, X.green); B(...n, n[0] + d * (i % 2 ? 7 : -7), n[1] - 4, 2, X.leaf); p0 = n; } rose(d * 24, -48, 10 * so(0.2, 0.4), u * 2); } }); },
      front: () => { [[-22, 0], [-2, 1], [-12, 2]].forEach(([y, i]) => { const t = 0.1 + i * 0.09, f = si(t - 0.07, t), q = s(t + 0.04, t + 0.18); if (f > 0 && q < 1) F(1 - q, () => rapier(-50 + 48 * f, y, 0)); contact(t, 0, y, 9); const g = up(t, t + 0.08, 0.56, 0.76); rose((i - 1) * 6, y, 9 * g, i + u * 3); }); petals(0.36, 14, -12, X.pink, C[2]); },
    },
  },
  star: {
    seeds: 6660,
    tell: () => { F(up(0, 0.1, 0.86, 1), () => { curtain(so(0, 0.5)); const g = so(0.1, 0.6); rapier(-48 - 16 * g, -10, 0); glint(-44 - 16 * g, -10, 6 + 18 * up(0.5, 0.62, 0.68, 0.84), WHITE); for (let i = 0; i < 8; i++) { const q = (u * 2 + i / 8) % 1; D(...at(-44 - 16 * g, -10, i * TAU / 8, 30 * (1 - q)), 1.8, i % 2 ? X.ice : X.pink); } }); },
    ult: {
      is: "Màn cực quang buông xuống, mũi rapier kéo đuôi sao chổi trắng xuyên thẳng qua mục tiêu, sao rơi và cánh hồng bay", d: 1.2,
      back: () => { hush(up(0, 0.08, 0.55, 0.84), 96); curtain(1 - s(0.72, 0.96)); const g = so(HIT, HIT + 0.14); if (g > 0) F(1 - s(0.66, 0.9), () => { for (let i = 0; i < 8; i++) { const an = (i * TAU) / 8; P([at(0, -12, an - 0.1, 14), at(0, -12, an, (i % 2 ? 46 : 74) * g), at(0, -12, an + 0.1, 14)], i % 2 ? C[2] : X.ice); } }); },
      front: () => { const f = si(0.05, HIT), go = so(HIT, 0.34), q = s(0.34, 0.58), x = -80 + 86 * f + 40 * go; if (f > 0 && q < 1) { for (const d of [-1, 0, 1]) swath((k) => [-64 + (x + 64) * k, -6 + d * 16 * (1 - k)], (d ? 6 : 12) * (1 - q), q, 1, d ? X.pink : X.ice, WHITE, C[1], 12); F(1 - q, () => rapier(x, -6, 0)); } contact(HIT, 0, -12, 18); waves(HIT, -12, WHITE, X.ice, 56); sparks(HIT, 16, -12, WHITE, X.ice, 84); petals(HIT + 0.08, 16, -16, X.pink, X.ice, 76); roll(HIT, 1, 8, 90, C[1], X.ice); scar(HIT, -60, 70, 3); },
    },
    fin: {
      is: "Mười một mũi đâm in mười một điểm sao thành chữ X trên mục tiêu, mũi cuối nở một đóa hồng", d: 0.8,
      back: () => { const g = so(0.32, 0.46); F(1 - s(0.66, 0.9), () => { if (g > 0) { for (const d of [-1, 1]) B(-52 * g, -14 - d * 40 * g, 52 * g, -14 + d * 40 * g, 7, C[2]); rose(0, -14, 40 * g, u); } }); },
      front: () => { for (let i = 0; i < 11; i++) { const t = 0.04 + i * 0.022, k = i < 10 ? (i % 5) - 2 : 0, d = i < 5 ? 1 : -1, x = k * 13, y = -14 + d * k * 10; if (u > t) F(1 - s(0.64, 0.86), () => { if (u < t + 0.08) { B(x - 46, y, x, y, 3, C[3]); L(x - 46, y, x, y, WHITE); } star(x, y, i === 10 ? 12 : 6, i, i % 2 ? X.pink : X.ice, 4, 0.34); }); } contact(0.3, 0, -14, 16); waves(0.31, -14, X.pink, WHITE, 40); petals(0.33, 14, -14, X.pink, C[2], 68); roll(0.32, 0, 6, 66, C[1], C[2]); },
    },
  },
};

// ---- idol_mage
const note = (x, y, k, c, rot = 0) => W(x, y, k, rot, () => { E(0, 0, 6.4, 5, X.black); E(0, 0, 5, 3.6, c); B(4, 0, 4, -18, 4.4, X.black); B(4, 0, 4, -18, 2.4, c); B(4, -18, 12, -12, 4.4, X.black); B(4, -18, 12, -12, 2.4, c); });
const speaker = (x, y, k) => W(x, y, k, 0, () => { R(-15, -24, 30, 48, X.black); R(-13, -22, 26, 44, X.iron); for (const [dy, r] of [[-11, 6], [9, 10]]) { D(0, dy, r, X.black); D(0, dy, r * (0.5 + 0.25 * abs(sin(u * 34))), C[2]); } });
const wave = (x0, x1, y, amp, w, c) => { let p0 = [x0, y]; for (let i = 1; i <= 24; i++) { const x = x0 + ((x1 - x0) * i) / 24, n = [x, y + amp * sin(i * 1.9 + u * 30) * sin((PI * i) / 24)]; B(...p0, ...n, w, c); p0 = n; } };
/** A long teal twin tail tied with a black and pink band, sweeping half an ellipse. */
const tail = (a0, g, w) => { if (g <= 0) return; const f = (q) => { const an = a0 - 3.6 * (1 - q) + 4.6 * g; return [cos(an) * (28 + 34 * (1 - q)), -12 + sin(an) * (18 + 14 * (1 - q))]; }; swath(f, w, 0, 1, C[2], C[3], C[0], 20); const [x, y] = f(1); R(x - 5, y - 5, 10, 10, X.black); R(x - 3, y - 2, 6, 4, X.pink); };
/** The big green onion, root at (x, y), k = 1 about 70 px long. */
const leek = (x, y, an, k) => W(x, y, k, an, () => { B(-6, 0, 24, 0, 13, X.black); B(-6, 0, 24, 0, 10, WHITE); for (let i = 0; i < 3; i++) L(-10, -3 + i * 3, -16, -5 + i * 5, X.bone); for (const [dy, len, c] of [[-9, 34, X.green], [8, 30, X.green], [0, 44, X.leaf]]) { B(22, 0, 22 + len, dy, 11, X.black); B(22, 0, 22 + len, dy, 8, c); L(24, -2, 20 + len, dy - 2, WHITE); } });
const miku = {
  dances: {
    // High Note Beam: a waveform thin as a voice, then one big note.
    note: {
      back: () => { const g = so(0.24, 0.36); F(1 - s(0.56, 0.84), () => { for (let i = 0; i < 9; i++) { const H = (20 + 30 * abs(sin(i * 1.7 + u * 22))) * g; R(-40 + i * 9, 26 - H, 6, H, i % 2 ? C[1] : C[2]); } }); },
      front: () => { const f = si(0.04, 0.26), q = s(0.34, 0.58); if (f > 0 && q < 1) F(1 - q, () => { wave(-94, -94 + 94 * f, -14, 13, 4, C[2]); wave(-94, -94 + 94 * f, -14, 7, 2, WHITE); note(-90 + 86 * f, -12, 1.2, X.pink, 0.2 * sin(u * 20)); }); contact(0.27, 0, -14, 14); waves(0.28, -14, C[3], X.pink, 42); thrown(0.3, 8, -PI / 2, 4, 56, (x, y, i, k) => note(x, y, 0.7 * (1 - k) + 0.3, i % 2 ? C[2] : X.pink, k), { fall: 30, y: -14 }); },
    },
    // Senbonzakura: her two long teal tails sweep a full ring round the target, petals riding on them.
    sakura: {
      back: () => { const g = so(0.04, 0.4); F(1 - s(0.66, 0.88), () => { for (let j = 0; j < 2; j++) tail(j * PI + PI, g, 9); }); },
      front: () => { const g = so(0.04, 0.4); F(1 - s(0.66, 0.88), () => { for (let j = 0; j < 2; j++) tail(j * PI, g, 13); }); for (let i = 0; i < 16; i++) { const t = 0.1 + i * 0.02, f = s(t, t + 0.4); if (f > 0 && f < 1) { const an = f * 6 + i * 0.8; petal(cos(an) * (30 + 40 * f), -12 + sin(an) * (16 + 20 * f), an * 2, 10, 3.8, i % 3 ? X.pink : C[3], WHITE); } } contact(0.3, 0, -12, 13); waves(0.32, -12, X.pink, C[2], 40); },
    },
  },
  star: {
    seeds: 6670,
    tell: () => { F(up(0, 0.1, 0.86, 1), () => { for (const d of [-1, 1]) speaker(d * 78, 0, so(0, 0.3)); leek(-30, -20, -1.3 + 0.35 * sin(u * 12), so(0.04, 0.3)); for (let i = 0; i < 4; i++) { const t = 0.2 + i * 0.16; if (u > t) { note(-48 + i * 32, -52 - 4 * sin(u * 14 + i), 1.1 * so(t, t + 0.08), i % 2 ? X.pink : C[2]); O(-48 + i * 32, -56, 6 + 16 * s(t, t + 0.18), 1.4, C[3], 1 - s(t, t + 0.18)); } } }); },
    ult: {
      is: "Loa hai bên và cột âm sắc dựng sau lưng, hai sóng âm ép vào giữa một nhịp, nốt nhạc lớn nổ tung thành pháo giấy", d: 1.2,
      back: () => { hush(up(0, 0.08, 0.55, 0.84), 96); F(1 - s(0.72, 0.94), () => { for (const d of [-1, 1]) speaker(d * 78, 0, 1); const g = so(HIT, HIT + 0.12); for (let i = 0; i < 13; i++) { const H = (26 + 56 * abs(sin(i * 1.3 + u * 16))) * g; R(-58 + i * 9, 26 - H, 7, H, i % 2 ? X.pink : C[2]); R(-58 + i * 9, 22 - H, 7, 3, WHITE); } }); },
      front: () => { const f = si(0.04, HIT), q = s(0.36, 0.6); if (f > 0 && q < 1) F(1 - q, () => { for (const d of [-1, 1]) { wave(d * 68, d * 68 * (1 - f), -14, 17, 6, C[2]); wave(d * 68, d * 68 * (1 - f), -14, 9, 2.4, WHITE); } }); contact(HIT, 0, -14, 18); waves(HIT, -14, C[3], X.pink, 60); const g = up(HIT, HIT + 0.08, 0.4, 0.56); if (g > 0) note(-4, -38 - 10 * s(HIT, 0.56), 1.9 * g, C[2]); thrown(HIT + 0.03, 18, -PI / 2, TAU, 82, (x, y, i, k) => (i % 3 ? W(x, y, 1, k * 9 + i, () => R(-4, -2, 8, 4, i % 2 ? X.pink : C[2])) : note(x, y, 0.8, C[3], k * 3)), { fall: 46, y: -14, life: 0.68 }); roll(HIT, 0, 8, 82, C[1], C[2]); },
    },
    fin: {
      is: "Hành lá khổng lồ vung như kiếm bổ xuống trước cột âm sắc EQ, lá hành và nốt nhạc bắn ra", d: 0.8,
      back: () => { const g = so(0.22, 0.34); F(1 - s(0.62, 0.9), () => { for (let i = 0; i < 11; i++) { const H = (18 + 44 * abs(sin(i * 1.3 + u * 18))) * g; R(-48 + i * 9, 26 - H, 7, H, i % 2 ? C[2] : X.pink); R(-48 + i * 9, 22 - H, 7, 3, WHITE); } }); },
      front: () => { const f = si(0.06, 0.29), an = -2.5 + 2.9 * f; F(1 - s(0.56, 0.74), () => { swath((k) => at(-40, -16, -2.5 + (an + 2.5) * k, 46), 10, max(0, s(0.29, 0.56)), 1, X.leaf, WHITE, X.green, 14); leek(-40, -16, an, 1.15); }); contact(0.29, 4, -10, 16); waves(0.3, -10, C[3], X.pink, 44); thrown(0.31, 14, -PI / 2, 4.6, 72, (x, y, i, k) => (i % 2 ? petal(x, y, k * 9 + i, 12, 3.6, X.leaf, X.green) : note(x, y, 0.7, C[2], k)), { fall: 56, y: -10 }); },
    },
  },
};

// ---- love_breath
const heartPt = (t, k) => [16 * sin(t) ** 3 * k, -(13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) * k];
const ribbon = (path, w, from, to) => swath(path, w, from, to, X.pink, WHITE, X.wine, 22);
const paw = (x, y, k, rot = 0) => W(x, y, k, rot, () => { for (const [g, c] of [[2, X.black], [0, X.pink]]) { E(0, 4, 9 + g, 7 + g, c); for (const [dx, dy] of [[-10, -5], [-3.6, -10], [3.6, -10], [10, -5]]) D(dx, dy, 3.4 + g, c); } E(0, 5, 4, 3, WHITE); });
const mitsuri = {
  dances: {
    // Love Pangs: a heart that beats twice, hard, and bursts.
    pangs: {
      back: () => { waves(0.16, -12, X.pink, C[1], 40); waves(0.32, -12, C[3], X.pink, 52); },
      front: () => { const beat = up(0.12, 0.16, 0.17, 0.26) + up(0.28, 0.32, 0.33, 0.44), k = so(0, 0.12) * (1 + 0.5 * beat); F(1 - s(0.44, 0.56), () => { heart(0, -34, 13 * k, X.red); heart(-3, -37, 5 * k, X.pink); }); contact(0.16, 0, -14, 9); contact(0.32, 0, -14, 14); petals(0.33, 6, -12, X.leaf, X.pink, 40); thrown(0.45, 9, -PI / 2, TAU, 60, (x, y, i, q) => heart(x, y, 7 * (1 - q) + 1, i % 2 ? X.red : X.pink), { fall: 34, y: -32, life: 0.5 }); },
    },
    // Swaying Love, Wildclaw: three soft ribbons, sharp as claws.
    claw: {
      back: () => { const g = so(0.3, 0.44); if (g > 0) F(1 - s(0.6, 0.86), () => paw(0, -20, 2.6 * g)); },
      front: () => { for (let i = 0; i < 3; i++) { const t = 0.05 + i * 0.05, f = si(t, t + 0.2), q = s(t + 0.24, t + 0.5); if (f > 0 && q < 1) ribbon((k) => [-72 + 96 * k + (i - 1) * 9, -52 + 70 * k + (i - 1) * 7 - 18 * sin(PI * k) + 4 * sin(k * 12 + i)], 7, q, f); } contact(0.28, 0, -18, 13); sparks(0.3, 12, -14, WHITE, X.pink, 58); petals(0.34, 8, -10, X.pink, X.leaf, 46); },
    },
  },
  star: {
    seeds: 6680,
    tell: () => { F(up(0, 0.1, 0.86, 1), () => { const k = so(0, 0.6); ribbon((q) => [-76 + 26 * sin(q * 9 + u * 10) * q, 18 - 80 * q], 7, 0, k); heart(-74, -44, 9 * so(0.4, 0.6) * (1 + 0.25 * abs(sin(u * 18))), X.red); for (let i = 0; i < 7; i++) { const q = (u + i / 7) % 1; petal(-90 + 60 * h(i), -70 + 90 * q, q * 6 + i, 8, 3, X.pink, WHITE); } }); },
    ult: {
      is: "Roi kiếm vẽ một trái tim lớn sau lưng, dải lụa quấn hai vòng siết một nhịp rồi bung cánh hoa và tim", d: 1.2,
      back: () => { hush(up(0, 0.08, 0.55, 0.84), 96); const g = so(0, HIT + 0.04); F(1 - s(0.7, 0.92), () => { const big = 3.6 + 0.6 * so(HIT, 0.4); ribbon((q) => { const [x, y] = heartPt(q * TAU, big); return [x, y - 14]; }, 9, 0, g); ribbon((q) => [cos(PI + q * PI) * 46 * (1 - 0.35 * so(HIT - 0.04, HIT)), -6 + sin(PI + q * PI) * 14], 8, 0, g); }); },
      front: () => { const g = so(0.02, HIT - 0.02), z = 1 - 0.35 * so(HIT - 0.04, HIT), q = s(0.4, 0.62); if (q < 1) { ribbon((k) => [-68 + 22 * k, -10 + 4 * k + 8 * sin(k * 9)], 7, q, g); ribbon((k) => [cos(PI - k * PI) * 46 * z, -6 + sin(PI - k * PI) * 14 * z], 8, q, g); } contact(HIT, 0, -10, 17); waves(HIT, -10, X.pink, WHITE, 56); thrown(HIT + 0.02, 12, -PI / 2, TAU, 82, (x, y, i, k) => heart(x, y, 7 * (1 - k) + 2, i % 2 ? X.pink : X.red), { fall: 30, y: -12, life: 0.66 }); petals(HIT + 0.04, 18, -12, X.pink, X.leaf, 84); roll(HIT, 0, 8, 80, C[1], X.pink); },
    },
    fin: {
      is: "Ba dấu chân mèo bước chéo lên mục tiêu theo ba luồng gió lụa hồng và xanh", d: 0.8,
      back: () => { const g = so(0.04, 0.34), q = s(0.56, 0.86); if (q < 1) F(1 - q, () => { for (let i = 0; i < 3; i++) swath((k) => [-84 + 168 * k, -48 + i * 26 + 14 * sin(k * 8 + i * 2)], 8, q, g, i % 2 ? X.leaf : X.pink, WHITE, C[1], 18); }); },
      front: () => { [[-22, 4, -0.4], [4, -14, 0.2], [20, -34, 0.6]].forEach(([x, y, r], i) => { const t = 0.08 + i * 0.1, g = so(t, t + 0.04); if (g > 0) F(1 - s(0.64, 0.86), () => paw(x, y, (1.4 - 0.4 * g) * (0.7 + 0.1 * i), r)); contact(t, x, y, 11); const w = s(t, t + 0.18); if (w > 0 && w < 1) O(x, y, 9 + 20 * w, 2.4 * (1 - w) + 0.6, WHITE, 1 - w); }); petals(0.32, 14, -14, X.pink, X.leaf, 70); roll(0.3, 0, 6, 68, C[1], X.pink); },
    },
  },
};

// ---- moon_sailor: four blows
const wandM = (x, y, rot) => W(x, y, 1, rot, () => { B(0, 34, 0, 4, 6, X.black); B(0, 34, 0, 4, 3, X.pink); for (const [r, c] of [[12, X.black], [10, X.gold]]) D(0, -6, r, c); D(4, -9, 8, X.pink); D(0, -6, 3.6, X.red); D(-1, -7, 1.2, WHITE); });
const crescentM = (x, y, r, rot = 0) => W(x, y, 1, rot, () => { const out = curve((k) => at(0, 0, PI * 0.25 + PI * 1.5 * k, r), 14), inn = curve((k) => at(r * 0.35, 0, PI * 1.62 - PI * 1.24 * k, r * 0.72), 14); P([...out, ...inn], X.gold); });
const moonDances = {
  // Moon Healing Escalation: the rod is raised and light rises off the floor.
  escalation: {
    back: () => { const g = so(0.24, 0.42); F(1 - s(0.6, 0.88), () => { for (let i = 0; i < 7; i++) { const x = (i - 3) * 13, H = (50 - abs(i - 3) * 8) * g; B(x, 26, x, 26 - H, 7, i % 2 ? X.pink : C[3], 0.8); } E(0, 26, 46 * g, 7 * g, X.gold); }); },
    front: () => { const f = so(0, 0.24); F(1 - s(0.6, 0.78), () => { wandM(-58, -14 - 10 * f, -0.5 + 0.9 * f); glint(-50, -30, 20 * up(0.2, 0.28, 0.32, 0.46), WHITE); }); const b = si(0.2, 0.3); if (b > 0 && u < 0.34) { B(-50, -28, -50 + 50 * b, -28 + 16 * b, 5, X.pink); D(-50 + 50 * b, -28 + 16 * b, 6, WHITE); } contact(0.3, 0, -12, 13); twinkle(0.32, 12, -10, X.gold, X.pink, 56); },
  },
  // Moon Spiral Heart Attack: a heart, spiralling in.
  heart: {
    back: () => { waves(0.28, -12, X.pink, C[2], 46); },
    front: () => { const f = si(0.02, 0.27); if (f > 0 && u < 0.3) for (let i = 7; i >= 0; i--) { const k = max(0, f - i * 0.06), an = k * 11, r = 26 * (1 - k); heart(-86 + 86 * k + cos(an) * r, -12 + sin(an) * r, i ? 7 - i * 0.6 : 11, i ? (i % 2 ? X.pink : C[3]) : X.red); } contact(0.28, 0, -12, 15); const g = up(0.28, 0.34, 0.44, 0.6); if (g > 0) heart(0, -36, 14 * g, X.pink); thrown(0.3, 10, -PI / 2, TAU, 62, (x, y, i, q) => heart(x, y, 5 * (1 - q) + 1, i % 2 ? X.red : X.pink), { fall: 34, y: -12 }); },
  },
  // Moon Princess Halation: the crystal flares under a ring of light.
  halation: {
    back: () => { const g = so(0, 0.3); F(1 - s(0.62, 0.9), () => { D(0, -18, 44 * g, C[2], 0.6); D(0, -18, 34 * g, C[3], 0.7); O(0, -18, 52 * g, 3, X.gold); for (let i = 0; i < 12; i++) { const an = (i * TAU) / 12 + u * 2; L(...at(0, -18, an, 46 * g), ...at(0, -18, an, (60 + 10 * (i % 2)) * g), WHITE); } }); },
    front: () => { const f = si(0.04, 0.27), y = -72 + 36 * f; F(s(0, 0.08) * (1 - s(0.52, 0.7)), () => { P([[0, y - 14], [9, y], [0, y + 14], [-9, y]], X.black); P([[0, y - 12], [7, y], [0, y + 12], [-7, y]], X.ice); P([[0, y - 12], [7, y], [0, y]], WHITE); }); if (u > 0.24 && u < 0.4) B(0, y + 12, 0, -6, 6 * (1 - s(0.3, 0.4)), WHITE); contact(0.29, 0, -12, 17); waves(0.3, -12, WHITE, X.pink, 42); twinkle(0.32, 12, -16, WHITE, X.ice, 66); },
  },
  // Starlight Honeymoon Therapy Kiss: a crescent carries a kiss of stars.
  kiss: {
    back: () => { const g = so(0, 0.26); F(1 - s(0.62, 0.88), () => { crescentM(2, -32, 34 * g, -0.6); for (let i = 0; i < 9; i++) glint(-70 + i * 18, -64 + 22 * h(i), (3 + 3 * abs(sin(u * 14 + i))) * g, WHITE); }); },
    front: () => { const f = si(0.04, 0.28); if (f > 0 && u < 0.3) { for (let i = 1; i < 6; i++) star(-84 + 84 * f - i * 12, -22 + 10 * sin(i + u * 20), 7 - i, u * 9 + i, i % 2 ? X.gold : X.pink, 5, 0.42); crescentM(-84 + 84 * f, -20, 11, u * 24); } contact(0.29, 0, -18, 14); waves(0.3, -18, X.gold, X.pink, 38); thrown(0.32, 12, -PI / 2, TAU, 60, (x, y, i, q) => (i % 2 ? heart(x, y, 5, X.pink) : star(x, y, 5 * (1 - q) + 1, q * 6, X.gold, 5, 0.42)), { fall: 30, y: -18 }); },
  },
};

const make = (id, def) => firstStar(id, {}, def);
const a = make("aurora_valkyrie", aurora.star), m = make("idol_mage", miku.star), k = make("love_breath", mitsuri.star);
export const auroraValkyrieStar1 = a.star1;
export const auroraValkyrieFinish = a.finish;
export const idolMageStar1 = m.star1;
export const idolMageFinish = m.finish;
export const loveBreathStar1 = k.star1;
export const loveBreathFinish = k.finish;
export const dancesOf = { aurora_valkyrie: aurora.dances, idol_mage: miku.dances, love_breath: mitsuri.dances, moon_sailor: moonDances };
