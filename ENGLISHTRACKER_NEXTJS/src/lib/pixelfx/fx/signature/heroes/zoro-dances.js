// Roronoa Zoro's ordinary blows: Santoryu — three-blade green-black arcs, dragon twisters, and King of Hell green flames.
import { p, a, u, C, h, X, s, so, si, up, at, B, L, D, E, O, R, S as P, G, oval, flame, W, F, sin, cos, PI, abs, min, max, TAU, WHITE, clamp } from "./_kit.js";
import { contact, thrown, roll, swath } from "./_blow.js";

const IN = 0.26;
const katana = (x, y, an, len = 72, hilt = X.black, edge = C[3]) => W(x, y, 1, an, () => {
  P([[2, -2.5], [len * 0.72, -3.5], [len, -6.5], [len * 0.72, 1.5], [2, 2.5]], X.steel);
  L(2, -2, len * 0.88, -4.5, edge);
  B(0, -6, 0, 6, 2.6, X.gold);
  B(-2, 0, -16, 0, 4.5, hilt);
});
const greenSparks = (t0, n, dir, spread, speed, y = -6) =>
  thrown(t0, n, dir, spread, speed, (x, Y, i, g) => B(x, Y, x + 6 * cos(i), Y + 6 * sin(i), max(1, 2.5 * (1 - g)), i % 2 ? WHITE : C[2]), { fall: 22, y });

