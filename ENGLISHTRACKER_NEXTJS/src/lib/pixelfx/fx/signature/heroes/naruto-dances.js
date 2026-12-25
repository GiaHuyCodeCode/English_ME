// Uzumaki Naruto's ordinary blows: Shadow Clones, Rasengan spirals, Kurama orange-red chakra claws, Toad summons, and Rasenshuriken.
import { p, a, u, C, h, X, s, so, si, up, at, B, L, D, E, O, R, S as P, G, oval, puff, star, W, F, sin, cos, PI, abs, min, max, TAU, WHITE, clamp } from "./_kit.js";
import { contact, thrown, roll, swath } from "./_blow.js";

const IN = 0.28;
const rasengan = (x, y, r, col = X.ice) => {
  G(x, y, r * 1.8, col, 0.7);
  D(x, y, r, X.blue);
  D(x, y, r * 0.72, col);
  for (let i = 0; i < 4; i++) {
    p.arc(x, y, r * 0.65, 2.2, u * 16 + i * PI / 2, u * 16 + i * PI / 2 + 1.1, WHITE, a);
  }
  D(x, y, r * 0.22, WHITE);
};
const chakraSparks = (t0, n, col = X.orange, y = -6) =>
  thrown(t0, n, -PI / 2, 5.4, 78, (x, Y, i, g) => D(x, Y, (3.8 - 1.6 * g), i % 2 ? X.gold : col), { fall: 22, y });

