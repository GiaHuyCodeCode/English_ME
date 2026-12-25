// Tomioka Giyu's ordinary blows: Ukiyo-e water breathing — every blow paints a rolling wave behind the target and a crisp blade of foam in front.
import { p, a, u, C, h, X, s, so, si, up, at, B, L, D, E, O, R, S as P, G, oval, petal, hexa, W, F, sin, cos, PI, abs, min, max, TAU, WHITE, clamp } from "./_kit.js";
import { contact, thrown, roll, curve, swath } from "./_blow.js";

const IN = 0.28;
/** A curled Ukiyo-e crest wave with white foam claws. */
const crest = (x, y, r, f = 1, col = C[2]) => {
  E(x, y + r * 0.3, r * 1.15, r * 0.65, C[1]);
  E(x - f * r * 0.1, y + r * 0.18, r * 0.95, r * 0.55, col);
  O(x + f * r * 0.18, y - r * 0.18, r * 0.72, max(2, r * 0.3), C[3]);
  for (let i = 0; i < 5; i++) {
    const px = x + f * r * (0.9 - i * 0.26), py = y - r * (0.32 + 0.15 * sin(i * 1.1));
    D(px, py, max(1.4, r * 0.19), WHITE);
  }
};
const drop = (x, y, r = 3.2, c = C[3]) => {
  P([[x, y - r * 2.1], [x + r * 0.9, y], [x - r * 0.9, y]], c);
  D(x, y, r, c);
  D(x - r * 0.25, y - r * 0.2, max(0.8, r * 0.3), WHITE);
};
const spray = (t0, n, dir, spread, speed, y = -4) =>
  thrown(t0, n, dir, spread, speed, (x, Y, i, g) => drop(x, Y, (3.6 - 1.6 * g) * (0.7 + 0.5 * h(i)), i % 2 ? WHITE : C[3]), { fall: 68, y });
const rippleFloor = (t0, x = 0, w = 58) => {
  const g = so(t0, t0 + 0.42);
  if (g > 0 && g < 1) F(1 - g, () => {
    oval(x, 25, w * g, 9 * g, C[3]);
    oval(x, 25, w * 0.65 * g, 5.5 * g, WHITE);
  });
};
/** A nichirin blade in blue-black water steel. */
const blade = (x, y, an, len = 76, w = 5) => W(x, y, 1, an, () => {
  P([[4, 0], [-14, -w - 1.5], [-len, -w * 0.65 - 1.5], [-len, w * 0.65 + 1.5], [-14, w + 1.5]], C[0]);
  P([[2, 0], [-14, -w], [-len, -w * 0.55], [-len, w * 0.55], [-14, w]], C[2]);
  L(0, -w * 0.4, -len + 4, -w * 0.35, WHITE);
  B(-len, -w * 1.4, -len, w * 1.4, 3, X.gold);
  B(-len - 4, 0, -len - 20, 0, 5, X.wine);
});