export default {
  // Oni Giri: three blades locked in a triangle crossing through the boss.
  onigiri: {
    back: () => {
      const g = so(0.06, 0.36);
      F(1 - s(0.64, 0.9), () => {
        P([[-68 * g, -34], [0, 32 * g], [68 * g, -34]], C[0], 0.55);
        O(0, -6, 44 * g, 4, C[2]);
      });
    },
    front: () => {
      const f = so(0, IN), q = s(0.4, 0.74);
      swath((k) => [-76 + 152 * k, -38 + 62 * k], 12, q, f, C[2], WHITE, C[0], 14);
      swath((k) => [76 - 152 * k, -38 + 62 * k], 12, q, f, C[2], WHITE, C[0], 14);
      swath((k) => [-80 + 160 * k, 18], 11, q, f, WHITE, C[3], C[1], 14);
      contact(IN, 0, -4, 17);
      greenSparks(IN, 14, -PI / 2, 5.2, 78);
    },
  },
  // 108 Pound Phoenix: three flying crescent cannon waves.
  phoenix: {
    back: () => {
      const g = so(0.04, 0.4);
      F(1 - s(0.66, 0.92), () => {
        for (let i = 0; i < 3; i++) B(-92, -24 + i * 18, 92 * g - 92, -24 + i * 18, 6, C[1]);
      });
    },
    front: () => {
      for (let i = 0; i < 3; i++) {
        const t = i * 0.06, f = so(t, t + 0.24), x = -86 + 114 * f, y = -22 + i * 18;
        F(1 - s(t + 0.34, t + 0.58), () => {
          p.arc(x, y, 22, 7, -1.1, 1.1, C[2], a);
          p.arc(x + 2, y, 22, 2.6, -1.0, 1.0, WHITE, a);
        });
      }
      contact(0.28, 4, -4, 16);
      greenSparks(0.28, 12, 0, 1.8, 82);
    },
  },
  // Tora Gari: twin tiger-claw downward rending arcs.
  toragari: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.64, 0.9), () => {
        for (const d of [-1, 1]) P([[d * 24, -64], [d * 52 * g, 22], [d * 10, 22]], C[1], 0.65);
      });
    },
    front: () => {
      for (let i = -1; i <= 1; i += 2) {
        swath((k) => [i * 26 - i * 28 * k, -52 + 82 * k], 13, s(0.4, 0.72), so(0, 0.28), C[2], WHITE, C[0], 14);
      }
      contact(IN, 0, -4, 16);
      greenSparks(IN, 12, PI / 2, 2.4, 70);
    },
  },
  // Tatsumaki: towering emerald dragon twister spinning upward.
  twister: {
    back: () => {
      const g = so(0.04, 0.42);
      F(1 - s(0.68, 0.94), () => {
        for (let i = 0; i < 6; i++) {
          const y = 24 - i * 16, rx = (22 + i * 7) * g;
          oval(0, y, rx, 7, i % 2 ? C[2] : C[1]);
        }
      });
    },
    front: () => {
      for (let i = 0; i < 3; i++) {
        swath((k) => [cos(k * 9 + u * 12 + i * 2.1) * (18 + k * 34), 24 - k * 82], 8, s(0.44, 0.76), so(0, 0.38), i % 2 ? C[2] : C[3], WHITE, C[0], 18);
      }
      contact(0.28, 0, -10, 16);
      greenSparks(0.28, 14, -PI / 2, 2.6, 80);
    },
  },
  // King of Hell: Enma — blazing green Conqueror flame slash.
  enma: {
    back: () => {
      const g = so(0.04, 0.4);
      F(1 - s(0.68, 0.92), () => {
        for (let i = 0; i < 7; i++) flame(-58 + i * 19, 25, (38 + 16 * (i % 2)) * g, 0.15);
      });
    },
    front: () => {
      swath((k) => [-82 + 164 * k, -18 + 34 * sin(k * PI)], 16, s(0.44, 0.78), so(0, 0.3), X.black, C[3], C[2], 18);
      swath((k) => [-80 + 160 * k, -16 + 34 * sin(k * PI)], 7, s(0.44, 0.78), so(0, 0.3), C[2], WHITE, C[0], 16);
      contact(0.28, 0, -4, 18);
      greenSparks(0.28, 16, -PI / 2, 5.2, 82);
    },
  },
  // Purgatory Onigiri: crimson-black demonic triangle slam.
  purgatory: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.68, 0.94), () => {
        for (let i = 0; i < 5; i++) flame(-52 + i * 26, 25, 42 * g, 0.2);
        O(0, -6, 54 * g, 5, X.black);
      });
    },
    front: () => {
      swath((k) => [-84 + 168 * k, -42 + 72 * k], 15, s(0.44, 0.78), so(0, 0.28), X.black, C[3], C[2], 16);
      swath((k) => [84 - 168 * k, -42 + 72 * k], 15, s(0.44, 0.78), so(0, 0.28), X.black, C[3], C[2], 16);
      contact(IN, 0, -2, 19);
      roll(IN, 0, 10, 88, X.black, C[2]);
    },
  },
  // Two-Sword Hawk Wave (★2): parallel silver-emerald twin strokes.
  hawkwave: {
    back: () => {
      const g = so(0.04, 0.36);
      F(1 - s(0.64, 0.9), () => { katana(-44, -22, 0.35, 68 * g, X.black); katana(-44, 16, -0.35, 68 * g, X.red); });
    },
    front: () => {
      swath((k) => [-78 + 156 * k, -22 + 12 * sin(k * PI)], 12, s(0.4, 0.72), so(0, 0.3), C[2], WHITE, C[0], 14);
      swath((k) => [-78 + 156 * k, 12 + 12 * sin(k * PI)], 12, s(0.44, 0.76), so(0.06, 0.36), C[3], WHITE, C[0], 14);
      contact(0.28, 2, -4, 16);
      greenSparks(0.28, 12, 0, 2.2, 78);
    },
  },
  // Sanzen Sekai (★2): spinning three-world intersecting cuts.
  sanzen: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.66, 0.92), () => {
        for (let i = 0; i < 3; i++) O(0, -6, (24 + i * 16) * g, 3, i % 2 ? C[2] : WHITE);
      });
    },
    front: () => {
      for (let i = 0; i < 3; i++) {
        const an = -0.7 + i * 0.7;
        swath((k) => at(0, -6, an + PI, 76 - 152 * k), 12, s(0.4 + i * 0.04, 0.74 + i * 0.04), so(i * 0.04, 0.28 + i * 0.04), i === 1 ? WHITE : C[2], WHITE, C[0], 14);
      }
      contact(0.28, 0, -6, 18);
      greenSparks(0.28, 16, -PI / 2, 5.4, 80);
    },
  },
  // Wado Ichimonji Whisper (★3): single clean white-silver horizontal cut.
  wado: {
    back: () => {
      const g = so(0, 0.3);
      F(1 - s(0.66, 0.92), () => {
        R(-92 * g, -10, 184 * g, 8, WHITE, 0.5);
      });
    },
    front: () => {
      swath((k) => [-90 + 180 * k, -6], 11, s(0.44, 0.78), so(0, 0.24), WHITE, C[3], C[1], 16);
      contact(0.22, 0, -6, 17);
      greenSparks(0.22, 12, 0, 1.0, 88);
    },
  },
  // Black Rope Dragon Twister (★3): jet-black vortex with emerald lightning.
  blackrope: {
    back: () => {
      const g = so(0.04, 0.42);
      F(1 - s(0.68, 0.94), () => {
        for (let i = 0; i < 6; i++) oval(0, 24 - i * 16, (20 + i * 8) * g, 7, i % 2 ? X.black : C[1]);
      });
    },
    front: () => {
      for (let i = 0; i < 3; i++) {
        swath((k) => [cos(k * 10 - u * 12 + i * 2.1) * (20 + k * 34), 24 - k * 84], 10, s(0.42, 0.74), so(0, 0.36), X.black, C[3], C[2], 18);
      }
      contact(0.28, 0, -8, 17);
      greenSparks(0.28, 16, -PI / 2, 3.0, 80);
    },
  },
  // Shusui Heavy Edge (★4): deep crimson-purple dragon blade cleave.
  shusui: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.68, 0.92), () => {
        P([[-72 * g, -44], [0, -14], [72 * g, 24], [-72 * g, 24]], X.purple, 0.45);
      });
    },
    front: () => {
      swath((k) => [-88 + 176 * k, -38 + 64 * k], 16, s(0.44, 0.78), so(0, 0.28), X.black, X.purple, C[2], 16);
      contact(0.26, 0, -4, 18);
      greenSparks(0.26, 16, 0.4, 2.6, 80);
    },
  },
  // Purgatory Fall (★4): downward three-blade guillotine crash.
  purgfall: {
    back: () => {
      const g = so(0.04, 0.34);
      F(1 - s(0.66, 0.92), () => {
        for (let i = -1; i <= 1; i++) B(i * 22, -92, i * 22, -92 + 118 * g, 6, C[1]);
      });
    },
    front: () => {
      const f = si(0, 0.26);
      for (let i = -1; i <= 1; i++) {
        F(1 - s(0.56, 0.8), () => katana(i * 22, -88 + 112 * f, PI / 2, 74, i === 0 ? WHITE : X.black, C[2]));
      }
      contact(0.26, 0, 8, 18);
      roll(0.26, 0, 10, 88, X.black, C[2]);
    },
  },
  // Finisher ★2: Nothing Happened — silent red splatter behind a crisp green band.
  nothing: {
    back: () => {
      const g = so(0.04, 0.36);
      F(1 - s(0.7, 0.94), () => {
        for (let i = 0; i < 8; i++) D(...at(0, -6, i * 0.8, 38 * g), 9 * g, X.wine);
      });
    },
    front: () => {
      swath((k) => [-94 + 188 * k, -6], 14, s(0.46, 0.8), so(0, 0.24), X.black, WHITE, X.red, 18);
      contact(0.24, 0, -6, 19);
      greenSparks(0.24, 16, -PI / 2, 5.2, 82);
    },
  },
  // Finisher ★3: Dragon Damnation — nine crisscrossing emerald slashes.
  lost: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.68, 0.94), () => {
        O(0, -6, 56 * g, 8, C[1]);
        for (let i = 0; i < 6; i++) flame(-54 + i * 22, 24, 34 * g, 0.15);
      });
    },
    front: () => {
      for (let i = 0; i < 5; i++) {
        const an = i * PI / 5;
        swath((k) => at(0, -6, an + PI, 78 - 156 * k), 10, s(0.44, 0.78), so(i * 0.03, 0.26 + i * 0.03), i % 2 ? C[2] : WHITE, WHITE, C[0], 14);
      }
      contact(0.28, 0, -6, 19);
      greenSparks(0.28, 18, -PI / 2, 5.8, 84);
    },
  },
  // Finisher ★4: World's Greatest Swordsman — King of Hell green-gold horizon split.
  greatest: {
    back: () => {
      const g = so(0.04, 0.4);
      F(1 - s(0.72, 0.96), () => {
        for (let i = 0; i < 3; i++) katana((i - 1) * 32, -26, -PI / 2 + (i - 1) * 0.45, 68 * g, i === 1 ? WHITE : X.red, C[3]);
      });
    },
    front: () => {
      swath((k) => [-96 + 192 * k, -6], 18, s(0.46, 0.8), so(0, 0.24), X.black, C[3], C[2], 18);
      swath((k) => [-96 + 192 * k, -6], 7, s(0.46, 0.8), so(0, 0.24), WHITE, C[3], C[2], 16);
      contact(0.24, 0, -6, 21);
      greenSparks(0.24, 22, 0, 3.2, 92);
    },
  },
};
