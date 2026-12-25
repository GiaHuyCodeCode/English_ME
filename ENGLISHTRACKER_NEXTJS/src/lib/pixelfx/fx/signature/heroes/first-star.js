// The first-star ultimate and the finisher of the heroes whose opening star used to be the weakest thing they did.
//
// Every ultimate here keeps the same order: a tell (played earlier, with { tell: 1 }), a held breath, one blow at HIT, and
// what the blow leaves. The blow has one shape that names the technique in black and white; what stands behind the target is
// drawn on the back layer, debris flies the way the blow went, and white is kept for the frame of contact.
import { p, u, C, h, a, X, s, so, si, up, at, B, L, D, E, O, R, S as P, G, oval, petal, star, heart, crescent, flame, butterfly, puff, Z, cut, trail, W, F, clamp, sin, cos, PI, abs, min, max, TAU, WHITE } from "./_kit.js";
import { moth, needle, veins } from "./butterfly-dances.js";
import { HIT, contact, hush, thrown, roll, scar, curve, swath } from "./_blow.js";

// ---- the things these heroes fight with
const kunai = (x, y, k = 1, rot = 0) => W(x, y, k, rot, () => { P([[14, 0], [4, -4], [-1, 0], [4, 4]], X.steel); P([[8, -5], [0, -9], [2, -2]], X.steel); P([[8, 5], [0, 9], [2, 2]], X.steel); B(-1, 0, -11, 0, 3.4, X.gold); O(-14, 0, 3.4, 1.4, X.steel); });
/** The Yellow Flash caught mid-stride: a runner and his cloak in one flat colour. */
const runner = (x, y, k, c, flip = false) => W(x, y, k, 0, () => {
  P([[2, -20], [9, -20], [12, -14], [7, -9], [1, -12]], c); P([[4, -22], [-3, -27], [6, -25], [7, -30], [11, -24], [16, -25], [12, -18]], c);
  P([[4, -10], [9, -8], [6, 6], [-3, 8], [-6, 2]], c); P([[2, -10], [-24, -4], [-15, 1], [-28, 7], [-13, 8], [-4, 6]], c);
  B(6, -6, 20, -3, 3.4, c); B(3, 5, 12, 12, 4, c); B(12, 12, 9, 21, 3.4, c); B(-1, 6, -10, 14, 4, c); B(-10, 14, -20, 15, 3.4, c);
}, 1, flip);
const bug = (x, y, r, an = 0) => W(x, y, r / 8, an, () => { L(-3, -7, -4, 7, C[2]); L(3, -7, 4, 7, C[2]); E(0, 0, 8, 5.4, X.black); E(-2, -1, 5, 3.2, C[1]); E(-3, -1.6, 2.6, 1.6, C[2]); D(6, 0, 2.2, C[3]); });

