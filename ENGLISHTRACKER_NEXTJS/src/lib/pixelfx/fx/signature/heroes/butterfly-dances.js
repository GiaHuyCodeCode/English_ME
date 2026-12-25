// Kocho Shinobu's ordinary blows: one picture per dance, each with something behind the target and something in front of it.
// She cannot cut a neck, so nothing here is a slash: needles go in, wings open, and the poison does the rest.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, S as P, oval, petal, flower, hexa, W, F, sin, cos, PI, abs, TAU, WHITE, clamp } from "./_kit.js";
import { contact, thrown, roll, curve, swath } from "./_blow.js";

/** When a needle goes in, as a share of the blow. */
const IN = 0.28;
const poison = X.leaf;

/** A great butterfly: dark rim, violet panes, an eye on every wing. flap 0..1 folds it. */
export const moth = (x, y, k, flap = 1, rot = 0, pane = C[2]) => W(x, y, k, rot, () => {
  for (const d of [-1, 1]) {
    const v = (px, py) => [d * px * (0.2 + 0.8 * flap), py];
    P([v(1, -2), v(14, -26), v(34, -34), v(48, -24), v(44, -8), v(22, 3)], C[1]); P([v(2, 2), v(24, 4), v(35, 14), v(28, 27), v(13, 23)], C[1]);
    P([v(5, -4), v(17, -22), v(33, -29), v(43, -22), v(39, -10), v(21, 0)], pane); P([v(6, 5), v(22, 7), v(30, 15), v(25, 22), v(14, 18)], pane);
    L(...v(5, -4), ...v(34, -22), C[0]); L(...v(5, -3), ...v(38, -13), C[0]); D(...v(33, -20), 4.4, C[0]); D(...v(33, -20), 2.6, C[3]); D(...v(24, 14), 2.4, C[3]);
  }
  E(0, 1, 2.6, 12, C[0]); L(0, -10, -5, -20, C[3]); L(0, -10, 5, -20, C[3]);
});
/** Her blade: a steel needle with a flower guard, its point at (x, y), running back along an. */
export const needle = (x, y, an, len = 84, w = 5) => W(x, y, 1, an, () => {
  P([[2, 0], [-14, -w - 2], [-len, -w * 0.7 - 1.6], [-len, w * 0.7 + 1.6], [-14, w + 2]], C[1]); P([[0, 0], [-14, -w], [-len, -w * 0.6], [-len, w * 0.6], [-14, w]], C[3]); P([[0, 0], [-14, -w], [-len, -w * 0.6], [-len, -0.4]], WHITE);
  flower(-len, 0, 11, 4, PI / 4, C[2], C[1], C[3]); B(-len - 8, 0, -len - 26, 0, 6, C[1]); B(-len - 8, -1, -len - 26, -1, 2.4, C[2]);
});
/** Poison running through the body from (x, y). */
export const veins = (t0, x = 0, y = -4, r = 26) => { const g = so(t0, t0 + 0.2); if (g > 0) F(1 - s(0.72, 0.94), () => { for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.3, m = at(x, y, an, r * 0.5 * g), e = at(m[0], m[1], an + (i % 2 ? 0.7 : -0.7), r * 0.6 * g); B(x, y, ...m, 4, C[0]); B(...m, ...e, 3, C[0]); B(x, y, ...m, 2, poison); L(...m, ...e, poison); } }); };
const petals = (t0, n, dir, spread, speed, y = -4) => thrown(t0, n, dir, spread, speed, (x, Y, i, g) => petal(x, Y, g * 9 + i, 11, 3.8, i % 3 ? C[2] : C[3], C[1]), { fall: 40, y });
const drip = (x, y, r = 3.4) => { P([[x, y - r * 2.2], [x + r, y], [x - r, y]], poison); D(x, y, r, poison); D(x - 1, y, 1, WHITE); };

