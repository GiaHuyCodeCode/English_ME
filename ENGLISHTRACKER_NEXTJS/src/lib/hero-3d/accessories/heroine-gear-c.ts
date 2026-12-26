// Weapons, ★4 headgear and ★4 back effects for the group 3 heroines.
// The wand grows along +Y; blades and hand pieces hang along -Y.
import * as THREE from 'three';
import { DARK, zigzag, type Pt } from './signature-gear';
import { ball, box, chain, cone, flatMat, gem, grip, petal, shaft, slab, star, toonMat, torus, type BackMaker, type HeadMaker, type Mats, type WeaponMaker } from './heroine-kit';

/** A long sword: straight sides down to a point, with a bright fuller. */
const longSword = (g: THREE.Group, m: Mats, len: number, w: number, body: THREE.Material, line: THREE.Material) => {
  const h = w / 2;
  g.add(slab([[-h, -0.14], [h, -0.14], [h * 0.9, -len + 0.26], [0, -len], [-h * 0.9, -len + 0.26]], 0.04, body), box(w * 0.22, len - 0.46, 0.05, line, 0, -len / 2));
};
/** A rectangular card with a jewel-toned face. */
const card = (g: THREE.Group, a: THREE.Material, face: string, x: number, y: number, z: number, t: number) => {
  g.add(box(0.26, 0.42, 0.035, a, x, y, z, t), box(0.19, 0.34, 0.04, flatMat(face), x, y, z + 0.005, t), box(0.07, 0.07, 0.05, a, x, y, z + 0.01, t + Math.PI / 4));
};