/** Both blows of one hero: { tell, ult: { is, d, front, back }, fin: { is, d, front, back } }. */
export default {
  // Kocho Shinobu, Dance of the Butterfly: she lands on her prey, and only then does it notice the needle.
  insect_breath: {
    tell: () => { // three butterflies find the target and fold their wings on it
      for (let i = 0; i < 3; i++) { const f = so(i * 0.1, 0.62 + i * 0.08), an = -2.4 + i * 1.1, d = 74 * (1 - f); butterfly(cos(an) * d + [-9, 11, 1][i], sin(an) * d + [-14, -4, 9][i] + 5 * sin(u * 16 + i) * (1 - f), 9 + 3 * i % 5, f < 0.95 ? sin(u * 44 + i) : 0.25 + 0.2 * sin(u * 12 + i), 0.2 * (i - 1)); }
    },
    ult: {
      is: "Bướm đậu im trên con mồi; năm đường kim xuyên cùng một điểm, đôi cánh bướm khổng lồ xòe sau lưng rồi rã thành phấn độc", d: 0.9,
      back: () => { // the wings: they open out of the wound, stand, and crumble from the tips in
        hush(up(0, 0.1, 0.5, 0.9));
        const g = so(HIT, HIT + 0.14), rot = s(0.56, 0.9);
        F(1 - s(0.66, 0.92), () => { for (const d of [-1, 1]) {
          const w = 1 - 0.12 * sin(clamp((u - 0.36) / 0.2) * PI), v = (x, y) => [d * x * g * w, -4 + y * g];
          P([v(3, 0), v(18, -44), v(48, -62), v(80 - 14 * rot, -54), v(84 - 26 * rot, -30), v(62 - 12 * rot, -10), v(28, 2)], C[1]);
          P([v(3, 4), v(34, 4), v(58 - 10 * rot, 14), v(56 - 14 * rot, 28), v(30, 29), v(10, 18)], C[1]);
          P([v(8, -4), v(22, -38), v(46, -54), v(70 - 18 * rot, -47), v(74 - 24 * rot, -31), v(56 - 10 * rot, -15)], C[2]);
          P([v(9, 7), v(32, 8), v(49 - 10 * rot, 16), v(47 - 12 * rot, 24), v(28, 24)], C[2]);
          for (const [x, y] of [[40, -48], [66, -40], [60, -22]]) L(...v(6, -2), ...v(x, y), C[0]);
          E(...v(60, -40), 7 * g, 6 * g, C[0]); E(...v(60, -40), 4 * g, 3 * g, C[3]); D(...v(38, 18), 4 * g, C[3]);
        } });
        if (rot > 0) for (let i = 0; i < 26; i++) { const k = s(0.52 + 0.2 * h(i), 1), d = i % 2 ? 1 : -1; if (k > 0) p.dot(d * (30 + 52 * h(i + 3)) + 6 * sin(k * 9 + i), -52 + 40 * h(i + 9) + 56 * k * h(i + 1), i % 3 ? C[3] : C[2], a * (1 - k)); }
      },
      front: () => {
        for (let i = 0; i < 5; i++) { // five needles, one point: long thin lines, not blades
          const t = HIT - 0.1 + i * 0.022, k = si(t, t + 0.05), q0 = s(t + 0.16, t + 0.34), an = PI + (i - 2) * 0.34;
          if (k > 0 && q0 < 1) { const [x0, y0] = at(0, -2, an, 92 * (1 - q0)), [x1, y1] = at(0, -2, an + PI, -92 + 130 * k); B(x0, y0, x1, y1, 3, C[2]); L(x0, y0, x1, y1, X.steel); }
        }
        contact(HIT, 0, -2, 11);
        const v = so(HIT + 0.02, 0.5); // the poison climbs the body along its veins
        if (v > 0) F(1 - s(0.8, 0.98), () => { for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.4, m = at(0, -2, an, 12 * v), e0 = at(m[0], m[1], an + (i % 2 ? 0.8 : -0.8), 13 * v); B(0, -2, ...m, 2.6, C[1]); L(0, -2, ...m, C[3]); L(...m, ...e0, C[3]); } O(0, -2, 4, 2, X.leaf); });
        for (let i = 0; i < 4; i++) { const k = s(0.34 + i * 0.09, 0.62 + i * 0.09); if (k > 0 && k < 1) { D([-3, 6, -9, 2][i], 2 + 22 * k * k, 2, X.leaf); if (k > 0.85) oval([-3, 6, -9, 2][i], 25, 9 * k, 2, X.leaf); } }
        if (u > 0.3) { const f = so(0.36, 0.84); butterfly(4 + 26 * f, -12 - 44 * f + 4 * sin(u * 22), 11, sin(u * 34)); } // the last one leaves
      },
    },
    fin: {
      is: "Ba nhát lượn vạch tam giác quanh con mồi, cánh ong vằn xòe sau lưng, rồi một mũi kim to cắm thẳng vào giữa", d: 0.72,
      back: () => { // four banded wings, beating too fast to be still
        const g = so(0.28, 0.42), b = sin(u * 70) * 0.05; F(1 - s(0.66, 0.92), () => { for (const d of [-1, 1]) for (const [an, l, w] of [[-0.66, 88, 21], [0.32, 62, 16]]) { const r = d > 0 ? an + b : PI - an - b; petal(d * 4, -8, r, l * g, w * g, C[1], C[3]); petal(d * 4, -8, r, l * 0.9 * g, w * 0.74 * g, C[2], C[3]); for (const k of [0.4, 0.62]) { const m = at(d * 4, -8, r, l * k * g); B(...at(m[0], m[1], r + PI / 2, w * 0.6 * g), ...at(m[0], m[1], r - PI / 2, w * 0.6 * g), 4, C[0]); } } });
      },
      front: () => {
        const V = [[-62, 22], [0, -62], [56, 22], [-62, 22]];
        for (let i = 0; i < 3; i++) { const t = i * 0.075, k = so(t, t + 0.08), q0 = s(t + 0.26, t + 0.46); if (k > 0 && q0 < 1) { const [x0, y0] = V[i], [x1, y1] = V[i + 1]; swath((n) => [x0 + (x1 - x0) * n + (y0 - y1) * 0.08 * sin(n * PI), y0 + (y1 - y0) * n], 13 * (1 - 0.6 * q0), q0, k, C[2], WHITE, C[1], 12); if (k < 1) moth(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, 0.5, 0.5, 0.6); } }
        const f = si(0.22, 0.32); if (f > 0) F(1 - s(0.6, 0.78), () => needle(3 - 62 * (1 - f), -4 - 62 * (1 - f), 0.78, 86, 7));
        contact(0.32, 0, -6, 17); veins(0.35, 0, -6, 38);
        thrown(0.33, 14, -0.6, 4, 70, (x, y, i, g) => petal(x, y, g * 9 + i, 12, 4, i % 3 ? C[2] : C[3], C[1]), { fall: 40, y: -6 });
      },
    },
  },

  // Namikaze Minato, Flying Thunder God: he is already behind you; the cut comes after.
  spiral_ninja: {
    tell: () => { // one marked kunai hangs over the target, turning
      const f = so(0, 0.4), x = -96 + 96 * f, y = 12 - 62 * f; trail(curve((k) => [-96 + 96 * f * k, 12 - 62 * f * k]), 2, C[3], 1); kunai(x, y, 1.5, u < 0.4 ? -0.5 : PI / 2 + 6 * (1 - so(0.4, 0.8)));
      if (u > 0.5) O(x, y, 10 + 12 * s(0.5, 0.8), 1.4, C[3], 1 - s(0.5, 0.8));
    },
    ult: {
      is: "Kunai treo trên đầu, bóng vàng nháy ở ba chỗ, một nhát chữ Z xuyên thân; Rasengan nghiền xuống rồi xoáy bung về phía sau", d: 0.85,
      back: () => {
        hush(up(0, 0.08, 0.46, 0.8));
        roll(HIT + 0.1, 1, 6, 80, C[1], C[2]); const k = so(HIT + 0.08, 0.5); // the Rasengan's wind, seen from the side: flat rings tearing off behind the target
        F(1 - s(0.6, 0.86), () => { for (let i = 0; i < 6; i++) { const r = (24 + i * 11) * k; swath((q) => [6 * i * k + cos(q * TAU * 0.8 + u * 22 + i) * r, 6 + i * 2 + sin(q * TAU * 0.8 + u * 22 + i) * r * 0.3], 5, 0, 1, i % 2 ? C[2] : C[1], C[3], C[0], 14); } });
      },
      front: () => {
        const spots = [[-58, -6, false], [30, -30, true], [16, 8, true]]; // three places at once
        spots.forEach(([x, y, fl], i) => { const t = i * 0.045; F(up(t, t + 0.015, t + 0.07, t + 0.16), () => runner(x, y, 1.25, i % 2 ? C[2] : C[3], fl)); });
        const Zs = [[[-76, -30], [-8, -44], [46, -26]], [[46, -26], [-4, 0], [-62, 18]], [[-62, 18], [-4, 12], [50, 22]]];
        Zs.forEach(([A, M, Q], i) => { const t = HIT - 0.09 + i * 0.035; cut(A, M, Q, 9, so(t, t + 0.04), s(t + 0.12, t + 0.24), C[3], C[2], WHITE); });
        contact(HIT, 0, -2, 12);
        const g = so(HIT + 0.03, HIT + 0.12), z = s(0.52, 0.66), r = 25 * g * (1 + 0.25 * z); // the orb, ground into the chest
        F(1 - z, () => { if (g > 0) {
          const x = 2 * sin(u * 90), y = -5; G(x, y, r * 1.7, C[2], 0.7); D(x, y, r, C[1]); D(x, y, r * 0.86, C[2]);
          for (let i = 0; i < 4; i++) swath((q) => at(x, y, u * 34 + i * TAU / 4 + q * 2.1, r * (0.12 + 0.8 * q)), 5, 0, 1, C[3], WHITE, C[2], 10);
          oval(x, y, r * 1.35, r * 0.4, C[3]); D(x, y, r * 0.2, C[4]);
        } });
        thrown(HIT + 0.1, 10, -0.35, 1.1, 76, (x, y, i, k) => { const w = 10 * (1 - k); B(x - w, y + w * 0.35, x, y, 2.4, i % 2 ? C[3] : C[2]); }, { fall: 12, life: 0.4 });
        F(up(0.6, 0.66, 0.84, 1), () => { for (let i = 0; i < 6; i++) { const y = -24 + i * 8; R(-3, y, 6, 2, C[3]); R([-3, 1, -1, -3, 1, -2][i], y + 3, 3, 3, C[3]); } }); // the seal he left on the skin
      },
    },
    fin: {
      is: "Bóng vàng vụt qua hai lần, Rasengan nhỏ khoan vào ngực và hất gió về phía sau", d: 0.72,
      back: () => { const g = so(0.34, 0.6); F(1 - s(0.6, 0.86), () => { for (let i = 0; i < 4; i++) swath((q) => [i * 9 * g + cos(q * 5 + u * 20 + i) * (18 + i * 10) * g, 4 + sin(q * 5 + u * 20 + i) * (6 + i * 3) * g], 4, 0, 1, C[1], C[2], C[0], 12); }); },
      front: () => {
        F(up(0, 0.03, 0.12, 0.24), () => runner(-44, 0, 1.1, C[3])); F(up(0.12, 0.15, 0.24, 0.36), () => runner(40, -6, 1.1, C[2], true));
        cut([-62, 6], [0, -16], [62, -8], 8, so(0.06, 0.14), s(0.26, 0.42), C[3], C[2]); contact(0.3, 0, -4, 11);
        const g = so(0.3, 0.42), z = s(0.62, 0.8), r = 19 * g; F(1 - z, () => { if (g > 0) { D(0, -4, r, C[2]); for (let i = 0; i < 3; i++) swath((q) => at(0, -4, u * 30 + i * 2.1 + q * 2.1, r * (0.1 + 0.8 * q)), 4, 0, 1, C[3], WHITE, C[1], 9); } });
        thrown(0.4, 9, -0.2, 1, 74, (x, y, i, k) => B(x - 9 * (1 - k), y, x, y, 2.2, i % 2 ? C[3] : C[2]), { fall: 8 });
      },
    },
  },

  // Inuzuka Kiba and Akamaru, Fang Over Fang: two spinning beasts, one from each side, meeting inside the target.
  beast_tamer: {
    tell: () => { const f = so(0, 0.9), x = -100 + 210 * f, y = 18 - 30 * sin(f * PI); drill(x, y, 15, u * 7, 0.25 - 0.5 * f); for (let i = 1; i < 5; i++) puff(x - 22 - i * 13, 21 - i, 6 - i, C[1], C[2]); },
    ult: {
      is: "Hai mũi khoan người và chó lao từ hai phía, xoắn nhau giữa thân boss thành một vòng xé khổng lồ, đất và lông tung hai bên", d: 1.2,
      back: () => {
        hush(up(0, 0.1, 0.5, 0.85));
        const g = so(HIT, HIT + 0.16); // the far half of the shredding coil
        if (g > 0) F(1 - s(0.56, 0.78), () => { for (let i = 0; i < 5; i++) swath((q) => coil(q, i, g), 8, 0, 0.5, i % 2 ? C[1] : C[2], C[3], C[0], 12); });
        roll(HIT + 0.04, 0, 10, 96, C[1], C[2]);
      },
      front: () => {
        for (const d of [-1, 1]) { const f = si(0.02, HIT), k = 1 - f; if (f < 1) { const x = d * (6 + 100 * k), y = -8 - 26 * k * (d > 0 ? 1 : -0.6); for (let i = 1; i < 7; i++) L(x + d * (18 + i * 7), y - 14 + i * 4, x + d * (36 + i * 9), y - 18 + i * 4.6, C[3]); drill(x, y, 24, u * 9, d > 0 ? PI + 0.25 : -0.14); } }
        contact(HIT, 0, -6, 15);
        const g = so(HIT, HIT + 0.16);
        if (g > 0) F(1 - s(0.52, 0.72), () => { for (let i = 0; i < 5; i++) swath((q) => coil(q, i, g), 9, 0.5, 1, i % 2 ? X.bone : C[2], WHITE, C[1], 12); if (u > HIT) for (const d of [-1, 1]) drill(d * (14 + 8 * sin(u * 70)), -6 - d * 8, 13, u * 11, d > 0 ? PI + 0.5 : 0.5); });
        for (let i = 0; i < 4; i++) { const t = 0.5 + i * 0.02, x = -30 + i * 19, l = 1 - abs(i - 1.4) * 0.16; cut([x + 26 * l, -8 - 42 * l], [x + 8, -14], [x - 24 * l, -4 + 30 * l], 9 * l, so(t, t + 0.07), s(t + 0.26, t + 0.42), X.red, X.wine, X.bone); } // the fangs' marks open last
        thrown(HIT + 0.05, 9, -0.5, 1, 92, (x, y, i, k) => P([[x, y], [x + 7 * cos(k * 9 + i), y - 4], [x + 3, y + 5]], i % 2 ? C[2] : X.brown), { fall: 60, y: 10 });
        thrown(HIT + 0.05, 9, PI + 0.5, 1, 92, (x, y, i, k) => P([[x, y], [x + 7 * cos(k * 9 + i), y - 4], [x + 3, y + 5]], i % 2 ? C[2] : X.brown), { fall: 60, y: 10 });
        scar(0.5, -64, 64, 4);
      },
    },
    fin: {
      is: "Sói hai đầu: hai hàm răng dọc kẹp thân boss từ hai phía rồi giật ngược", d: 0.74,
      back: () => roll(0.3, 0, 8, 70, C[1], C[2]),
      front: () => {
        const c = si(0.06, 0.3), o = so(0.52, 0.74); F(1 - s(0.62, 0.84), () => { for (const d of [-1, 1]) W(d * (52 - 44 * c + 16 * o), -6 - 4 * d, 1, -0.12 * d, () => wolf(d, 1 - c + 0.5 * o)); });
        contact(0.3, 0, -4, 13);
        for (const d of [-1, 1]) thrown(0.32, 7, d > 0 ? -0.5 : PI + 0.5, 1.2, 70, (x, y, i, k) => B(x, y, x - d * 6 * (1 - k), y - 2, 2.6, i % 2 ? X.red : C[2]), { fall: 50 });
      },
    },
  },

  // Rengoku Kyojuro, Ninth Form: the flame does not hit you, it runs you over.
  flame_pillar: {
    tell: () => { for (let i = 0; i < 9; i++) { const k = so(i * 0.05, 0.5 + i * 0.05); flame(-92 + i * 9, 25, (10 + 9 * (i % 3)) * k * (1 - s(0.7, 0.95)), -0.3 * k); } const g = si(0.1, 0.7); B(-86, -20, -86 + 40 * g, -20 - 12 * g, 3, C[3]); },
    ult: {
      is: "Rengoku: một con sóng lửa cao quá đầu cuộn từ trái sang, ngọn lửa ngoạm xuống thân boss, để lại vệt cháy dài trên sàn", d: 0.95,
      back: () => {
        hush(up(0, 0.08, 0.5, 0.8));
        const g = so(0.02, HIT + 0.06), z = s(0.5, 0.84); // the wall behind the crest
        F(1 - z, () => { for (let i = 0; i < 11; i++) { const x = -104 + i * 15, H = (46 + 26 * sin(i * 0.9 + 1) + 6 * sin(u * 34 + i * 2)) * g * clamp((g * 1.5 - i / 11) * 3); tongue(x + 10 * g, 27, H, 13, X.red); tongue(x + 14 * g, 27, H * 0.72, 9, C[1]); } });
      },
      front: () => {
        const g = si(0, HIT + 0.02), x = -120 + 122 * g, z = s(0.44, 0.66);
        F(1 - z, () => crest(x + 34 * so(HIT, 0.5), 26, 1 + 0.06 * sin(u * 50)));
        contact(HIT + 0.01, 4, -8, 16);
        for (let i = 0; i < 3; i++) { const t = HIT + 0.03 + i * 0.05; cut([-64, -44 + i * 24], [6, -34 + i * 26], [78, -10 + i * 14], 8 - i, so(t, t + 0.08), s(t + 0.1, t + 0.26), X.gold, C[2], WHITE); }
        thrown(HIT + 0.04, 18, -0.42, 1, 108, (px, py, i, k) => { flame(px, py + 3, (9 + 6 * h(i)) * (1 - k), -0.5); }, { fall: 6, life: 0.66, y: 4 });
        scar(HIT + 0.02, -92, 84, 5);
        for (let i = 0; i < 9; i++) { const k = up(0.36 + i * 0.02, 0.48 + i * 0.02, 0.7 + 0.02 * i, 0.96); flame(-72 + i * 18, 26, (13 + 7 * h(i + 3) + 3 * sin(u * 30 + i)) * k, 0.12 * sin(u * 12 + i)); }
        thrown(0.44, 10, -PI / 2, 1, 60, (px, py, i, k) => D(px * 2.4, py, 1.6 * (1 - k) + 0.5, i % 2 ? X.gold : C[2]), { fall: -18, life: 0.6, y: 16 });
      },
    },
    fin: {
      is: "Nhát chém ngang cháy thành đuôi lửa cuộn lên trước ngực boss", d: 0.72,
      back: () => { const g = up(0.2, 0.34, 0.6, 0.88); for (let i = 0; i < 7; i++) tongue(-42 + i * 14, 27, (34 + 16 * sin(i * 1.3 + 1) + 5 * sin(u * 40 + i)) * g, 10, i % 2 ? X.red : C[1]); },
      front: () => {
        const e = so(0.08, 0.3), q0 = s(0.44, 0.76); swath((k) => [-66 + 128 * k, 20 - 62 * sin(k * PI * 0.72) * k - 8 * k], 21, q0, e, C[2], X.gold, X.red, 18);
        for (let i = 0; i < 8; i++) { const k = (i + 0.5) / 8; if (k < e && k > q0) { const x = -66 + 128 * k, y = 18 - 62 * sin(k * PI * 0.72) * k - 8 * k, H = (15 + 13 * h(i) + 4 * sin(u * 34 + i * 2)) * (0.6 + 0.6 * k); P([[x - 8, y + 2], [x - 16 - H * 0.5, y - H], [x + 9, y - 6]], X.red); P([[x - 5, y + 2], [x - 12 - H * 0.36, y - H * 0.72], [x + 7, y - 5]], C[2]); } }
        contact(0.24, 4, -10, 13); thrown(0.28, 12, -0.6, 1.2, 78, (x, y, i, k) => flame(x, y, 9 * (1 - k), -0.4), { fall: 10 }); scar(0.26, -52, 58, 4);
      },
    },
  },

  // Aburame Shino: the ground was already full of them.
  insect_shifter: {
    tell: () => { for (let i = 0; i < 22; i++) { const f = so(h(i) * 0.3, 0.7 + 0.2 * h(i + 2)), d = i % 2 ? 1 : -1; bug(d * (96 - (74 - 34 * h(i + 5)) * f), 25 - 2 * h(i), 6, d > 0 ? PI : 0); } const g = so(0.4, 0.9); E(0, 25, 34 * g, 5 * g, X.black); },
    ult: {
      is: "Bầy bọ trồi khỏi sàn kết thành một bàn tay khổng lồ, năm ngón khép chặt quanh boss, hút cạn rồi rã thành hai dòng bọ chảy về hai bên", d: 1.1,
      back: () => { hush(up(0, 0.1, 0.55, 0.85)); hand(2, 5); },
      front: () => {
        hand(0, 2); contact(HIT + 0.05, 0, -6, 12);
        const z = s(0.56, 0.66), k = s(HIT + 0.1, 0.56); // chakra drawn out in threads while the fist holds
        if (z <= 0 && k > 0) for (let i = 0; i < 6; i++) { const q0 = (k * 3 + i / 6) % 1, [x, y] = at(0, -6, i * 1.05 + 0.3, 40 * q0); L(...at(0, -6, i * 1.05 + 0.3, 40 * max(0, q0 - 0.4)), x, y, C[3]); D(x, y, 2.4 * (1 - q0) + 0.6, C[4]); }
        for (let i = 0; i < 46; i++) { const f = s(0.56 + 0.12 * h(i), 0.98); if (f <= 0) continue; const dx = (h(i + 3) - 0.5) * 60, d = i % 2 ? 1 : -1; bug(dx + d * 62 * f * (0.4 + h(i + 8)), min(25, -44 + 60 * h(i + 5) + 74 * f * f) - 3 * h(i + 1), 6.4, d > 0 ? 0.7 * (1 - f) : PI - 0.7 * (1 - f)); }
      },
    },
    fin: {
      is: "Bầy bọ xoáy từ chân lên phủ kín boss rồi bung ra thành vòng", d: 0.76,
      back: () => { swarmRing(1); },
      front: () => { swarmRing(-1); contact(0.44, 0, -4, 12); const f = so(0.44, 0.9); if (f > 0) for (let i = 0; i < 26; i++) { const an = i * TAU / 26 + 0.4, d = 16 + 58 * f * (0.6 + 0.4 * h(i)); F(1 - s(0.72, 0.9), () => bug(cos(an) * d, -4 + sin(an) * d * 0.6, 6.5, an)); } },
    },
  },

  // Pegasus Seiya: the stars of his own constellation, one fist each.
  pegasus_knight: {
    // Its director plays the tell twice, the second time mirrored: the sky must not turn round, only light up again.
    tell: () => { const again = p.fx < 0; W(0, 0, 1, 0, () => { const k = (again ? 1 : s(0, 0.7)) * PEGASUS.length; PEGASUS.forEach(([x, y], i) => { if (k > i) star(x * 1.15, y - 8, 4.4 + 3 * (again ? up(0, 0.2, 0.4, 0.8) : 1 - clamp(k - i)), 0, C[3], 4, 0.3); }); F(0.8, () => BONES.forEach(([i, j]) => { if (k > max(i, j) + 0.5) L(PEGASUS[i][0] * 1.15, PEGASUS[i][1] - 8, PEGASUS[j][0] * 1.15, PEGASUS[j][1] - 8, X.blue); })); }, 1, again); },
    ult: {
      is: "Mỗi nắm đấm là một vì sao: mười hai vết đấm sáng lên đúng chòm Phi Mã trên thân boss, nối lại, rồi đôi cánh bung ra và chòm sao vỡ rơi", d: 0.95,
      back: () => { hush(up(0, 0.08, 0.5, 0.85)); const g = so(0.36, 0.5), al = 1 - s(0.68, 0.9); F(al, () => { for (const d of [-1, 1]) for (let i = 0; i < 7; i++) { const an = -1.25 + i * 0.27, len = (84 - i * 8) * g; petal(d * 6, -6, d > 0 ? an : PI - an, len, 9, i % 2 ? C[2] : C[3], X.blue); } }); },
      front: () => {
        PEGASUS.forEach(([x, y], i) => { // the volley: every streak ends on its own star
          const t = i * 0.017, f = si(t, t + 0.06), l = s(t + 0.06, t + 0.2); if (f <= 0) return;
          if (f < 1) { const X0 = -112 + (x + 112) * f, Y0 = y * 0.4 + y * 0.6 * f; B(X0 - 44, Y0 - y * 0.15, X0, Y0, 6, X.blue); B(X0 - 30, Y0 - y * 0.1, X0, Y0, 3, C[2]); W(X0, Y0, 1, 0, () => { E(0, 0, 7, 6, C[3]); R(-9, -4, 6, 8, X.red); }); }
          else if (l < 1) O(x, y, 4 + 11 * l, 3 * (1 - l) + 0.5, l < 0.3 ? WHITE : C[2]);
        });
        const lit = so(0.24, 0.36), z = s(0.6, 0.98);
        if (z <= 0) { BONES.forEach(([i, j]) => { const A = PEGASUS[i], Q = PEGASUS[j]; if (lit > 0) { B(...A, A[0] + (Q[0] - A[0]) * lit, A[1] + (Q[1] - A[1]) * lit, 3, X.blue); L(...A, A[0] + (Q[0] - A[0]) * lit, A[1] + (Q[1] - A[1]) * lit, C[3]); } }); }
        contact(0.36, -2, -8, 14);
        PEGASUS.forEach(([x, y], i) => { const t = i * 0.017 + 0.06, f = z * (0.7 + 0.3 * h(i)); if (u > t) { const X0 = x + 26 * f * (h(i + 4) + 0.3), Y0 = min(23, y + 74 * f * f); star(X0, Y0, (7 + 3 * up(0.34, 0.38, 0.42, 0.56)) * (1 - 0.4 * z), z * 6 + i, z > 0 ? C[3] : C[4], 4, 0.34); if (Y0 >= 23) oval(X0, 25, 8 * z, 2, C[2], 1 - z); } });
      },
    },
    fin: {
      is: "Trăm vệt sao băng gom về một nắm đấm, đấm thẳng thành sao chổi xuyên qua boss", d: 0.72,
      back: () => { const g = so(0.3, 0.46) * (1 - s(0.6, 0.86)); for (const d of [-1, 1]) for (let i = 0; i < 5; i++) petal(d * 4, -4, d > 0 ? -1.1 + i * 0.32 : PI + 1.1 - i * 0.32, (56 - i * 7) * g, 7, i % 2 ? C[2] : C[3], X.blue); },
      front: () => {
        const f = si(0.06, 0.28), x = -100 + 108 * f + 40 * so(0.3, 0.6), al = 1 - s(0.5, 0.72);
        F(al, () => { for (let i = 0; i < 8; i++) { const w = 15 - abs(i - 3.5) * 3.4; B(x - 74 - 14 * h(i), -4 + (i - 3.5) * 5.4, x - 6, -4 + (i - 3.5) * 1.8, w * 0.5, i % 2 ? X.blue : C[2]); } D(x, -4, 14, X.blue); D(x + 2, -4, 11, C[2]); W(x + 4, -4, 1, 0, () => { E(0, 0, 8, 7, C[3]); for (let i = 0; i < 3; i++) L(3, -4 + i * 4, 8, -4 + i * 4, X.blue); }); });
        contact(0.28, 6, -4, 14); thrown(0.3, 10, -0.1, 1.1, 84, (X0, Y0, i, k) => star(X0, Y0, 5 * (1 - k) + 1, k * 7 + i, i % 2 ? C[3] : X.blue, 4, 0.34), { fall: 26, y: -4 });
      },
    },
  },
  // Kitamura Motoyasu, the Love Hunter: three thrusts draw a heart, the fourth goes through it.
  spear_hero: {
    tell: () => { for (let i = 0; i < 2; i++) { const f = so(i * 0.12, 0.5 + i * 0.12), V = curve((k) => heartAt((i ? 1 : 0) + (i ? -1 : 1) * 0.5 * k * f, 1.5)); trail(V, 3, i ? C[2] : X.pink, 1, WHITE); } const g = so(0.5, 0.75); F(g, () => star(0, 28, 5, 0, C[3], 4, 0.3)); },
    ult: {
      is: "Trái tim khổng lồ hiện sau lưng boss; một ngọn thánh giáo xuyên thẳng qua nó, tim nứt làm đôi và hai nửa trượt khỏi nhau, lông Filolial bay theo hướng đâm", d: 1.2,
      back: () => {
        hush(up(0, 0.08, 0.5, 0.85));
        const g = so(0, 0.1), beat = 1 + 0.08 * sin(clamp((u - 0.06) / 0.1) * PI), z = si(0.44, 0.86);
        F(1 - s(0.7, 0.9), () => { for (const d of [-1, 1]) W(d * (2 + 22 * z), -12 + 26 * z, g * beat, d * 0.42 * z, () => halfHeart(d, 3.4, X.wine, 4), 1); for (const d of [-1, 1]) W(d * (2 + 22 * z), -12 + 26 * z, g * beat, d * 0.42 * z, () => { halfHeart(d, 3.4, d > 0 ? C[1] : X.red, 0); halfHeart(d, 2.5, d > 0 ? C[2] : X.pink, 0); if (d < 0) E(-26, -27, 8, 5, WHITE); }, 1); });
      },
      front: () => {
        const f = si(0.04, HIT), x = -190 + 212 * f + 8 * so(HIT, 0.4), z = s(0.5, 0.68);
        F(1 - z, () => { if (f > 0) {
          for (let i = 0; i < 6; i++) L(x - 150 - 14 * h(i), -16 + i * 5, x - 40, -10 + i * 2.4, i % 2 ? C[3] : C[2]);
          B(x - 130, -4, x - 22, -4, 6, X.wine); B(x - 130, -5, x - 22, -5, 2, C[2]);
          for (const d of [-1, 1]) P([[x - 34, -4 + d * 2], [x - 24, -4 + d * 17], [x - 2, -4 + d * 13], [x - 16, -4 + d * 7], [x - 18, -4 + d * 2]], X.gold);
          P([[x + 28, -4], [x - 4, -13], [x - 26, -4], [x - 4, 5]], C[2]); P([[x + 28, -4], [x - 4, -13], [x - 26, -4]], C[3]); heart(x - 24, -4, 6, X.pink);
        } });
        contact(HIT, 0, -4, 15);
        const c = so(HIT + 0.02, 0.4); // the crack runs down the heart from the wound
        F(1 - s(0.5, 0.62), () => trail([[0, -4], [6, -14], [-5, -24], [4, -36], [-2, -50]], 3, C[4], c));
        F(1 - s(0.5, 0.62), () => trail([[0, -4], [-6, 6], [4, 14], [0, 26]], 3, C[4], c));
        thrown(HIT + 0.03, 14, -0.12, 0.9, 76, (X0, Y0, i, k) => { if (i % 4) petal(X0, Y0, k * 7 + i, 11, 3, i % 3 ? WHITE : X.pink, C[2]); else heart(X0, Y0, 6 * (1 - 0.4 * k), X.red); }, { fall: 34, life: 0.72, y: -4 });
        thrown(0.46, 8, -PI / 2, 2.6, 44, (X0, Y0, i) => heart(X0, Y0 - 10, 3.6, i % 2 ? X.pink : C[2]), { fall: 60, life: 0.5 });
        scar(HIT + 0.02, -76, 58, 3);
      },
    },
    fin: {
      is: "Giáo sao băng: ba nhát đâm chéo nhau thành ngôi sao, tim bật ra ở tâm", d: 0.72,
      back: () => { const g = so(0.34, 0.46) * (1 - s(0.62, 0.88)); W(0, -12, g, 0, () => { heart(0, 0, 40, X.wine); heart(0, 0, 33, X.pink); }); },
      front: () => {
        [[-0.55, 0], [0.6, 0.08], [0, 0.17]].forEach(([an, t], i) => { const f = si(t, t + 0.12), l = s(t + 0.3, t + 0.44); if (f <= 0) return; F(1 - l, () => W(0, -4, 1, an, () => { const x = -110 + 142 * f; P([[x - 90, 0], [x - 20, -5], [x + 14, 0], [x - 20, 5]], i === 2 ? C[2] : C[1]); P([[x - 60, 0], [x - 16, -2.4], [x + 10, 0], [x - 16, 2.4]], C[3]); })); });
        contact(0.3, 0, -4, 13); thrown(0.32, 11, -0.2, 1.4, 72, (x, y, i, k) => (i % 3 ? star(x, y, 5 * (1 - k) + 1, k * 6, C[3], 4, 0.3) : heart(x, y, 5, X.red)), { fall: 30, y: -4 });
      },
    },
  },

  // The spear that always finds the heart: it goes in as one point and comes out as thirty.
  tower_climber: {
    tell: () => { const f = so(0, 0.5); rune(-62, -30, 13 * f, u < 0.6 ? C[3] : X.red); F(up(0.3, 0.5, 0.9, 1), () => { for (let i = 0; i < 3; i++) O(0, -6, 8 + 7 * i + 26 * (1 - so(0.3 + i * 0.06, 0.8)), 1.4, X.red); L(-20, -6, 20, -6, C[3]); L(0, -26, 0, 14, C[3]); }); },
    ult: {
      is: "Giáo đỏ khoan một đường xoắn tới tim, đứng khựng, rồi ba mươi ngạnh gai bung ra từ trong thân boss về phía sau", d: 1.2,
      back: () => { // the barbs come out on the far side, one breath after the spear went in
        hush(up(0, 0.08, 0.5, 0.85));
        F(1 - s(0.72, 0.92), () => { for (let i = 0; i < 11; i++) { const t = 0.3 + 0.012 * abs(i - 5), g = so(t, t + 0.07); thorn(4, -4, -1.05 + i * 0.21, (58 + 30 * h(i + 2)) * g, 8, i); } });
      },
      front: () => {
        const f = si(0, HIT), x = -150 + 150 * f, z = s(0.6, 0.76);
        const helix = (d) => curve((k) => [-116 + (x + 100) * k, -4 + d * sin(k * 15 - u * 40) * (13 - 10 * k)], 30);
        F(1 - s(0.24, 0.42), () => { trail(helix(1), 4, X.wine, 1); trail(helix(-1), 2.4, X.red, 1); });
        F(1 - z, () => { const X0 = x + 3 * so(HIT, 0.24) + 1.4 * sin(u * 120) * up(HIT, 0.2, 0.27, 0.3); B(X0 - 84, -4, X0 - 18, -4, 4.4, X.wine); B(X0 - 84, -5, X0 - 18, -5, 1.4, C[2]); P([[X0 + 20, -4], [X0 - 8, -10], [X0 - 26, -4], [X0 - 8, 2]], C[2]); P([[X0 + 20, -4], [X0 - 8, -10], [X0 - 20, -4]], C[4]); for (let i = 0; i < 4; i++) for (const d of [-1, 1]) P([[X0 - 24 - i * 13, -4], [X0 - 34 - i * 13, -4 + d * 9], [X0 - 30 - i * 13, -4]], C[2]); });
        contact(HIT, 0, -4, 11);
        F(1 - s(0.7, 0.88), () => { for (let i = 0; i < 6; i++) { const t = 0.3 + 0.015 * i, g = so(t, t + 0.06); thorn(0, -4, [-2.2, 2.4, -1.75, 1.7, -0.5, 0.55][i], (30 + 16 * h(i)) * g, 6, i + 20); } });
        contact(0.3, 2, -4, 14);
        thrown(0.3, 15, -0.1, 1.5, 98, (X0, Y0, i, k) => P([[X0 + 6 * (1 - k), Y0], [X0 - 4, Y0 - 2.4], [X0 - 4, Y0 + 2.4]], i % 4 ? X.red : C[3]), { fall: 52, y: -4 });
        F(up(0.62, 0.68, 0.86, 1), () => rune(0, -6, 11, X.red)); scar(0.32, -10, 76, 4);
      },
    },
    fin: {
      is: "Giáo gai đâm chếch từ dưới lên, ngạnh bung thành cành ở đầu ra", d: 0.72,
      back: () => F(1 - s(0.66, 0.88), () => { for (let i = 0; i < 7; i++) { const g = so(0.32 + i * 0.012, 0.42 + i * 0.012); thorn(4, -8, -1.35 + i * 0.24, (44 + 20 * h(i)) * g, 7, i); } }),
      front: () => {
        const f = si(0.04, 0.24); F(1 - s(0.56, 0.74), () => W(0, -4, 1, -0.42, () => { const x = -140 + 158 * f; B(x - 90, 0, x - 10, 0, 4.4, X.wine); B(x - 90, -1, x - 10, -1, 1.4, C[2]); P([[x + 22, 0], [x - 6, -7], [x - 22, 0], [x - 6, 7]], C[2]); P([[x + 22, 0], [x - 6, -7], [x - 16, 0]], C[4]); for (let i = 0; i < 4; i++) for (const d of [-1, 1]) P([[x - 20 - i * 12, 0], [x - 30 - i * 12, d * 9], [x - 25 - i * 12, 0]], C[2]); }));
        contact(0.24, 0, -4, 12); thrown(0.33, 11, -0.6, 1, 78, (x, y, i, k) => P([[x + 6 * (1 - k), y - 3], [x - 4, y], [x - 2, y + 4]], i % 3 ? X.red : C[3]), { fall: 40, y: -6 });
      },
    },
  },

  // Khun Aguero Agnis: the trap was already closed when you walked in. Ice first, thunder second.
  tower_khun: {
    tell: () => { for (let i = 0; i < 4; i++) { const g = so(i * 0.08, 0.3 + i * 0.08), x = [-44, 44, -24, 24][i], y = [14, 14, -44, -44][i]; W(x, y, g, 0, () => { P([[-8, -4], [0, -9], [8, -4], [0, 1]], C[3]); P([[-8, -4], [0, 1], [0, 10], [-8, 5]], C[2]); P([[8, -4], [0, 1], [0, 10], [8, 5]], C[1]); }); } const l = so(0.45, 0.65); F(l, () => { L(-44, 14, 24, -44, C[2]); L(44, 14, -24, -44, C[2]); }); },
    ult: {
      is: "Một ngọn giáo băng to bằng cột nhà cắm từ trời xuống, vành băng nhọn mọc quanh boss thành đóa hoa; sét chạy dọc giáo và cả khối băng nổ vụn", d: 1.2,
      back: () => { hush(up(0, 0.08, 0.6, 0.85)); if (u < 0.6) ice(-1); },
      front: () => {
        const f = si(0, HIT), y = -190 + 190 * f; if (u < 0.58) {
          for (let i = 0; i < 4; i++) if (f < 1) L(-18 + i * 12, y - 90, -14 + i * 9, y - 40, C[3]);
          P([[0, y + 26], [-11, y - 18], [-7, y - 96], [7, y - 96], [11, y - 18]], C[1]); P([[0, y + 26], [-11, y - 18], [-7, y - 96], [1, y - 96], [1, y - 10]], C[2]); P([[-2, y + 10], [-7, y - 18], [-5, y - 96], [-2, y - 96]], C[3]);
          ice(1);
        }
        contact(HIT, 0, 12, 14);
        const b = up(0.38, 0.4, 0.52, 0.58); // the silence ends: thunder comes down the ice
        F(b, () => { for (let i = 0; i < 3; i++) Z(-6 + i * 6, -90, [-3, 0, 5][i], 24, 9, ((u * 40) | 0) + i * 7, 1, i === 1 ? X.gold : C[2]); for (const d of [-1, 1]) Z(0, 16, d * 52, 22, 6, ((u * 40) | 0) + 40 + d, 1, X.gold); });
        contact(0.55, 0, -8, 20);
        for (let i = 0; i < 26; i++) { const g = so(0.55, 0.78 + 0.2 * h(i)), an = -PI * (0.04 + 0.92 * h(i + 5)), d = (24 + 78 * h(i + 9)) * g, k = s(0.55, 1); if (u > 0.55) W(cos(an) * d, min(23, 6 + sin(an) * d + 62 * k * k), (1 - 0.55 * k) * (0.6 + h(i)), i + 8 * g, () => { P([[0, -10], [4, 0], [0, 8], [-4, 0]], C[2]); P([[0, -10], [4, 0], [0, 0]], C[3]); }, 1 - s(0.84, 1)); }
        F(up(0.56, 0.62, 0.8, 0.98), () => { for (let i = 0; i < 9; i++) { const x = -56 + i * 14; P([[x - 5, 26], [x + 2 * h(i), 16 - 6 * h(i + 1)], [x + 6, 26]], i % 2 ? C[2] : C[3]); } });
      },
    },
    fin: {
      is: "Bốn khối vuông khóa góc, bốn giáo băng đâm chéo gặp nhau rồi nứt sét", d: 0.74,
      back: () => { const g = up(0, 0.08, 0.4, 0.54); F(g, () => { for (let i = 0; i < 3; i++) { const r = 40 - i * 13; P([[0, -8 - r], [r, -8], [0, -8 + r], [-r, -8]], i % 2 ? C[1] : C[0]); } }); },
      front: () => {
        for (let i = 0; i < 4; i++) { const an = PI / 4 + i * PI / 2, f = si(0.04 + i * 0.03, 0.24 + i * 0.02), z = s(0.48, 0.52); if (z >= 1) continue; const d = 104 * (1 - f); W(cos(an) * d, -8 + sin(an) * d * 0.8, 1, an, () => { P([[-4, 0], [16, -7], [62, -4], [62, 4], [16, 7]], C[2]); P([[-4, 0], [16, -7], [62, -4], [16, -1]], C[3]); P([[16, 7], [62, 4], [62, 1], [16, 3]], C[1]); }); }
        contact(0.29, 0, -8, 12); F(up(0.38, 0.4, 0.5, 0.56), () => { Z(-52, -46, 50, 22, 9, (u * 40) | 0, 1, X.gold); Z(50, -46, -52, 22, 9, ((u * 40) | 0) + 9, 1, X.gold); });
        contact(0.49, 0, -8, 15); thrown(0.5, 16, -PI / 2, 4.4, 76, (x, y, i, k) => W(x, y, 1 - 0.5 * k, i + k * 8, () => P([[0, -8], [4, 0], [0, 7], [-4, 0]], i % 2 ? C[3] : C[2])), { fall: 50, life: 0.5 });
      },
    },
  },

  // Rudeus Greyrat, King-class water magic: the whole cloud, in one place.
  reincarnated_mage: {
    tell: () => { const g = so(0, 0.7); for (let i = 0; i < 9; i++) { const an = i * TAU / 9 + u * 5, r = 78 - 34 * g; puff(cos(an) * r, -54 + sin(an) * r * 0.16, 7 + 7 * g, C[1], C[2]); } F(g, () => { for (let i = 0; i < 6; i++) { const k = (u * 3 + h(i)) % 1; L(-36 + i * 14, -44 + 60 * k, -38 + i * 14, -36 + 60 * k, C[2]); } }); },
    ult: {
      is: "Mây xoáy thành phễu, cả cơn mưa trút xuống thành một cột nước; nước đập sàn dựng vương miện khổng lồ, đứng lặng một nhịp rồi sập ra hai bên", d: 1.2,
      back: () => {
        hush(up(0, 0.08, 0.5, 0.85));
        F(1 - s(0.62, 0.86), () => { for (let i = 0; i < 12; i++) { const an = i * TAU / 12 + u * 7; puff(cos(an) * 66, -62 + sin(an) * 8, 15 + 3 * h(i), sin(an) > 0 ? C[1] : C[0], sin(an) > 0 ? C[2] : C[1]); } });
        crown(-1);
      },
      front: () => {
        const f = si(0, HIT), z = s(0.34, 0.48), w = 22 * (1 - z); // the column
        if (z < 1) { const y1 = -90 + 116 * f; P([[-w - 14, -76], [w + 14, -76], [w, -40], [w * 0.92, y1], [-w * 0.92, y1], [-w, -40]], X.blue); P([[-w - 6, -76], [w * 0.5, -76], [w * 0.42, y1], [-w * 0.7, y1], [-w * 0.76, -40]], C[2]); for (let i = 0; i < 7; i++) { const k = (u * 7 + h(i)) % 1, x = (h(i + 4) - 0.5) * 1.6 * w, y = -74 + (y1 + 74) * k; B(x, y, x, min(y1, y + 16), 2.4, i % 3 ? C[4] : X.ice); } }
        contact(HIT, 0, 14, 15); crown(1);
        thrown(HIT + 0.04, 20, -PI / 2, 2.2, 88, (x, y, i, k) => { D(x, y, 3.4 * (1 - 0.6 * k), i % 2 ? X.ice : C[2]); D(x - 1, y - 1, 1, WHITE); }, { fall: 112, life: 0.62, y: 14 });
        const g = so(0.52, 0.94), al = 1 - s(0.82, 1); // it runs off along the floor
        if (g > 0) F(al, () => { for (const d of [-1, 1]) { const x = d * 92 * g; P([[0, 27], [x * 0.5, 22], [x - d * 14, 12 + 8 * g], [x + d * 6, 10 + 12 * g], [x + d * 9, 18 + 5 * g], [x, 27]], X.blue); P([[x - d * 24, 21], [x - d * 10, 12 + 8 * g], [x + d * 4, 12 + 11 * g], [x - d * 6, 18 + 4 * g]], X.ice); } oval(0, 25, 60 * g, 4, C[2]); });
        F(up(0.6, 0.66, 0.8, 0.95), () => { for (let i = 0; i < 8; i++) { const k = (u * 5 + h(i)) % 1; L(-50 + i * 14, -60 + 84 * k, -51 + i * 14, -54 + 84 * k, C[2]); } });
      },
    },
    fin: {
      is: "Pháo đá: viên đạn đá xoay rãnh xuyên qua vòng nước, nước vỡ thành hoa sau lưng boss", d: 0.72,
      back: () => { const g = so(0.28, 0.5); F(1 - s(0.58, 0.86), () => { for (let i = 0; i < 9; i++) petal(4, -6, -1.3 + i * 0.32, (50 + 18 * h(i)) * g, 8, i % 2 ? X.blue : C[2], X.ice); }); },
      front: () => {
        const f = si(0.06, 0.26), x = -112 + 112 * f, z = s(0.4, 0.5); F(1 - s(0.2, 0.36), () => { for (let i = 0; i < 3; i++) if (f * 112 > 24 + i * 28) E(-84 + i * 28, -6, 4 + 4 * s(0.1, 0.36), 15 + 9 * s(0.1, 0.36), C[2]); });
        F(1 - z, () => W(x, -6, 1, 0, () => { P([[24, 0], [8, -12], [-18, -13], [-22, 0], [-18, 13], [8, 12]], X.iron); P([[24, 0], [8, -12], [-18, -13], [-20, -3]], X.steel); for (let i = 0; i < 4; i++) { const k = (i / 4 + u * 7) % 1; B(-18 + 32 * k, -12 + 8 * k, -24 + 34 * k, 12 - 8 * k, 2.4, X.black); } }));
        contact(0.26, 6, -6, 14); thrown(0.28, 8, -0.3, 1.2, 84, (X0, Y0, i, k) => W(X0, Y0, 1 - 0.4 * k, k * 9 + i, () => P([[-5, -4], [4, -5], [6, 3], [-3, 5]], i % 2 ? X.iron : X.steel)), { fall: 62 }); thrown(0.28, 9, -0.6, 1.8, 70, (X0, Y0, i, k) => D(X0, Y0, 3 * (1 - k) + 0.5, i % 2 ? X.ice : C[2]), { fall: 74 });
      },
    },
  },

  // Tsukino Usagi, Moon Healing Escalation: nothing is struck down, it is let go.
  moon_sailor: {
    tell: () => { const k = so(0, 0.8); trail(curve((q) => ribbonAt(q * k), 40), 4, X.pink, 1, WHITE); const [x, y] = ribbonAt(k); star(x, y, 7, u * 8, C[3], 5, 0.42); },
    ult: {
      is: "Trăng lưỡi liềm vàng to bằng nửa sân mọc sau lưng boss, dải ruy băng quấn quanh thân siết chặt một nhịp rồi tung ra thành cánh, bóng tối trong boss bay đi hóa lông trắng", d: 1.2,
      back: () => {
        hush(up(0, 0.1, 0.66, 0.92));
        const g = so(0, HIT); F(1 - s(0.74, 0.94), () => W(6, -14 + 44 * (1 - g), 1, -0.5 - 0.3 * (1 - g), () => { P(moon(54, 0), X.orange); P(moon(50, 3), X.gold); P(moon(43, 9), C[3]); }, min(1, g * 2)));
        F(1 - s(0.4, 0.44), () => wrap(-1));
        const o = so(0.42, 0.58); if (o > 0) F(1 - s(0.76, 0.92), () => { for (const d of [-1, 1]) for (let i = 0; i < 3; i++) swath((q) => [d * (4 + (72 - i * 14) * q * o), -8 - (44 - i * 26) * sin(q * 2.2) * o + 5 * sin(q * 7 + u * 12) * q], 11 - 2 * i, 0, 1, i % 2 ? C[2] : X.pink, WHITE, C[1], 14); });
      },
      front: () => {
        F(1 - s(0.4, 0.44), () => wrap(1)); contact(HIT, 0, -6, 11); contact(0.42, 0, -8, 17);
        const b = up(0.42, 0.47, 0.62, 0.76); W(0, -10, 1 + 0.2 * b, 0, () => { P([[0, -20 * b], [11 * b, -5 * b], [0, 18 * b], [-11 * b, -5 * b]], C[4]); P([[0, -20 * b], [11 * b, -5 * b], [0, -5 * b]], X.ice); P([[0, 18 * b], [11 * b, -5 * b], [0, -5 * b]], C[2]); });
        for (let i = 0; i < 15; i++) { const f = s(0.44 + 0.1 * h(i), 1); if (f > 0) petal((h(i + 2) - 0.5) * 60 * (1 + f) + 7 * sin(f * 9 + i), 14 - 74 * f * (0.6 + 0.4 * h(i + 4)), -1.2 + sin(f * 8 + i), 11, 3.2, f < 0.14 ? C[0] : WHITE, C[2]); }
        thrown(0.43, 9, -PI / 2, 3.4, 58, (x, y, i, k) => star(x, y - 6, 5 * (1 - k) + 1, k * 5 + i, i % 2 ? X.gold : C[3], 5, 0.42), { fall: 24 });
        const w = so(HIT, 0.3); F(1 - s(0.8, 0.98), () => { oval(0, 25, 46 * w, 5, X.gold); oval(0, 25, 34 * w, 3, C[2]); });
      },
    },
    fin: {
      is: "Pha lê bạc nở ra giữa hai cánh trăng khép lại như chiếc kéo", d: 0.74,
      back: () => { const g = so(0.32, 0.46) * (1 - s(0.62, 0.88)); for (let i = 0; i < 8; i++) petal(0, -8, i * TAU / 8 + 0.4, (i % 2 ? 40 : 54) * g, 11 * g, i % 2 ? C[2] : C[3], WHITE); },
      front: () => {
        const c = si(0.05, 0.3), z = s(0.44, 0.64); F(1 - z, () => { for (const d of [-1, 1]) W(d * (54 * (1 - c) + 4), -8, 1, d < 0 ? -0.6 * (1 - c) : PI + 0.6 * (1 - c), () => { P(moon(34, 0), X.orange); P(moon(31, 3), X.gold); P(moon(26, 7), C[3]); }); });
        contact(0.3, 0, -8, 13); const b = up(0.31, 0.38, 0.6, 0.8); P([[0, -8 - 19 * b], [10 * b, -10], [0, -8 + 17 * b], [-10 * b, -10]], C[4]); P([[0, -8 - 19 * b], [10 * b, -10], [0, -10]], X.ice); P([[0, -8 + 17 * b], [10 * b, -10], [0, -10]], C[2]);
        thrown(0.32, 10, -PI / 2, 5, 64, (x, y, i, k) => star(x, y, 5 * (1 - k) + 1, k * 6 + i, i % 2 ? X.gold : X.pink, 5, 0.42), { fall: 30, y: -6 });
      },
    },
  },

  // Kim Dokja: he read this scene three thousand times. He tears the page.
  reader_omniscient: {
    tell: () => { const g = so(0, 0.25), n = ((u - 0.2) * 14) | 0; F(g, () => { P([[-40, -58], [40, -58], [40, -58 + 34 * g], [-40, -58 + 34 * g]], X.blue); P([[-38, -56], [38, -56], [38, -58 + 32 * g], [-38, -58 + 32 * g]], C[0]); for (let i = 0; i < 3; i++) { const w = clamp(n - i * 3, 0, 4) * [16, 14, 9][i]; if (w > 0) R(-32, -50 + i * 8, w, 3, i === 2 ? X.gold : C[3]); } }); },
    ult: {
      is: "Cả cảnh truyện hiện thành một trang giấy khổng lồ sau lưng boss; thanh kiếm gãy rạch chéo một đường, trang giấy xé làm đôi, chữ rơi lả tả khỏi trang", d: 1.2,
      back: () => { // the page, then its two halves
        hush(up(0, 0.08, 0.6, 0.9)); const g = so(0, 0.1), z = si(0.3, 0.9), al = 1 - s(0.76, 0.94);
        F(al * g, () => { if (u < HIT) { P([[-52, -66], [52, -66], [52, 26], [-52, 26]], C[1]); P([[-49, -63], [49, -63], [49, 23], [-49, 23]], X.bone); for (let i = 0; i < 9; i++) R(-42, -56 + i * 9, i % 3 === 2 ? 56 : 84, 2.6, i % 4 === 1 ? X.red : C[1]); return; } W(-26 * z - 1, -20 + 24 * z, 1, -0.3 * z, () => page(-1, z)); W(24 * z + 1, -20 + 14 * z, 1, 0.36 * z, () => page(1, z)); });
      },
      front: () => {
        const k = si(0.06, HIT), q0 = s(0.3, 0.48), P0 = [66, -66], P1 = [-70, 26], q1 = (f) => [P0[0] + (P1[0] - P0[0]) * f, P0[1] + (P1[1] - P0[1]) * f];
        if (k > 0 && q0 < 1) { const A = q1(q0), Q = q1(k); B(...A, ...Q, 9, C[0]); B(...A, ...Q, 5, C[3]); B(...A, ...Q, 2, WHITE); }
        if (k > 0) F(1 - s(0.34, 0.46), () => W(...q1(k), 1, 2.55, () => { B(-34, 0, -22, 0, 4, X.black); B(-22, -8, -22, 8, 3.4, X.gold); P([[-20, -4], [14, -4], [20, -1], [13, 1], [17, 4], [-20, 4]], X.steel); P([[-20, -4], [14, -4], [17, -2], [-20, 0]], WHITE); })); // a broken blade
        contact(HIT, 0, -20, 13);
        for (let i = 0; i < 34; i++) { // the story falls out of the page
          const f = s(0.26 + 0.22 * h(i), 0.7 + 0.3 * h(i + 1)); if (f <= 0 || f >= 1) continue; const x = -44 + 88 * h(i + 2) + 16 * f * (h(i + 3) - 0.5), y = min(24, -62 + 60 * h(i + 4) + 90 * f * f);
          W(x, y, 1, i + 5 * f, () => glyph(i), 1 - s(0.86, 1));
        }
        for (const d of [-1, 1]) { const f = so(0.36, 0.9); W(d * (20 + 30 * f), 20 - 16 * sin(f * PI) , 1, d * f * 3, () => { P([[-8, -5], [7, -6], [8, 4], [-6, 6]], C[3]); L(-4, -1, 4, -2, C[1]); L(-4, 2, 3, 1, C[1]); }, 1 - s(0.8, 1)); }
        F(up(0.6, 0.66, 0.82, 0.98), () => { R(-34, -44, 68, 13, X.blue); R(-32, -42, 64, 9, C[0]); for (let i = 0; i < 7; i++) R(-27 + i * 8, -39, [6, 4, 6, 5, 6, 3, 5][i], 3, X.gold); }); // the system's last line
      },
    },
    fin: {
      is: "Trang sách xếp thành lưỡi quạt chém ngang, cửa sổ hệ thống vỡ sau lưng boss", d: 0.74,
      back: () => { const g = so(0, 0.12), z = so(0.32, 0.8); F(g * (1 - s(0.6, 0.88)), () => { for (let i = 0; i < 6; i++) { const cx = -30 + (i % 3) * 30, cy = i < 3 ? -32 : -8, d = 34 * z; W(cx + (cx / 30) * d, cy + (i < 3 ? -0.6 : 0.8) * d, 1, z * (h(i) - 0.5) * 3, () => { P([[-15, -12], [15, -12], [15, 12], [-15, 12]], X.blue); P([[-13, -10], [13, -10], [13, 10], [-13, 10]], C[0]); R(-9, -5, 16, 2.4, C[3]); R(-9, 1, 11, 2.4, C[2]); }); } }); },
      front: () => {
        const n = 9, f = so(0.08, 0.32); F(1 - s(0.5, 0.74), () => { for (let i = 0; i < n; i++) { const k = i / (n - 1), an = -2.5 + 2.7 * f * k; if (f * 1.2 < k * 0.4) continue; W(cos(an) * 34 - 4, 4 + sin(an) * 40, 1, an, () => { P([[-22, -4], [20, -9], [26, 0], [20, 8], [-22, 3]], i % 2 ? C[2] : C[3]); L(-10, -2, 16, -4, C[1]); L(-10, 1, 16, 2, C[1]); }); } });
        contact(0.3, 0, -10, 13); thrown(0.32, 14, -0.3, 1.8, 74, (x, y, i, k) => W(x, y, 1, i + 6 * k, () => glyph(i)), { fall: 54, y: -8 });
      },
    },
  },

  // Desir Arman: your own circle, read backwards.
  returner_magic: {
    tell: () => { const g = so(0, 0.4); W(0, -10, g, 0, () => { ringOf(44, 1, -u * 5, X.red, X.wine); }); F(up(0.5, 0.6, 0.9, 1), () => { for (let i = 0; i < 4; i++) { const an = i * PI / 2 + 0.7, [x, y] = at(0, -10, an, 58); B(x, y, ...at(0, -10, an, 47), 3, C[3]); } }); },
    ult: {
      is: "Vòng phép của địch khựng lại, đổi màu, lật như đồng xu cho tới khi chỉ còn một lưỡi mỏng và cắt ngang thân boss; mọi mảnh vỡ bị tua ngược hút về rồi tắt", d: 1.2,
      back: () => { hush(up(0, 0.06, 0.6, 0.88)); circleTurn(-1); },
      front: () => {
        circleTurn(1); contact(HIT + 0.02, 0, -10, 13);
        const e0 = so(HIT, HIT + 0.05), z = s(0.36, 0.54); // the thin edge of the coin
        if (e0 > 0 && z < 1) { const w = 108 * e0; P([[-w, -10], [0, -14 + 4 * z], [w * 0.72, -10], [0, -6 - 4 * z]], C[2]); P([[-w * 0.8, -10], [0, -12 + 2 * z], [w * 0.6, -10], [0, -8 - 2 * z]], C[3]); }
        for (let i = 0; i < 22; i++) { // out, a stop, and back the way it came
          const an = h(i) * TAU, out = so(HIT + 0.02, 0.36) - si(0.5, 0.74), d = (22 + 60 * h(i + 3)) * out; if (u < HIT + 0.02 || u > 0.74) continue;
          W(cos(an) * d, -10 + sin(an) * d * 0.72, 1, an + d * 0.06, () => { P([[-6, -3], [5, -4], [7, 1], [-4, 4]], i % 3 ? C[2] : C[3]); if (u > 0.5) L(-8, 0, -20, 0, C[3]); });
        }
        contact(0.74, 0, -10, 9); const r = so(0.74, 0.96); if (r > 0) F(1 - r, () => { O(0, -10, 8 + 26 * r, 2.4, C[3]); for (let i = 0; i < 6; i++) { const [x, y] = at(0, -10, i * TAU / 6 - r, 20 + 26 * r); glyphRune(x, y, i, C[2]); } });
      },
    },
    fin: {
      is: "Mũi tên phép bay qua boss, khựng, chui vào vòng phép rồi lao ngược ra to gấp đôi, đâm từ sau lưng ra trước", d: 0.74,
      back: () => { // the arrow leaves; a circle opens behind the target and hands it back
        const f = so(0.02, 0.2), o = so(0.14, 0.28) * (1 - s(0.62, 0.86)); if (u < 0.34) F(1 - s(0.24, 0.34), () => trail(curve((k) => [-90 + 150 * f * k, -10 - 22 * sin(k * f * PI)]), 6, C[1], 1, C[2]));
        if (o > 0) { W(16, -12, 1, 0, () => { P(curve((k) => [cos(k * TAU) * 40 * o, sin(k * TAU) * 40 * o], 22), C[0], 0.8); ringOf(44 * o, 1, -u * 9, C[3], C[2]); }); }
      },
      front: () => {
        const f = so(0.02, 0.2), g = si(0.32, 0.44), back = u >= 0.32; if (!back) W(-90 + 150 * f, -10 - 22 * sin(f * PI), 1 - 0.7 * s(0.22, 0.32), 0, arrow, 1, true);
        if (back) { const x = 40 - 96 * g, z = s(0.52, 0.72); F(1 - z, () => { P([[62, -12], [x + 20, -12 - 11 * (1 - z)], [x + 20, -12 + 11 * (1 - z)]], C[1]); P([[54, -12], [x + 20, -12 - 6 * (1 - z)], [x + 20, -12 + 6 * (1 - z)]], C[3]); W(x, -12, 0.9 + 1.1 * g, 0, arrow); }); }
        contact(0.4, 0, -12, 16); thrown(0.41, 15, PI, 1.5, 86, (X0, Y0, i, k) => (i % 2 ? glyphRune(X0, Y0, i, C[3]) : W(X0, Y0, 1 - 0.4 * k, k * 8 + i, () => P([[-6, -3], [5, -4], [7, 1], [-4, 4]], C[2]))), { fall: 30, y: -12 });
      },
    },
  },

  // Bell Cranel, Argonaut: a bell, a white rabbit, and one cut that has been saved up for minutes.
  dungeon_farmer: {
    tell: () => { for (let i = 0; i < 16; i++) { const f = si(h(i) * 0.4, 0.55 + 0.4 * h(i + 1)), an = h(i + 2) * TAU, d = 62 * (1 - f); if (f < 1) D(-62 + cos(an) * d, -8 + sin(an) * d * 0.8, 1.2 + 1.8 * f, i % 3 ? WHITE : C[2]); } const g = so(0.1, 0.8); O(-62, -8, 13, 2.4, C[1]); D(-62, -8, 10 * g, C[2]); D(-62, -8, 6 * g, WHITE); },
    ult: {
      is: "Chuông khổng lồ ngân sau lưng boss; thỏ trắng hóa vệt sáng phóng qua, dao Hestia tím rạch một đường dọc cả màn; hồi chuông thứ hai mới làm vết chém mở toang", d: 1.2,
      back: () => {
        hush(up(0, 0.06, 0.62, 0.9)); const g = so(0, 0.08), sw = 0.34 * sin(u * 15) * (1 - s(0.2, 0.9)); F(1 - s(0.72, 0.92), () => W(0, -72, g, sw, () => bell(1.35)));
        for (const t of [0.04, 0.42]) { const k = s(t, t + 0.34); if (k > 0 && k < 1) F(1 - k, () => { for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const r = 34 + 56 * k + i * 9; trail(curve((q) => at(0, -24, (d > 0 ? 0 : PI) - 0.55 + 1.1 * q, r), 8), 2.4, i % 2 ? C[2] : WHITE, 1); } }); }
      },
      front: () => {
        const f = si(0.05, HIT), x = -118 + 196 * f; // the rabbit goes through
        if (f > 0 && f < 1) { trail(curve((k) => [-118 + (x + 118) * k, 14 - 26 * sin(k * f * PI)]), 6, C[2], 1, WHITE); rabbit(x, 14 - 26 * sin(f * PI), 1.2); }
        const c = so(HIT - 0.02, HIT + 0.04), o = up(0.42, 0.47, 0.6, 0.8); // the cut: a hair at first, wide at the second toll
        F(1 - s(0.72, 0.86), () => { if (c > 0) W(0, -20, 1, 0.16, () => { const H = 62 * c, w = 1.6 + 13 * o; P([[0, -H], [w + 4, 0], [0, H * 0.8], [-w - 4, 0]], C[1]); P([[0, -H], [w, 0], [0, H * 0.8], [-w, 0]], C[2]); P([[0, -H * 0.9], [w * 0.5, 0], [0, H * 0.7], [-w * 0.5, 0]], WHITE); }); });
        contact(HIT, 0, -6, 10); contact(0.43, 0, -8, 19);
        thrown(0.44, 18, -0.15, 1.7, 96, (X0, Y0, i, k) => { const l = 9 * (1 - k); B(X0 - l, Y0 + l * 0.2, X0, Y0, 2.6, i % 3 ? C[2] : WHITE); }, { fall: 26, y: -8, life: 0.55 });
        thrown(0.44, 8, PI, 1.4, 60, (X0, Y0, i, k) => D(X0, Y0, 3 * (1 - k), i % 2 ? WHITE : C[2]), { fall: 30, y: -8, life: 0.5 });
        roll(0.44, 0, 8, 84, C[1], C[2]); F(up(0.5, 0.58, 0.8, 1), () => { for (let i = 0; i < 10; i++) D(-60 + i * 13, 10 - 40 * s(0.5, 1) * h(i), 1.4, WHITE); });
      },
    },
    fin: {
      is: "Firebolt trắng gấp khúc bắn thẳng, dao tím khóa lại bằng một nhát móc", d: 0.7,
      back: () => { const k = s(0.3, 0.72); if (k > 0) F(1 - k, () => { for (let i = 0; i < 3; i++) O(0, -10, 20 + 34 * so(0.3, 0.7) + i * 9, 2, i % 2 ? C[2] : WHITE); }); },
      front: () => {
        const f = si(0.04, 0.2), V = [[-96, 0], [-70, -16], [-58, 4], [-34, -14], [-22, 6], [4, -8]]; F(1 - s(0.26, 0.42), () => { trail(V, 9, X.red, f); trail(V, 5, C[2], f); trail(V, 2, WHITE, f); });
        contact(0.2, 2, -8, 11); const g = so(0.28, 0.38), q0 = s(0.52, 0.72); if (g > 0) W(0, -8, 1, -0.5, () => { crescent(0, 0, 40 * g, 0.4, 12 * (1 - q0), C[2], WHITE); }, 1 - q0); contact(0.36, 4, -10, 13);
        thrown(0.37, 13, -0.4, 1.4, 78, (x, y, i, k) => B(x - 8 * (1 - k), y + 2, x, y, 2.4, i % 3 ? C[2] : WHITE), { fall: 34, y: -8 });
      },
    },
  },

  // Makunouchi Ippo: left, right, left, right, and each one has the whole body behind it.
  boxer_ghost: {
    tell: () => { const w = sin(u * 13); F(up(0, 0.08, 0.7, 0.9), () => { for (let i = 0; i < 6; i++) { const ph = u * 13 - i * 0.22; D(-58 + 26 * sin(ph), -2 + 9 * sin(ph * 2), 8 - i, i % 2 ? C[1] : C[2]); } glove(-58 + 30 * w, 0 + 9 * sin(u * 26), 0.9, w < 0); }); },
    ult: {
      is: "Bốn cú móc nối nhau trái, phải, trái, phải: mỗi cú quét một vệt dày hơn cú trước, đầu boss bị giật qua lại, cú cuối hất cả mồ hôi và không khí bay sang một bên", d: 1.2,
      back: () => { // a ring light on one spot of canvas, and the far half of every hook
        hush(up(0, 0.06, 0.68, 0.92)); F(0.5 * up(0, 0.06, 0.7, 0.92), () => P([[-14, -90], [14, -90], [56, 26], [-56, 26]], C[1])); HOOKS.forEach((k, i) => hook(i, k, -1));
      },
      front: () => {
        HOOKS.forEach((k, i) => { hook(i, k, 1); contact(k, 0, -12 + 3 * (i % 2), 9 + 3 * i); const d = i % 2 ? -1 : 1; thrown(k, 4 + 3 * i, d > 0 ? -0.35 : PI + 0.35, 0.9, 54 + 16 * i, (x, y, j, g) => { D(x, y, 2.6 * (1 - g) + 0.5, j % 3 ? X.ice : WHITE); }, { fall: 46, life: 0.4, y: -14 }); });
        const f = so(0.58, 0.8); if (f > 0) F(1 - s(0.72, 0.94), () => { for (let i = 0; i < 4; i++) swath((q) => [-16 - 66 * f * (0.7 + 0.1 * i) + 7 * sin(q * PI), -44 + i * 5 + (56 - i * 10) * q], 6 - i, 0, 1, i % 2 ? C[2] : C[3], WHITE, C[1], 10); });
        roll(0.56, -1, 7, 82, C[1], C[2]);
      },
    },
    fin: {
      is: "Thụp xuống, một cú móc lên từ sàn hất ngược cằm boss", d: 0.72,
      back: () => { const g = so(0.28, 0.5); F(1 - s(0.5, 0.8), () => { for (let i = 0; i < 5; i++) { const x = -24 + i * 12; P([[x - 3, 24], [x + 4, -20 - 50 * g * (1 - abs(i - 2) * 0.2)], [x + 7, 24]], i % 2 ? C[1] : C[2]); } }); },
      front: () => {
        const f = si(0.1, 0.28), g = so(0.28, 0.46), path = (k) => [-52 + 54 * sin(k * PI / 2), 20 - 26 * k * k - 24 * k]; swath(path, 18, s(0.3, 0.52), f, X.red, C[3], X.wine, 14);
        const [x, y] = path(f); F(1 - s(0.56, 0.74), () => W(x + 3 * g, y - 16 * g, 1.45, -1.25 * f, () => glove(0, 0, 1, false))); contact(0.28, 2, -28, 14);
        thrown(0.3, 13, -PI / 2, 1.3, 66, (X0, Y0, i, k) => (i % 3 ? D(X0, Y0, 2.6 * (1 - k) + 0.5, X.ice) : star(X0, Y0, 5 * (1 - k) + 1, k * 5, X.gold, 5, 0.42)), { fall: 50, y: -24 }); roll(0.14, 0, 6, 54, C[1], C[2]);
      },
    },
  },

  // Hokuto, the painless fist: two fingers, a silence, and then the body remembers.
  murim_log: {
    tell: () => { const g = so(0, 0.6); DIPPER.forEach(([x, y], i) => { const k = s(i * 0.07, 0.2 + i * 0.07); if (k > 0) star(x * 1.1, y - 16, 4 + 5 * (1 - k), 0, i === 6 ? C[3] : C[4], 4, 0.3); }); trail(DIPPER.map(([x, y]) => [x * 1.1, y - 16]), 1.4, C[2], g); },
    ult: {
      is: "Hai ngón tay chạm nhẹ vào ngực boss, im lặng; bảy huyệt nổ lần lượt từ dưới lên, mỗi huyệt phụt một lưỡi sáng đỏ ra một hướng, bóng Bắc Đẩu cháy sau lưng", d: 1.2,
      back: () => {
        hush(up(0, 0.05, 0.7, 0.92), 92); SPOTS.forEach(([x, y, an], i) => { if (i % 2) spurt(x, y, an, 0.32 + i * 0.045, i); });
        const f = up(0.6, 0.66, 0.82, 0.96); F(f, () => { trail(DIPPER.map(([x, y]) => [x * 1.25, y * 1.1 - 20]), 3, X.wine, 1, C[3]); DIPPER.forEach(([x, y]) => star(x * 1.25, y * 1.1 - 20, 8, 0, C[3], 4, 0.3)); });
      },
      front: () => {
        const f = so(0, HIT), z = s(0.24, 0.34); F(1 - z, () => W(-108 + 100 * f, -8, 1, 0, () => { B(-60, 4, -22, 1, 14, X.brown); B(-60, 1, -22, -2, 5, C[2]); E(-14, 1, 12, 10, X.skin); B(-8, -4, 12, -2, 4.6, X.skin); B(-8, 1, 10, 1, 4.6, X.skin); E(-8, 7, 6, 4, X.brown); L(-8, -1.4, 10, -0.6, X.brown); }));
        const r = s(HIT, HIT + 0.12); if (r > 0 && r < 1) O(4, -9, 3 + 13 * r, 1.4, WHITE, 1 - r); // it hardly makes a sound
        SPOTS.forEach(([x, y, an], i) => { const t = 0.32 + i * 0.045, l = up(HIT + 0.02 + i * 0.015, HIT + 0.04 + i * 0.015, 0.84, 0.98); F(l, () => { D(x, y, 3.4, X.wine); D(x, y, 2, u > t ? WHITE : C[3]); }); if (!(i % 2)) spurt(x, y, an, t, i); contact(t, x, y, 6 + i); });
        thrown(0.62, 16, -PI / 2, 3.2, 78, (x, y, i, k) => P([[x, y - 5 * (1 - k)], [x + 2.4, y], [x, y + 4], [x - 2.4, y]], i % 3 ? C[3] : C[2]), { fall: 72, y: -12, life: 0.38 });
      },
    },
    fin: {
      is: "Atatata: nắm đấm dựng thành bức tường dày đặc, cú cuối lõm cả bức tường", d: 0.72,
      back: () => { const k = so(0.44, 0.6); F(1 - s(0.6, 0.88), () => { for (let i = 0; i < 6; i++) P([[6, -16 + i * 4], [(50 + 26 * h(i)) * k, -44 + i * 14], [(44 + 20 * h(i)) * k, -38 + i * 14]], i % 2 ? C[3] : X.wine); }); },
      front: () => {
        for (let i = 0; i < 16; i++) { const t = 0.02 + i * 0.022, k = s(t, t + 0.1); if (k <= 0 || k >= 1) continue; const y = -42 + ((i * 0.618) % 1) * 60, x = -44 + 44 * si(t, t + 0.05) + 8 * h(i); B(x - 40, y * 0.8, x - 6, y, 7, i % 2 ? X.wine : C[1]); knuckles(x, y, 0.8, i % 2 ? X.skin : C[2]); if (k > 0.5) O(x + 9, y, 14 * (k - 0.5), 1.4, C[3]); }
        const f = si(0.36, 0.44); if (f > 0) F(1 - s(0.58, 0.74), () => { const x = -90 + 90 * f; B(x - 70, -12, x - 8, -12, 20, X.wine); B(x - 60, -14, x - 8, -14, 9, C[2]); knuckles(x, -12, 1.9, X.skin); }); contact(0.44, 14, -12, 15);
        thrown(0.45, 11, -0.1, 1.2, 80, (x, y, i, k) => B(x - 9 * (1 - k), y, x, y, 2.6, i % 2 ? C[3] : C[2]), { fall: 22, y: -12 });
      },
    },
  },

  // John: every ability in the room, all at once, and none of them his.
  unordinary_ace: {
    tell: () => { [[-54, -44, X.red], [54, -44, X.ice], [-54, 14, X.gold], [54, 14, X.purple]].forEach(([x, y, c], i) => { const g = so(i * 0.12, 0.2 + i * 0.12); W(x, y, g, 0.785, () => { R(-7, -7, 14, 14, c); R(-4, -4, 8, 8, C[0]); D(0, 0, 2.4, c); }); }); F(up(0.6, 0.66, 0.9, 1), () => { for (const d of [-1, 1]) P([[d * 5, -14], [d * 13, -19], [d * 18, -14], [d * 12, -11]], X.gold); }); },
    ult: {
      is: "Bốn năng lực chép được lao vào từ bốn góc: vuốt lửa, mũi băng, tia sét, lưỡi tím; gặp nhau ở boss rồi dấu Ace xanh dập xuống, nền sân bật lên thành bậc", d: 1.2,
      back: () => {
        hush(up(0, 0.06, 0.62, 0.9)); const g = so(HIT + 0.02, HIT + 0.12), z = s(0.68, 0.9); F(1 - z, () => W(0, -20, g, 0, () => { spade(0, 0, 3.1, C[2]); spade(0, 0, 2.8, C[1]); spade(0, 0, 2.3, C[0]); }));
        for (let i = 0; i < 4; i++) for (const d of [-1, 1]) slab(d * (20 + i * 19), 0.34 + i * 0.045, (24 + i * 7) * (1 - 0.1 * i), d, i);
      },
      front: () => {
        const f = (t) => si(t, t + 0.09), z = s(HIT + 0.06, HIT + 0.2), k = [f(0), f(0.03), f(0.06), f(0.08)];
        F(1 - z, () => {
          if (k[0] > 0) for (let i = 0; i < 3; i++) cut([-92 + i * 9, -66], [-34 + i * 7, -42 + i * 3], [6 + i * 6, -4 - i * 3], 8, k[0], 0, X.red, X.wine, X.gold);
          if (k[1] > 0) { const d = 84 * (1 - k[1]); P([[2 + d, -8 - d * 0.7], [30 + d, -46 - d * 0.7], [44 + d, -34 - d * 0.7]], X.ice); P([[2 + d, -8 - d * 0.7], [36 + d, -40 - d * 0.7], [44 + d, -34 - d * 0.7]], X.blue); }
          if (k[2] > 0) Z(-92, 20, -92 + 94 * k[2], 20 - 26 * k[2], 9, (u * 50) | 0, 1, X.gold);
          if (k[3] > 0) W(0, -6, 1, 2.6, () => { const x = -86 * (1 - k[3]); P([[x + 6, 0], [x - 40, -9], [x - 62, 0], [x - 40, 4]], X.purple); P([[x + 6, 0], [x - 40, -9], [x - 50, -3]], C[3]); });
        });
        contact(HIT, 0, -8, 17);
        const st = si(0.28, 0.35), y = -86 + 68 * st; if (u > 0.26) F(1 - s(0.66, 0.84), () => { if (st < 1) for (let i = 0; i < 4; i++) L(-15 + i * 10, y - 46, -15 + i * 10, y - 26, C[2]); W(0, y, 1, 0, () => { spade(0, 0, 1.6, C[3]); spade(0, 0, 1.36, C[2]); spade(-1, -3, 0.6, WHITE); }); }); contact(0.35, 0, -10, 14);
        for (let i = 0; i < 16; i++) { const g = s(0.36 + 0.03 * h(i), 0.9); if (g <= 0) continue; const d = i % 2 ? 1 : -1, x = d * (14 + (60 + 30 * h(i + 1)) * so(0.36, 0.9)), Y = min(23, 18 - 78 * h(i + 2) * g + 96 * g * g); W(x, Y, 1 - 0.4 * g, i + g * 7, () => P([[-5, -4], [4, -5], [6, 3], [-3, 5]], [X.red, X.ice, X.gold, X.purple, C[2]][i % 5]), 1 - s(0.8, 1)); }
      },
    },
    fin: {
      is: "Ba màu chụm một điểm rồi lá Ace xanh úp ngang mặt boss", d: 0.72,
      back: () => { const g = so(0.34, 0.46) * (1 - s(0.62, 0.88)); W(0, -14, g, 0, () => { spade(0, 0, 2.3, C[1]); spade(0, 0, 1.95, C[2]); }); },
      front: () => {
        F(1 - s(0.34, 0.48), () => { [[X.red, -0.6, 0], [X.gold, 0, 0.05], [X.ice, 0.6, 0.1]].forEach(([c, an, t], i) => { const f = si(t, t + 0.13); if (f > 0) W(0, -8, 1, an, () => { const x = -110 + 116 * f; P([[x - 70, 0], [x - 14, -6], [x + 6, 0], [x - 14, 6]], c); P([[x - 44, 0], [x - 12, -2.4], [x + 3, 0], [x - 12, 2.4]], WHITE); }); }); });
        contact(0.24, 0, -8, 11); const f = si(0.26, 0.36), z = s(0.56, 0.76); if (u > 0.26) F(1 - z, () => W(52 * (1 - f), -46 + 34 * f, 1, 1.3 * (1 - f) - 0.14, () => { P([[-15, -21], [15, -21], [15, 21], [-15, 21]], C[0]); P([[-13, -19], [13, -19], [13, 19], [-13, 19]], X.bone); spade(0, 0, 0.62, C[1]); D(-9, -15, 1.6, C[2]); D(9, 15, 1.6, C[2]); })); contact(0.36, 0, -10, 13);
        thrown(0.37, 14, -PI / 2, 4.6, 72, (x, y, i, k) => W(x, y, 1 - 0.4 * k, k * 8 + i, () => P([[-4, -3], [4, -4], [3, 4]], [X.red, X.ice, X.gold, C[2]][i % 4])), { fall: 44, y: -8 });
      },
    },
  },

  // Uraraka Ochaco, Comet Home Run: weight is something she gives back.
  gravity_hero: {
    tell: () => { for (let i = 0; i < 7; i++) { const f = so(i * 0.05, 0.6 + i * 0.05); rock(-84 + i * 11, 22 - (22 + 34 * h(i)) * f + 2 * sin(u * 8 + i), 4 + 4 * h(i + 1), i + u); } const g = so(0.2, 0.7); F(g, () => { for (let i = 0; i < 3; i++) oval(-52, 25 - 7 * i * g, 26 - i * 5, 4, C[2]); }); },
    ult: {
      is: "Tảng đá cuốn đuôi hồng như sao chổi đâm vào boss và vỡ; mọi mảnh vỡ đứng yên giữa không trung, trôi lên chậm rãi, rồi cô chụm tay: tất cả rơi sầm cùng lúc", d: 1.2,
      back: () => {
        hush(up(0, 0.08, 0.78, 0.95)); const f = si(0, HIT); F(1 - s(0.22, 0.4), () => { for (let i = 0; i < 5; i++) { const w = [30, 24, 18, 11, 5][i], x = -120 + 118 * f; P([[x - 78 + i * 8, -40 + 24 * f - i], [x, -36 + 28 * f - w * 0.7], [x + 8, -28 + 24 * f], [x, -24 + 28 * f + w * 0.5]], [C[1], C[2], C[1], C[3], WHITE][i]); } });
        chunks(0); const g = up(0.36, 0.44, 0.66, 0.72); F(g, () => { for (let i = 0; i < 4; i++) oval(0, 25 - ((u * 60 + i * 20) % 80), 48 - 0.35 * ((u * 60 + i * 20) % 80), 6, i % 2 ? C[2] : C[3]); });
      },
      front: () => {
        const f = si(0, HIT); if (f < 1) { rock(-120 + 118 * f, -30 + 24 * f, 25, u * 14); }
        contact(HIT + 0.005, 0, -8, 17); chunks(1);
        const t = 0.76; contact(t, 0, 14, 13); roll(t, 0, 10, 92, C[1], C[2]); if (u > t) { const g = so(t, 0.9); F(1 - s(0.88, 1), () => { for (const d of [-1, 1]) for (let i = 0; i < 4; i++) P([[d * (12 + i * 17), 27], [d * (17 + i * 17), 27 - (24 - i * 5) * g], [d * (24 + i * 17), 27]], i % 2 ? C[1] : X.iron); }); }
      },
    },
    fin: {
      is: "Chạm năm ngón cho boss nhẹ bẫng, rồi 'nhả': năm tảng đá dội xuống từng nhịp", d: 0.76,
      back: () => { F(up(0, 0.08, 0.3, 0.4), () => { for (let i = 0; i < 4; i++) oval(0, 25 - ((u * 110 + i * 18) % 72), 34, 5, i % 2 ? C[2] : C[3]); }); },
      front: () => {
        const g = up(0, 0.06, 0.24, 0.34); F(g, () => { for (let i = 0; i < 5; i++) { const an = -2.5 + i * 0.48, [x, y] = at(0, 2, an, 26); E(x, y, 5.4, 5.4, C[2]); E(x, y, 3, 3, C[3]); } });
        for (let i = 0; i < 5; i++) { const t = 0.34 + i * 0.05, x = [-20, 18, -6, 28, 2][i], r = [10, 9, 12, 8, 17][i], up0 = so(0.02, 0.3), y0 = 20 - 74 * up0, f = si(t, t + 0.09), y = y0 + (26 - r * 0.5 - y0) * f; if (u < 0.86) rock(x, y, r * (f >= 1 ? 1 - s(t + 0.1, 0.88) : 1), i + (1 - f) * u * 3); contact(t + 0.09, x, 14, i === 4 ? 15 : 6); }
        roll(0.6, 0, 8, 70, C[1], C[2]); thrown(0.62, 10, -PI / 2, 2.6, 54, (x, y, i, k) => rock(x, y, 3.4 * (1 - 0.4 * k), i + k * 8), { fall: 74, y: 18, life: 0.36 });
      },
    },
  },

  // Wave 3 Fan-Favorite Superstars: 4-beat Star 1 ultimates (tell -> hush -> hit -> aftermath) and bespoke finishers.
  water_breather: {
    tell: () => {
      const g = so(0, 0.7);
      E(0, 24, 84 * g, 10 * g, C[1]); oval(0, 24, 52 * g, 6 * g, C[3]); oval(0, 24, 24 * g, 3 * g, WHITE);
    },
    ult: {
      is: "Mặt hồ lặng phản chiếu phủ kín sàn, đứng im một nhịp rồi năm đường cắt nước xanh mảnh xé toạc không gian quanh boss", d: 1.0,
      back: () => {
        hush(up(0, 0.1, 0.46, 0.88));
        const g = so(HIT, HIT + 0.18);
        F(1 - s(0.68, 0.94), () => {
          E(0, 24, 92 * g, 11 * g, C[1]); oval(0, 24, 72 * g, 7 * g, C[3]);
          for (const d of [-1, 1]) {
            P([[d * 34 * g, 24], [d * 68 * g, 24], [d * 56 * g, -44 * g], [d * 38 * g, -22 * g]], C[2]);
            D(d * 56 * g, -44 * g, 6 * g, WHITE);
          }
        });
        roll(HIT + 0.04, 0, 6, 86, C[3], WHITE);
      },
      front: () => {
        for (let i = 0; i < 5; i++) {
          const t = HIT - 0.08 + i * 0.032, y = -34 + i * 14;
          cut([-88, y], [0, y + (i % 2 ? 7 : -7)], [88, y], 7, so(t, t + 0.08), s(t + 0.2, t + 0.42), i % 2 ? C[2] : C[3], C[0], WHITE);
        }
        contact(HIT, 0, -4, 15);
        thrown(HIT, 12, -PI / 2, 4.8, 76, (x, y, i, g) => D(x, y, 3.2 * (1 - g), i % 2 ? WHITE : C[3]), { fall: 62, y: 0 });
      },
    },
    fin: {
      is: "Mười một thức Tĩnh Lặng: mặt nước phẳng đứng yên rồi cắt ngang một đường xanh trắng duy nhất", d: 0.76,
      back: () => {
        const g = so(0.04, 0.36);
        F(1 - s(0.68, 0.94), () => { E(0, 24, 90 * g, 10 * g, C[1]); oval(0, 24, 60 * g, 6 * g, WHITE); });
      },
      front: () => {
        cut([-92, -6], [0, -10], [92, -6], 11, so(0.04, 0.24), s(0.44, 0.78), C[2], C[0], WHITE);
        contact(0.24, 0, -6, 17);
        thrown(0.24, 12, -PI / 2, 4.4, 72, (x, y, i, g) => D(x, y, 3.2 * (1 - g), i % 2 ? WHITE : C[3]), { fall: 60 });
      },
    },
  },

  sun_breath: {
    tell: () => {
      const g = so(0, 0.75);
      D(0, -14, 34 * g, X.red, 0.7); O(0, -14, 40 * g, 4, X.gold);
    },
    ult: {
      is: "Quầng mặt trời đỏ mọc sau lưng, rồng lửa Hinokami uốn thành nhẫn mười hai nhịp rồi nén nổ tại tâm", d: 1.05,
      back: () => {
        hush(up(0, 0.1, 0.48, 0.88));
        const g = so(HIT, HIT + 0.2);
        F(1 - s(0.7, 0.95), () => {
          D(0, -12, 54 * g, X.red); D(0, -12, 38 * g, X.orange); D(0, -12, 22 * g, X.gold);
          for (let i = 0; i < 12; i++) flame(...at(0, -12, i * TAU / 12 + u * 2, 54 * g), 18, 0.25);
        });
        roll(HIT + 0.04, 0, 10, 92, X.red, X.gold);
      },
      front: () => {
        const f = so(0, 0.34), q = s(0.44, 0.78);
        swath((k) => at(0, -6, -PI * 1.1 + k * TAU * 1.25, 44), 17, q, f, X.orange, WHITE, X.red, 22);
        contact(HIT, 0, -6, 19);
        thrown(HIT, 18, -PI / 2, 5.8, 86, (x, y, i, g) => D(x, y, 4 * (1 - g), i % 2 ? X.gold : X.red), { fall: 36 });
      },
    },
    fin: {
      is: "Hỏa Thần Khúc: vòng lửa mặt trời liền nét chẻ đôi màn đêm", d: 0.78,
      back: () => {
        const g = so(0.04, 0.38);
        F(1 - s(0.68, 0.94), () => { D(0, -10, 48 * g, X.red, 0.7); O(0, -10, 56 * g, 5, X.gold); });
      },
      front: () => {
        swath((k) => [-94 + 188 * k, -6 + 18 * sin(k * PI)], 17, s(0.44, 0.78), so(0, 0.26), X.orange, WHITE, X.red, 18);
        contact(0.26, 0, -6, 20);
        thrown(0.26, 16, -PI / 2, 5.4, 82, (x, y, i, g) => D(x, y, 3.8 * (1 - g), i % 2 ? X.gold : X.orange), { fall: 34 });
      },
    },
  },

  thunder_ronin: {
    tell: () => {
      const g = so(0, 0.7);
      Z(-88, 22, 12, 14, 9, (u * 20) | 0, g, X.gold);
      O(-48, 16, 16 * g, 2.5, WHITE);
    },
    ult: {
      is: "Hạ thấp thế rút kiếm trong im lặng rồi Rồng Sét vàng Honoikazuchi xé đôi sân đấu thành chớp trắng", d: 0.95,
      back: () => {
        hush(up(0, 0.08, 0.44, 0.86));
        const g = so(HIT, HIT + 0.16);
        F(1 - s(0.66, 0.92), () => {
          for (let i = 0; i < 8; i++) Z(-88 + i * 24, -84, -76 + i * 22, 26, 14, i + ((u * 24) | 0), g, i % 2 ? X.gold : X.orange);
        });
        roll(HIT + 0.04, 0, 10, 96, X.orange, X.gold);
      },
      front: () => {
        const pts = [[-96, 10], [-28, -28], [26, 16], [-18, -12], [96, -8]];
        for (let i = 0; i < pts.length - 1; i++) {
          B(...pts[i], ...pts[i + 1], 14 * (1 - s(0.46, 0.8)), X.gold);
          B(...pts[i], ...pts[i + 1], 5 * (1 - s(0.46, 0.8)), WHITE);
        }
        contact(HIT, 0, -4, 20);
        thrown(HIT, 20, 0, 3.2, 92, (x, y, i, g) => B(x, y, x + 6 * cos(i), y + 6 * sin(i), max(1, 2.8 * (1 - g)), i % 2 ? WHITE : X.gold), { fall: 14 });
      },
    },
    fin: {
      is: "Tích Tịch Nhất Thiểm — Thần Tốc: một vệt sét vàng ngang xé màn tối", d: 0.72,
      back: () => {
        const g = so(0.04, 0.34);
        F(1 - s(0.66, 0.92), () => { for (let i = 0; i < 6; i++) Z(-74 + i * 28, -72, -62 + i * 24, 24, 10, i + ((u * 24) | 0), g, X.orange); });
      },
      front: () => {
        B(-96, -4, 96, -4, 16 * (1 - s(0.42, 0.76)), X.gold);
        B(-96, -4, 96, -4, 6 * (1 - s(0.42, 0.76)), WHITE);
        contact(0.2, 0, -4, 20);
        thrown(0.2, 18, 0, 2.6, 88, (x, y, i, g) => D(x, y, 3.2 * (1 - g), i % 2 ? WHITE : X.gold), { fall: 14 });
      },
    },
  },

  rubber_captain: {
    tell: () => {
      const g = so(0, 0.72);
      for (let i = 0; i < 4; i++) puff(-54 + i * 36, 12 - 20 * g, 11 + 4 * g, WHITE, X.pink);
    },
    ult: {
      is: "Mây trắng Nika cuộn trên cao, nắm đấm Bajrang bọc Haki đen đỏ giáng xuống trên đầu boss nổ sóng sét Bá Vương", d: 1.05,
      back: () => {
        hush(up(0, 0.1, 0.48, 0.88));
        const g = so(HIT, HIT + 0.18);
        F(1 - s(0.7, 0.94), () => {
          for (let i = 0; i < 6; i++) puff(-75 + i * 30, -76 + 5 * sin(i + u * 8), 14 * g, WHITE, C[3]);
          O(0, -6, 56 * g, 5, X.red);
          O(0, -6, 40 * g, 3, X.black);
        });
        roll(HIT + 0.04, 0, 6, 88, C[1], WHITE);
      },
      front: () => {
        const f = si(0, HIT), y = -96 + 76 * f;
        F(1 - s(0.64, 0.9), () => {
          B(0, -118, 0, y - 14, 22, X.black);
          D(0, y, 24, X.black); D(0, y, 18, X.wine);
          O(0, y, 26, 3.5, X.red);
        });
        contact(HIT, 0, -4, 18);
        thrown(HIT, 12, -PI / 2, 5.2, 82, (x, Y, i, g) => B(x, Y, x + 6 * cos(i), Y + 6 * sin(i), max(1, 2.5 * (1 - g)), i % 2 ? X.red : X.gold), { fall: 18 });
      },
    },
    fin: {
      is: "Haki Bá Vương: ba vòng sóng đỏ đen nổ bung quét sạch màn hình", d: 0.78,
      back: () => {
        const g = so(0.04, 0.4);
        F(1 - s(0.68, 0.94), () => { for (let i = 0; i < 3; i++) O(0, -6, (22 + i * 22) * g, 5, i % 2 ? X.red : X.black); });
      },
      front: () => {
        const g = so(0, 0.34);
        O(0, -6, 64 * g, 6, X.red);
        contact(0.24, 0, -6, 18);
        thrown(0.24, 12, -PI / 2, 5.4, 80, (x, y, i, k) => B(x, y, x + 6 * cos(i), y + 6 * sin(i), max(1, 2.4 * (1 - k)), X.red), { fall: 18 });
      },
    },
  },

  three_sword: {
    tell: () => {
      const g = so(0, 0.7);
      O(0, -8, 42 * g, 3, C[2]);
      for (let i = 0; i < 3; i++) B(-14 + i * 14, -44, -14 + i * 14, 14 * g, 2.5, i === 1 ? WHITE : C[2]);
    },
    ult: {
      is: "Bóng chín tay Asura mở vòng lục hỏa sau lưng, năm đường kiếm lục đen cắt chéo giữ rõ tâm boss", d: 1.0,
      back: () => {
        hush(up(0, 0.1, 0.46, 0.88));
        const g = so(HIT, HIT + 0.18);
        F(1 - s(0.7, 0.94), () => {
          O(0, -10, 52 * g, 6, C[2]);
          for (let i = 0; i < 4; i++) flame(-48 + i * 32, 24, 34 * g, 0.15);
        });
        roll(HIT + 0.04, 0, 6, 86, X.black, C[2]);
      },
      front: () => {
        for (let i = 0; i < 5; i++) {
          const an = i * PI / 5, t = HIT - 0.04 + i * 0.022;
          cut(at(0, -6, an + PI, 82), at(0, -6, an + 1.5, 10), at(0, -6, an, 82), 8, so(t, t + 0.1), s(t + 0.24, t + 0.46), i % 2 ? X.black : C[2], C[2], WHITE);
        }
        contact(HIT, 0, -6, 18);
        thrown(HIT, 14, -PI / 2, 5.6, 82, (x, y, i, g) => B(x, y, x + 6 * cos(i), y + 6 * sin(i), max(1, 2.5 * (1 - g)), i % 2 ? WHITE : C[2]), { fall: 18 });
      },
    },
    fin: {
      is: "Asura Nhất Vụ Ngân: chín tia lục quang xuyên tâm", d: 0.76,
      back: () => {
        const g = so(0.04, 0.36);
        F(1 - s(0.68, 0.94), () => { O(0, -6, 54 * g, 5, C[2]); });
      },
      front: () => {
        cut([-90, -36], [0, -6], [90, 28], 12, so(0, 0.24), s(0.44, 0.78), X.black, C[2], C[3]);
        cut([90, -36], [0, -6], [-90, 28], 12, so(0.04, 0.28), s(0.46, 0.8), X.black, C[2], WHITE);
        contact(0.26, 0, -6, 18);
        thrown(0.26, 12, -PI / 2, 5.4, 80, (x, y, i, g) => D(x, y, 3.2 * (1 - g), i % 2 ? WHITE : C[2]), { fall: 18 });
      },
    },
  },

  soul_swordsman: {
    tell: () => {
      const g = so(0, 0.72);
      R(-18 * g, -90, 36 * g, 114, X.black, 0.65);
      O(0, -8, 34 * g, 3, X.red);
    },
    ult: {
      is: "Mugetsu: cả sân đấu chìm vào bóng tối, một nhát trăng đen viền đỏ chẻ dọc bầu trời", d: 1.05,
      back: () => {
        hush(up(0, 0.1, 0.5, 0.9));
        const g = so(HIT, HIT + 0.2);
        F(1 - s(0.72, 0.96), () => {
          R(-104, -92, 208, 118, X.black, 0.72 * g);
          D(0, -14, 52 * g, X.wine, 0.6);
        });
        roll(HIT + 0.04, 0, 10, 96, X.black, X.red);
      },
      front: () => {
        const f = si(0, HIT);
        F(1 - s(0.62, 0.9), () => {
          B(0, -96, 0, -96 + 124 * f, 26, X.black);
          B(0, -96, 0, -96 + 124 * f, 10, X.red);
          B(0, -96, 0, -96 + 124 * f, 3.5, WHITE);
        });
        contact(HIT, 0, -4, 21);
        thrown(HIT, 20, -PI / 2, 5.8, 88, (x, y, i, g) => B(x, y, x + 7 * cos(i), y + 7 * sin(i), max(1, 2.8 * (1 - g)), i % 2 ? X.red : WHITE), { fall: 14 });
      },
    },
    fin: {
      is: "Nguyệt Nha Thập Tự Trùng: sóng trăng đen đỏ chữ thập", d: 0.78,
      back: () => {
        const g = so(0.04, 0.38);
        F(1 - s(0.7, 0.94), () => { D(0, -10, 52 * g, X.black, 0.8); O(0, -10, 58 * g, 5, X.red); });
      },
      front: () => {
        swath((k) => [-94 + 188 * k, -6], 18, s(0.46, 0.8), so(0, 0.24), X.black, X.red, X.red, 18);
        swath((k) => [0, -76 + 114 * k], 16, s(0.48, 0.82), so(0.04, 0.28), X.gold, WHITE, X.black, 16);
        contact(0.26, 0, -6, 21);
        thrown(0.26, 18, -PI / 2, 5.8, 86, (x, y, i, g) => D(x, y, 3.6 * (1 - g), i % 2 ? X.red : X.black), { fall: 14 });
      },
    },
  },

  infinity_sorcerer: {
    tell: () => {
      const g = so(0, 0.75), d = 56 * (1 - g * 0.65);
      D(-d, -8, 12 * g, X.blue); D(d, -8, 12 * g, X.red);
      O(0, -8, 22 * g, 2.5, X.ice);
    },
    ult: {
      is: "Thương xanh và Hách đỏ trôi chậm hòa làm một, nổ thành Tử quang xóa sạch đường thẳng", d: 1.05,
      back: () => {
        hush(up(0, 0.1, 0.5, 0.9));
        const g = so(HIT, HIT + 0.2);
        F(1 - s(0.72, 0.96), () => {
          D(0, -10, 58 * g, X.black, 0.8);
          for (let i = 0; i < 6; i++) petal(0, -10, i * PI / 3 + u, 66 * g, 11, X.ice, WHITE);
        });
      },
      front: () => {
        const f = si(0, HIT);
        F(1 - s(0.64, 0.9), () => {
          B(-98, -6, -98 + 200 * f, -6, 28, X.purple);
          B(-98, -6, -98 + 200 * f, -6, 12, WHITE);
        });
        contact(HIT, 0, -6, 22);
        thrown(HIT, 20, -PI / 2, 6.0, 88, (x, y, i, g) => D(x, y, 3.8 * (1 - g), i % 2 ? WHITE : X.purple), { fall: 10 });
      },
    },
    fin: {
      is: "Hư Thức: Tử — cầu tím khổng lồ nén chặt rồi nuốt trọn mục tiêu", d: 0.78,
      back: () => {
        const g = so(0.04, 0.38);
        F(1 - s(0.7, 0.94), () => { D(-44 * (1 - g), -10, 18, X.blue); D(44 * (1 - g), -10, 18, X.red); });
      },
      front: () => {
        const g = so(0, 0.34);
        D(0, -6, 30 * g, X.purple); D(0, -6, 15 * g, WHITE);
        contact(0.28, 0, -6, 21);
        thrown(0.28, 18, -PI / 2, 5.8, 86, (x, y, i, g) => D(x, y, 3.8 * (1 - g), i % 2 ? X.purple : X.ice), { fall: 10 });
      },
    },
  },

  solo_monarch: {
    tell: () => {
      const g = so(0, 0.75);
      E(0, 24, 96 * g, 12 * g, X.black);
      for (let i = -2; i <= 2; i++) { D(i * 28 - 2, 16, 2.2 * g, X.blue); D(i * 28 + 2, 16, 2.2 * g, X.blue); }
    },
    ult: {
      is: "ARISE! Biển bóng tím đen tràn sân, hàng chục đôi mắt xanh sáng rực rồi cả quân đoàn đồng loạt lao xuyên", d: 1.05,
      back: () => {
        hush(up(0, 0.1, 0.48, 0.88));
        const g = so(HIT, HIT + 0.18);
        F(1 - s(0.72, 0.96), () => {
          E(0, 24, 102 * g, 14 * g, X.black);
          for (let i = -3; i <= 3; i++) {
            const x = i * 26;
            R(x - 7, 24 - 46 * g, 14, 46 * g, X.black);
            D(x - 2, 24 - 38 * g, 2.2, X.blue); D(x + 2, 24 - 38 * g, 2.2, X.blue);
          }
        });
      },
      front: () => {
        for (let i = 0; i < 4; i++) {
          const y = -28 + i * 14;
          swath((k) => [-90 + 180 * k, y + (i % 2 ? 12 : -12) * sin(k * PI)], 12, s(0.42 + i * 0.02, 0.76 + i * 0.02), so(HIT - 0.04 + i * 0.02, HIT + 0.12 + i * 0.02), X.black, i % 2 ? X.purple : X.blue, X.purple, 14);
        }
        contact(HIT, 0, -4, 21);
        thrown(HIT, 20, -PI / 2, 5.8, 86, (x, y, i, g) => puff(x, y, 5.5 * (1 - g), X.black, i % 2 ? X.purple : X.blue), { fall: 14 });
      },
    },
    fin: {
      is: "Binh Đoàn Bóng Tối: X-trảm tím xanh xuyên màn đêm", d: 0.78,
      back: () => {
        const g = so(0.04, 0.38);
        F(1 - s(0.7, 0.94), () => { E(0, 24, 92 * g, 12 * g, X.black); O(0, -6, 54 * g, 5, X.purple); });
      },
      front: () => {
        swath((k) => [-92 + 184 * k, -38 + 68 * k], 16, s(0.44, 0.78), so(0, 0.24), X.black, X.purple, X.blue, 16);
        swath((k) => [92 - 184 * k, -38 + 68 * k], 16, s(0.46, 0.8), so(0.04, 0.28), X.black, X.blue, X.purple, 16);
        contact(0.26, 0, -4, 20);
        thrown(0.26, 18, -PI / 2, 5.4, 82, (x, y, i, g) => puff(x, y, 5 * (1 - g), X.black, X.purple), { fall: 12 });
      },
    },
  },

  nine_tails: {
    tell: () => {
      const g = so(0, 0.72);
      for (let i = 0; i < 9; i++) {
        const an = -PI / 2 + (i - 4) * 0.32;
        B(0, 22, ...at(0, 22, an, 66 * g), 5, i % 2 ? X.orange : X.gold);
      }
    },
    ult: {
      is: "Chín đuôi Kurama xòe sau lưng gom chakra, phi tiêu Phong Độn Rasenshuriken nổ thành mái vòm trắng xóa", d: 1.05,
      back: () => {
        hush(up(0, 0.1, 0.48, 0.88));
        const g = so(HIT, HIT + 0.18);
        F(1 - s(0.72, 0.96), () => {
          for (let i = 0; i < 9; i++) {
            const an = -PI / 2 + (i - 4) * 0.35;
            B(0, 22, ...at(0, 22, an, 88 * g), 7, i % 2 ? X.orange : X.red);
          }
          D(0, -6, 54 * g, X.ice, 0.65);
        });
      },
      front: () => {
        W(0, -6, 1, u * 28, () => {
          for (let i = 0; i < 4; i++) P([at(0, 0, i * PI / 2, 8), at(0, 0, i * PI / 2 - 0.25, 28), at(0, 0, i * PI / 2 + 0.1, 56), at(0, 0, i * PI / 2 + 0.3, 14)], i % 2 ? WHITE : X.ice);
        });
        contact(HIT, 0, -6, 22);
        thrown(HIT, 20, -PI / 2, 6.0, 88, (x, y, i, g) => D(x, y, 3.8 * (1 - g), i % 2 ? X.gold : X.ice), { fall: 14 });
      },
    },
    fin: {
      is: "Phong Độn: Loa Toàn Thủ Lý Kiếm", d: 0.78,
      back: () => {
        const g = so(0.04, 0.38);
        F(1 - s(0.7, 0.94), () => { O(0, -6, 58 * g, 6, X.ice); });
      },
      front: () => {
        W(0, -6, 1, u * 26, () => {
          for (let i = 0; i < 4; i++) P([at(0, 0, i * PI / 2, 8), at(0, 0, i * PI / 2 - 0.25, 24), at(0, 0, i * PI / 2 + 0.1, 48), at(0, 0, i * PI / 2 + 0.3, 12)], i % 2 ? WHITE : X.ice);
        });
        contact(0.26, 0, -6, 20);
        thrown(0.26, 18, -PI / 2, 5.8, 84, (x, y, i, g) => D(x, y, 3.6 * (1 - g), i % 2 ? X.gold : X.ice), { fall: 16 });
      },
    },
  },

  sun_saiyan: {
    tell: () => {
      const g = so(0, 0.75);
      D(0, -54, 24 * g, X.blue, 0.8); D(0, -54, 14 * g, X.ice);
      O(0, -54, 30 * g, 2.5, WHITE);
    },
    ult: {
      is: "Nguyên Khí Cầu hạ từ trên cao, bùng vòng sáng xanh trắng không che mặt boss", d: 1.05,
      back: () => {
        hush(up(0, 0.1, 0.48, 0.88));
        const g = so(HIT, HIT + 0.2);
        F(1 - s(0.72, 0.96), () => {
          O(0, -14, 58 * g, 6, X.blue);
          O(0, -14, 44 * g, 3, X.ice);
          for (let i = 0; i < 8; i++) {
            const an = i * TAU / 8 + u;
            B(...at(0, -14, an, 22), ...at(0, -14, an, 74 * g), 3, i % 2 ? WHITE : X.ice);
          }
        });
      },
      front: () => {
        const f = si(0, HIT), y = -82 + 54 * f;
        F(1 - s(0.64, 0.9), () => {
          D(0, y, 26, X.blue); D(0, y, 18, X.ice); D(0, y, 9, WHITE);
          O(0, y, 30, 2.5, WHITE);
        });
        contact(HIT, 0, -6, 19);
        thrown(HIT, 14, -PI / 2, 5.8, 86, (x, Y, i, g) => D(x, Y, 3.4 * (1 - g), i % 2 ? WHITE : X.ice), { fall: 12 });
      },
    },
    fin: {
      is: "Siêu Kamehameha: luồng khí xanh trắng cực đại", d: 0.78,
      back: () => {
        const g = so(0.04, 0.38);
        F(1 - s(0.7, 0.94), () => { O(0, -6, 52 * g, 4, X.blue); });
      },
      front: () => {
        const f = si(0, 0.24);
        F(1 - s(0.62, 0.88), () => {
          B(-96, -6, -96 + 196 * f, -6, 20, X.blue);
          B(-96, -6, -96 + 196 * f, -6, 9, X.ice);
          B(-96, -6, -96 + 196 * f, -6, 3.5, WHITE);
        });
        contact(0.24, 4, -6, 18);
        thrown(0.24, 14, 0, 2.2, 84, (x, y, i, g) => D(x, y, 3.4 * (1 - g), i % 2 ? WHITE : X.ice), { fall: 12 });
      },
    },
  },
};

