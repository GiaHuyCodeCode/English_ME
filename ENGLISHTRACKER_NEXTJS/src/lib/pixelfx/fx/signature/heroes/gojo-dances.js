// Gojo Satoru's ordinary blows: Limitless — Blue attraction, Red repulsion, Infinity distortion, Black Flash, and Six Eyes.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, R, S as P, G, oval, petal, Z, W, F, sin, cos, PI, abs, min, max, TAU, WHITE, clamp } from "./_kit.js";
import { contact, thrown, roll, swath } from "./_blow.js";

const IN = 0.28;
const orb = (x, y, r, col, core = WHITE) => {
  G(x, y, r * 1.9, col, 0.65);
  D(x, y, r, col);
  D(x, y, r * 0.55, core);
};
const sixEye = (x, y, r) => {
  E(x, y, r * 1.8, r, WHITE);
  D(x, y, r * 0.85, X.ice);
  for (let i = 0; i < 6; i++) L(x, y, ...at(x, y, i * PI / 3, r * 0.85), X.blue);
  D(x, y, r * 0.25, X.blue);
};
const voidSparks = (t0, n, col, y = -6) =>
  thrown(t0, n, -PI / 2, 6.0, 76, (x, Y, i, g) => D(x, Y, (3.6 - 1.5 * g), i % 2 ? WHITE : col), { fall: 10, y });