export const WEAPONS_HC = {
  // card_captor: a little key, a beaked wand, a star wand, then the wand of clear dreams.
  'little-key': (g, m) => {
    shaft(g, m, 0.62, 0.045);
    g.add(torus(0.12, 0.035, toonMat('#fde047'), 0, 0.76), gem(0.055, flatMat('#f472b6'), 0, 0.76), box(0.13, 0.04, 0.05, m.guard, 0.07, 0.5), box(0.09, 0.04, 0.05, m.guard, 0.05, 0.41));
  },
  'finch-wand': (g, m) => {
    shaft(g, m, 0.82, 0.055);
    g.add(ball(0.14, flatMat('#f472b6'), 0, 0.98), cone(0.07, 0.2, toonMat('#fde047'), 0.19, 0.98, 0, -Math.PI / 2), ball(0.028, flatMat(DARK), 0.05, 1.03, 0.13));
    for (const s of [-1, 1]) g.add(petal(0.26, 0.1, flatMat('#f8fafc'), s * 0.08, 0.92, -0.02, Math.PI / 2 - s * 1.2));
  },
  'wish-star-wand': (g, m) => {
    shaft(g, m, 0.86, 0.06);
    g.add(torus(0.23, 0.03, toonMat('#fde047'), 0, 1.14), star(0.19, flatMat('#fd554b'), 0, 1.14, 0.02, 5, 0.45), gem(0.06, m.core, 0, 1.14, 0.08));
    for (const s of [-1, 1]) g.add(zigzag([[s * 0.04, 0.84], [s * 0.2, 0.66], [s * 0.14, 0.48]], 0.05, flatMat('#f472b6')));
  },
  'clear-dream-wand': (g, m) => {
    shaft(g, m, 0.86, 0.065);
    for (const s of [-1, 1]) for (const [len, t] of [[0.46, 0.75], [0.4, 1.2], [0.3, 1.65]] as const) g.add(petal(len, 0.13, flatMat('#f8fafc'), s * 0.08, 1.1, -0.03, Math.PI / 2 - s * t));
    g.add(torus(0.22, 0.04, toonMat('#fde047'), 0, 1.14), gem(0.16, flatMat('#f9a8d4'), 0, 1.14, 0.02, 1.35), gem(0.06, m.core, 0, 1.14, 0.14), star(0.1, flatMat('#fde047'), 0, 1.46, 0, 5, 0.45));
  },
  // crimson_magus: a jewel pointer, the ceremonial dagger, a ruby rapier, then the many-coloured jewel sword.
  'ruby-pointer': (g, m) => {
    grip(g, m, 0.08);
    g.add(box(0.05, 0.42, 0.05, toonMat('#450a0a'), 0, -0.3), gem(0.09, flatMat('#ef4444'), 0, -0.58, 0, 1.6));
  },
  'rite-dagger': (g, m) => {
    grip(g, m, 0.18);
    g.add(slab([[-0.08, -0.14], [0.08, -0.14], [0.11, -0.54], [0, -0.82], [-0.11, -0.54]], 0.035, toonMat('#e2e8f0')), box(0.022, 0.5, 0.045, flatMat('#dc2626'), 0, -0.42), gem(0.065, flatMat('#ef4444'), 0, -0.11, 0.07));
  },
  'ruby-rapier': (g, m) => {
    grip(g, m, 0.14);
    g.add(torus(0.13, 0.025, toonMat('#fde047'), 0, -0.1, 0, Math.PI, Math.PI));
    longSword(g, m, 1.22, 0.085, toonMat('#fca5a5'), flatMat('#dc2626'));
    g.add(gem(0.085, flatMat('#ef4444'), 0, -0.14, 0.07));
  },
  'spectrum-sword': (g, m) => {
    grip(g, m, 0.2);
    g.add(box(0.26, 0.09, 0.12, toonMat('#fde047'), 0, -0.18));
    const hues = ['#f87171', '#fbbf24', '#4ade80', '#38bdf8', '#c084fc'];
    hues.forEach((c, i) => g.add(gem(0.1 - i * 0.004, flatMat(c), i % 2 ? 0.02 : -0.02, -0.34 - i * 0.21, 0, 1.55)));
    g.add(box(0.025, 0.95, 0.04, m.core, 0, -0.76, 0.07), cone(0.055, 0.24, m.core, 0, -1.38, 0, Math.PI));
  },
  // king_of_knights: a blade veiled in wind, the knight's sword, the gilded sword, then the sword of starlight.
  'veiled-sword': (g, m) => {
    grip(g, m, 0.22);
    longSword(g, m, 1.18, 0.11, toonMat('#bae6fd'), flatMat('#e0f2fe'));
    for (const y of [-0.34, -0.64, -0.94]) g.add(zigzag([[-0.14, y], [0.14, y - 0.1], [-0.02, y - 0.17]], 0.028, flatMat('#f0f9ff'), 0.05));
  },
  'oath-sword': (g, m) => {
    grip(g, m, 0.32);
    longSword(g, m, 1.28, 0.14, toonMat('#e2e8f0'), toonMat('#94a3b8'));
    g.add(gem(0.07, flatMat('#2563eb'), 0, -0.11, 0.07));
  },
  'gilded-sword': (g, m) => {
    grip(g, m, 0.3);
    for (const s of [-1, 1]) g.add(slab([[s * 0.1, -0.08], [s * 0.26, -0.02], [s * 0.22, -0.2], [s * 0.08, -0.16]], 0.06, toonMat('#eab308')));
    longSword(g, m, 1.28, 0.15, toonMat('#fde68a'), flatMat('#1d4ed8'));
    g.add(gem(0.08, flatMat('#2563eb'), 0, -0.11, 0.08));
  },
  'starlight-sword': (g, m) => {
    grip(g, m, 0.34);
    for (const s of [-1, 1]) g.add(petal(0.3, 0.12, toonMat('#1d4ed8'), s * 0.08, -0.12, 0, -Math.PI / 2 + s * 1.35));
    longSword(g, m, 1.34, 0.18, toonMat('#fef9c3'), flatMat('#ffffff'));
    for (const y of [-0.42, -0.66, -0.9, -1.14]) g.add(box(0.09, 0.025, 0.055, flatMat('#2563eb'), 0, y, 0, Math.PI / 4), box(0.025, 0.09, 0.055, flatMat('#2563eb'), 0, y, 0, Math.PI / 4));
    g.add(star(0.14, flatMat('#facc15'), 0, -0.13, 0.08, 8, 0.45), gem(0.05, m.core, 0, -0.13, 0.13));
  },
  // titania_knight: a travel sabre, a flame-waved sword, a winged sword, then the empress blade.
  'travel-sabre': (g, m) => {
    grip(g, m, 0.2);
    longSword(g, m, 1.14, 0.12, toonMat('#cbd5e1'), m.core);
  },
  'flame-wave-sword': (g, m) => {
    grip(g, m, 0.24);
    const pts: Pt[] = [[0.07, -0.14], [0.13, -0.38], [0.04, -0.56], [0.13, -0.76], [0.04, -0.94], [0.1, -1.12], [0, -1.36], [-0.1, -1.04], [-0.05, -0.86], [-0.13, -0.66], [-0.05, -0.46], [-0.11, -0.14]];
    g.add(slab(pts, 0.04, toonMat('#ef4444')), zigzag([[0, -0.2], [0.02, -1.14]], 0.03, flatMat('#fde047'), 0.035));
    for (const s of [-1, 1]) g.add(petal(0.22, 0.1, flatMat('#f97316'), s * 0.08, -0.12, 0, -Math.PI / 2 + s * 1.5));
  },
  'winged-sword': (g, m) => {
    grip(g, m, 0.2);
    for (const s of [-1, 1]) for (const [len, t] of [[0.36, 1.9], [0.3, 1.45], [0.22, 1.0]] as const) g.add(petal(len, 0.1, flatMat('#f8fafc'), s * 0.05, -0.14, -0.02, -Math.PI / 2 + s * t));
    longSword(g, m, 1.38, 0.13, toonMat('#e2e8f0'), flatMat('#f61ac8'));
    g.add(gem(0.07, flatMat('#facc15'), 0, -0.14, 0.07));
  },
  'empress-sword': (g, m) => {
    grip(g, m, 0.26);
    for (const s of [-1, 1]) g.add(slab([[s * 0.08, -0.16], [s * 0.3, -0.06], [s * 0.24, -0.3], [s * 0.34, -0.5], [s * 0.08, -0.34]], 0.05, toonMat('#facc15')));
    g.add(slab([[-0.09, -0.16], [0.09, -0.16], [0.08, -0.9], [0.17, -1.04], [0.09, -1.22], [0, -1.56], [-0.09, -1.22], [-0.17, -1.04], [-0.08, -0.9]], 0.04, toonMat('#f8fafc')), box(0.04, 1.14, 0.05, flatMat('#ef4444'), 0, -0.76));
    g.add(gem(0.09, flatMat('#ef4444'), 0, -0.18, 0.07));
  },
  // railgun_ace: an arcade coin, the charged coin, a sword of iron sand, then the coin between two rails.
  'arcade-coin': (g, m) => {
    g.add(ball(0.11, toonMat('#facc15'), 0, -0.14), torus(0.12, 0.022, m.guard, 0, -0.14, 0.06), box(0.03, 0.11, 0.05, toonMat('#a16207'), 0, -0.14, 0.09));
  },
  'charged-coin': (g, m) => {
    g.add(ball(0.13, toonMat('#fde047'), 0, -0.2), torus(0.15, 0.025, m.guard, 0, -0.2, 0.06), star(0.09, flatMat('#1d4ed8'), 0, -0.2, 0.13, 4, 0.35));
    for (let i = 0; i < 4; i++) {
      const t = Math.PI / 4 + (i * Math.PI) / 2;
      const at = (r: number, d: number): Pt => [Math.cos(t + d) * r, -0.2 + Math.sin(t + d) * r];
      g.add(zigzag([at(0.17, 0), at(0.27, 0.25), at(0.36, -0.1)], 0.03, flatMat('#38bdf8')));
    }
  },
  'iron-sand-sword': (g, m) => {
    grip(g, m, 0.14);
    const sand = toonMat('#1f2937');
    g.add(slab([[-0.05, -0.12], [0.07, -0.12], [0.11, -0.36], [0.05, -0.42], [0.12, -0.66], [0.05, -0.72], [0.11, -0.96], [0, -1.34], [-0.09, -0.92], [-0.04, -0.84], [-0.11, -0.62], [-0.05, -0.54], [-0.09, -0.3]], 0.04, sand));
    g.add(zigzag([[0, -0.18], [0.04, -0.48], [-0.03, -0.72], [0.01, -1.14]], 0.028, flatMat('#38bdf8'), 0.035));
    for (const [x, y] of [[0.22, -0.52], [-0.2, -0.86], [0.18, -1.1]] as const) g.add(gem(0.045, sand, x, y));
  },
  'rail-coin': (g, m) => {
    grip(g, m, 0.1);
    const rail = toonMat('#1e3a8a');
    for (const s of [-1, 1]) g.add(box(0.07, 0.72, 0.09, rail, s * 0.15, -0.48), box(0.02, 0.68, 0.1, flatMat('#38bdf8'), s * 0.1, -0.48), cone(0.045, 0.16, m.core, s * 0.15, -0.91, 0, Math.PI));
    g.add(box(0.37, 0.08, 0.11, rail, 0, -0.13), ball(0.11, flatMat('#fde047'), 0, -0.98), torus(0.15, 0.024, m.core, 0, -0.98));
    g.add(zigzag([[-0.1, -0.34], [0.09, -0.46], [-0.09, -0.6], [0.1, -0.74]], 0.028, flatMat('#e0f2fe'), 0.06), star(0.2, flatMat('#feeba3'), 0, -0.98, -0.06, 8, 0.4));
  },
} satisfies Record<string, WeaponMaker>;

