// Monkey D. Luffy's ordinary blows: stretching rubber fists, Gear 2 steam, Red Hawk fire, Haki rings, and Gear 5 cartoon bursts.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, R, S as P, G, oval, star, flame, puff, Z, W, F, sin, cos, PI, abs, min, max, TAU, WHITE, clamp } from "./_kit.js";
import { contact, thrown, roll, swath } from "./_blow.js";

const IN = 0.28;
const fistBall = (x, y, r, col = X.skin, rim = X.brown) => {
  D(x, y, r + 2, rim);
  D(x, y, r, col);
  D(x - r * 0.25, y - r * 0.25, r * 0.35, WHITE);
  for (let i = 0; i < 3; i++) L(x + r * 0.2, y - r * 0.45 + i * r * 0.4, x + r * 0.78, y - r * 0.45 + i * r * 0.4, rim);
};
const shock = (t0, x = 0, y = -6, r = 56, col = WHITE) => {
  const g = so(t0, t0 + 0.38);
  if (g > 0 && g < 1) F(1 - g, () => { O(x, y, 8 + r * g, 3.6 * (1 - g) + 1, col); });
};
const steamBack = (n = 6, col = WHITE) => {
  const g = so(0.04, 0.45);
  F(1 - s(0.62, 0.9), () => {
    for (let i = 0; i < n; i++) puff(-64 + i * (128 / max(1, n - 1)), 18 - 32 * g * h(i + 3), 10 + 7 * g, C[3], col);
  });
};