export default {
  // Caprice: a lunge inside a corkscrew of butterflies.
  caprice: {
    back: () => { const g = so(IN, 0.48); F(1 - s(0.62, 0.9), () => moth(14, -10, 1.15 * g, 0.8 + 0.2 * sin(u * 30), 0.12)); },
    front: () => {
      const f = si(0, IN), x = -96 + 112 * f; F(1 - s(0.6, 0.82), () => { needle(x, -4, 0, 88, 6); });
      for (let i = 0; i < 8; i++) { const k = i / 8, an = k * 9 - u * 13, X0 = -84 + 88 * k + 14 * so(IN, 0.8), r = 19 - 8 * k; if (f > k * 0.8) F(1 - s(0.6 + 0.03 * i, 0.86), () => moth(X0, -4 + sin(an) * r, 0.3 + 0.05 * (i % 3), 0.4 + 0.6 * abs(sin(u * 34 + i)), 0.3 * cos(an), i % 2 ? C[2] : C[3])); }
      contact(IN, 4, -4, 13); veins(IN + 0.04); petals(IN, 9, -0.2, 1.6, 58);
    },
  },
  // True Flutter: four stings before the first one hurts, wings left hanging where she turned.
  flutter: {
    back: () => { STINGS.forEach(([x, y], i) => { const t = i * 0.075; F(up(t, t + 0.03, 0.4 + t * 0.5, 0.7 + t * 0.4), () => moth(x, y, 0.62, 0.85, x > 0 ? -0.4 : 0.4)); }); },
    front: () => {
      for (let i = 0; i < 4; i++) { const t = i * 0.075, [x0, y0] = STINGS[i], [x1, y1] = [-x0 * 0.74, -y0 * 0.6 - 8], f = so(t, t + 0.08), q = s(t + 0.26, t + 0.46); if (f <= 0 || q >= 1) continue; swath((k) => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k], 12 * (1 - q * 0.6), q, f, C[2], WHITE, C[1], 10); contact(t + 0.07, 0, -8 + i * 4, 7 + 2 * i); }
      veins(0.32, 0, -6, 30); petals(0.32, 10, -PI / 2, 4.6, 56);
    },
  },
  // Compound Eye: six panes of a dragonfly's eye close on the target, a needle through each.
  hexagon: {
    back: () => { const g = so(0, 0.18); F(1 - s(0.62, 0.86), () => { for (const d of [-1, 1]) for (const [y, k] of [[-22, 1], [2, 0.8]]) { petal(d * 6, y, d > 0 ? -0.2 : PI + 0.2, 86 * k * g, 11, C[1], C[3]); petal(d * 6, y, d > 0 ? -0.2 : PI + 0.2, 78 * k * g, 7, C[2], C[3]); } }); },
    front: () => {
      const c = so(0, 0.2), z = si(0.56, 0.86); F(1 - s(0.66, 0.86), () => { EYE.forEach(([x, y], i) => { const k = 1.7 - 0.7 * c + 0.6 * z, g = so(i * 0.02, 0.1 + i * 0.02); hexa(x * k, y * k - 6, 15 * g, C[0], C[0], 1); hexa(x * k, y * k - 6, 13.4 * g, C[3], i % 2 ? C[2] : C[1], 1); D(x * k - 4, y * k - 10, 2.6 * g, WHITE); }); });
      EYE.forEach(([x, y], i) => { const t = 0.2 + i * 0.022, f = si(t, t + 0.08), q = s(0.52, 0.66); if (f > 0) F(1 - q, () => { const an = Math.atan2(-y, -x), d = 58 * (1 - f); needle(x * 0.35 - cos(an) * d, y * 0.35 - 6 - sin(an) * d, an, 34, 3.4); }); });
      contact(0.38, 0, -6, 15); veins(0.4, 0, -6, 24);
    },
  },
  // The Hundred-Footed Serpentine: a centipede as long as the arena, its head in the target.
  centipede: {
    back: () => { crawl(0.5); roll(0.3, 0, 8, 80, C[1], C[2]); },
    front: () => {
      crawl(0); const j = si(0.2, 0.32), z = 1 - s(0.64, 0.86); F(z * s(0.12, 0.2), () => W(-8, -8, 1, 0, () => { for (const d of [-1, 1]) { P([[-6, d * 5], [12, d * (24 - 15 * j)], [34, d * (12 - 10 * j)], [16, d * (12 - 9 * j)]], C[0]); P([[-4, d * 5], [12, d * (21 - 14 * j)], [31, d * (11 - 10 * j)], [15, d * (12 - 9 * j)]], poison); } D(-6, 0, 14, C[0]); D(-6, 0, 11.6, C[2]); D(-9, -4, 4, C[3]); for (const d of [-1, 1]) { D(1, d * 5, 2.6, X.red); L(-2, d * 9, 14, d * 32, C[3]); } }));
      contact(0.32, 8, -8, 15); veins(0.36); thrown(0.33, 12, -PI / 2, 3, 62, (x, y, i, g) => P([[x - 4, y + 3], [x, y - 5], [x + 5, y + 3]], i % 2 ? C[1] : C[2]), { fall: 74, y: 18 });
    },
  },
  // Wisteria: the trellis comes down, heavy with flowers, and it is raining from every one of them.
  wisteria: {
    back: () => { raceme([-52, -26, 2, 30, 56], [62, 78, 66, 80, 58], C[1], C[2], 0); },
    front: () => {
      F(1 - s(0.7, 0.88), () => { const g = so(0, 0.12); B(-80 * g, -64, 80 * g, -62, 6, X.brown); B(-80 * g, -66, 80 * g, -64, 2, C[3]); }); raceme([-66, -40, -12, 16, 44, 68], [44, 58, 72, 70, 60, 42], C[2], C[3], 1);
      contact(0.32, 0, -10, 13); for (let i = 0; i < 9; i++) { const t = 0.26 + 0.05 * (i % 4) + 0.03 * h(i), f = si(t, t + 0.2), x = -40 + i * 10; if (f > 0 && f < 1) drip(x, -16 + 40 * f, 3.6); const l = s(t + 0.2, t + 0.4); if (l > 0 && l < 1) { oval(x, 25, 12 * l, 3 * l, poison); } }
      petals(0.3, 12, PI / 2, 4, 60, -20); veins(0.38);
    },
  },
  // Butterfly Sting: she falls out of the air with her wings shut and opens them on landing.
  sting: {
    back: () => { const g = so(IN, 0.44); F(1 - s(0.62, 0.88), () => moth(0, -4, 1.62 * g, 1, 0)); roll(IN, 0, 8, 78, C[1], C[2]); },
    front: () => {
      const f = si(0, IN), z = s(0.5, 0.7); F(1 - z, () => { const y = -96 + 104 * f; needle(0, y, PI / 2, 70, 6); if (f < 1) moth(0, y - 40, 0.8, 0.12); for (let i = 0; i < 5; i++) if (f < 1) L(-20 + i * 10, y - 90, -14 + i * 7, y - 40, C[3]); });
      contact(IN, 0, 6, 14); const g = so(IN, 0.5); F(1 - s(0.6, 0.86), () => { for (let i = 0; i < 9; i++) petal(0, 24, PI + (i + 0.5) * PI / 9, (38 + 12 * (i % 2)) * g, 7, i % 2 ? C[2] : C[3], C[1]); }); veins(IN + 0.05, 0, -2);
    },
  },
  // Lancet Kiss: three doses, one after another, as quick as three kisses.
  lancet: {
    back: () => { const g = so(0.36, 0.5); F(1 - s(0.62, 0.88), () => { for (const d of [-1, 1]) for (let i = 0; i < 3; i++) petal(0, -8, (d > 0 ? 0 : PI) + (i - 1) * 0.7, 66 * g, 17, i % 2 ? C[2] : C[1], C[3]); }); },
    front: () => {
      for (let i = 0; i < 3; i++) { const t = i * 0.1, f = si(t, t + 0.1), q = s(0.52 + i * 0.03, 0.72 + i * 0.03), y = [-22, 10, -6][i]; if (f <= 0) continue; F(1 - q, () => needle(-98 + 108 * f, y, [0.12, -0.12, 0][i], 80 + 8 * i, 5.4 + i)); contact(t + 0.1, 8, y, 7 + 3 * i); const l = s(t + 0.1, t + 0.4); if (l > 0 && l < 1) O(8, y, 6 + 22 * l, 3 * (1 - l) + 0.8, i % 2 ? C[3] : poison); }
      veins(0.32, 2, -6, 30); petals(0.3, 10, -0.1, 1.8, 62);
    },
  },
  // Smiling Needle Circle: ten needles in a ring; the ring closes.
  circle: {
    back: () => ring(-1),
    front: () => { ring(1); contact(0.36, 0, -6, 15); veins(0.38, 0, -6, 32); const g = so(0.36, 0.56); F(1 - s(0.62, 0.86), () => flower(0, -8, 48 * g, 6, 0.5, C[2], C[1], C[3])); petals(0.38, 8, -PI / 2, 5, 62); },
  },
  // Wisteria Injection: a syringe as long as a spear, and the plunger goes all the way down.
  injection: {
    back: () => { // the dose comes out the other side as wisteria, two sprays of it
      const g = so(0.3, 0.6); F(1 - s(0.68, 0.9), () => { for (const d of [-1, 1]) for (let r = 0; r < 3; r++) for (let j = 11; j >= 0; j--) { const k = j / 11, x = d * (14 + 66 * k - r * 8) * g, y = -12 - r * 9 - (46 - 8 * r) * sin(k * 2.5) * g + 48 * k * k * g; D(x, y, (9.6 - 6 * k) * g, (j + r) % 3 ? C[2] : C[1]); if (j % 2) D(x - 2, y - 2, (4.6 - 3 * k) * g, C[3]); } });
    },
    front: () => {
      const f = so(0, 0.2), k = s(0.26, 0.5), z = s(0.62, 0.8); F(1 - z, () => W(-100 + 100 * f, -6, 1, -0.08, () => {
        P([[8, 0], [-22, -3], [-22, 3]], C[3]); P([[-22, -9], [-30, -15], [-86, -15], [-86, 15], [-30, 15], [-22, 9]], C[0]); P([[-25, -7], [-31, -12], [-83, -12], [-83, 12], [-31, 12], [-25, 7]], C[3]);
        const e = -80 + 48 * k; if (e < -32) P([[e, -11], [-31, -11], [-27, -6], [-27, 6], [-31, 11], [e, 11]], C[2]); P([[-32, -8], [-80, -8], [-80, -5], [-32, -5]], WHITE); for (let i = 0; i < 4; i++) L(-42 - i * 11, 5, -42 - i * 11, 12, C[0]);
        B(e, 0, e - 44, 0, 5, C[1]); B(e, -11, e, 11, 5, C[1]); B(e - 44, -11, e - 44, 11, 6, C[2]);
      })); contact(0.2, 2, -6, 10); contact(0.5, 0, -6, 16); veins(0.24, 0, -6, 34);
    },
  },
  // Wingbeat Rise: one beat of enormous wings, and everything over them goes up.
  wingbeat: {
    back: () => { const b = so(0.06, 0.32); F(1 - s(0.66, 0.9), () => { for (const d of [-1, 1]) for (let i = 0; i < 5; i++) { const an = 0.7 - 2.05 * b + i * 0.34; petal(d * 4, 12, d > 0 ? an : PI - an, 92 - i * 12, 14, i % 2 ? C[1] : C[2], C[3]); } }); },
    front: () => {
      const f = so(0.1, 0.4); F(1 - s(0.56, 0.8), () => { for (let i = 0; i < 6; i++) { const x = -45 + i * 18, H = (56 + 24 * h(i)) * f; swath((k) => [x + 9 * sin(k * 5 + i + u * 9) * (1 - k), 24 - H * k], 8, s(0.4, 0.7), 1, i % 2 ? C[2] : C[3], WHITE, C[1], 9); } });
      const n = si(0.08, IN); F(1 - s(0.5, 0.72), () => needle(-2 + 6 * n, 58 - 92 * n, -PI / 2 + 0.12, 62, 6)); contact(IN, 0, -14, 14); veins(IN + 0.05, 0, -8); petals(IN, 13, -PI / 2, 1.8, 74, 0);
    },
  },
  // Bee Sting Zigzag: the path bends six times and never slows down.
  zigzag: {
    back: () => { ZIG.slice(1, -1).forEach(([x, y], i) => { const t = 0.05 + i * 0.05; F(up(t, t + 0.03, 0.5, 0.78), () => moth(x, y, 0.56 + 0.05 * i, 0.9, i % 2 ? 0.4 : -0.4)); }); },
    front: () => {
      const f = s(0.02, 0.32) * (ZIG.length - 1), q = s(0.46, 0.74) * (ZIG.length - 1); for (const [w, c] of [[15, C[1]], [10, C[2]], [3.4, WHITE]]) for (let i = 0; i < ZIG.length - 1; i++) { const a0 = clamp(q - i), a1 = clamp(f - i), [x0, y0] = ZIG[i], [x1, y1] = ZIG[i + 1]; if (a1 > a0) B(x0 + (x1 - x0) * a0, y0 + (y1 - y0) * a0, x0 + (x1 - x0) * a1, y0 + (y1 - y0) * a1, w, c); }
      contact(0.32, 0, -6, 16); veins(0.35, 0, -6, 32); const l = s(0.32, 0.6); if (l > 0 && l < 1) { O(0, -6, 10 + 34 * l, 5 * (1 - l) + 1, C[3]); } petals(0.33, 11, 0.1, 2.2, 66);
    },
  },
  // The Swarm Settles: a flower opens under the target; the whole swarm comes home to it, and it shuts.
  settle: {
    back: () => bloom(-1),
    front: () => { bloom(1); for (let i = 0; i < 13; i++) { const f = so(0.05 + 0.1 * h(i), 0.36 + 0.06 * h(i + 1)), an = h(i + 2) * TAU + (1 - f) * 2.4, d = 98 * (1 - f) + 8 + 18 * h(i + 3); F(1 - s(0.66, 0.84), () => moth(cos(an) * d, -10 + sin(an) * d * 0.7, 0.32 + 0.12 * h(i + 4), 0.35 + 0.65 * abs(sin(u * 32 + i)), 0.4 * sin(i), i % 3 ? C[2] : C[3])); } contact(0.42, 0, -8, 16); veins(0.44, 0, -8, 30); petals(0.42, 10, -PI / 2, 3.4, 66); },
  },
  // Butterfly Mansion Remedy: strong medicine, by the jar.
  remedy: {
    back: () => { const g = so(0.36, 0.56); if (g > 0) F(1 - s(0.72, 0.92), () => { for (let i = 0; i < 9; i++) { const x = -56 + i * 14, H = (30 + 34 * h(i + 2)) * g * (1 - 0.6 * s(0.6, 0.9)); P([[x - 11, 27], [x - 4, 27 - H * 0.7], [x + (x > 0 ? 9 : -9), 27 - H], [x + 5, 27 - H * 0.6], [x + 11, 27]], i % 2 ? C[1] : C[2]); D(x + (x > 0 ? 12 : -12), 21 - H, 3, poison); } }); },
    front: () => {
      const g = so(0, 0.14), t = si(0.14, 0.28), z = s(0.64, 0.82), k = s(0.24, 0.36); F(1 - z, () => {
        if (k > 0) { const y = -34 + 60 * k, w = 13 * (1 - s(0.5, 0.64)); P([[-8 - w * 0.5, -36], [6, -36], [w, y], [-w, y]], C[1]); P([[-6, -36], [3, -36], [w * 0.6, y], [-w * 0.6, y]], C[2]); P([[-4, -36], [-1, -36], [-w * 0.1, y], [-w * 0.4, y]], poison); }
        W(-30, -46, g, 2.1 * t, () => { P([[-6, -26], [6, -26], [7, -14], [21, -4], [23, 12], [14, 22], [-14, 22], [-23, 12], [-21, -4], [-7, -14]], C[0]); P([[-4, -24], [4, -24], [5, -13], [18, -3], [20, 11], [12, 19], [-12, 19], [-20, 11], [-18, -3], [-5, -13]], C[3]); P([[-19, 2], [19, 2], [20, 11], [12, 19], [-12, 19], [-20, 11]], C[2]); moth(0, 8, 0.26, 1, 0, WHITE); B(-8, -26, 8, -26, 5, X.brown); });
      }); contact(0.36, 0, 0, 16); veins(0.4, 0, -4, 34); const l = so(0.38, 0.7); F(1 - s(0.76, 0.94), () => { E(0, 25, 66 * l, 5, C[1]); E(0, 24, 50 * l, 3, C[2]); }); thrown(0.38, 12, -PI / 2, 2.6, 66, (x, y, i, q) => D(x, y, 4 * (1 - q) + 0.8, i % 3 ? C[2] : poison), { fall: 84, y: 14 });
    },
  },
  // Seventy Times the Dose: from every side at once.
  dose: {
    back: () => { const g = so(0.4, 0.54); F(1 - s(0.68, 0.9), () => { flower(0, -10, 74 * g, 9, 0.2, C[1], C[0], C[1]); flower(0, -10, 54 * g, 9, 0.55, C[2], C[1], C[3]); }); },
    front: () => { for (let i = 0; i < 18; i++) { const t = 0.02 + (i / 18) * 0.28, f = si(t, t + 0.12), an = i * 2.4 + 0.4, q = s(0.56, 0.7); if (f <= 0) continue; const d = 6 + 6 * h(i) + 84 * (1 - f); F(1 - q, () => needle(-cos(an) * d, -8 - sin(an) * d * 0.8, an, 42 + 10 * h(i + 4), 3.6)); if (i % 3 === 0) contact(t + 0.11, -cos(an) * 8, -8 - sin(an) * 8, 6); } contact(0.43, 0, -8, 17); veins(0.42, 0, -8, 40); petals(0.44, 14, -PI / 2, 5.6, 74); },
  },
  // My Sister's Haori: it is thrown over the target like a blanket, and flies away as butterflies.
  haori: {
    back: () => { const g = so(0, 0.24); F(1 - s(0.56, 0.76), () => cloak(g, 1.12, C[0], C[1])); },
    front: () => {
      const g = so(0.02, 0.26), c = si(0.26, 0.4), z = s(0.5, 0.64); F((1 - z) * s(0, 0.05), () => { for (const d of [-1, 1]) W(d * (52 * (1 - c) - 2), 0, 1, d * 0.2 * (1 - c), () => { P([[0, -54 * g], [d * 24, -44 * g], [d * 40, -4], [d * 34, 26], [0, 26]], C[3]); P([[d * 13, 26], [d * 13, 8], [d * 24, -6], [d * 38, -2], [d * 34, 26]], C[2]); P([[d * 5, -50 * g], [d * 23, -40 * g], [d * 31, -20], [d * 12, -24]], X.pink); for (let i = 0; i < 4; i++) L(d * (4 + 8 * i), -34 * g + 5 * i, d * (6 + 8 * i), 24, C[0]); B(0, -54 * g, 0, 26, 3, C[0]); D(d * 28, 12, 4, WHITE); }); });
      contact(0.4, 0, -8, 16); veins(0.42, 0, -8, 30); for (let i = 0; i < 14; i++) { const f = so(0.5, 0.9 + 0.1 * h(i)), an = -PI * (0.05 + 0.9 * h(i + 1)); if (f > 0) F(1 - s(0.8, 1), () => moth(cos(an) * (14 + 58 * f), -6 + sin(an) * (10 + 50 * f), 0.34 + 0.16 * h(i + 2), 0.3 + 0.7 * abs(sin(u * 36 + i)), 0.5 * cos(i), i % 3 ? (i % 2 ? C[2] : X.pink) : C[3])); }
    },
  },
};