export const HEADS_HC = {
  /** A soft bonnet band with a great bow and two little white wings. */
  wingedBonnet: (g, a) => {
    g.add(box(0.92, 0.09, 0.84, toonMat('#f472b6'), 0, 0.32));
    for (const t of [0.35, Math.PI - 0.35]) g.add(petal(0.36, 0.22, flatMat('#fd554b'), 0, 0.52, 0.4, t));
    g.add(gem(0.08, a, 0, 0.52, 0.45), torus(0.1, 0.02, toonMat('#fde047'), 0, 0.52, 0.42));
    for (const s of [-1, 1]) for (const [len, t] of [[0.42, 0.75], [0.36, 0.35], [0.28, -0.05]] as const) g.add(petal(len, 0.13, flatMat('#f8fafc'), s * 0.48, 0.24, 0.12, Math.PI / 2 - s * (Math.PI / 2 - t)));
  },
  /** Two black ribbons tied high, a ruby drop on the brow. */
  rubyRibbons: (g, a) => {
    g.add(box(0.9, 0.055, 0.82, toonMat('#fde047'), 0, 0.3), gem(0.09, flatMat('#ef4444'), 0, 0.4, 0.45, 1.5), ball(0.03, a, -0.03, 0.44, 0.52));
    for (const s of [-1, 1]) {
      for (const t of [0.7, Math.PI - 0.1]) g.add(petal(0.34, 0.2, flatMat('#1c1917'), s * 0.42, 0.46, 0.2, s > 0 ? t : Math.PI - t));
      g.add(gem(0.07, flatMat('#dc2626'), s * 0.42, 0.46, 0.25), zigzag([[s * 0.48, 0.38], [s * 0.66, 0.14], [s * 0.6, -0.1]], 0.07, flatMat('#dc2626'), 0));
    }
  },
  /** A slim gold band with a crowned lion's sun and a blue braid tie. */
  lionCirclet: (g, a) => {
    const gold = toonMat('#facc15');
    g.add(box(0.9, 0.06, 0.82, gold, 0, 0.3), star(0.16, gold, 0, 0.45, 0.42, 9, 0.7), ball(0.075, toonMat('#eab308'), 0, 0.45, 0.45));
    for (const x of [-0.035, 0.035]) g.add(ball(0.018, flatMat(DARK), x, 0.47, 0.53));
    for (const [x, h] of [[-0.12, 0.14], [0, 0.22], [0.12, 0.14]] as const) g.add(cone(0.045, h, a, x, 0.62 + h / 2 - 0.04, 0.38));
    for (const s of [-1, 1]) g.add(petal(0.42, 0.16, flatMat('#1d4ed8'), s * 0.44, 0.3, 0.14, Math.PI / 2 - s * 1.15), gem(0.055, a, s * 0.32, 0.32, 0.43));
  },
  /** Silver blade-feathers sweeping back from a red gem at each temple. */
  empressPlumes: (g, a) => {
    g.add(box(0.9, 0.06, 0.82, toonMat('#facc15'), 0, 0.3), gem(0.08, flatMat('#ef4444'), 0, 0.4, 0.45, 1.6));
    for (const s of [-1, 1]) {
      for (const [len, t, c] of [[0.74, 0.85, '#f8fafc'], [0.62, 0.45, '#e2e8f0'], [0.46, 0.05, '#cbd5e1']] as const) g.add(petal(len, 0.14, flatMat(c), s * 0.45, 0.24, 0.14, Math.PI / 2 - s * (Math.PI / 2 - t)));
      g.add(gem(0.09, a, s * 0.45, 0.28, 0.22), torus(0.1, 0.02, toonMat('#facc15'), s * 0.45, 0.28, 0.24));
    }
  },
  /** A coin-shaped flower clip and two sparking feelers. */
  sparkClip: (g, a) => {
    g.add(box(0.9, 0.06, 0.82, toonMat('#f8fafc'), 0, 0.3));
    for (let i = 0; i < 5; i++) g.add(petal(0.2, 0.15, flatMat('#38bdf8'), -0.3, 0.48, 0.42, Math.PI / 2 + (i * Math.PI * 2) / 5));
    g.add(ball(0.07, toonMat('#facc15'), -0.3, 0.48, 0.44));
    for (const [x, y, k] of [[0.18, 0.34, 1], [0.38, 0.34, 0.7]] as const) g.add(zigzag([[x, y], [x + 0.14 * k, y + 0.24 * k], [x + 0.02, y + 0.3 * k], [x + 0.2 * k, y + 0.6 * k]], 0.055, a, 0.34));
  },
} satisfies Record<string, HeadMaker>;