export default {
  // Hollow Purple (normal): Blue and Red collide and erase a straight purple corridor.
  purple: {
    back: () => {
      const g = so(0.04, 0.4);
      F(1 - s(0.68, 0.94), () => {
        for (let i = 0; i < 3; i++) O(0, -6, (20 + i * 16) * g, 3, i % 2 ? X.purple : X.ice);
      });
    },
    front: () => {
      const d = 54 * (1 - so(0, IN));
      if (u < IN) {
        orb(-d, -6, 13, X.blue);
        orb(d, -6, 13, X.red);
      } else {
        const g = so(IN, 0.58);
        F(1 - s(0.6, 0.86), () => orb(0, -6, 22 + 24 * g, X.purple));
      }
      contact(IN, 0, -6, 19);
      voidSparks(IN, 16, X.purple);
    },
  },
  // Lapse Blue: gravity vortex pulling shards inward from all directions.
  blue: {
    back: () => {
      const g = so(0.04, 0.4);
      F(1 - s(0.68, 0.94), () => {
        for (let i = 0; i < 8; i++) {
          const an = i * TAU / 8 + u * 5, d = 72 * (1 - g * 0.72);
          B(...at(0, -6, an, d), ...at(0, -6, an, d + 12), 2.5, X.ice);
        }
      });
    },
    front: () => {
      const g = so(0, IN);
      F(1 - s(0.58, 0.86), () => {
        orb(0, -6, 18 * g + 4, X.blue);
        O(0, -6, 36 * (1 - g * 0.6), 3, X.ice);
      });
      contact(IN, 0, -6, 16);
      voidSparks(IN, 12, X.ice);
    },
  },
  // Infinity: geometric barrier ripples halting everything around the boss.
  infinity: {
    back: () => {
      const g = so(0.04, 0.36);
      F(1 - s(0.66, 0.92), () => {
        for (let i = 0; i < 3; i++) O(0, -6, (18 + i * 15) * g, 2.5, X.ice);
      });
    },
    front: () => {
      const f = so(0, IN);
      F(1 - s(0.56, 0.82), () => {
        for (let i = 0; i < 6; i++) {
          const an = i * TAU / 6 + u * 2;
          L(...at(0, -6, an, 16 * f), ...at(0, -6, an + TAU / 6, 48 * f), WHITE);
        }
        orb(0, -6, 10 * f, X.ice);
      });
      contact(IN, 0, -6, 15);
    },
  },
  // Reversal Red: snapping scarlet orb blasting everything outward.
  red: {
    back: () => {
      const g = so(0.06, 0.42);
      F(1 - s(0.68, 0.94), () => {
        for (let i = 0; i < 10; i++) {
          const an = i * TAU / 10;
          B(...at(0, -6, an, 14), ...at(0, -6, an, 74 * g), 4, i % 2 ? X.red : X.pink);
        }
      });
    },
    front: () => {
      const g = so(0, 0.34);
      F(1 - s(0.58, 0.86), () => {
        orb(0, -6, 14 + 18 * g, X.red);
        O(0, -6, 18 + 44 * g, 4, X.pink);
      });
      contact(IN, 0, -6, 18);
      voidSparks(IN, 14, X.red);
    },
  },
  // Black Flash: pitch-black and crimson lightning crackling on impact.
  blackflash: {
    back: () => {
      const g = so(0.04, 0.34);
      F(1 - s(0.62, 0.88), () => {
        D(0, -6, 46 * g, X.black, 0.75);
      });
    },
    front: () => {
      F(1 - s(0.54, 0.8), () => {
        for (let i = 0; i < 8; i++) {
          const an = i * TAU / 8 + 0.2;
          Z(0, -6, ...at(0, -6, an, 66 * so(0, 0.32)), 11, i + ((u * 22) | 0), 1, i % 2 ? X.black : X.red);
        }
      });
      contact(0.22, 0, -6, 20);
      voidSparks(0.22, 16, X.red);
    },
  },
  // Six Eyes: giant crystalline blue eye opens behind a precision strike.
  sixeyes: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.68, 0.94), () => { sixEye(0, -18, 22 * g); });
    },
    front: () => {
      swath((k) => [-82 + 164 * k, -6], 11, s(0.4, 0.72), so(0, 0.26), X.blue, WHITE, X.ice, 16);
      contact(0.26, 0, -6, 17);
      voidSparks(0.26, 12, X.ice);
    },
  },
  // Limitless Sidestep (★2): instant spatial warp leaving cyan rings behind.
  sidestep: {
    back: () => {
      for (let i = 0; i < 3; i++) {
        F(up(i * 0.05, 0.1 + i * 0.05, 0.52, 0.8), () => O(-40 + i * 40, -6, 18, 3, X.ice));
      }
    },
    front: () => {
      swath((k) => [-86 + 172 * k, 12 - 28 * k], 11, s(0.42, 0.74), so(0, 0.24), X.ice, WHITE, X.blue, 14);
      contact(0.24, 0, -6, 16);
    },
  },
  // Blindfold Lifted (★2): black blindfold parts revealing twin glowing Six Eyes.
  blindfold: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.68, 0.94), () => {
        R(-76 * g, -32, 152 * g, 14, X.black);
        sixEye(-24, -10, 11 * g); sixEye(24, -10, 11 * g);
      });
    },
    front: () => {
      orb(0, -6, 18 * so(0, 0.32), X.purple);
      contact(0.26, 0, -6, 18);
      voidSparks(0.26, 14, X.purple);
    },
  },
  // Blue Fist Pull (★3): sucking blue shock rings closing tightly into a point.
  bluepull: {
    back: () => {
      const g = so(0, 0.38);
      F(1 - s(0.66, 0.92), () => O(0, -6, 68 * (1 - g * 0.65), 6, X.blue));
    },
    front: () => {
      orb(-68 * (1 - so(0, IN)), -6, 14, X.blue);
      contact(IN, 0, -6, 18);
      voidSparks(IN, 14, X.ice);
    },
  },
  // Red From Two Fingers (★3): piercing crimson ray snapping straight forward.
  redsnap: {
    back: () => {
      const g = so(0.04, 0.34);
      F(1 - s(0.64, 0.9), () => D(0, -6, 40 * g, X.red, 0.55));
    },
    front: () => {
      const f = si(0, 0.24);
      F(1 - s(0.56, 0.82), () => {
        B(-92, -6, -92 + 190 * f, -6, 16, X.red);
        B(-92, -6, -92 + 190 * f, -6, 6, WHITE);
      });
      contact(0.24, 4, -6, 19);
      voidSparks(0.24, 16, X.pink);
    },
  },
  // Infinite Distance (★4): cosmic starfield ring arresting the target.
  distance: {
    back: () => {
      const g = so(0.04, 0.4);
      F(1 - s(0.7, 0.94), () => {
        D(0, -6, 52 * g, X.black, 0.85);
        for (let i = 0; i < 16; i++) D(...at(0, -6, h(i) * TAU + u, 44 * g * h(i + 5)), 1.8, WHITE);
      });
    },
    front: () => {
      O(0, -6, 44 * so(0, 0.34), 4, X.ice);
      orb(0, -6, 14 * so(0, 0.3), X.blue);
      contact(0.26, 0, -6, 17);
    },
  },
  // Falling Blossom Emotion (★4): pale cyan petals shattering curses on contact.
  blossom: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.68, 0.94), () => {
        for (let i = 0; i < 8; i++) petal(0, -6, i * TAU / 8 + u * 2, 56 * g, 9, i % 2 ? X.ice : WHITE, X.blue);
      });
    },
    front: () => {
      O(0, -6, 38 * so(0, 0.3), 4, WHITE);
      contact(0.26, 0, -6, 18);
      voidSparks(0.26, 16, X.ice);
    },
  },
  // Finisher ★2: Nah, I'd Win — confident double void ring crushing inward.
  nahwin: {
    back: () => {
      const g = so(0.04, 0.4);
      F(1 - s(0.7, 0.94), () => {
        D(0, -10, 50 * g, X.blue, 0.65);
        O(0, -10, 58 * g, 6, X.ice);
      });
    },
    front: () => {
      orb(0, -6, 26 * so(0, 0.3), X.purple);
      contact(0.26, 0, -6, 20);
      voidSparks(0.26, 18, X.purple);
    },
  },
  // Finisher ★3: The Honoured One — floating dual Blue & Red convergence.
  honoured: {
    back: () => {
      const g = so(0.04, 0.4);
      F(1 - s(0.72, 0.96), () => {
        orb(-42 * g, -34, 16 * g, X.blue);
        orb(42 * g, -34, 16 * g, X.red);
      });
    },
    front: () => {
      const g = so(0, 0.32);
      F(1 - s(0.62, 0.88), () => orb(0, -6, 30 * g, X.purple));
      contact(0.28, 0, -6, 21);
      voidSparks(0.28, 20, X.purple);
    },
  },
  // Finisher ★4: Throughout Heaven and Earth — colossal purple annihilation beam.
  heaven: {
    back: () => {
      const g = so(0.04, 0.42);
      F(1 - s(0.74, 0.96), () => {
        D(0, -14, 58 * g, X.black, 0.85);
        for (let i = 0; i < 6; i++) petal(0, -14, i * PI / 3 + u, 62 * g, 10, X.ice, WHITE);
      });
    },
    front: () => {
      const f = si(0, 0.28);
      F(1 - s(0.62, 0.9), () => {
        B(-98, -6, -98 + 200 * f, -6, 28, X.purple);
        B(-98, -6, -98 + 200 * f, -6, 12, WHITE);
      });
      contact(0.28, 0, -6, 22);
      voidSparks(0.28, 22, X.purple);
    },
  },
};