const STINGS = [[-66, -34], [58, 18], [-58, 20], [54, -40]];
const EYE = Array.from({ length: 6 }, (_, i) => [cos(i * PI / 3 + PI / 6) * 27, sin(i * PI / 3 + PI / 6) * 27]);
const ZIG = [[-104, 12], [-70, -36], [-50, 16], [-24, -48], [8, 20], [40, -40], [0, -6]];
/** The centipede's body; from 0.5 on it passes behind the target. */
function crawl(from) {
  const f = so(0, 0.24), z = 1 - s(0.66, 0.88), path = (k) => from ? [70 - 74 * k, 8 - 30 * sin(k * PI)] : [-104 + 96 * k * f, 10 - 24 * sin(k * 9 - u * 16) * (1 - 0.5 * k)], n = from ? 9 : 13; if (from && u < 0.14) return;
  F(z, () => { const V = curve(path, n); for (let i = 0; i < n; i++) { const [x, y] = V[i], w = 7 + 3.4 * (i / n), b = 5 * sin(u * 60 + i * 1.6); for (const d of [-1, 1]) B(x, y, x + b, y + d * (w + 10), 2.4, C[3]); D(x, y, w + 1.6, C[0]); D(x, y, w, i % 2 ? C[1] : C[2]); D(x - 1, y - w * 0.4, w * 0.36, C[3]); } });
}
/** Hanging clusters of wisteria: fat at the top, one bead at the tip. */
function raceme(xs, ls, c, hi, side) {
  F(1 - s(0.7, 0.9), () => xs.forEach((x, i) => { const g = si(0.02 * i, 0.18 + 0.02 * i), n = 7, sway = 5 * sin(u * 11 + i * 1.3 + side); for (let j = n - 1; j >= 0; j--) { const k = j / n, y = -62 + ls[i] * k * g, r = (10 - 7.4 * k) * (0.5 + 0.5 * g), X0 = x + sway * k * k; D(X0 - r * 0.6, y, r * 0.8, c); D(X0 + r * 0.6, y + 2, r * 0.8, c); D(X0, y + 3, r * 0.75, j % 2 ? hi : c); } }));
}
/** Ten needles standing in a flat ring around the target; the far half is drawn behind it. */
function ring(side) {
  const g = so(0, 0.1), c = si(0.22, 0.36), z = s(0.52, 0.7); F(g * (1 - z), () => { for (let i = 0; i < 10; i++) { const an = i * TAU / 10 + u * 7 * (1 - c), y = sin(an); if ((y > 0) !== (side > 0)) continue; const d = 74 * (1 - c) + 7, x = cos(an) * d, Y = -6 + y * d * 0.5; needle(x, Y, Math.atan2(-6 - Y, -x), 46, 4.4); } });
  F(g * (1 - s(0.6, 0.8)), () => { for (const r of [58, 46]) trailRing(r * (1 - 0.3 * c), side); });
}
function trailRing(r, side) { swath((k) => { const an = (side > 0 ? 0 : PI) + k * PI; return [cos(an) * r, 16 + sin(an) * r * 0.2]; }, 5, 0, 1, C[2], poison, C[1], 12); }
/** The flower the swarm lives in: outer petals behind, inner ones in front, closing at the blow. */
function bloom(side) {
  const g = so(0, 0.24), c = si(0.34, 0.44), z = 1 - s(0.68, 0.9); F(z, () => { const n = side < 0 ? 7 : 6; for (let i = 0; i < n; i++) { const k = (i + 0.5) / n - 0.5, open = side < 0 ? 2.3 - 1.1 * c : 2.9 - 1.9 * c, an = -PI / 2 + k * open, len = (side < 0 ? 84 : 48 + 16 * c) * g; petal(k * 20, 27, an, len, side < 0 ? 17 : 11, side < 0 ? C[1] : C[2], C[3]); if (side < 0) petal(k * 20, 27, an, len * 0.84, 11, C[2], C[3]); } });
}
function cloak(g, k, c, rim) { W(0, 0, k, 0, () => { P([[-14, -56 * g], [14, -56 * g], [44, -40 * g], [62, 10], [50, 26], [-50, 26], [-62, 10], [-44, -40 * g]], rim); P([[-12, -52 * g], [12, -52 * g], [40, -37 * g], [57, 9], [46, 23], [-46, 23], [-57, 9], [-40, -37 * g]], c); moth(0, -14, 0.9, 1, 0, C[2]); }); }