export default {
  // Flowing Dance: winding figure-S current with cresting foam.
  flowing: {
    back: () => {
      const g = so(0.05, 0.52);
      F(1 - s(0.66, 0.92), () => {
        for (let i = 0; i < 4; i++) crest(-52 + i * 36, 18 - (i % 2) * 8, (14 + 4 * (i % 2)) * g, i % 2 ? -1 : 1);
        rippleFloor(0.18, 0, 74);
      });
    },
    front: () => {
      const f = so(0, 0.42), q = s(0.38, 0.72);
      swath((k) => [-74 + 148 * k, -6 + 22 * sin(k * 7.2 - 1.2)], 13 * (1 - q * 0.4), q, f, C[2], WHITE, C[1], 18);
      for (let i = 0; i < 6; i++) {
        const k = i / 6;
        if (f > k && q < k + 0.12) F(1 - q, () => drop(-74 + 148 * k, -14 + 22 * sin(k * 7.2 - 1.2), 3.4, i % 2 ? C[3] : WHITE));
      }
      contact(IN, 0, -4, 14);
      spray(IN, 10, -0.5, 2.2, 64);
    },
  },
  // Water Surface Slash: a single flat horizon cut that parts the lake in two.
  surface: {
    back: () => {
      const g = so(0, 0.34);
      F(1 - s(0.68, 0.94), () => {
        E(0, 24, 92 * g, 12 * g, C[1]);
        E(0, 24, 78 * g, 8 * g, C[2]);
        for (const d of [-1, 1]) crest(d * (28 + 30 * g), 18, 16 * g, d, C[2]);
      });
    },
    front: () => {
      const f = so(0.06, IN), q = s(0.46, 0.76);
      swath((k) => [-84 + 168 * k, -6 + 3 * sin(k * PI)], 14, q, f, C[2], WHITE, C[0], 16);
      F(1 - s(0.54, 0.78), () => blade(-84 + 168 * f, -6, 0, 74, 5));
      contact(IN, 2, -6, 15);
      spray(IN, 12, 0, 0.8, 78, -6);
      rippleFloor(IN, 0, 82);
    },
  },
  // Water Wheel: a full vertical circular crest wrapping around the boss.
  wheel: {
    back: () => {
      const g = so(0.08, 0.44);
      F(1 - s(0.64, 0.92), () => {
        p.arc(0, -6, 46 * g, 14, -PI * 1.1 + u * 5, PI * 0.4 + u * 5, C[1], a);
        for (let i = 0; i < 6; i++) {
          const an = i * TAU / 6 + u * 6;
          D(cos(an) * 48 * g, -6 + sin(an) * 44 * g, 4.4, WHITE);
        }
      });
    },
    front: () => {
      const f = so(0, 0.4), q = s(0.4, 0.74);
      swath((k) => at(0, -6, -PI * 0.85 + k * TAU * 1.05, 36 + 6 * sin(k * PI)), 15, q, f, C[2], WHITE, C[1], 20);
      contact(0.24, 0, -24, 14);
      spray(0.24, 12, -PI / 2, 4.6, 62, -6);
      roll(0.26, 0, 8, 74, C[2], WHITE);
    },
  },
  // Constant Flux: coiled dragon ribbon curving behind and striking forward.
  flux: {
    back: () => {
      const k = so(0.05, 0.56);
      F(1 - s(0.68, 0.94), () => {
        swath((t) => [-70 + 140 * t, 14 - 36 * sin(t * 5.2)], 12, max(0, k - 0.7), k, C[1], C[3], C[0], 18);
        crest(-36, -6, 18 * k, 1);
      });
    },
    front: () => {
      const f = so(0, 0.44), q = s(0.42, 0.76);
      swath((t) => [-76 + 152 * t, -4 + 26 * cos(t * 6.5)], 14, q, f, C[2], WHITE, C[1], 18);
      const hx = -76 + 152 * f, hy = -4 + 26 * cos(f * 6.5);
      F(1 - s(0.56, 0.82), () => { D(hx, hy, 11, C[2]); D(hx + 4, hy - 3, 5, WHITE); });
      contact(0.3, 4, -8, 15);
      spray(0.3, 12, -0.3, 2.0, 72);
    },
  },
  // Striking Tide: multiple overlapping tide crests rising from the floor.
  tide: {
    back: () => {
      const g = so(0.04, 0.4);
      F(1 - s(0.68, 0.94), () => {
        for (let i = 0; i < 5; i++) {
          const x = (i - 2) * 32, h0 = (26 + 14 * (i % 2)) * g;
          crest(x, 22 - h0 * 0.6, 15 + 4 * (i % 2), i % 2 ? -1 : 1, i % 2 ? C[2] : C[1]);
        }
      });
    },
    front: () => {
      for (let i = 0; i < 3; i++) {
        const t = i * 0.08, f = so(t, t + 0.22), q = s(t + 0.28, t + 0.56);
        swath((k) => [-68 + 136 * k, 18 - i * 16 - 22 * sin(k * PI)], 12 - i * 1.5, q, f, C[2], WHITE, C[1], 14);
      }
      contact(0.28, 0, -4, 15);
      spray(0.26, 14, -PI / 2, 2.4, 70, 12);
    },
  },
  // Waterfall Basin: heavy vertical torrent crashing down onto the floor.
  basin: {
    back: () => {
      const g = so(0.06, 0.36);
      F(1 - s(0.66, 0.92), () => {
        R(-26 * g, -90, 52 * g, 115, C[1]);
        R(-16 * g, -90, 32 * g, 115, C[2]);
        for (const d of [-1, 1]) crest(d * (28 + 18 * g), 18, 17 * g, d, C[3]);
      });
    },
    front: () => {
      const f = si(0, IN);
      F(1 - s(0.56, 0.8), () => {
        B(0, -92, 0, -92 + 116 * f, 16, C[2]);
        B(0, -92, 0, -92 + 116 * f, 6, WHITE);
        blade(0, -92 + 104 * f, PI / 2, 66, 6);
      });
      contact(IN, 0, 12, 16);
      rippleFloor(IN, 0, 86);
      spray(IN, 14, -PI / 2, 2.8, 76, 16);
      roll(IN, 0, 8, 82, C[3], WHITE);
    },
  },
  // Drop Ripple Thrust (★2): rapid needle-like thrusts with concentric water rings.
  ripple: {
    back: () => {
      for (let i = 0; i < 3; i++) {
        const t = 0.08 + i * 0.1, g = so(t, t + 0.3);
        if (g > 0 && g < 1) F(1 - g, () => O(0, -6, 12 + 46 * g, 3.2, i % 2 ? C[3] : C[2]));
      }
    },
    front: () => {
      for (let i = 0; i < 3; i++) {
        const t = i * 0.09, f = si(t, t + 0.12), y = [-18, 6, -6][i];
        if (f <= 0) continue;
        F(1 - s(t + 0.28, t + 0.5), () => blade(-88 + 98 * f, y, 0, 68, 4.4));
        contact(t + 0.12, 4, y, 9 + i * 2);
      }
      spray(0.28, 10, 0, 1.5, 68, -6);
    },
  },
  // Whirlpool Turn (★2): vortex funnel lifting water walls behind the boss.
  whirlpool: {
    back: () => {
      const g = so(0.05, 0.4);
      F(1 - s(0.68, 0.94), () => {
        for (let i = 0; i < 5; i++) {
          const y = 24 - i * 15, rx = (48 - i * 6) * g;
          oval(0, y, rx, 7, i % 2 ? C[2] : C[1]);
          oval(0, y - 1, rx * 0.72, 4, C[3]);
        }
      });
    },
    front: () => {
      for (let i = 0; i < 4; i++) {
        const f = so(i * 0.04, 0.42 + i * 0.04), q = s(0.42, 0.74);
        swath((k) => [cos(k * 7 + u * 10 + i * 1.6) * (46 - k * 24), 22 - k * 66], 7, q, f, i % 2 ? C[2] : C[3], WHITE, C[1], 14);
      }
      contact(0.3, 0, -8, 14);
      spray(0.3, 12, -PI / 2, 2.2, 68, 6);
    },
  },
  // Flowing Hem Cut (★3): haori hem sweeps like crimson-gold silk over water.
  hemcut: {
    back: () => {
      const g = so(0.06, 0.38);
      F(1 - s(0.64, 0.9), () => {
        P([[-56 * g, -26], [-8, -10], [-14, 24], [-68 * g, 24]], X.wine);
        for (let i = 0; i < 4; i++) hexa(14 + i * 12, -14 + (i % 2) * 14, 7 * g, X.green, X.orange, 0.9);
      });
    },
    front: () => {
      const f = so(0.04, 0.36), q = s(0.4, 0.72);
      swath((k) => [-78 + 156 * k, 18 - 32 * k - 10 * sin(k * PI)], 14, q, f, C[2], WHITE, C[1], 16);
      contact(0.28, 2, -6, 15);
      spray(0.28, 10, -0.4, 1.8, 68);
    },
  },
  // Rising Tide (★3): diagonal dragon-water uppercut climbing skyward.
  rising: {
    back: () => {
      const g = so(0.05, 0.42);
      F(1 - s(0.68, 0.94), () => {
        for (let i = 0; i < 4; i++) crest(-30 + i * 20, 22 - i * 14 * g, 16 * g, 1, i % 2 ? C[3] : C[2]);
      });
    },
    front: () => {
      const f = so(0, 0.38), q = s(0.42, 0.74);
      swath((k) => [-54 + 98 * k, 24 - 84 * k + 12 * sin(k * 5)], 14, q, f, C[2], WHITE, C[1], 16);
      contact(0.26, -2, -18, 15);
      spray(0.26, 12, -PI / 2, 1.6, 78, 0);
    },
  },
  // Moonlit Pond Step (★4): silver crescent over mirrored pond water.
  moonpond: {
    back: () => {
      const g = so(0, 0.3);
      F(1 - s(0.7, 0.94), () => {
        D(0, -44, 24 * g, WHITE);
        D(6, -48, 20 * g, C[0]);
        E(0, 24, 86 * g, 10 * g, C[1]);
      });
    },
    front: () => {
      const f = so(0.04, 0.34), q = s(0.4, 0.72);
      swath((k) => [-82 + 164 * k, -10 + 18 * sin(k * PI)], 12, q, f, C[3], WHITE, C[1], 16);
      rippleFloor(0.26, 0, 82);
      contact(0.26, 0, -6, 15);
      spray(0.26, 10, -PI / 2, 3.0, 62);
    },
  },
  // Waterfall on Still Stone (★4): silent stone ripples cut vertically.
  stillstone: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.68, 0.94), () => {
        R(-18 * g, -86, 36 * g, 112, C[1]);
        R(-8 * g, -86, 16 * g, 112, WHITE);
        rippleFloor(0.18, 0, 90);
      });
    },
    front: () => {
      const f = si(0, 0.28);
      for (let i = -1; i <= 1; i++) {
        F(1 - s(0.56, 0.8), () => B(i * 18, -86, i * 18, -86 + 114 * f, i === 0 ? 11 : 5, i === 0 ? WHITE : C[3]));
      }
      contact(0.28, 0, 4, 16);
      spray(0.28, 14, -PI / 2, 2.8, 74, 10);
    },
  },
  // Finisher ★2: Water Wheel Spray — giant spinning wheel splashing both sides.
  spraywheel: {
    back: () => {
      const g = so(0.04, 0.42);
      F(1 - s(0.68, 0.94), () => {
        p.arc(0, -6, 56 * g, 18, u * 7, u * 7 + TAU * 0.85, C[1], a);
        for (const d of [-1, 1]) crest(d * 48 * g, 16, 20 * g, d);
      });
    },
    front: () => {
      const f = so(0, 0.36), q = s(0.44, 0.76);
      swath((k) => at(0, -6, -PI + k * TAU * 1.15, 42), 18, q, f, C[2], WHITE, C[0], 22);
      contact(0.26, 0, -6, 18);
      spray(0.26, 18, -PI / 2, 5.2, 78, -4);
      roll(0.28, 0, 10, 88, C[3], WHITE);
    },
  },
  // Finisher ★3: Blessed Rain After the Drought — gentle silver lines cutting quietly.
  blessed: {
    back: () => {
      const g = so(0, 0.3);
      F(1 - s(0.68, 0.94), () => {
        for (let i = 0; i < 14; i++) {
          const x = -78 + i * 12, y = -80 + ((u * 140 + i * 23) % 106);
          L(x, y, x - 3, y + 14, i % 2 ? WHITE : C[3]);
        }
        E(0, 24, 90 * g, 10 * g, C[2]);
      });
    },
    front: () => {
      for (let i = 0; i < 5; i++) {
        const t = 0.04 + i * 0.05, y = -28 + i * 12;
        swath((k) => [-82 + 164 * k, y], 6, s(t + 0.22, t + 0.44), so(t, t + 0.14), C[3], WHITE, C[1], 12);
      }
      contact(0.3, 0, -6, 17);
      rippleFloor(0.3, 0, 92);
      spray(0.3, 14, -PI / 2, 3.8, 66);
    },
  },
  // Finisher ★4: Haori of Two Halves — wine-red and geometric gold-green wings behind a mirror cut.
  haori: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.7, 0.94), () => {
        P([[-76 * g, -44], [0, -34], [0, 24], [-84 * g, 24]], X.wine);
        P([[0, -34], [76 * g, -44], [84 * g, 24], [0, 24]], X.straw);
        for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) hexa(14 + c * 20, -24 + r * 18, 8 * g, X.green, X.orange, 0.95);
        B(0, -44, 0, 24, 3, WHITE);
      });
    },
    front: () => {
      const f = so(0.06, 0.3), q = s(0.44, 0.78);
      swath((k) => [-90 + 180 * k, -6], 18, q, f, C[2], WHITE, C[0], 18);
      contact(0.28, 0, -6, 19);
      rippleFloor(0.28, 0, 96);
      spray(0.28, 18, -PI / 2, 5.2, 78);
    },
  },
};