export const BACKS_HC = {
  /** A circle of dream cards about a turning star seal. */
  'dream-cards': (g, a, b) => {
    g.add(torus(0.6, 0.022, a, 0, 0.38, -0.4), star(0.56, a, 0, 0.38, -0.44, 8, 0.2), torus(0.42, 0.014, b, 0, 0.38, -0.38));
    ['#f472b6', '#38bdf8', '#fde047', '#4ade80', '#c084fc', '#fd554b', '#22d3ee'].forEach((c, i) => {
      const t = -0.25 + (i * (Math.PI + 0.5)) / 6;
      card(g, b, c, Math.cos(t) * 1.06, 0.36 + Math.sin(t) * 0.96, -0.34, t - Math.PI / 2);
    });
  },
  /** A five-element circle, a cut jewel at each point. */
  'five-jewels': (g, a, b) => {
    const at = (i: number, r: number): Pt => [Math.cos(Math.PI / 2 + (i * Math.PI * 2) / 5) * r, 0.38 + Math.sin(Math.PI / 2 + (i * Math.PI * 2) / 5) * r];
    g.add(torus(0.94, 0.028, a, 0, 0.38, -0.38), torus(1.06, 0.012, b, 0, 0.38, -0.38));
    ['#ef4444', '#38bdf8', '#4ade80', '#fde047', '#a16207'].forEach((c, i) => {
      g.add(zigzag([at(i, 0.94), at(i + 2, 0.94)], 0.022, a, -0.4));
      const [x, y] = at(i, 1.02);
      g.add(gem(0.16, flatMat(c), x, y, -0.3, 1.35), torus(0.2, 0.018, b, x, y, -0.32));
    });
  },
  /** A sheath of light standing open behind, motes drifting from it. */
  'hallowed-sheath': (g, a, b) => {
    const gold = toonMat('#facc15');
    g.add(slab([[-0.2, 1.3], [0.2, 1.3], [0.24, 1.14], [0.14, -0.1], [0, -0.3], [-0.14, -0.1], [-0.24, 1.14]], 0.04, toonMat('#1d4ed8'), -0.46), box(0.5, 0.08, 0.05, gold, 0, 1.2, -0.43), box(0.04, 1.3, 0.05, gold, 0, 0.5, -0.43));
    for (const s of [-1, 1]) for (const [len, t] of [[1.1, 0.5], [0.96, 0.12], [0.74, -0.28]] as const) g.add(petal(len, 0.16, a, s * 0.2, 0.42, -0.5, Math.PI / 2 - s * (Math.PI / 2 - t)), star(0.09, b, s * (0.22 + Math.cos(t) * len), 0.42 + Math.sin(t) * len, -0.42, 4, 0.25));
  },
  /** A fan of spare swords waiting to be called, linked by a chain. */
  'sword-fan': (g, a, b) => {
    for (let i = -3; i <= 3; i++) {
      if (!i) continue;
      const t = Math.PI / 2 - i * 0.48;
      const at = (r: number, side: number): Pt => [Math.cos(t) * r - Math.sin(t) * side, 0.3 + Math.sin(t) * r + Math.cos(t) * side];
      g.add(slab([at(0.52, -0.07), at(0.52, 0.07), at(1.16, 0.06), at(1.34, 0), at(1.16, -0.06)], 0.035, toonMat(i % 2 ? '#e2e8f0' : '#fde68a'), -0.4));
      g.add(box(0.26, 0.055, 0.05, a, ...at(0.5, 0), -0.38, t - Math.PI / 2), box(0.06, 0.2, 0.05, b, ...at(0.38, 0), -0.38, t - Math.PI / 2));
    }
    chain(g, Array.from({ length: 7 }, (_, i) => [Math.cos((i * Math.PI) / 6) * 0.62, 0.3 + Math.sin((i * Math.PI) / 6) * 0.62] as const), 0.035, a, -0.36);
  },
  /** Stacked induction coils throwing arcs to either side. */
  'induction-coils': (g, a, b) => {
    for (const [r, y] of [[1.06, 0.2], [0.9, 0.56], [0.66, 0.9]] as const) {
      const ring = torus(r, 0.04, a, 0, y, -0.4);
      ring.scale.set(1, 0.3, 1);
      g.add(ring);
    }
    for (const s of [-1, 1]) {
      g.add(zigzag([[s * 0.66, 0.9], [s * 0.98, 1.2], [s * 0.82, 1.24], [s * 1.12, 1.46]], 0.055, b, -0.36), zigzag([[s * 1.06, 0.2], [s * 1.34, 0.3], [s * 1.2, 0.04], [s * 1.36, -0.12]], 0.05, b, -0.36));
      g.add(ball(0.1, b, s * 1.02, 0.72, -0.34), torus(0.15, 0.016, a, s * 1.02, 0.72, -0.34));
    }
    g.add(ball(0.17, toonMat('#facc15'), 0, 1.3, -0.4), torus(0.22, 0.025, b, 0, 1.3, -0.38));
  },
} satisfies Record<string, BackMaker>;
