// Agatsuma Zenitsu's ordinary blows: Thunder Breathing — blinding golden zigzags, kicked-up dust clouds, and roaring thunder.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, R, S as P, G, oval, petal, Z, W, F, sin, cos, PI, abs, min, max, TAU, WHITE, clamp } from "./_kit.js";
import { contact, thrown, roll, curve, swath } from "./_blow.js";

const IN = 0.24;
const boltSparks = (t0, n, dir, spread, speed, y = -4) =>
  thrown(t0, n, dir, spread, speed, (x, Y, i, g) => B(x, Y, x + 5 * cos(i), Y + 5 * sin(i), max(1.2, 2.8 * (1 - g)), i % 2 ? WHITE : X.gold), { fall: 18, y });
/** A crackling jagged flash beam through waypoints. */
const flashPath = (pts, k, q, w = 10) => {
  const n = pts.length - 1;
  for (let i = 0; i < n; i++) {
    const a0 = clamp(q * n - i), a1 = clamp(k * n - i);
    if (a1 <= a0) continue;
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    const ax = x0 + (x1 - x0) * a0, ay = y0 + (y1 - y0) * a0;
    const bx = x0 + (x1 - x0) * a1, by = y0 + (y1 - y0) * a1;
    B(ax, ay, bx, by, w + 4, X.orange);
    B(ax, ay, bx, by, w, X.gold);
    B(ax, ay, bx, by, max(1.5, w * 0.35), WHITE);
  }
};
const zTriangle = (x, y, sz, col = X.gold) => P([[x, y - sz], [x + sz * 0.9, y + sz * 0.7], [x - sz * 0.9, y + sz * 0.7]], col);

const SIX = [[-86, 18], [-24, -36], [42, 16], [-38, 22], [32, -32], [86, 4]];
const EIGHT = [[-88, 20], [-42, -38], [-12, 24], [18, -40], [48, 22], [-28, -10], [60, -24], [90, 6]];

