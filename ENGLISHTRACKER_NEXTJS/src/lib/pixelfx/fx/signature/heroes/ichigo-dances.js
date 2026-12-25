// Kurosaki Ichigo's ordinary blows: Shunpo black-blue flashes, Getsuga Tensho crescents, Hollow red masks, and Tensa Zangetsu.
import { p, a, u, C, h, X, s, so, si, up, at, B, L, D, E, O, R, S as P, G, oval, W, F, sin, cos, PI, abs, min, max, TAU, WHITE, clamp } from "./_kit.js";
import { contact, thrown, roll, swath } from "./_blow.js";

const IN = 0.26;
const reiatsu = (t0, n, dir, spread, speed, col = X.red, y = -6) =>
  thrown(t0, n, dir, spread, speed, (x, Y, i, g) => B(x, Y, x + 7 * cos(i), Y + 7 * sin(i), max(1, 2.8 * (1 - g)), i % 2 ? X.black : col), { fall: 14, y });
const getsugaArc = (x, y, r, f, q, body = X.black, rim = X.red) => {
  swath((k) => at(x, y, -1.2 + 2.4 * k, r), 18 * (1 - q * 0.4), q, f, body, WHITE, rim, 16);
  swath((k) => at(x, y, -1.1 + 2.2 * k, r + 4), 7 * (1 - q * 0.4), q, f, rim, WHITE, body, 14);
};
const hollowMask = (x, y, k = 1) => W(x, y, k, 0, () => {
  E(0, 0, 14, 17, WHITE); P([[-12, 8], [0, 20], [12, 8]], WHITE);
  for (const d of [-1, 1]) { P([[d * 3, -3], [d * 11, -7], [d * 10, 0]], X.black); D(d * 7, -3, 1.8, X.gold); }
  for (let i = 0; i < 3; i++) P([[-11 + i * 5, -13], [-7 + i * 5, -14], [-5 + i * 3, -5]], X.red);
});

