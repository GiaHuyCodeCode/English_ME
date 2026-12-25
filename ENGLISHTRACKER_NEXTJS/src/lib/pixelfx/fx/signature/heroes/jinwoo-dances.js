// Sung Jinwoo's ordinary blows: Shadow Monarch — purple dual daggers, shadow exchange, grasping hands, and shadow army soldiers.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, R, S as P, G, oval, puff, W, F, sin, cos, PI, abs, min, max, TAU, WHITE, clamp } from "./_kit.js";
import { contact, thrown, roll, swath } from "./_blow.js";

const IN = 0.26;
const dag = (x, y, an, len = 40, col = X.purple) => W(x, y, 1, an, () => {
  P([[len, 0], [8, -6], [0, -3], [0, 3], [8, 6]], X.black);
  L(2, 0, len - 4, 0, col);
  B(0, -6, 0, 6, 2.5, X.purple);
  B(-2, 0, -14, 0, 4, X.black);
});
const shadowSoldier = (x, y, k = 1, eye = X.blue) => W(x, y, k, 0, () => {
  P([[-10, 22], [-8, 0], [-12, -8], [12, -8], [8, 0], [10, 22]], X.black);
  D(0, -14, 6, X.black);
  D(-2.2, -14, 1.5, eye); D(2.2, -14, 1.5, eye);
  P([[-4, -18], [0, -27], [4, -18]], X.purple);
});
const shadowSparks = (t0, n, col = X.purple, y = -6) =>
  thrown(t0, n, -PI / 2, 5.4, 78, (x, Y, i, g) => puff(x, Y, (5.5 - 3 * g), i % 2 ? X.black : col, col), { fall: 14, y });