export default {
  // Thunderclap and Flash: single blinding golden draw across the screen.
  clap: {
    back: () => {
      const g = so(0.06, 0.32);
      F(1 - s(0.56, 0.86), () => {
        for (let i = 0; i < 6; i++) zTriangle(-72 + i * 28, 22 - (i % 2) * 8, 9 * g, i % 2 ? WHITE : X.gold);
        roll(0.12, 1, 8, 86, C[1], X.gold);
      });
    },
    front: () => {
      const k = so(0, IN), q = s(0.36, 0.68);
      flashPath([[-94, 4], [-22, -6], [28, -2], [94, -8]], k, q, 11);
      contact(IN, 6, -4, 16);
      boltSparks(IN, 14, 0, 1.4, 82);
    },
  },
  // Sixfold: six-corner lightning ricochet around the boss.
  sixfold: {
    back: () => {
      F(up(0.06, 0.14, 0.54, 0.82), () => {
        SIX.slice(1, -1).forEach(([x, y], i) => {
          O(x, y, 12 + 4 * sin(u * 30 + i), 2.5, X.gold);
          Z(x, y, 0, -4, 8, i + ((u * 20) | 0), 1, X.orange);
        });
      });
    },
    front: () => {
      flashPath(SIX, s(0.02, 0.34), s(0.42, 0.74), 9);
      contact(0.28, 0, -4, 16);
      boltSparks(0.28, 16, -PI / 2, 5.2, 76);
    },
  },
  // Eightfold: dense eight-segment thunder lattice enveloping the target.
  eightfold: {
    back: () => {
      F(up(0.05, 0.14, 0.56, 0.84), () => {
        for (let i = 0; i < 6; i++) Z(-70 + i * 28, -68, -56 + i * 22, 26, 10, i + ((u * 24) | 0), 1, X.gold);
      });
    },
    front: () => {
      flashPath(EIGHT, s(0.02, 0.38), s(0.44, 0.76), 8);
      contact(0.32, 0, -6, 17);
      boltSparks(0.32, 18, -PI / 2, 5.8, 78);
    },
  },
  // Rice Spirit: spiraling yellow thunder column rising around the target.
  ricespirit: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.64, 0.9), () => {
        for (let i = 0; i < 5; i++) {
          const an = i * TAU / 5 + u * 8;
          D(cos(an) * 44 * g, -4 + sin(an) * 18 * g, 6, X.gold);
        }
      });
    },
    front: () => {
      const k = so(0, 0.36), q = s(0.4, 0.72);
      swath((t) => [cos(t * 10 + u * 8) * (44 - 22 * t), 24 - 84 * t], 9, q, k, X.gold, WHITE, X.orange, 20);
      contact(0.28, 0, -10, 15);
      boltSparks(0.28, 12, -PI / 2, 3.2, 74);
    },
  },
  // Heat Lightning: rising jagged pillar splitting downward from the zenith.
  heatbolt: {
    back: () => {
      const g = so(0.04, 0.34);
      F(1 - s(0.62, 0.88), () => {
        for (let i = 0; i < 3; i++) Z(-28 + i * 28, -90, -28 + i * 28, 25, 14, i * 3 + ((u * 20) | 0), g, X.orange);
      });
    },
    front: () => {
      const f = so(0.04, 0.28);
      F(1 - s(0.5, 0.78), () => {
        B(0, 26, 0, 26 - 114 * f, 15, X.gold);
        B(0, 26, 0, 26 - 114 * f, 5, WHITE);
        Z(0, 26, 0, 26 - 114 * f, 18, (u * 24) | 0, 1, WHITE);
      });
      contact(0.26, 0, -8, 16);
      boltSparks(0.26, 14, -PI / 2, 4.6, 78);
    },
  },
  // Distant Thunder: horizontal ground-skimming bolts crashing inward from afar.
  distant: {
    back: () => {
      const g = so(0.04, 0.36);
      F(1 - s(0.64, 0.9), () => {
        E(0, 24, 90 * g, 10 * g, X.orange);
        for (const d of [-1, 1]) Z(d * 94, 18, 0, 20, 10, (d > 0 ? 5 : 1) + ((u * 24) | 0), g, X.gold);
      });
    },
    front: () => {
      for (const d of [-1, 1]) {
        flashPath([[d * 92, -14], [d * 48, 6], [d * 18, -10], [0, -4]], so(0.02, 0.28), s(0.4, 0.7), 9);
      }
      contact(0.26, 0, -4, 16);
      boltSparks(0.26, 14, -PI / 2, 5.2, 74);
    },
  },
  // Sleepwalker's Draw (★2): crisp upward unsheathe spark bursting from low stance.
  sleeper: {
    back: () => {
      const g = so(0.04, 0.34);
      F(1 - s(0.62, 0.88), () => {
        O(-46, 14, 24 * g, 3, X.gold);
        for (let i = 0; i < 4; i++) zTriangle(-46 + i * 16, 22, 8 * g, X.orange);
      });
    },
    front: () => {
      flashPath([[-68, 22], [-18, 4], [24, -22], [80, -48]], so(0, 0.24), s(0.38, 0.7), 11);
      contact(0.22, 0, -6, 15);
      boltSparks(0.22, 14, -0.6, 2.2, 80);
    },
  },
  // Thunder Drum (★2): halo of crackling taiko drums discharging bolts at center.
  drum: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.66, 0.92), () => {
        for (let i = 0; i < 5; i++) {
          const [x, y] = at(0, -10, -PI + i * PI / 4, 52 * g);
          D(x, y, 8, X.gold); D(x, y, 5, X.orange);
          Z(x, y, 0, -6, 8, i + ((u * 20) | 0), 1, WHITE);
        }
      });
    },
    front: () => {
      flashPath([[-76, -12], [-22, 10], [22, -16], [76, 8]], so(0.04, 0.28), s(0.42, 0.74), 10);
      contact(0.26, 0, -6, 16);
      boltSparks(0.26, 14, -PI / 2, 5.0, 76);
    },
  },
  // Swarm of Bolts (★3): rapid web of crisscrossing electric arcs.
  swarmbolt: {
    back: () => {
      F(up(0.04, 0.14, 0.56, 0.84), () => {
        for (let i = 0; i < 7; i++) {
          const an = i * TAU / 7 + u * 2;
          Z(...at(0, -6, an, 66), ...at(0, -6, an + 2.2, 66), 9, i + ((u * 24) | 0), 1, X.gold);
        }
      });
    },
    front: () => {
      for (let i = 0; i < 3; i++) {
        const y = -22 + i * 16;
        flashPath([[-84, y], [-24, y + (i % 2 ? 14 : -14)], [26, y - (i % 2 ? 12 : -12)], [84, y]], so(i * 0.04, 0.26 + i * 0.04), s(0.42, 0.74), 8);
      }
      contact(0.28, 0, -6, 16);
      boltSparks(0.28, 16, -PI / 2, 5.4, 78);
    },
  },
  // Rising Rumble (★3): twin shockwaves and ground-cracking static surge.
  rumble: {
    back: () => {
      const g = so(0.04, 0.36);
      F(1 - s(0.66, 0.92), () => {
        roll(0.12, 0, 10, 88, X.orange, X.gold);
        for (let i = 0; i < 6; i++) Z((i - 2.5) * 26, 25, (i - 2.5) * 22, -62 * g, 12, i + ((u * 22) | 0), g, X.gold);
      });
    },
    front: () => {
      flashPath([[-64, 24], [-18, -28], [22, 16], [64, -46]], so(0.02, 0.28), s(0.42, 0.74), 10);
      contact(0.26, 0, -6, 16);
      boltSparks(0.26, 16, -PI / 2, 4.4, 78);
    },
  },
  // Yellow Haori Afterimage (★4): triangle-scaled golden haori banners flashing by.
  haoriflash: {
    back: () => {
      const g = so(0.04, 0.36);
      F(1 - s(0.68, 0.94), () => {
        for (let i = 0; i < 6; i++) {
          const x = -72 + i * 28, y = -28 + (i % 2) * 32;
          zTriangle(x, y, 13 * g, i % 2 ? WHITE : X.gold);
        }
      });
    },
    front: () => {
      flashPath([[-90, -10], [-20, 14], [24, -22], [90, 4]], so(0, 0.24), s(0.42, 0.74), 12);
      contact(0.24, 0, -6, 17);
      boltSparks(0.24, 16, 0, 2.8, 84);
    },
  },
  // Sky Splitting Crouch (★4): lightning dragon descending straight down.
  skysplit: {
    back: () => {
      const g = so(0.04, 0.34);
      F(1 - s(0.68, 0.92), () => {
        R(-18 * g, -92, 36 * g, 118, X.gold, 0.65);
        for (let i = 0; i < 4; i++) Z((i - 1.5) * 20, -92, (i - 1.5) * 14, 24, 12, i + ((u * 26) | 0), g, WHITE);
      });
    },
    front: () => {
      flashPath([[0, -92], [-18, -42], [16, -10], [0, 26]], so(0, 0.26), s(0.44, 0.76), 13);
      contact(0.26, 0, 4, 18);
      boltSparks(0.26, 18, -PI / 2, 5.6, 82, 8);
    },
  },
  // Finisher ★2: Sparrow's Wake-Up Call — golden thunder ring with sharp beak flash.
  sparrow: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.68, 0.94), () => {
        O(0, -8, 52 * g, 6, X.gold);
        for (let i = 0; i < 8; i++) Z(0, -8, ...at(0, -8, i * TAU / 8, 66 * g), 9, i + ((u * 22) | 0), g, X.orange);
      });
    },
    front: () => {
      flashPath([[-92, 12], [-16, -18], [22, 6], [92, -16]], so(0, 0.24), s(0.44, 0.76), 13);
      contact(0.24, 0, -6, 18);
      boltSparks(0.24, 18, -PI / 2, 5.6, 84);
    },
  },
  // Finisher ★3: Eight Steps, One Breath — giant star of yellow lightning cuts.
  eightsteps: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.68, 0.94), () => {
        for (let i = 0; i < 8; i++) {
          const an = i * TAU / 8;
          B(...at(0, -6, an, 12), ...at(0, -6, an, 74 * g), 4, i % 2 ? WHITE : X.gold);
        }
      });
    },
    front: () => {
      flashPath(EIGHT, so(0.02, 0.32), s(0.44, 0.78), 11);
      contact(0.28, 0, -6, 18);
      boltSparks(0.28, 20, -PI / 2, 6.0, 84);
    },
  },
  // Finisher ★4: One Thing Perfected — single transcendent golden thunderbolt splitting night in two.
  perfected: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.72, 0.96), () => {
        for (let i = 0; i < 10; i++) zTriangle(-86 + i * 19, 22 - (i % 2) * 14, 12 * g, i % 2 ? X.gold : X.orange);
        roll(0.22, 0, 10, 92, X.orange, X.gold);
      });
    },
    front: () => {
      flashPath([[-96, 8], [-28, -4], [24, -10], [96, -2]], so(0, 0.2), s(0.46, 0.8), 16);
      contact(0.22, 0, -4, 20);
      boltSparks(0.22, 22, 0, 3.2, 92);
    },
  },
};
