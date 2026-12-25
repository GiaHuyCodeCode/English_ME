// Son Goku's ordinary blows: Kamehameha beams, Instant Transmission flashes, Kaioken crimson surges, Dragon Fist, and Ultra Instinct silver aura.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, R, S as P, G, oval, star, flame, W, F, sin, cos, PI, abs, min, max, TAU, WHITE, clamp } from "./_kit.js";
import { contact, thrown, roll, swath } from "./_blow.js";

const IN = 0.28;
const kiSparks = (t0, n, col = X.ice, y = -6) =>
  thrown(t0, n, -PI / 2, 5.8, 82, (x, Y, i, g) => D(x, Y, (3.8 - 1.6 * g), i % 2 ? WHITE : col), { fall: 16, y });
const beam = (x0, x1, y, w, outer = X.blue, inner = X.ice) => {
  if (x1 <= x0 + 2) return;
  B(x0, y, x1, y, w + 8, outer, 0.75);
  B(x0, y, x1, y, w, inner);
  B(x0, y, x1, y, max(2, w * 0.45), WHITE);
};

export default {
  // Kamehameha: roaring blue-white ki wave sweeping across the arena.
  kame: {
    back: () => {
      const g = so(0.04, 0.36);
      F(1 - s(0.66, 0.92), () => {
        for (let i = 0; i < 4; i++) O(-58 + i * 38, -6, 18 * g, 3, X.ice);
      });
    },
    front: () => {
      const f = si(0, IN);
      F(1 - s(0.58, 0.86), () => { beam(-96, -96 + 196 * f, -6, 22, X.blue, X.ice); });
      contact(IN, 4, -6, 19);
      kiSparks(IN, 16, X.ice);
    },
  },
  // Instant Transmission: silver-cyan teleport shock rings and chop.
  transmit: {
    back: () => {
      for (let i = 0; i < 3; i++) F(up(i * 0.05, 0.1 + i * 0.05, 0.56, 0.84), () => O(-48 + i * 48, -6, 20, 3, X.ice));
    },
    front: () => {
      swath((k) => [-82 + 164 * k, 18 - 44 * k], 12, s(0.42, 0.74), so(0, 0.24), X.ice, WHITE, X.blue, 14);
      contact(0.24, 0, -6, 17);
      kiSparks(0.24, 14, X.ice);
    },
  },
  // Kaioken Attack: blazing crimson aura burst and meteor fist.
  kaioken: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.66, 0.92), () => {
        for (let i = 0; i < 6; i++) flame(-52 + i * 21, 24, (38 + 14 * (i % 2)) * g, 0.2);
      });
    },
    front: () => {
      const f = si(0, IN);
      F(1 - s(0.56, 0.84), () => beam(-92, -92 + 108 * f, -6, 14, X.wine, X.red));
      contact(IN, 6, -6, 18);
      kiSparks(IN, 16, X.red);
    },
  },
  // Dragon Fist: coiled golden Shenron aura ascending behind a punch.
  dragon: {
    back: () => {
      const g = so(0.04, 0.42);
      F(1 - s(0.68, 0.94), () => {
        O(0, -14, 48 * g, 9, X.gold);
        for (let i = 0; i < 6; i++) star(...at(0, -14, i * TAU / 6 + u * 2, 46 * g), 7, i, X.orange, 4);
      });
    },
    front: () => {
      swath((k) => [cos(k * 9 + u * 8) * (38 - 18 * k), 24 - 84 * k], 15, s(0.42, 0.76), so(0, 0.34), X.gold, WHITE, X.orange, 18);
      contact(0.28, 0, -10, 19);
      kiSparks(0.28, 16, X.gold);
    },
  },
  // Ultra Instinct Rush: serene silver-white afterimage streaks.
  ui: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.68, 0.94), () => {
        for (let i = 0; i < 3; i++) O(0, -6, (22 + i * 16) * g, 3, i % 2 ? WHITE : X.ice);
      });
    },
    front: () => {
      for (let i = 0; i < 5; i++) {
        const y = -26 + i * 12;
        swath((k) => [-84 + 168 * k, y], 8, s(0.4 + i * 0.03, 0.7 + i * 0.03), so(i * 0.03, 0.22 + i * 0.03), WHITE, X.ice, X.blue, 12);
      }
      contact(0.26, 0, -6, 18);
      kiSparks(0.26, 16, WHITE);
    },
  },
  // Meteor Smash: golden downward comet kick into the ground.
  meteor: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.66, 0.92), () => {
        E(0, 24, 88 * g, 12 * g, X.orange);
        roll(IN, 0, 10, 86, X.gold, WHITE);
      });
    },
    front: () => {
      const f = si(0, IN);
      F(1 - s(0.58, 0.84), () => {
        B(-60, -86, -60 + 62 * f, -86 + 90 * f, 16, X.gold);
        B(-60, -86, -60 + 62 * f, -86 + 90 * f, 6, WHITE);
      });
      contact(IN, 2, 4, 19);
      kiSparks(IN, 16, X.gold, 4);
    },
  },
  // Flying Nimbus Pass (★2): golden cloud trail shooting diagonally.
  nimbus: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.66, 0.92), () => {
        for (let i = 0; i < 6; i++) D(-68 + i * 26, 14 - (i % 2) * 8, 12 * g, X.gold);
      });
    },
    front: () => {
      swath((k) => [-82 + 164 * k, 12 - 34 * sin(k * PI)], 14, s(0.42, 0.74), so(0, 0.28), X.gold, WHITE, X.orange, 16);
      contact(0.26, 0, -6, 17);
      kiSparks(0.26, 14, X.gold);
    },
  },
  // Solar Flare Twist (★2): blinding radiant sunburst.
  solarflare: {
    back: () => {
      const g = so(0.04, 0.36);
      F(1 - s(0.64, 0.9), () => {
        for (let i = 0; i < 12; i++) B(0, -10, ...at(0, -10, i * TAU / 12, 82 * g), 4, i % 2 ? WHITE : X.gold);
      });
    },
    front: () => {
      D(0, -10, 28 * so(0, 0.24), WHITE);
      contact(0.22, 0, -10, 20);
      kiSparks(0.22, 16, X.gold);
    },
  },
  // Turtle School Staff (★3): extending crimson Power Pole strike.
  powerpole: {
    back: () => {
      const g = so(0.04, 0.36);
      F(1 - s(0.66, 0.92), () => O(0, -6, 42 * g, 4, X.red));
    },
    front: () => {
      const f = si(0, IN);
      F(1 - s(0.56, 0.82), () => {
        B(-96, -6, -96 + 190 * f, -6, 10, X.red);
        B(-96, -6, -96 + 190 * f, -6, 3.5, WHITE);
      });
      contact(IN, 4, -6, 18);
      kiSparks(IN, 14, X.red);
    },
  },
  // Spirit Wave Lift (★3): rising cyan genki sphere energy pillar.
  spiritlift: {
    back: () => {
      const g = so(0.04, 0.4);
      F(1 - s(0.68, 0.94), () => {
        R(-32 * g, -90, 64 * g, 116, X.ice, 0.55);
      });
    },
    front: () => {
      swath((k) => [-52 + 104 * k, 24 - 84 * k], 15, s(0.42, 0.76), so(0, 0.28), X.ice, WHITE, X.blue, 16);
      contact(0.26, 0, -10, 18);
      kiSparks(0.26, 16, X.ice);
    },
  },
  // Silver Hair Dodge (★4): shimmering silver aura crescent cutting cleanly.
  silverhair: {
    back: () => {
      const g = so(0.04, 0.4);
      F(1 - s(0.7, 0.94), () => {
        for (let i = 0; i < 4; i++) O(0, -8, (20 + i * 14) * g, 3, i % 2 ? WHITE : X.ice);
      });
    },
    front: () => {
      swath((k) => [-90 + 180 * k, -10 + 16 * sin(k * PI)], 14, s(0.44, 0.78), so(0, 0.26), WHITE, X.ice, X.blue, 16);
      contact(0.26, 0, -8, 19);
      kiSparks(0.26, 18, WHITE);
    },
  },
  // Angry Kid's Comet (★4): blazing golden Super Saiyan dive.
  comet: {
    back: () => {
      const g = so(0.04, 0.38);
      F(1 - s(0.68, 0.94), () => {
        for (let i = 0; i < 7; i++) flame(-58 + i * 19, 25, 42 * g, 0.15);
      });
    },
    front: () => {
      const f = si(0, IN);
      F(1 - s(0.58, 0.86), () => {
        B(0, -96, 0, -96 + 122 * f, 20, X.gold);
        B(0, -96, 0, -96 + 122 * f, 8, WHITE);
      });
      contact(IN, 0, 6, 20);
      kiSparks(IN, 18, X.gold, 6);
    },
  },
  // Finisher ★2: Over Nine Thousand — exploding golden aura pillar.
  ninek: {
    back: () => {
      const g = so(0.04, 0.4);
      F(1 - s(0.7, 0.94), () => {
        R(-36 * g, -92, 72 * g, 118, X.gold, 0.65);
        for (let i = 0; i < 6; i++) flame(-52 + i * 21, 25, 48 * g, 0.1);
      });
    },
    front: () => {
      O(0, -6, 56 * so(0, 0.3), 7, X.gold);
      contact(0.26, 0, -6, 21);
      kiSparks(0.26, 20, X.gold);
    },
  },
  // Finisher ★3: Ten Times Kaioken — crimson Kamehameha super beam.
  kaioken10: {
    back: () => {
      const g = so(0.04, 0.4);
      F(1 - s(0.7, 0.94), () => {
        for (let i = 0; i < 8; i++) flame(-64 + i * 18, 25, 46 * g, 0.15);
      });
    },
    front: () => {
      const f = si(0, 0.26);
      F(1 - s(0.6, 0.88), () => beam(-98, -98 + 200 * f, -6, 26, X.wine, X.red));
      contact(0.26, 4, -6, 21);
      kiSparks(0.26, 20, X.red);
    },
  },
  // Finisher ★4: Ultra Instinct Sign — cosmic white-blue horizon beam.
  hungry: {
    back: () => {
      const g = so(0.04, 0.42);
      F(1 - s(0.74, 0.96), () => {
        D(0, -14, 58 * g, X.blue, 0.6);
        O(0, -14, 66 * g, 6, WHITE);
      });
    },
    front: () => {
      const f = si(0, 0.28);
      F(1 - s(0.62, 0.9), () => beam(-98, -98 + 200 * f, -6, 28, X.blue, X.ice));
      contact(0.28, 4, -6, 22);
      kiSparks(0.28, 22, WHITE);
    },
  },
};