export default {
  // Dagger Rush: twin purple-black X-cross dagger streaks.
  dagger: {
    back: () => {
      const g = so(0.04, 0.36);
      F(1 - s(0.64, 0.9), () => { E(0, 24, 76 * g, 9 * g, X.black); E(0, 24, 64 * g, 6 * g, X.purple); });
    },
    front: () => {
      swath((k) => [-78 + 156 * k, -32 + 54 * k], 11, s(0.4, 0.72), so(0, 0.24), X.black, X.purple, X.blue, 14);
      swath((k) => [78 - 156 * k, -32 + 54 * k], 11, s(0.44, 0.76), so(0.04, 0.28), X.black, WHITE, X.purple, 14);
      contact(IN, 0, -6, 17);
      shadowSparks(IN, 12, X.purple);
    },
  },
  // Shadow Exchange: instant blink with violet silhouette afterimages.
  exchange: {
    back: () => {
      for (let i = 0; i < 3; i++) {
        F(up(i * 0.04, 0.1 + i * 0.04, 0.56, 0.84), () => shadowSoldier(-52 + i * 52, 6, 0.95));
      }
    },
    front: () => {
      swath((k) => [-88 + 176 * k, 8 - 22 * k], 12, s(0.4, 0.72), so(0, 0.24), X.black, X.blue, X.purple, 16);
      contact(0.24, 0, -6, 17);
      shadowSparks(0.24, 14, X.blue);
    },
  },
  // Kamish's Wrath: crimson-purple dragon dagger rending downwards.
  kamish: {
    back: () => {
      const g = so(0.04, 0.36);
      F(1 - s(0.66, 0.92), () => {
        for (const d of [-1, 1]) P([[d * 20, -68], [d * 56 * g, 18], [d * 8, 18]], X.wine, 0.65);
      });
    },
    front: () => {
      swath((k) => [-76 + 152 * k, -42 + 72 * k], 14, s(0.42, 0.76), so(0, 0.26), X.black, X.red, X.purple, 16);
      dag(14, -4, 0.5, 48, X.red);
      contact(IN, 0, -4, 18);
      shadowSparks(IN, 14, X.red);
    },
  },
  // Ruler's Authority: telekinetic dark-blue crushing palm wave.
  ruler: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.66, 0.92), () => {
        O(0, -6, 60 * (1 - g * 0.55), 6, X.blue);
        O(0, -6, 44 * g, 4, X.purple);
      });
    },
    front: () => {
      const g = so(0, 0.32);
      F(1 - s(0.56, 0.84), () => {
        D(0, -6, 26 * g, X.black);
        O(0, -6, 36 * g, 4, X.blue);
      });
      contact(0.26, 0, -6, 18);
      shadowSparks(0.26, 14, X.blue);
    },
  },
  // Mutilation: storm of six rapid purple dagger arcs.
  mutilation: {
    back: () => {
      const g = so(0.04, 0.36);
      F(1 - s(0.66, 0.92), () => {
        O(0, -6, 50 * g, 4, X.purple);
        D(0, -6, 30 * g, X.black, 0.7);
      });
    },
    front: () => {
      for (let i = 0; i < 6; i++) {
        const an = i * PI / 6 - 0.3;
        swath((k) => at(0, -6, an + PI, 70 - 140 * k), 8, s(0.4 + i * 0.03, 0.7 + i * 0.03), so(i * 0.03, 0.22 + i * 0.03), X.black, i % 2 ? X.purple : X.blue, X.purple, 12);
      }
      contact(0.28, 0, -6, 18);
      shadowSparks(0.28, 16, X.purple);
    },
  },
  // Domain of the Monarch: shadow sea flooding the floor with glowing blue eyes.
  domain: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.7, 0.94), () => {
        E(0, 24, 96 * g, 12 * g, X.black);
        for (let i = 0; i < 5; i++) {
          const x = -56 + i * 28;
          D(x - 3, 14, 2.2 * g, X.blue); D(x + 3, 14, 2.2 * g, X.blue);
        }
      });
    },
    front: () => {
      const f = so(0, 0.3);
      F(1 - s(0.58, 0.84), () => {
        for (const d of [-1, 1]) P([[d * 18, 24], [d * 54 * f, 24], [d * 24, -44 * f]], X.black);
      });
      contact(0.26, 0, -6, 18);
      shadowSparks(0.26, 16, X.blue);
    },
  },
  // Quicksilver Step (★2): rapid zigzag shadow blink trail.
  quicksilver: {
    back: () => {
      for (let i = 0; i < 3; i++) F(up(i * 0.05, 0.1 + i * 0.05, 0.56, 0.84), () => puff(-46 + i * 46, -4, 12, X.black, X.purple));
    },
    front: () => {
      swath((k) => [-82 + 164 * k, -6 + 18 * sin(k * 7)], 11, s(0.42, 0.74), so(0, 0.26), X.black, X.blue, X.purple, 16);
      contact(0.24, 0, -6, 16);
      shadowSparks(0.24, 12, X.purple);
    },
  },
  // Knight Killer Twirl (★2): spinning circular dagger ring.
  twirl: {
    back: () => {
      const g = so(0.04, 0.36);
      F(1 - s(0.66, 0.92), () => O(0, -6, 48 * g, 5, X.purple));
    },
    front: () => {
      swath((k) => at(0, -6, -PI + k * TAU, 38), 11, s(0.42, 0.74), so(0, 0.32), X.black, X.purple, X.blue, 18);
      dag(38 * cos(u * 18), -6 + 38 * sin(u * 18), u * 18, 36);
      contact(0.26, 0, -6, 17);
      shadowSparks(0.26, 12, X.purple);
    },
  },
  // Vital Stab (★3): precise forward piercing thrust with crimson flash.
  vital: {
    back: () => {
      const g = so(0.04, 0.34);
      F(1 - s(0.64, 0.9), () => O(0, -6, 26 * g, 3, X.red));
    },
    front: () => {
      const f = si(0, 0.24);
      F(1 - s(0.56, 0.82), () => dag(-88 + 102 * f, -6, 0, 56, X.red));
      contact(0.24, 6, -6, 18);
      shadowSparks(0.24, 14, X.red);
    },
  },
  // Iron, Tank, Rise (★3): shadow soldiers erupting around the boss.
  trio: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.7, 0.94), () => {
        shadowSoldier(-46, 24 - 28 * g, 1.0, X.blue);
        shadowSoldier(46, 24 - 28 * g, 1.0, X.blue);
      });
    },
    front: () => {
      swath((k) => [-74 + 148 * k, 18 - 52 * sin(k * PI)], 13, s(0.42, 0.76), so(0, 0.28), X.black, X.blue, X.purple, 16);
      contact(0.26, 0, -8, 18);
      shadowSparks(0.26, 14, X.blue);
    },
  },
  // Baruka's Dagger (★4): icy-blue frost slash paired with dark venom.
  baruka: {
    back: () => {
      const g = so(0.04, 0.36);
      F(1 - s(0.66, 0.92), () => {
        for (let i = 0; i < 6; i++) B(-70 + i * 28, -68, -56 + i * 22, 24, 3, X.ice);
      });
    },
    front: () => {
      swath((k) => [-84 + 168 * k, -18 + 32 * k], 13, s(0.42, 0.76), so(0, 0.26), X.black, X.ice, X.blue, 16);
      contact(0.26, 0, -6, 18);
      shadowSparks(0.26, 16, X.ice);
    },
  },
  // Beru Answers (★4): glowing ant-king eyes slashing down with crimson claws.
  beru: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.7, 0.94), () => {
        D(-14, -44, 5 * g, X.blue); D(14, -44, 5 * g, X.blue);
        shadowSoldier(0, -10, 1.45 * g, X.blue);
      });
    },
    front: () => {
      for (let i = -1; i <= 1; i++) {
        swath((k) => [-68 + 136 * k + i * 10, -44 + 74 * k], 9, s(0.42, 0.76), so(0, 0.26), X.black, X.purple, X.blue, 14);
      }
      contact(0.26, 0, -4, 19);
      shadowSparks(0.26, 16, X.purple);
    },
  },
  // Finisher ★2: Daily Quest Complete — glowing system blue grid slash.
  quest: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.7, 0.94), () => {
        R(-64 * g, -44, 128 * g, 64, X.black, 0.7);
        R(-64 * g, -44, 128 * g, 4, X.blue);
        R(-64 * g, 16, 128 * g, 4, X.blue);
      });
    },
    front: () => {
      swath((k) => [-88 + 176 * k, -6], 15, s(0.44, 0.78), so(0, 0.24), X.black, X.blue, WHITE, 16);
      contact(0.24, 0, -6, 19);
      shadowSparks(0.24, 18, X.blue);
    },
  },
  // Finisher ★3: Level Up! — surging violet pillar bursting skyward.
  levelup: {
    back: () => {
      const g = so(0.04, 0.4);
      F(1 - s(0.7, 0.94), () => {
        R(-34 * g, -90, 68 * g, 116, X.purple, 0.65);
        R(-16 * g, -90, 32 * g, 116, X.blue, 0.8);
      });
    },
    front: () => {
      swath((k) => [-86 + 172 * k, 18 - 44 * k], 16, s(0.44, 0.78), so(0, 0.26), X.black, X.blue, X.purple, 16);
      contact(0.26, 0, -6, 20);
      shadowSparks(0.26, 20, X.purple);
    },
  },
  // Finisher ★4: I Alone! — Monarch's full shadow legion rising around a purple X-cut.
  ialone: {
    back: () => {
      const g = so(0.04, 0.4);
      F(1 - s(0.72, 0.96), () => {
        E(0, 24, 98 * g, 14 * g, X.black);
        for (let i = -2; i <= 2; i++) shadowSoldier(i * 34, 24 - 30 * g, 0.85 + 0.15 * (i === 0 ? 1 : 0), i % 2 ? X.purple : X.blue);
      });
    },
    front: () => {
      swath((k) => [-94 + 188 * k, -42 + 72 * k], 17, s(0.46, 0.8), so(0, 0.26), X.black, X.purple, X.blue, 18);
      swath((k) => [94 - 188 * k, -42 + 72 * k], 17, s(0.46, 0.8), so(0.04, 0.28), X.black, X.blue, X.purple, 18);
      contact(0.28, 0, -4, 22);
      shadowSparks(0.28, 22, X.purple);
    },
  },
};