export default {
  // Shadow Clone Jutsu: puff of smoke unveiling twin rapid strikes.
  clone: {
    back: () => {
      const g = so(0.04, 0.36);
      F(1 - s(0.62, 0.88), () => {
        for (const d of [-1, 1]) puff(d * 46 * g, -4, 15, WHITE, C[3]);
      });
    },
    front: () => {
      const f = si(0, IN);
      F(1 - s(0.56, 0.82), () => {
        rasengan(-84 + 90 * f, -6, 13, X.ice);
      });
      contact(IN, 4, -6, 16);
      chakraSparks(IN, 12, X.ice);
    },
  },
  // Uzumaki Barrage: soaring orange-blue barrage arcs.
  barrage: {
    back: () => {
      F(up(0.04, 0.14, 0.56, 0.82), () => {
        for (let i = 0; i < 4; i++) puff(-60 + i * 40, 12 - (i % 2) * 20, 10, WHITE, X.orange);
      });
    },
    front: () => {
      for (let i = 0; i < 4; i++) {
        const t = i * 0.05;
        swath((k) => [-72 + 144 * k, -24 + i * 14 + 12 * sin(k * PI)], 10, s(t + 0.36, t + 0.66), so(t, t + 0.22), i % 2 ? X.orange : X.gold, WHITE, X.red, 14);
      }
      contact(0.28, 0, -6, 17);
      chakraSparks(0.28, 14, X.orange);
    },
  },
  // Kurama Chakra Claw: three giant glowing fox claws raking across.
  claw: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.66, 0.92), () => {
        for (let i = 0; i < 5; i++) B(0, 22, (i - 2) * 34 * g, -44 * g, 7, X.orange);
      });
    },
    front: () => {
      for (let i = -1; i <= 1; i++) {
        swath((k) => [-78 + 156 * k, -26 + i * 16 + 44 * k], 12, s(0.42, 0.74), so(0, 0.26), X.orange, X.gold, X.red, 14);
      }
      contact(IN, 0, -4, 18);
      chakraSparks(IN, 16, X.red);
    },
  },
  // Odama Rasengan: giant spinning chakra orb slammed forward.
  odama: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.66, 0.92), () => O(0, -6, 52 * g, 5, X.ice));
    },
    front: () => {
      const f = si(0, IN);
      F(1 - s(0.58, 0.84), () => rasengan(-78 + 80 * f, -6, 24, X.ice));
      contact(IN, 2, -6, 19);
      chakraSparks(IN, 16, X.ice);
    },
  },
  // Rasenshuriken Strike: whirling four-blade wind star.
  shuriken: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.66, 0.92), () => O(0, -6, 56 * g, 4, X.ice));
    },
    front: () => {
      const f = si(0, IN), x = -86 + 88 * f;
      F(1 - s(0.58, 0.86), () => {
        W(x, -6, 1, u * 30, () => {
          for (let i = 0; i < 4; i++) P([at(0, 0, i * PI / 2, 6), at(0, 0, i * PI / 2 - 0.25, 22), at(0, 0, i * PI / 2 + 0.1, 44), at(0, 0, i * PI / 2 + 0.3, 12)], i % 2 ? WHITE : X.ice);
        });
        rasengan(x, -6, 13, X.ice);
      });
      contact(IN, 2, -6, 20);
      chakraSparks(IN, 18, X.ice);
    },
  },
  // Tailed Beast Bomb: compressed black-purple chakra sphere detonating upward.
  bijuu: {
    back: () => {
      const g = so(0.04, 0.4);
      F(1 - s(0.68, 0.94), () => {
        R(-26 * g, -90, 52 * g, 116, X.purple, 0.6);
        roll(IN, 0, 10, 88, X.orange, X.gold);
      });
    },
    front: () => {
      const g = so(0, 0.32);
      F(1 - s(0.56, 0.84), () => {
        D(0, -6, 28 * g, X.black);
        O(0, -6, 36 * g, 5, X.purple);
      });
      contact(IN, 0, -6, 20);
      chakraSparks(IN, 18, X.purple);
    },
  },
  // Clone Handoff (★2): dual spiral orbs slamming from both sides.
  handoff: {
    back: () => {
      const g = so(0.04, 0.36);
      F(1 - s(0.64, 0.9), () => { puff(-50 * g, -6, 14, WHITE, X.ice); puff(50 * g, -6, 14, WHITE, X.ice); });
    },
    front: () => {
      const f = si(0, IN);
      rasengan(-76 + 74 * f, -6, 14, X.ice);
      rasengan(76 - 74 * f, -6, 14, X.ice);
      contact(IN, 0, -6, 18);
      chakraSparks(IN, 14, X.ice);
    },
  },
  // Nine Tail Lash (★2): sweeping golden fox tails whipping across.
  taillash: {
    back: () => {
      const g = so(0.04, 0.4);
      F(1 - s(0.68, 0.94), () => {
        for (let i = 0; i < 6; i++) B(-40, 20, -40 + 110 * g, -44 + i * 14, 7, i % 2 ? X.orange : X.gold);
      });
    },
    front: () => {
      swath((k) => [-82 + 164 * k, -6 + 24 * sin(k * 5)], 15, s(0.42, 0.76), so(0, 0.28), X.orange, X.gold, X.red, 16);
      contact(0.26, 0, -6, 18);
      chakraSparks(0.26, 14, X.gold);
    },
  },
  // Frog Kata (★3): invisible sage wind ring bursting off a golden punch.
  frogkata: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.66, 0.92), () => O(0, -6, 56 * g, 6, X.gold));
    },
    front: () => {
      const f = si(0, IN);
      F(1 - s(0.56, 0.82), () => {
        B(-84, -6, -84 + 92 * f, -6, 12, X.gold);
        D(-84 + 98 * f, -6, 13, X.orange);
      });
      contact(IN, 4, -6, 18);
      chakraSparks(IN, 14, X.gold);
    },
  },
  // Sage Uppercut (★3): rising amber energy spiral lifting upward.
  sageup: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.66, 0.92), () => {
        for (let i = 0; i < 4; i++) oval(0, 22 - i * 18, (36 - i * 4) * g, 6, i % 2 ? X.gold : X.orange);
      });
    },
    front: () => {
      swath((k) => [-54 + 104 * k, 24 - 84 * k], 14, s(0.42, 0.76), so(0, 0.28), X.gold, WHITE, X.orange, 16);
      contact(0.26, 0, -10, 18);
      chakraSparks(0.26, 16, X.gold);
    },
  },
  // Chakra Arms Everywhere (★4): four radiant golden arms converging.
  arms: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.68, 0.94), () => {
        for (let i = 0; i < 4; i++) {
          const an = -0.6 + i * 0.4;
          B(-82, 0, -82 + cos(an) * 90 * g, sin(an) * 60 * g, 8, X.gold);
        }
      });
    },
    front: () => {
      for (let i = 0; i < 4; i++) {
        const y = -28 + i * 18;
        swath((k) => [-84 + 92 * k, y], 9, s(0.42, 0.74), so(i * 0.03, 0.24 + i * 0.03), X.gold, WHITE, X.orange, 12);
      }
      contact(0.26, 4, -6, 19);
      chakraSparks(0.26, 16, X.gold);
    },
  },
  // Toad Mountain Drop (★4): towering golden slam crushing down from the sky.
  toaddrop: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.68, 0.94), () => {
        E(0, 24, 92 * g, 13 * g, X.orange);
        roll(IN, 0, 10, 90, X.gold, WHITE);
      });
    },
    front: () => {
      const f = si(0, IN), y = -94 + 98 * f;
      F(1 - s(0.6, 0.86), () => {
        R(-28, y - 16, 56, 36, X.orange);
        O(0, y, 22, 4, X.gold);
      });
      contact(IN, 0, 8, 20);
      chakraSparks(IN, 18, X.gold, 8);
    },
  },
  // Finisher ★2: Ramen-Powered Rush — giant golden spiral burst.
  ramen: {
    back: () => {
      const g = so(0.04, 0.4);
      F(1 - s(0.7, 0.94), () => {
        for (let i = 0; i < 8; i++) B(...at(0, -6, i * TAU / 8, 12), ...at(0, -6, i * TAU / 8, 72 * g), 5, i % 2 ? X.gold : X.orange);
      });
    },
    front: () => {
      rasengan(0, -6, 28 * so(0, 0.3), X.gold);
      contact(0.28, 0, -6, 20);
      chakraSparks(0.28, 18, X.gold);
    },
  },
  // Finisher ★3: Believe It! — blazing orange cross with nine-tail burst.
  believe: {
    back: () => {
      const g = so(0.04, 0.4);
      F(1 - s(0.7, 0.94), () => {
        for (let i = 0; i < 9; i++) {
          const an = -PI / 2 + (i - 4) * 0.32;
          B(0, 22, ...at(0, 22, an, 88 * g), 6, i % 2 ? X.orange : X.gold);
        }
      });
    },
    front: () => {
      rasengan(0, -6, 30 * so(0, 0.32), X.ice);
      contact(0.28, 0, -6, 21);
      chakraSparks(0.28, 20, X.orange);
    },
  },
  // Finisher ★4: Last One Standing — towering golden Rasenshuriken dome.
  lastone: {
    back: () => {
      const g = so(0.04, 0.42);
      F(1 - s(0.74, 0.96), () => {
        D(0, -6, 56 * g, X.gold, 0.55);
        O(0, -6, 62 * g, 7, WHITE);
      });
    },
    front: () => {
      W(0, -6, 1, u * 26, () => {
        for (let i = 0; i < 4; i++) P([at(0, 0, i * PI / 2, 8), at(0, 0, i * PI / 2 - 0.25, 28), at(0, 0, i * PI / 2 + 0.1, 56), at(0, 0, i * PI / 2 + 0.3, 14)], i % 2 ? WHITE : X.gold);
      });
      rasengan(0, -6, 22, X.gold);
      contact(0.28, 0, -6, 22);
      chakraSparks(0.28, 22, X.gold);
    },
  },
};
