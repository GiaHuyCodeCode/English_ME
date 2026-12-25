// Kamado Tanjiro's ordinary blows: Hinokami Kagura & Sun Breathing — solar rings, red-gold dragon arcs, and hanafuda motifs.
import { p, a, u, C, h, X, s, so, si, up, at, B, L, D, E, O, R, S as P, G, oval, petal, flame, W, F, sin, cos, PI, abs, min, max, TAU, WHITE, clamp } from "./_kit.js";
import { contact, thrown, roll, curve, swath } from "./_blow.js";

const IN = 0.28;
/** Red-gold sun spark thrown by Hinokami Kagura. */
const ember = (x, y, r = 3.2, c = X.gold) => { D(x, y, r, X.red); D(x, y, r * 0.62, c); D(x - r * 0.2, y - r * 0.2, max(0.7, r * 0.25), WHITE); };
const sparks = (t0, n, dir, spread, speed, y = -6) =>
  thrown(t0, n, dir, spread, speed, (x, Y, i, g) => ember(x, Y, (3.8 - 1.8 * g) * (0.7 + 0.5 * h(i)), i % 2 ? X.gold : X.orange), { fall: 34, y });
/** A small hanafuda earring card. */
const earring = (x, y, k = 1, rot = 0) => W(x, y, k, rot, () => {
  R(-7, -14, 14, 26, X.bone); R(-7, -14, 14, 2.5, C[0]); R(-7, 10, 14, 2.5, C[0]);
  D(0, -5, 4.8, X.red);
  P([[-7, 10], [-2, 1], [3, 10]], C[0]); P([[0, 10], [4, 2], [7, 10]], X.wine);
});
/** Solar ring arc. */
const sunArc = (f, q, r = 42, a0 = -2.4, a1 = 2.0, w = 15) => {
  swath((k) => at(0, -6, a0 + (a1 - a0) * k, r), w, q, f, X.orange, WHITE, X.red, 18);
  swath((k) => at(0, -6, a0 + (a1 - a0) * k, r + 3), w * 0.45, q, f, X.gold, WHITE, X.red, 14);
};