export default {
  // Gomu Gomu no Pistol: long elastic arm snapping straight into the boss.
  pistol: {
    back: () => { shock(IN, 4, -4, 48, C[3]); roll(IN, 1, 6, 72, C[1], C[3]); },
    front: () => {
      const f = si(0, IN), z = s(0.56, 0.82);
      F(1 - z, () => {
        const x = -94 + 100 * f;
        B(-96, -4, x, -4, 9, X.brown); B(-96, -4, x, -4, 6, X.skin);
        fistBall(x + 8, -4, 13);
      });
      contact(IN, 8, -4, 16);
      thrown(IN, 10, 0, 1.5, 68, (x, y, i, g) => D(x, y, 3.4 * (1 - g), i % 2 ? WHITE : C[3]), { fall: 24, y: -4 });
    },
  },
  // Gomu Gomu no Whip: sweeping rubber arc across the whole arena.
  whip: {
    back: () => { steamBack(5, C[3]); },
    front: () => {
      const f = so(0, 0.36), q = s(0.42, 0.74);
      swath((k) => [-82 + 164 * k, -10 + 26 * sin(k * PI)], 14, q, f, X.skin, WHITE, X.brown, 16);
      contact(IN, 2, -6, 15);
      shock(IN, 0, -6, 52, X.gold);
    },
  },
  // Gomu Gomu no Gatling: rapid blur of 8 overlapping rubber fists.
  gatling: {
    back: () => {
      F(up(0.04, 0.14, 0.56, 0.82), () => {
        for (let i = 0; i < 6; i++) O(0, -6 + (i - 2.5) * 9, 26 + 8 * sin(u * 30 + i), 2, C[3]);
      });
    },
    front: () => {
      for (let i = 0; i < 8; i++) {
        const t = i * 0.045, f = so(t, t + 0.12), y = -26 + ((i * 19) % 44);
        if (f > 0) F(1 - s(t + 0.18, t + 0.34), () => {
          const x = -84 + 92 * f;
          B(-88, y, x, y, 5, X.brown);
          fistBall(x + 4, y, 8.5, i % 2 ? X.skin : X.orange);
        });
      }
      contact(0.32, 4, -6, 15);
      thrown(0.32, 12, 0, 2.0, 74, (x, y, i, g) => D(x, y, 3 * (1 - g), i % 2 ? WHITE : X.gold), { fall: 20, y: -6 });
    },
  },
  // Gear Second: Jet Bazooka — pink steam and twin palm cannon.
  jet: {
    back: () => { steamBack(8, X.pink); },
    front: () => {
      const f = si(0, IN);
      F(1 - s(0.56, 0.82), () => {
        for (const dy of [-12, 8]) {
          const x = -94 + 96 * f;
          B(-96, dy, x, dy, 8, X.pink);
          fistBall(x + 6, dy, 11, X.skin, X.red);
        }
      });
      contact(IN, 4, -2, 17);
      shock(IN, 4, -2, 62, X.pink);
    },
  },
  // Red Hawk: flaming Haki fist trailing blazing embers.
  redhawk: {
    back: () => {
      const g = so(0.06, 0.4);
      F(1 - s(0.66, 0.92), () => {
        for (let i = 0; i < 6; i++) flame(-48 + i * 20, 24, (28 + 14 * (i % 2)) * g, 0.25);
      });
    },
    front: () => {
      const f = si(0, IN), x = -94 + 100 * f;
      F(1 - s(0.58, 0.84), () => {
        swath((k) => [-94 + (x + 94) * k, -4 + 6 * sin(k * 7)], 14, 0, 1, X.orange, WHITE, X.red, 14);
        fistBall(x + 8, -4, 15, X.black, X.red);
        flame(x + 6, -12, 22, -0.5);
      });
      contact(IN, 8, -4, 18);
      thrown(IN, 14, 0, 2.2, 80, (X0, Y0, i, g) => D(X0, Y0, 4 * (1 - g), i % 2 ? X.gold : X.red), { fall: 30, y: -4 });
    },
  },
  // Elephant Gun: giant black Armament Haki fist slamming downward.
  elephant: {
    back: () => {
      const g = so(0.08, 0.42);
      F(1 - s(0.66, 0.92), () => {
        E(0, 25, 86 * g, 12 * g, X.black);
        roll(IN, 0, 9, 86, C[1], X.iron);
      });
    },
    front: () => {
      const f = si(0, IN), y = -94 + 94 * f;
      F(1 - s(0.62, 0.88), () => {
        B(0, -108, 0, y - 14, 24, X.black);
        fistBall(0, y, 25, X.black, X.red);
      });
      contact(IN, 0, 6, 20);
      shock(IN, 0, 8, 68, X.red);
    },
  },
  // Gum Gum Rocket (★2): slingshot launch across the screen.
  rocket: {
    back: () => { steamBack(6, WHITE); roll(0.14, 1, 8, 86, C[1], C[3]); },
    front: () => {
      const f = si(0, IN), x = -96 + 104 * f;
      F(1 - s(0.56, 0.8), () => {
        B(-96, -8, x, -8, 10, X.skin);
        D(x, -8, 14, X.red);
        D(x + 6, -8, 9, X.straw);
      });
      contact(IN, 6, -8, 16);
      shock(IN, 6, -8, 56, WHITE);
    },
  },
  // Gear 4 Bounce Man (★2): inflated Haki rings and booming red bounce.
  bounceman: {
    back: () => {
      const g = so(0.04, 0.4);
      F(1 - s(0.66, 0.92), () => {
        for (let i = 0; i < 4; i++) O(0, -6, (22 + i * 14) * g, 4, i % 2 ? X.red : X.black);
      });
    },
    front: () => {
      const f = si(0, IN), x = -92 + 96 * f;
      F(1 - s(0.6, 0.84), () => {
        B(-96, -4, x, -4, 18, X.wine);
        fistBall(x + 10, -4, 22, X.black, X.red);
      });
      contact(IN, 8, -4, 19);
      shock(IN, 8, -4, 64, X.red);
    },
  },
  // Snakeman Python (★3): zig-zagging bending punch turning twice before impact.
  python: {
    back: () => {
      F(up(0.04, 0.14, 0.56, 0.82), () => {
        O(-26, -32, 16, 3, X.red); O(28, 10, 16, 3, X.red);
      });
    },
    front: () => {
      const pts = [[-90, 10], [-26, -32], [28, 10], [0, -6]];
      const f = so(0, 0.34), q = s(0.42, 0.74);
      swath((k) => {
        const n = min(2, (k * 3) | 0), t = k * 3 - n;
        return [pts[n][0] + (pts[n + 1][0] - pts[n][0]) * t, pts[n][1] + (pts[n + 1][1] - pts[n][1]) * t];
      }, 11, q, f, X.black, X.red, X.wine, 18);
      if (f > 0.85) fistBall(0, -6, 13, X.black, X.red);
      contact(0.32, 0, -6, 17);
      shock(0.32, 0, -6, 56, X.red);
    },
  },
  // Balloon Belly Rebound (★3): giant white shock dome rebounding outward.
  balloon: {
    back: () => {
      const g = so(0.04, 0.42);
      F(1 - s(0.64, 0.9), () => { D(0, -6, 48 * g, WHITE, 0.55); O(0, -6, 52 * g, 6, C[3]); });
    },
    front: () => {
      const g = so(0, 0.34);
      F(1 - s(0.56, 0.84), () => {
        D(0, -6, 34 * g, X.skin);
        O(0, -6, 44 * g, 5, WHITE);
      });
      contact(0.24, 0, -6, 17);
      roll(0.24, 0, 8, 86, C[2], WHITE);
    },
  },
  // Lightning in His Fist (★4): Gear 5 comic lightning spear hurled down.
  toonbolt: {
    back: () => {
      const g = so(0.04, 0.36);
      F(1 - s(0.68, 0.92), () => {
        for (let i = 0; i < 6; i++) star(-66 + i * 26, -34 + (i % 2) * 38, 9 * g, u * 6 + i, i % 2 ? X.gold : WHITE, 4);
      });
    },
    front: () => {
      const f = si(0, IN);
      F(1 - s(0.56, 0.82), () => {
        B(-82, -72, -82 + 166 * f, -72 + 94 * f, 12, X.gold);
        B(-82, -72, -82 + 166 * f, -72 + 94 * f, 5, WHITE);
        Z(-82, -72, 6, -4, 14, (u * 20) | 0, 1, WHITE);
      });
      contact(IN, 4, -4, 19);
      shock(IN, 4, -4, 64, X.gold);
    },
  },
  // Giant Toon Stomp (★4): Nika white clouds + giant sandal stomping flat.
  toonstomp: {
    back: () => { steamBack(10, WHITE); },
    front: () => {
      const f = si(0, IN), y = -94 + 98 * f;
      F(1 - s(0.62, 0.88), () => {
        R(-32, y - 10, 64, 24, WHITE);
        R(-32, y + 8, 64, 8, X.brown);
        for (let i = 0; i < 4; i++) D(-22 + i * 14, y + 4, 5, WHITE);
      });
      contact(IN, 0, 8, 20);
      thrown(IN, 14, -PI / 2, 5.0, 82, (x, Y, i, g) => star(x, Y, 7 * (1 - g) + 2, u * 8 + i, i % 2 ? X.gold : WHITE, 4), { fall: 44, y: 8 });
    },
  },
  // Finisher ★2: Meat! — comical impact boom with meat-bone burst & star sparkles.
  meat: {
    back: () => {
      const g = so(0.04, 0.4);
      F(1 - s(0.68, 0.94), () => {
        for (let i = 0; i < 10; i++) {
          const an = i * TAU / 10;
          B(...at(0, -6, an, 16), ...at(0, -6, an, 74 * g), 6, i % 2 ? X.gold : X.red);
        }
      });
    },
    front: () => {
      const f = si(0, IN);
      F(1 - s(0.58, 0.84), () => { fistBall(-84 + 90 * f, -4, 24, X.black, X.red); });
      contact(IN, 4, -4, 20);
      shock(IN, 4, -4, 68, X.gold);
    },
  },
  // Finisher ★3: Straw Hat Oath — giant golden straw hat halo behind Conqueror Haki burst.
  strawhat: {
    back: () => {
      const g = so(0.04, 0.42);
      F(1 - s(0.7, 0.94), () => {
        E(0, -24, 66 * g, 16 * g, X.straw);
        P([[-36 * g, -26], [-28 * g, -58 * g], [28 * g, -58 * g], [36 * g, -26]], X.straw);
        R(-36 * g, -34, 72 * g, 10, X.red);
      });
    },
    front: () => {
      const g = so(0.04, 0.36);
      for (let i = 0; i < 3; i++) O(0, -6, (20 + i * 24) * g, 5, i % 2 ? X.red : X.black);
      contact(0.26, 0, -6, 19);
      thrown(0.26, 16, -PI / 2, 5.4, 80, (x, y, i, k) => Z(x, y, x + 6, y + 6, 6, i, 1 - k, X.red), { fall: 18 });
    },
  },
  // Finisher ★4: King of the Pirates — Nika white sun ring + giant Conqueror lightning fist.
  king: {
    back: () => {
      const g = so(0.04, 0.4);
      F(1 - s(0.72, 0.96), () => {
        D(0, -14, 54 * g, WHITE, 0.65);
        O(0, -14, 60 * g, 6, X.gold);
        steamBack(10, WHITE);
      });
    },
    front: () => {
      const f = si(0, IN), y = -96 + 92 * f;
      F(1 - s(0.66, 0.92), () => {
        B(0, -120, 0, y - 18, 30, WHITE);
        fistBall(0, y, 29, WHITE, X.purple);
      });
      contact(IN, 0, 2, 22);
      for (let i = 0; i < 8; i++) Z(0, -4, ...at(0, -4, i * TAU / 8, 72 * so(IN, 0.56)), 12, i + ((u * 20) | 0), 1, i % 2 ? X.gold : X.red);
    },
  },
};