export default {
  // Shunpo: lightning-fast black-white vanish cut.
  shunpo: {
    back: () => {
      const g = so(0.04, 0.34);
      F(1 - s(0.58, 0.86), () => {
        for (let i = 0; i < 4; i++) R(-80 + i * 44, -40 + (i % 2) * 14, 24 * g, 58, X.black, 0.45);
      });
    },
    front: () => {
      swath((k) => [-88 + 176 * k, 6 - 18 * k], 13, s(0.4, 0.72), so(0, 0.24), X.black, WHITE, X.blue, 16);
      contact(0.22, 0, -4, 16);
      reiatsu(0.22, 12, 0, 1.8, 80, X.blue);
    },
  },
  // Hollow Mask: crimson mask materializes behind a wild clawed slash.
  mask: {
    back: () => {
      const g = so(0.04, 0.36);
      F(1 - s(0.66, 0.92), () => { hollowMask(0, -14, 1.6 * g); });
    },
    front: () => {
      for (let i = 0; i < 3; i++) {
        swath((k) => [-72 + 144 * k, -26 + i * 16 + 18 * k], 10, s(0.42, 0.74), so(i * 0.04, 0.28 + i * 0.04), X.black, X.red, X.red, 14);
      }
      contact(0.28, 0, -6, 17);
      reiatsu(0.28, 14, -PI / 2, 4.8, 76, X.red);
    },
  },
  // Getsuga Tensho: towering blue-white crescent wave rushing forward.
  getsuga: {
    back: () => {
      const g = so(0.04, 0.4);
      F(1 - s(0.66, 0.92), () => {
        B(-92, 24, -92 + 184 * g, 24, 6, X.blue);
        roll(0.18, 1, 8, 82, X.blue, WHITE);
      });
    },
    front: () => {
      const f = so(0, 0.34), x = -64 + 86 * f;
      getsugaArc(x, -6, 46, min(1, f * 1.4), s(0.44, 0.78), X.blue, WHITE);
      contact(IN, 8, -6, 18);
      reiatsu(IN, 14, 0, 2.2, 82, X.blue);
    },
  },
  // Bankai Tensa Zangetsu: black spiritual pressure erupting vertically.
  bankai: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.68, 0.94), () => {
        R(-24 * g, -90, 48 * g, 115, X.black);
        R(-16 * g, -90, 32 * g, 115, X.wine, 0.7);
      });
    },
    front: () => {
      swath((k) => [-82 + 164 * k, -10], 15, s(0.42, 0.76), so(0, 0.28), X.black, X.red, X.red, 16);
      contact(0.26, 0, -6, 18);
      reiatsu(0.26, 16, -PI / 2, 5.2, 80, X.red);
    },
  },
  // Gran Rey Cero: horizontal crimson laser beam piercing the screen.
  cero: {
    back: () => {
      const g = so(0.04, 0.36);
      F(1 - s(0.66, 0.92), () => {
        R(-96, -24, 192 * g, 36, X.wine, 0.55);
      });
    },
    front: () => {
      const f = si(0, IN);
      F(1 - s(0.56, 0.82), () => {
        B(-96, -6, -96 + 196 * f, -6, 22, X.red);
        B(-96, -6, -96 + 196 * f, -6, 10, X.pink);
        B(-96, -6, -96 + 196 * f, -6, 4, WHITE);
      });
      contact(IN, 4, -6, 18);
      reiatsu(IN, 14, 0, 1.4, 88, X.red);
    },
  },
  // Kuroi Getsuga: jet-black moon rimmed in crimson tearing diagonally.
  kuroi: {
    back: () => {
      const g = so(0.04, 0.4);
      F(1 - s(0.68, 0.94), () => {
        D(0, -18, 42 * g, X.black);
        O(0, -18, 44 * g, 4, X.red);
      });
    },
    front: () => {
      const f = so(0, 0.34);
      getsugaArc(-52 + 78 * f, -6, 48, min(1, f * 1.4), s(0.44, 0.78), X.black, X.red);
      contact(IN, 4, -6, 19);
      reiatsu(IN, 16, 0, 2.8, 84, X.red);
    },
  },
  // Substitute Badge (★2): golden spirit emblem flaring behind a blue slash.
  badge: {
    back: () => {
      const g = so(0.04, 0.36);
      F(1 - s(0.66, 0.92), () => {
        R(-26 * g, -34, 52 * g, 56, X.black);
        O(0, -6, 18 * g, 3, X.gold);
      });
    },
    front: () => {
      swath((k) => [-82 + 164 * k, 12 - 28 * k], 13, s(0.42, 0.74), so(0, 0.28), X.blue, WHITE, X.black, 14);
      contact(0.26, 0, -4, 16);
      reiatsu(0.26, 12, -0.4, 2.4, 76, X.blue);
    },
  },
  // Hollow Mask Laugh (★2): rising crimson crescent beneath glowing amber eyes.
  laugh: {
    back: () => {
      const g = so(0.04, 0.36);
      F(1 - s(0.66, 0.92), () => { hollowMask(0, -24, 1.4 * g); });
    },
    front: () => {
      swath((k) => [-68 + 136 * k, 24 - 64 * sin(k * PI)], 14, s(0.42, 0.74), so(0, 0.3), X.black, X.red, X.red, 16);
      contact(0.26, 0, -10, 17);
      reiatsu(0.26, 14, -PI / 2, 4.4, 78, X.red);
    },
  },
  // Flash Step Crosscut (★3): rapid X-shaped black-red lightning cut.
  crosscut: {
    back: () => {
      const g = so(0.04, 0.36);
      F(1 - s(0.66, 0.92), () => {
        O(0, -6, 48 * g, 4, X.red);
      });
    },
    front: () => {
      swath((k) => [-80 + 160 * k, -38 + 64 * k], 13, s(0.42, 0.76), so(0, 0.26), X.black, X.red, X.red, 14);
      swath((k) => [80 - 160 * k, -38 + 64 * k], 13, s(0.44, 0.78), so(0.04, 0.3), X.black, WHITE, X.blue, 14);
      contact(0.26, 0, -6, 18);
      reiatsu(0.26, 16, -PI / 2, 5.2, 82, X.red);
    },
  },
  // Black Fang Rises (★3): vertical black Getsuga shooting from the floor.
  blackfang: {
    back: () => {
      const g = so(0.04, 0.36);
      F(1 - s(0.68, 0.92), () => {
        for (const d of [-1, 1]) P([[d * 10, 24], [d * 54 * g, 24], [d * 16, -34]], X.black);
      });
    },
    front: () => {
      const f = si(0, 0.28);
      F(1 - s(0.56, 0.82), () => {
        B(0, 26, 0, 26 - 114 * f, 20, X.black);
        B(0, 26, 0, 26 - 114 * f, 8, X.red);
        B(0, 26, 0, 26 - 114 * f, 3, WHITE);
      });
      contact(0.28, 0, -10, 18);
      reiatsu(0.28, 14, -PI / 2, 2.8, 84, X.red);
    },
  },
  // White and Black Pair (★4): dual Zangetsu yin-yang slashes.
  pair: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.68, 0.94), () => {
        p.arc(0, -6, 48 * g, 10, -PI / 2, PI / 2, WHITE, a);
        p.arc(0, -6, 48 * g, 10, PI / 2, PI * 1.5, X.black, a);
      });
    },
    front: () => {
      swath((k) => [-82 + 164 * k, -16 + 24 * sin(k * PI)], 14, s(0.42, 0.76), so(0, 0.28), X.black, X.red, X.red, 16);
      swath((k) => [82 - 164 * k, 6 - 24 * sin(k * PI)], 13, s(0.44, 0.78), so(0.06, 0.34), WHITE, X.blue, X.black, 16);
      contact(0.28, 0, -6, 19);
      reiatsu(0.28, 16, -PI / 2, 5.4, 82, X.red);
    },
  },
  // Karakura Skyfall (★4): falling black-blue meteor cleave.
  skyfall: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.68, 0.92), () => {
        R(-26 * g, -92, 52 * g, 118, X.blue, 0.45);
        roll(IN, 0, 10, 88, X.black, X.blue);
      });
    },
    front: () => {
      const f = si(0, IN);
      F(1 - s(0.58, 0.84), () => {
        B(0, -94, 0, -94 + 120 * f, 20, X.black);
        B(0, -94, 0, -94 + 120 * f, 8, X.blue);
        B(0, -94, 0, -94 + 120 * f, 3, WHITE);
      });
      contact(IN, 0, 6, 19);
      reiatsu(IN, 16, -PI / 2, 5.2, 84, X.blue);
    },
  },
  // Finisher ★2: Zangetsu Speaks — black sun and white crescent.
  speaks: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.7, 0.94), () => { D(0, -14, 48 * g, X.black); O(0, -14, 52 * g, 5, WHITE); });
    },
    front: () => {
      getsugaArc(-36, -6, 52, so(0, 0.3), s(0.46, 0.8), X.black, WHITE);
      contact(0.28, 0, -6, 19);
      reiatsu(0.28, 16, 0, 3.0, 84, X.blue);
    },
  },
  // Finisher ★3: Quincy Blood Wakes — blue cross light exploding behind black fangs.
  quincy: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.7, 0.94), () => {
        B(0, -78, 0, 24, 14 * g, X.blue);
        B(-64 * g, -18, 64 * g, -18, 14 * g, X.blue);
        B(0, -78, 0, 24, 5 * g, WHITE);
      });
    },
    front: () => {
      swath((k) => [-88 + 176 * k, -6], 16, s(0.44, 0.78), so(0, 0.26), X.black, X.blue, WHITE, 16);
      contact(0.26, 0, -6, 19);
      reiatsu(0.26, 18, -PI / 2, 5.6, 86, X.blue);
    },
  },
  // Finisher ★4: I Protect Everyone — true Getsuga Jujisho cross-moon wave.
  protect: {
    back: () => {
      const g = so(0.04, 0.4);
      F(1 - s(0.72, 0.96), () => {
        D(0, -10, 56 * g, X.black, 0.8);
        O(0, -10, 62 * g, 6, X.red);
      });
    },
    front: () => {
      swath((k) => [-94 + 188 * k, -6], 18, s(0.46, 0.8), so(0, 0.26), X.black, X.red, X.red, 18);
      swath((k) => [0, -76 + 114 * k], 18, s(0.48, 0.82), so(0.04, 0.3), X.gold, WHITE, X.black, 16);
      contact(0.28, 0, -6, 22);
      reiatsu(0.28, 22, -PI / 2, 6.0, 92, X.red);
    },
  },
};