// ---- larger pieces, hoisted for the moves above
const PEGASUS = [[-20, -30], [18, -34], [22, 2], [-16, 6], [-38, 14], [-54, 8], [-34, -40], [-52, -48], [38, -46], [56, -40], [34, 14], [50, 22]];
const BONES = [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [0, 6], [6, 7], [1, 8], [8, 9], [2, 10], [10, 11]];
function drill(x, y, r, spin, rot) {
  W(x, y, r / 20, rot, () => {
    P([[34, 0], [16, -12], [-14, -19], [-24, -9], [-24, 9], [-14, 19], [16, 12]], C[1]);
    P([[34, 0], [16, -12], [-14, -19], [-24, -9], [-22, -2]], C[2]);
    for (let i = 0; i < 5; i++) { const k = (i / 5 + spin) % 1, X0 = -22 + 50 * k, w = 18 * (1 - k * 0.8); swath((q) => [X0 + 9 * q, -w + 2 * w * q], 5 * (1 - k * 0.5), 0, 1, i % 2 ? X.bone : C[3], WHITE, C[1], 6); }
  });
}
function coil(q, i, g) { const an = q * TAU + u * 20 + i * 0.5, r = (20 + i * 11) * g; return [cos(an) * r * 1.15, -34 + i * 14 + sin(an) * r * 0.34 + 8]; }
function wolf(d, jaw) {
  const v = (x, y) => [-d * x, y];
  P([v(24, -4 - 12 * jaw), v(10, -14 - 16 * jaw), v(-10, -24 - 10 * jaw), v(-16, -42), v(-26, -24), v(-40, -10), v(-40, 6), v(-6, 0)], C[2]); P([v(24, -4 - 12 * jaw), v(10, -14 - 16 * jaw), v(-10, -24 - 10 * jaw), v(-4, -16 - 8 * jaw)], C[3]);
  P([v(22, 6 + 12 * jaw), v(6, 16 + 14 * jaw), v(-16, 18), v(-40, 8), v(-6, 2)], C[1]);
  for (let i = 0; i < 4; i++) { P([v(22 - i * 7, -3 - 11 * jaw + i * 2 * jaw), v(18 - i * 7, -2 - 10 * jaw + i * 2 * jaw), v(19 - i * 7, 6 - 9 * jaw)], X.bone); P([v(20 - i * 7, 6 + 11 * jaw - i * 2 * jaw), v(16 - i * 7, 6 + 10 * jaw - i * 2 * jaw), v(17 - i * 7, -1 + 8 * jaw)], X.bone); }
  P([v(-8, -16 - 6 * jaw), v(2, -14 - 8 * jaw), v(-4, -11 - 6 * jaw)], X.red);
}
function tongue(x, y, H, w, c) { if (H < 3) return; const lean = 0.22 * H; P([[x - w, y], [x - w * 0.8, y - H * 0.42], [x + lean * 0.3, y - H * 0.72], [x + lean + 3 * sin(u * 24 + x), y - H], [x + w * 0.55 + lean * 0.2, y - H * 0.5], [x + w, y]], c); }
/** The wave of fire: a back that climbs, a lip that curls over, claws of flame hanging from it. */
function crest(x, y, k) {
  W(x, y, k, 0, () => {
    P([[-96, 2], [-74, -16], [-50, -44], [-24, -66], [4, -72], [28, -62], [42, -42], [40, -26], [30, -38], [14, -46], [2, -40], [-2, -22], [6, 2]], X.red);
    P([[-84, 2], [-62, -16], [-42, -40], [-18, -58], [5, -64], [24, -56], [35, -42], [20, -50], [2, -48], [-12, -36], [-14, -16], [-6, 2]], C[2]);
    P([[-66, 2], [-48, -16], [-32, -36], [-12, -50], [4, -56], [16, -54], [-4, -46], [-22, -30], [-28, -12], [-24, 2]], X.gold);
    P([[-44, 2], [-36, -14], [-26, -26], [-32, -8], [-32, 2]], C[4]);
    for (let i = 0; i < 5; i++) { const x0 = 40 - i * 10, y0 = -30 - i * 4 - (i > 2 ? 3 : 0), l = 13 + 4 * sin(u * 30 + i); P([[x0 - 5, y0 - 4], [x0 + 5, y0 - 3], [x0 + 1, y0 + l]], i % 2 ? C[2] : X.gold); }
    for (let i = 0; i < 7; i++) { const [x0, y0] = [[-80, -12], [-62, -30], [-44, -50], [-22, -67], [2, -72], [24, -64], [40, -46]][i]; W(x0, y0 + 3, 1, -0.35 + i * 0.2, () => flame(0, 0, 14 + 4 * sin(u * 40 + i * 2), 0)); }
  });
}
/** Shino's hand of beetles: fingers from..to of five; it opens out of the floor, closes at the blow and falls apart. */
function hand(from, to) {
  const g = so(0, HIT - 0.02), c = si(HIT - 0.03, HIT + 0.05), z = s(0.56, 0.72); if (z >= 1) return;
  F(1 - z, () => {
    if (from) for (let i = 0; i < 16; i++) bug(-30 + (i % 8) * 8.6, 25 - 7 * ((i / 8) | 0) * g, 9, i);
    for (let f = from; f < to; f++) {
      const bx = [-34, 34, -16, 2, 19][f], reach = [44, 40, 78, 84, 74][f] * g, side = f === 1 ? -1 : f === 0 ? 1 : 0;
      for (let j = 0; j < 9; j++) { const k = j / 8, bend = c * k * k; const x = bx + (side ? side * bend * 40 : -bx * bend * 0.9) - (side ? side * 14 * k * (1 - bend) : 0) + 1.4 * sin(u * 40 + j + f), y = 24 - reach * k + (side ? 8 : 46) * bend * (0.6 + 0.4 * k); bug(x, y, 11.5 - 3.6 * k, -PI / 2 + (side ? side : -bx / 40) * bend * 1.8); }
    }
  });
}
function swarmRing(side) {
  const g = s(0, 0.4), z = 1 - s(0.42, 0.46); if (z <= 0) return;
  for (let i = 0; i < 40; i++) { const an = i * 0.62 + u * 16, y = 25 - 56 * clamp(g * 1.5 - i / 80) * (i / 40), r = 30 - 12 * si(0.2, 0.42) + 4 * h(i); if (sin(an) * side < 0) bug(cos(an) * r, y + sin(an) * 7, 7.4, side > 0 ? PI : 0); }
}
/** The outline of a heart, 0..1 around it starting at the notch. */
function heartAt(k, r) { const t = k * TAU; return [r * 16 * sin(t) ** 3, -12 - r * (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t))]; }
function halfHeart(d, r, c, grow) { const V = curve((k) => { const [x, y] = heartAt(k * 0.5, r); return [d * (x + (x > 1 ? grow : 0)), y + 12 + (k > 0.6 ? grow : -grow * 0.6)]; }, 16); P([...V, [4 * r / 3.4, 34 * r / 3.4], [-5 * r / 3.4, 16 * r / 3.4], [5 * r / 3.4, 0]], c); }
function thorn(x, y, an, len, w, i) {
  if (len < 4) return; W(x, y, 1, an, () => { P([[0, -w * 0.5], [len * 0.6, -w * 0.3], [len, 0], [len * 0.6, w * 0.3], [0, w * 0.5]], X.wine); P([[0, -w * 0.3], [len * 0.6, -w * 0.2], [len, 0], [0, w * 0.1]], C[2]); for (let j = 0; j < 3; j++) { const X0 = len * (0.3 + j * 0.2), d = (i + j) % 2 ? 1 : -1; P([[X0, 0], [X0 - 7, d * 9], [X0 + 7, 0]], C[2]); } });
}
function rune(x, y, r, c) { L(x, y - r, x, y + r, c); B(x, y - r, x, y + r, 2.4, c); B(x, y - r, x + r * 0.7, y - r * 0.4, 2.4, c); B(x + r * 0.7, y - r * 0.4, x, y + r * 0.1, 2.4, c); B(x, y + r * 0.1, x + r * 0.7, y + r, 2.4, c); }
/** The crown of ice around the spear: the petals behind the target (side -1) or in front of it. */
function ice(side) {
  for (let i = 0; i < 6; i++) { const t = HIT + 0.012 * i, g = so(t, t + 0.08); if (g <= 0) continue; const back = side < 0, x = back ? [-34, -20, -7, 7, 20, 34][i] : [-44, -29, -15, 15, 29, 44][i], H = (back ? [44, 58, 50, 54, 62, 46][i] : [26, 20, 14, 15, 22, 28][i]) * g, w = back ? 9 : 7, tip = x * (back ? 1.7 : 1.35);
    P([[x - w, 27], [tip, 27 - H], [x + w, 27]], back ? C[1] : C[2]); P([[x - w, 27], [tip, 27 - H], [x + (tip - x) * 0.2, 27]], back ? C[2] : C[3]); }
}
/** The splash: a wall of water with points, its far half behind the target, its near half in front. */
function crown(side) {
  const g = so(HIT, HIT + 0.14), z = si(0.44, 0.6); if (g <= 0 || z >= 1) return; const r = 36 + 26 * g + 12 * z, H = 56 * g * (1 - z), n = 7;
  for (let i = 0; i < n; i++) { const an = (side < 0 ? PI : 0) + ((i + 0.5) / n) * PI, x = cos(an) * r * 0.86, y = 22 + sin(an) * 7, lean = cos(an) * 20, h0 = H * (side < 0 ? 1 : 0.42) * (0.8 + 0.3 * h(i + 50 + side)); P([[x - 11, y + 3], [x + lean * 0.4 - 7, y - h0 * 0.6], [x + lean, y - h0], [x + lean * 0.4 + 7, y - h0 * 0.6], [x + 11, y + 3]], side < 0 ? X.blue : C[2]); P([[x - 5, y + 3], [x + lean * 0.4 - 2, y - h0 * 0.55], [x + lean, y - h0], [x + lean * 0.4 + 4, y - h0 * 0.5], [x + 4, y + 3]], side < 0 ? C[2] : X.ice); if (z < 0.4) D(x + lean * 1.15, y - h0 - 6, 2.6, side < 0 ? X.ice : WHITE); }
}
function ribbonAt(k) { const an = 0.4 + k * 11, y = 24 - 78 * k; return [cos(an) * (34 - 8 * k), y + sin(an) * 4]; }
/** The ribbon wound around the target, half of every turn on each side; it pulls tight before it flies open. */
function wrap(side) { const g = so(0, HIT), t = 1 - 0.5 * si(0.3, 0.42); for (let i = 0; i < 5; i++) { const y = 18 - i * 13, r = (30 - 3 * i) * t, k = clamp(g * 5 - i); if (k > 0) swath((q) => { const an = (side > 0 ? 0 : PI) + q * PI; return [cos(an) * r, y - q * 6 + sin(an) * 7]; }, 6, 0, k, i % 2 ? X.pink : C[2], WHITE, C[1], 10); } }
/** A crescent open to the right, radius r, biting `d` deeper. */
function moon(r, d) { const gape = 0.6 + d * 0.035, hx = cos(gape) * r, hy = sin(gape) * r, cx = r * 0.36 - d * 0.5, R0 = Math.hypot(hx - cx, hy), f = Math.atan2(hy, hx - cx); return [...curve((k) => [cos(gape + k * (TAU - 2 * gape)) * r, sin(gape + k * (TAU - 2 * gape)) * r], 24), ...curve((k) => [cx + cos(TAU - f - k * (TAU - 2 * f)) * R0, sin(TAU - f - k * (TAU - 2 * f)) * R0], 20)]; }
/** Half of a page of the story, torn along the cut from the top right to the bottom left. */
function page(d, z) {
  const T = [[44, -44], [30, -30], [34, -24], [14, -12], [18, -5], [-6, 8], [-2, 15], [-24, 24], [-22, 31], [-44, 44]].map(([x, y]) => [x, y]);
  P(d < 0 ? [[-52, -46], ...T, [-52, 44]] : [[52, -46], [48, -46], ...T, [-40, 46], [52, 46]], C[1]); P(d < 0 ? [[-49, -43], ...T.map(([x, y]) => [x - 3, y - 2]), [-49, 41]] : [[49, -43], ...T.map(([x, y]) => [x + 3, y + 2]), [49, 43]], X.bone);
  for (let i = 0; i < 9; i++) { const y = -36 + i * 9, m = -y * 0.98, x0 = d < 0 ? -42 : max(-42, m + 9), x1 = d < 0 ? min(42, m - 9) : 42; if (x1 - x0 < 6) continue; const n = z > 0.12 ? 0.3 + 0.7 * h(i + (d > 0 ? 20 : 0)) * (1 - z) : 1; R(x0, y, (x1 - x0) * n, 2.6, i % 4 === 1 ? X.red : C[1]); }
}
function glyph(i) { const c = i % 5 ? (i % 2 ? X.bone : C[3]) : X.gold; R(-3, -3, 6, 1.6, c); if (i % 2) R(-1, -3, 1.8, 7, c); if (i % 3) R(-3, 1.6, 6, 1.6, c); if (i % 4 === 0) R(-3, -3, 1.6, 6, c); }
function glyphRune(x, y, i, c) { W(x, y, 1, i, () => { L(-4, -4, 4, 4, c); L(4, -4, i % 2 ? 4 : -4, 4, c); L(-4, i % 3 - 1, 4, i % 3 - 1, c); }); }
/** A magic circle seen at a tilt (flat 1 = face on). half: 0 whole, 1 near, -1 far. */
function ringOf(r, flat, rot, c, rim, half = 0) {
  const q0 = half ? (half > 0 ? 0 : PI) : 0, q1 = half ? PI : TAU, E1 = (R0) => curve((k) => [cos(q0 + k * q1) * R0, sin(q0 + k * q1) * R0 * flat], 30);
  trail(E1(r), 6, rim, 1); trail(E1(r), 2.6, c, 1); trail(E1(r * 0.74), 2, c, 1);
  for (let i = 0; i < 12; i++) { const an = (((rot + i * TAU / 12) % TAU) + TAU) % TAU; if (half && (an < PI) !== (half > 0)) continue; const f = (R0) => [cos(an) * R0, sin(an) * R0 * flat]; B(...f(r * 0.78), ...f(r * 0.95), 2.4, i % 3 ? rim : c); }
  if (!half || flat > 0.3) for (let i = 0; i < 5; i++) { const f = (j) => { const an = rot * 1.4 + j * TAU * 0.4; return [cos(an) * r * 0.72, sin(an) * r * 0.72 * flat]; }, A = f(i), Q = f(i + 1); if (!half || ((A[1] + Q[1]) / 2 >= 0) === (half > 0)) B(...A, ...Q, 2, c); }
}
function circleTurn(side) {
  const g = so(0, 0.05), k = si(0.05, HIT), z = s(0.34, 0.5); if (z >= 1) return; const flat = max(0.04, 1 - k), mine = u > 0.06;
  F(g * (1 - z), () => W(0, -10, 1.25 + 0.2 * k, 0, () => ringOf(46, flat, mine ? u * 22 : -0.25 * 5, mine ? C[3] : X.red, mine ? C[2] : X.wine, side)));
}
function bell(k) { W(0, 0, k, 0, () => { B(0, 0, 0, 8, 4, C[1]); P([[-8, 8], [8, 8], [17, 20], [21, 44], [31, 54], [-31, 54], [-21, 44], [-17, 20]], C[1]); P([[-6, 10], [6, 10], [14, 21], [18, 45], [26, 52], [-26, 52], [-18, 45], [-14, 21]], C[2]); P([[-5, 11], [-1, 11], [-6, 22], [-8, 45], [-14, 51], [-24, 51], [-16, 45], [-12, 21]], WHITE); B(-20, 44, 20, 44, 3, X.gold); D(9 * sin(u * 15), 59, 6, X.gold); }); }
function rabbit(x, y, k) { W(x, y, k, -0.1, () => { P([[14, -6], [22, -4], [25, 1], [20, 5], [12, 4]], WHITE); P([[16, -5], [2, -19], [-3, -18], [11, -2]], WHITE); P([[13, -4], [-4, -13], [-8, -10], [9, 0]], C[2]); P([[14, -4], [2, -9], [-14, -7], [-20, 1], [-12, 7], [6, 7], [14, 4]], WHITE); B(8, 4, 22, 11, 3.6, WHITE); B(-12, 4, -27, 11, 4, WHITE); D(20, -1, 1.6, X.red); }); }
/** Left, right, left, right: when each hook lands. */
const HOOKS = [HIT, 0.29, 0.4, 0.55];
function hook(i, t, side) { // a flat loop around the target: it winds up behind and lands in front
  const d = i % 2 ? -1 : 1, f = si(t - 0.1, t), q0 = s(t + 0.02, t + 0.15), r = 44 + 9 * i, w = 12 + 4 * i, tilt = [-0.2, -0.06, 0.12, -0.34][i];
  const loop = (k) => { const an = PI * (1.15 - 1.3 * k); return [d * cos(an) * r, -12 + sin(an) * 17 * (side > 0 ? 1 : -1) + d * cos(an) * r * tilt]; };
  if (f <= 0 || q0 >= 1) return; if (side < 0) { F(0.8 * (1 - q0), () => swath(loop, w * 0.7, 0, 0.5 * f, C[1], C[2], C[0], 10)); return; }
  swath(loop, w, q0, f, i === 3 ? X.red : C[2], C[3], i === 3 ? X.wine : C[1], 16); const [x, y] = loop(f); if (q0 < 0.6) glove(x, y, 1.05 + 0.18 * i, d < 0);
}
function glove(x, y, k, left) { W(x, y, k, 0, () => { D(3, 0, 14.5, X.wine); D(3, -1, 13, X.red); E(9, -5, 7, 8, X.red); E(0, -9, 7, 4.4, C[3]); E(4, 6, 7, 4, X.wine); R(-17, -8, 9, 16, WHITE); R(-14, -8, 2.4, 16, X.red); }, 1, left); }
function knuckles(x, y, k, c) { W(x, y, k, 0, () => { P([[-9, -8], [5, -9], [11, -5], [11, 6], [5, 9], [-9, 8]], X.brown); P([[-8, -7], [4, -8], [9, -5], [9, 4], [4, 7], [-8, 6]], c); for (let i = 0; i < 3; i++) L(4, -4 + i * 4, 9, -4 + i * 4, X.brown); }); }
const DIPPER = [[-46, 2], [-30, -10], [-14, -14], [2, -8], [6, 10], [30, 14], [38, -6]];
/** Seven points on the body, from the belly up, and which way each one bursts. */
const SPOTS = [[-4, 14, 2.75], [6, 9, 0.3], [-8, 1, 3.4], [8, -4, -0.15], [-5, -13, -2.5], [6, -18, -0.7], [0, -26, -1.62]];
function spurt(x, y, an, t, i) { const g = so(t, t + 0.05), z = s(t + 0.13, t + 0.34); if (g <= 0 || z >= 1) return; const len = (58 + 6 * i) * g, w = (8 + i * 0.8) * (1 - z); W(x, y, 1, an, () => { P([[0, 0], [len * 0.3, -w], [len, 0], [len * 0.3, w]], X.wine); P([[2, 0], [len * 0.3, -w * 0.66], [len * 0.92, 0], [len * 0.3, w * 0.66]], C[3]); P([[4, 0], [len * 0.26, -w * 0.28], [len * 0.7, 0], [len * 0.26, w * 0.28]], WHITE); }); }
function spade(x, y, k, c) { W(x, y, k, 0, () => { P([[0, -19], [9, -8], [15, -1], [15, 6], [9, 9], [2, 5], [6, 16], [-6, 16], [-2, 5], [-9, 9], [-15, 6], [-15, -1], [-9, -8]], c); }); }
/** A plate of the floor thrown up on edge. */
function slab(x, t, H, d, i) { const g = so(t, t + 0.06) * (1 - si(0.66, 0.84)); if (g <= 0.02) return; const y = 27, w = 9; P([[x - w, y], [x - w + d * 6, y - H * g], [x + w + d * 6, y - (H - 5) * g], [x + w, y]], i % 2 ? X.iron : C[0]); P([[x - w + d * 6, y - H * g], [x + w + d * 6, y - (H - 5) * g], [x + w + d * 4, y - (H - 10) * g], [x - w + d * 4, y - (H - 5) * g]], C[2]); L(x, y, x + d * 4, y - H * 0.6 * g, C[2]); }
function rock(x, y, r, rot) { W(x, y, r / 12, rot, () => { P([[-12, 2], [-7, -10], [5, -12], [13, -3], [9, 9], [-4, 12]], X.iron); P([[-7, -10], [5, -12], [2, -2], [-8, 1], [-12, 2]], X.steel); P([[5, -12], [13, -3], [9, 9], [2, -2]], C[1]); }); }
/** What is left of the comet: it bursts, hangs without weight, and is given its weight back all at once. */
function chunks(front) {
  if (u < HIT) return; const o = so(HIT, 0.36), lift = s(0.36, 0.7), drop = si(0.7, 0.76);
  for (let i = 0; i < 13; i++) { if ((i % 3 === 0) === !!front) continue; const an = -PI * (0.02 + 0.96 * ((i * 0.618) % 1)), d = (34 + 40 * h(i + 2)) * o, x = cos(an) * d * 1.1, r = 6 + 7 * h(i + 6), y0 = 2 + sin(an) * d * 0.72 - 10 * lift, y = y0 + (25 - r * 0.5 - y0) * drop; F(1 - s(0.86, 0.98), () => { if (drop > 0 && drop < 1) B(x, y0, x, y, r * 0.8, C[2]); rock(x, y, r, i + o * 4 + lift * 0.8); if (drop <= 0 && u > 0.34) O(x, y, r + 3, 1.2, i % 2 ? C[2] : C[3], 0.8); }); }
}
function arrow() { P([[-24, 0], [-4, -13], [-7, -5], [26, -5], [20, 0], [26, 5], [-7, 5], [-4, 13]], C[1]); P([[-20, 0], [-6, -9], [-9, -3], [22, -3], [18, 0], [22, 3], [-9, 3], [-6, 9]], C[2]); P([[-20, 0], [-6, -9], [-9, -3], [22, -3], [20, -1]], C[3]); }