export default {
  // Dance: continuous overhead solar wheel.
  dance: {
    back: () => {
      const g = so(0.06, 0.4);
      F(1 - s(0.66, 0.92), () => {
        D(0, -10, 34 * g, X.red, 0.45);
        for (let i = 0; i < 8; i++) petal(0, -10, i * TAU / 8 + u * 2, 54 * g, 9, i % 2 ? X.orange : X.gold, X.red);
      });
    },
    front: () => {
      sunArc(so(0, 0.36), s(0.38, 0.72), 40, -2.8, 1.8, 16);
      contact(IN, 0, -6, 15);
      sparks(IN, 12, -0.4, 3.6, 68);
    },
  },
  // Clear Blue Sky: 360-degree spinning solar halo cut.
  clearsky: {
    back: () => {
      const g = so(0.06, 0.36);
      F(1 - s(0.66, 0.92), () => {
        O(0, -6, 52 * g, 9, X.red);
        O(0, -6, 50 * g, 4, X.gold);
      });
    },
    front: () => {
      sunArc(so(0, 0.38), s(0.4, 0.74), 38, -PI, PI * 1.15, 16);
      contact(0.24, 0, -6, 16);
      sparks(0.24, 14, -PI / 2, 5.0, 72);
    },
  },
  // Raging Sun: twin blazing arcs sweeping in opposite directions.
  ragingsun: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.66, 0.92), () => {
        for (const d of [-1, 1]) flame(d * 34 * g, 22, 46 * g, d * 0.3);
      });
    },
    front: () => {
      sunArc(so(0, 0.32), s(0.36, 0.68), 38, -2.6, 0.8, 14);
      sunArc(so(0.1, 0.42), s(0.44, 0.76), 44, 2.6, -0.8, 13);
      contact(0.26, 0, -8, 15);
      sparks(0.26, 12, -0.5, 4.0, 70);
    },
  },
  // Burning Bones Summer Sun: tight spiral vortex of white-hot fire.
  summer: {
    back: () => {
      const g = so(0.05, 0.42);
      F(1 - s(0.68, 0.92), () => {
        for (let i = 0; i < 5; i++) flame((i - 2) * 18, 25, (38 + 16 * (i % 2)) * g, 0.15 * sin(u * 20 + i));
      });
    },
    front: () => {
      const f = so(0, 0.4), q = s(0.42, 0.74);
      swath((k) => at(0, -6, -PI * 1.1 + k * TAU * 1.3, 18 + 30 * k), 14, q, f, X.orange, WHITE, X.red, 20);
      contact(0.28, 0, -6, 16);
      sparks(0.28, 14, -PI / 2, 4.8, 72);
      roll(0.28, 0, 8, 78, X.red, X.gold);
    },
  },
  // Sun Halo Dragon Head Dance: flaming dragon head roaring across the arena.
  halo: {
    back: () => {
      const g = so(0.05, 0.44);
      F(1 - s(0.66, 0.92), () => {
        O(0, -14, 46 * g, 12, X.red);
        for (let i = 0; i < 6; i++) flame(-48 + i * 19, 25, 34 * g, 0.2);
      });
    },
    front: () => {
      const f = so(0, 0.4), q = s(0.4, 0.72);
      swath((k) => [-82 + 164 * k, 12 - 36 * sin(k * 4.5)], 16, q, f, X.orange, WHITE, X.red, 18);
      const hx = -82 + 164 * f, hy = 12 - 36 * sin(f * 4.5);
      F(1 - s(0.54, 0.8), () => {
        D(hx, hy, 14, X.red);
        D(hx + 2, hy - 1, 9, X.gold);
        D(hx + 6, hy - 4, 3, WHITE);
      });
      contact(IN, 4, -8, 16);
      sparks(IN, 16, 0, 2.2, 76);
    },
  },
  // Flame Waltz: two-step crescent rising and crashing down.
  waltz: {
    back: () => {
      const g = so(0.06, 0.4);
      F(1 - s(0.66, 0.92), () => {
        for (let i = 0; i < 3; i++) flame(-24 + i * 24, 24, 44 * g, (i - 1) * 0.25);
      });
    },
    front: () => {
      swath((k) => [-68 + 136 * k, 22 - 64 * sin(k * PI)], 14, s(0.4, 0.72), so(0, 0.34), X.orange, WHITE, X.red, 16);
      swath((k) => [68 - 136 * k, -42 + 66 * k], 12, s(0.48, 0.8), so(0.14, 0.44), X.gold, WHITE, X.red, 14);
      contact(0.28, 0, -6, 15);
      sparks(0.28, 12, -PI / 2, 3.6, 68);
    },
  },
  // Water Wheel to Fire Wheel (★2): blue water half transforms into red sun fire.
  dualwheel: {
    back: () => {
      const g = so(0.06, 0.4);
      F(1 - s(0.66, 0.92), () => {
        p.arc(0, -6, 48 * g, 12, PI / 2, PI * 1.5, X.blue, a);
        p.arc(0, -6, 48 * g, 12, -PI / 2, PI / 2, X.red, a);
      });
    },
    front: () => {
      const f = so(0, 0.38), q = s(0.42, 0.74);
      swath((k) => at(0, -6, PI * 0.5 + k * PI, 38), 14, q, min(0.5, f) * 2, X.blue, WHITE, C[0], 12);
      swath((k) => at(0, -6, -PI * 0.5 + k * PI, 40), 15, max(0, q - 0.1), clamp((f - 0.4) * 2), X.orange, WHITE, X.red, 12);
      contact(0.26, 0, -6, 16);
      sparks(0.26, 14, -PI / 2, 4.8, 72);
    },
  },
  // Fake Rainbow Step (★2): iridescent solar afterimages cutting diagonally.
  rainbow: {
    back: () => {
      const cols = [X.red, X.orange, X.gold];
      for (let i = 0; i < 3; i++) {
        F(up(i * 0.05, 0.1 + i * 0.05, 0.52, 0.78), () => {
          O(-26 + i * 26, -8 + (i % 2) * 8, 22, 4, cols[i]);
        });
      }
    },
    front: () => {
      const f = so(0.04, 0.32), q = s(0.38, 0.7);
      swath((k) => [-74 + 148 * k, 18 - 44 * k], 13, q, f, X.orange, WHITE, X.red, 16);
      contact(0.24, 2, -6, 15);
      sparks(0.24, 12, -0.5, 3.2, 68);
    },
  },
  // Opening Thread (★3): single golden thread locks the neck before the blazing strike.
  thread: {
    back: () => {
      const g = so(0, 0.32);
      F(1 - s(0.64, 0.9), () => {
        D(0, -6, 26 * g, X.gold, 0.3);
        for (let i = 0; i < 6; i++) L(...at(0, -6, i * TAU / 6, 16), ...at(0, -6, i * TAU / 6, 62 * g), X.gold);
      });
    },
    front: () => {
      const f = so(0, 0.24);
      F(1 - s(0.56, 0.8), () => {
        B(-86, 4, -86 + 172 * f, -16, 4, X.gold);
        B(-86, 4, -86 + 172 * f, -16, 1.8, WHITE);
      });
      sunArc(so(0.18, 0.42), s(0.46, 0.78), 44, -2.2, 1.4, 15);
      contact(0.28, 0, -6, 16);
      sparks(0.28, 12, 0, 2.2, 74);
    },
  },
  // Setting Sun Transformation (★3): inverted red sun rising behind a sweeping arc.
  setting: {
    back: () => {
      const g = so(0.06, 0.4);
      F(1 - s(0.7, 0.94), () => {
        D(0, -18, 44 * g, X.red);
        D(0, -18, 30 * g, X.orange);
        D(0, -18, 16 * g, X.gold);
      });
    },
    front: () => {
      sunArc(so(0.04, 0.36), s(0.42, 0.74), 48, 2.4, -0.9, 16);
      contact(0.26, 0, -12, 16);
      sparks(0.26, 14, -PI / 2, 4.4, 70);
    },
  },
  // Hanafuda Earring Flash (★4): spinning hanafuda cards frame a sharp solar X-cut.
  hanafuda: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.68, 0.94), () => {
        earring(-46 * g, -18, 1.15, -0.25);
        earring(46 * g, -18, 1.15, 0.25);
      });
    },
    front: () => {
      swath((k) => [-72 + 144 * k, -38 + 64 * k], 13, s(0.4, 0.72), so(0, 0.3), X.orange, WHITE, X.red, 14);
      swath((k) => [72 - 144 * k, -38 + 64 * k], 13, s(0.44, 0.76), so(0.08, 0.38), X.gold, WHITE, X.red, 14);
      contact(0.28, 0, -6, 17);
      sparks(0.28, 14, -PI / 2, 5.2, 74);
    },
  },
  // Solar Heat Haze Fall (★4): shimmering mirage descent slicing through heat waves.
  heathaze: {
    back: () => {
      const g = so(0.04, 0.36);
      F(1 - s(0.66, 0.92), () => {
        for (let i = 0; i < 4; i++) {
          const y = -48 + i * 22;
          swath((k) => [-70 + 140 * k, y + 6 * sin(k * 9 + u * 18)], 5, 0, g, X.orange, X.gold, X.red, 12);
        }
      });
    },
    front: () => {
      const f = si(0, 0.3);
      F(1 - s(0.56, 0.8), () => {
        B(0, -88, 0, -88 + 114 * f, 16, X.orange);
        B(0, -88, 0, -88 + 114 * f, 6, WHITE);
      });
      contact(0.3, 0, 6, 16);
      sparks(0.3, 14, -PI / 2, 4.0, 74, 8);
      roll(0.3, 0, 8, 82, X.red, X.gold);
    },
  },
  // Finisher ★2: Dance for the Hearth — double fiery wheel encircling the arena.
  hearth: {
    back: () => {
      const g = so(0.04, 0.4);
      F(1 - s(0.68, 0.94), () => {
        D(0, -8, 42 * g, X.red, 0.7);
        for (let i = 0; i < 12; i++) flame(...at(0, -8, i * TAU / 12 + u * 4, 42 * g), 18, 0.3);
      });
    },
    front: () => {
      sunArc(so(0, 0.34), s(0.4, 0.74), 48, -PI, PI * 1.1, 18);
      contact(0.26, 0, -8, 18);
      sparks(0.26, 18, -PI / 2, 5.4, 80);
    },
  },
  // Finisher ★3: Checkered Haori Blessing — green/black haori banner behind golden rays.
  blessing: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.7, 0.94), () => {
        for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
          R(-72 * g + c * 24 * g, -44 + r * 22, 24 * g, 22, (r + c) % 2 ? X.green : X.black);
        }
      });
    },
    front: () => {
      sunArc(so(0, 0.32), s(0.42, 0.76), 46, -2.5, 2.5, 17);
      contact(0.26, 0, -6, 18);
      sparks(0.26, 16, -PI / 2, 5.0, 78);
    },
  },
  // Finisher ★4: Night Becomes Morning — dawn splits the sky with a blazing sun disc.
  morning: {
    back: () => {
      const g = so(0.04, 0.4);
      F(1 - s(0.72, 0.96), () => {
        D(0, -14, 52 * g, X.red);
        D(0, -14, 38 * g, X.orange);
        D(0, -14, 24 * g, X.gold);
        for (let i = 0; i < 12; i++) {
          const an = i * TAU / 12 + u;
          B(...at(0, -14, an, 36 * g), ...at(0, -14, an, 88 * g), 5, X.gold);
        }
      });
    },
    front: () => {
      const f = so(0.06, 0.32), q = s(0.46, 0.78);
      swath((k) => [-94 + 188 * k, -6], 18, q, f, X.orange, WHITE, X.red, 18);
      contact(0.28, 0, -6, 19);
      sparks(0.28, 20, -PI / 2, 5.8, 84);
      roll(0.28, 0, 10, 90, X.red, X.gold);
    },
  },
};
