// Weapons, ★4 headgear and ★4 back effects for the first twelve heroines (plan group 2A).
import { DARK, zigzag, type Pt } from './signature-gear';
import { ball, blossom, box, chain, cone, flatMat, gem, grip, petal, shaft, slab, star, toonMat, torus, type BackMaker, type HeadMaker, type WeaponMaker } from './heroine-kit';

const morningStar = (r: number, spikes: number, link: number): WeaponMaker => (g, m) => {
  grip(g, m, 0.14);
  chain(g, [[0, -0.14], [0.08, -0.4], [0, -link]], 0.055, m.guard);
  const y = -link - r;
  g.add(ball(r, m.blade, 0, y));
  for (let i = 0; i < spikes; i++) {
    const t = (i / spikes) * Math.PI * 2;
    g.add(cone(r * 0.3, r * 0.85, i % 2 ? m.edge : m.core, Math.cos(t) * r * 1.25, y + Math.sin(t) * r * 1.25, 0, t - Math.PI / 2));
  }
};

export const WEAPONS_A = {
  'thorn-mace': morningStar(0.14, 6, 0.6),
  'rime-morningstar': morningStar(0.21, 10, 0.72),
  'piston-lance': (g, m) => {
    shaft(g, m, 0.92);
    g.add(box(0.17, 0.24, 0.12, m.guard, 0, 0.74), box(0.2, 0.04, 0.14, m.edge, 0, 0.7));
    g.add(slab([[-0.09, 0.94], [0.09, 0.94], [0, 1.4]], 0.05, m.blade), box(0.025, 0.36, 0.06, m.core, 0, 1.1));
  },
  'wing-lance': (g, m) => {
    shaft(g, m, 0.92);
    g.add(slab([[-0.06, 0.94], [0.06, 0.94], [0.1, 1.2], [0, 1.58], [-0.1, 1.2]], 0.055, m.blade), box(0.025, 0.5, 0.065, m.core, 0, 1.22));
    for (const s of [-1, 1]) g.add(slab([[s * 0.06, 0.86], [s * 0.34, 1.02], [s * 0.3, 1.32], [s * 0.17, 1.08], [s * 0.06, 1.02]], 0.04, toonMat('#dc2626')), gem(0.05, m.edge, s * 0.11, 0.8, 0.04));
  },
  'stinger-needle': (g, m) => {
    grip(g, m, 0.1);
    g.add(torus(0.09, 0.022, m.guard, 0, -0.13), box(0.035, 0.86, 0.035, m.blade, 0, -0.6), cone(0.06, 0.26, m.edge, 0, -1.14, 0, Math.PI));
  },
  'wisteria-stinger': (g, m) => {
    grip(g, m, 0.1);
    g.add(torus(0.12, 0.024, m.guard, 0, -0.14), box(0.04, 1.0, 0.04, m.blade, 0, -0.68), cone(0.075, 0.3, m.core, 0, -1.3, 0, Math.PI));
    for (const s of [-1, 1]) g.add(petal(0.24, 0.17, flatMat('#c084fc'), 0, -0.18, 0.02, -Math.PI / 2 + s * 1.15), petal(0.17, 0.12, flatMat('#e9d5ff'), 0, -0.26, 0.04, -Math.PI / 2 + s * 0.6));
    for (let i = 0; i < 3; i++) g.add(ball(0.045 - i * 0.008, flatMat('#a855f7'), 0.11, -0.3 - i * 0.09, 0.03));
  },
  'rose-stiletto': (g, m) => {
    grip(g, m, 0.14);
    g.add(slab([[-0.05, -0.12], [0.05, -0.12], [0.012, -0.98], [-0.012, -0.98]], 0.035, toonMat('#facc15')));
    blossom(g, 0.1, flatMat('#dc2626'), m.core, 0, -0.14, 0.07);
  },
  'thorn-rose-lance': (g, m) => {
    grip(g, m, 0.14);
    g.add(slab([[-0.055, -0.12], [0.055, -0.12], [0.02, -1.2], [-0.02, -1.2]], 0.04, toonMat('#fde047')), cone(0.045, 0.2, m.core, 0, -1.28, 0, Math.PI));
    for (let i = 0; i < 4; i++) g.add(cone(0.03, 0.13, flatMat('#dc2626'), (i % 2 ? -1 : 1) * 0.08, -0.34 - i * 0.18, 0, (i % 2 ? 1 : -1) * 2.2));
    blossom(g, 0.14, flatMat('#ef4444'), flatMat('#facc15'), 0, -0.14, 0.07);
  },
  'leash-chain': (g, m) => {
    grip(g, m, 0.12);
    chain(g, [[0, -0.14], [0.07, -0.55], [-0.04, -0.95]], 0.07, m.guard);
    g.add(torus(0.13, 0.03, m.edge, -0.04, -1.12));
  },
  'binding-chains': (g, m) => {
    grip(g, m, 0.16);
    for (const s of [-1, 0, 1]) {
      const end: Pt = [s * 0.34, -1.1 + Math.abs(s) * 0.2];
      chain(g, [[s * 0.05, -0.14], [s * 0.22, -0.55], end], 0.06, s ? m.guard : m.edge);
      g.add(cone(0.075, 0.22, m.core, end[0], end[1] - 0.12, 0, Math.PI));
    }
  },
  'blood-claws': (g) => {
    const red = flatMat('#fb7185');
    g.add(box(0.26, 0.11, 0.26, toonMat('#f472b6'), 0, 0.06));
    for (const x of [-0.09, 0, 0.09]) g.add(cone(0.038, 0.26, red, x, -0.2, 0.08, Math.PI));
  },
  'blood-bloom-fist': (g, m) => {
    g.add(box(0.27, 0.13, 0.27, toonMat('#f472b6'), 0, 0.06), torus(0.23, 0.028, flatMat('#fde047'), 0, -0.02, 0.04));
    for (let i = 0; i < 5; i++) g.add(petal(0.4, 0.2, flatMat(i % 2 ? '#fda4af' : '#f43f5e'), 0, -0.1, 0.05, -Math.PI / 2 + (i - 2) * 0.55));
    g.add(ball(0.08, m.core, 0, -0.16, 0.1));
  },
  'pact-blade': (g, m) => {
    grip(g, m, 0.12);
    g.add(torus(0.11, 0.022, m.guard, 0, -0.16));
    g.add(slab([[-0.05, -0.2], [0.06, -0.2], [0.06, -1.1], [-0.05, -1.32]], 0.04, toonMat('#f1f5f9')), box(0.02, 0.9, 0.05, flatMat(DARK), 0, -0.68));
  },
  'virtue-greatsword': (g, m) => {
    grip(g, m, 0.26);
    g.add(torus(0.13, 0.045, toonMat('#e2e8f0'), 0, -0.3));
    g.add(slab([[-0.11, -0.46], [0.11, -0.46], [0.13, -1.22], [0, -1.46], [-0.13, -1.22]], 0.05, toonMat('#f8fafc')), box(0.03, 0.82, 0.06, m.edge, 0, -0.86));
  },
  'gentle-palm': (g, m) => {
    g.add(box(0.22, 0.12, 0.22, toonMat('#c4b5fd'), 0, 0.06), torus(0.2, 0.022, m.edge, 0, -0.04, 0.04), torus(0.28, 0.012, m.core, 0, -0.08, 0.04));
  },
  'twin-lion-fist': (g, m) => {
    const lilac = flatMat('#a5b4fc');
    g.add(ball(0.2, lilac, 0, -0.1, 0.02));
    for (let i = 0; i < 9; i++) {
      const t = (i / 9) * Math.PI * 2;
      g.add(cone(0.07, 0.22, i % 2 ? m.core : lilac, Math.cos(t) * 0.25, -0.1 + Math.sin(t) * 0.25, -0.02, t - Math.PI / 2));
    }
    for (const s of [-1, 1]) g.add(box(0.06, 0.04, 0.03, flatMat('#312e81'), s * 0.08, -0.08, 0.22, s * 0.4), cone(0.025, 0.08, m.core, s * 0.06, -0.21, 0.2, Math.PI));
  },
  'weather-rod': (g, m) => {
    shaft(g, m, 0.9, 0.055);
    for (const [x, y, r] of [[0, 1.06, 0.11], [-0.15, 0.94, 0.07], [0.15, 0.96, 0.08]] as const) g.add(ball(r, m.edge, x, y));
    g.add(torus(0.19, 0.016, m.core, 0, 1.02));
  },
  'tempest-rod': (g, m) => {
    shaft(g, m, 0.9, 0.06);
    const cloud = toonMat('#f8fafc');
    for (const [x, y, r] of [[0, 1.08, 0.16], [-0.18, 1.02, 0.11], [0.18, 1.02, 0.11], [0.05, 1.22, 0.11]] as const) g.add(ball(r, cloud, x, y));
    g.add(zigzag([[0.12, 0.94], [0.24, 0.76], [0.14, 0.72], [0.27, 0.52]], 0.05, flatMat('#fde047'), 0.06), torus(0.3, 0.02, m.edge, 0, 1.08, -0.05, Math.PI * 1.5, 0.3));
  },
  'serpent-whip': (g, m) => {
    grip(g, m, 0.14);
    const pts: Pt[] = [[0, -0.14], [0.13, -0.38], [-0.11, -0.62], [0.1, -0.86], [0, -1.04]];
    g.add(zigzag(pts, 0.075, toonMat('#22c55e')));
    g.add(slab([[-0.09, -1.02], [0.09, -1.02], [0.06, -1.2], [0, -1.26], [-0.06, -1.2]], 0.08, toonMat('#22c55e')), box(0.03, 0.03, 0.02, m.core, -0.035, -1.1, 0.05), box(0.03, 0.03, 0.02, m.core, 0.035, -1.1, 0.05));
  },
  'gaze-serpent': (g, m) => {
    grip(g, m, 0.18);
    const scale = toonMat('#f8fafc');
    const pts: Pt[] = [[0, -0.14], [0.2, -0.36], [-0.17, -0.62], [0.19, -0.9], [-0.08, -1.12], [0, -1.22]];
    g.add(zigzag(pts, 0.11, scale), zigzag(pts, 0.035, flatMat('#facc15'), 0.05));
    g.add(slab([[-0.15, -1.2], [0.15, -1.2], [0.11, -1.4], [0, -1.5], [-0.11, -1.4]], 0.1, scale));
    for (const s of [-1, 1]) g.add(box(0.05, 0.05, 0.03, flatMat('#e11d48'), s * 0.06, -1.3, 0.07), cone(0.03, 0.13, m.core, s * 0.05, -1.53, 0.02, Math.PI));
  },
  'bolt-nodachi': (g, m) => {
    grip(g, m, 0.2);
    g.add(slab([[-0.06, -0.12], [0.07, -0.12], [0.09, -1.16], [-0.02, -1.42], [-0.06, -1.1]], 0.045, m.blade));
    g.add(zigzag([[0, -0.18], [0.05, -0.42], [-0.02, -0.58], [0.05, -0.84], [-0.01, -1.08]], 0.035, m.core, 0.035));
  },
  'eternity-blade': (g, m) => {
    grip(g, m, 0.22);
    g.add(torus(0.1, 0.03, m.guard, 0, -0.13));
    g.add(slab([[-0.08, -0.12], [0.08, -0.12], [0.1, -0.9], [0.2, -1.02], [0.09, -1.12], [0.04, -1.52], [-0.07, -1.18]], 0.05, flatMat('#c084fc')), box(0.035, 1.2, 0.065, m.core, 0, -0.74));
    for (const s of [-1, 1]) g.add(zigzag([[s * 0.11, -0.22], [s * 0.24, -0.48], [s * 0.13, -0.6], [s * 0.25, -0.9]], 0.032, flatMat('#e879f9')));
  },
  'icicle-dirk': (g, m) => {
    grip(g, m, 0.12);
    g.add(gem(0.11, m.blade, 0, -0.44, 0, 3), gem(0.045, m.core, 0, -0.42, 0.09, 3));
  },
  'glacier-spire': (g, m) => {
    grip(g, m, 0.2);
    g.add(gem(0.12, flatMat('#bae6fd'), 0, -0.64, 0, 4.6), box(0.025, 0.8, 0.04, m.core, 0, -0.62, 0.1));
    for (const s of [-1, 1]) g.add(gem(0.06, m.edge, s * 0.13, -0.24, 0, 2.2));
    blossom(g, 0.09, flatMat('#f8fafc'), flatMat('#a855f7'), 0, -0.13, 0.08);
  },
} satisfies Record<string, WeaponMaker>;

export const HEADS_A = {
  /** One ice horn over the brow and a maid's frill band. */
  oniIceHorn: (g, a) => {
    g.add(box(0.9, 0.08, 0.82, toonMat('#f8fafc'), 0, 0.29));
    for (let i = -3; i <= 3; i++) g.add(ball(0.06, toonMat('#f8fafc'), i * 0.12, 0.36, 0.38));
    g.add(cone(0.11, 0.56, a, 0, 0.66, 0.3, 0, 5), cone(0.045, 0.3, flatMat('#ffffff'), 0, 0.66, 0.39, 0, 4));
    for (const s of [-1, 1]) g.add(box(0.16, 0.16, 0.06, flatMat('#3b82f6'), s * 0.46, 0.22, 0.2, Math.PI / 4));
  },
  /** A white flight headset with two swept red horns. */
  pilotHorns: (g, a) => {
    g.add(box(0.9, 0.07, 0.82, toonMat('#f8fafc'), 0, 0.3));
    for (const s of [-1, 1]) {
      g.add(slab([[s * 0.1, 0.32], [s * 0.26, 0.32], [s * 0.34, 0.6], [s * 0.3, 0.88], [s * 0.2, 0.58]], 0.09, toonMat('#dc2626'), 0.24));
      g.add(box(0.12, 0.28, 0.24, toonMat('#f8fafc'), s * 0.48, 0.04, 0.02), box(0.04, 0.14, 0.14, a, s * 0.55, 0.04, 0.02));
    }
  },
  /** A great butterfly clasp on one side of the head. */
  butterflyClasp: (g, a) => {
    for (const s of [-1, 1]) g.add(petal(0.38, 0.3, flatMat('#c084fc'), 0.34, 0.4, 0.3, Math.PI / 2 - s * 0.85), petal(0.25, 0.2, flatMat('#2dd4bf'), 0.34, 0.4, 0.31, Math.PI / 2 - s * 2.0), petal(0.2, 0.13, a, 0.34, 0.4, 0.34, Math.PI / 2 - s * 0.85));
    g.add(box(0.05, 0.3, 0.05, flatMat(DARK), 0.34, 0.42, 0.37, -0.2));
    for (const s of [-1, 1]) g.add(box(0.025, 0.18, 0.025, flatMat(DARK), 0.38 + s * 0.07, 0.62, 0.36, -s * 0.5));
  },
  /** A gold band of roses and thorns. */
  roseBand: (g, a) => {
    g.add(box(0.9, 0.07, 0.82, toonMat('#facc15'), 0, 0.29));
    for (const [x, y, r] of [[-0.3, 0.42, 0.17], [-0.06, 0.38, 0.1], [0.4, 0.34, 0.1]] as const) blossom(g, r, flatMat('#dc2626'), a, x, y, 0.42);
    for (const s of [-1, 1]) g.add(cone(0.04, 0.34, flatMat('#111827'), s * 0.44, 0.52, 0.14, -s * 0.6), cone(0.03, 0.24, flatMat('#facc15'), s * 0.52, 0.34, 0.14, -s * 1.3));
  },
  /** A fine chain across the brow and two red collar rings. */
  chainCirclet: (g, a) => {
    chain(g, [[-0.44, 0.34], [-0.22, 0.27], [0, 0.33], [0.22, 0.27], [0.44, 0.34]], 0.05, a, 0.42);
    g.add(gem(0.07, flatMat('#dc2626'), 0, 0.36, 0.45, 1.5));
    for (const s of [-1, 1]) {
      g.add(torus(0.15, 0.032, toonMat('#dc2626'), s * 0.36, 0.64, 0.1));
      chain(g, [[s * 0.44, 0.34], [s * 0.38, 0.5]], 0.045, a, 0.2);
    }
  },
  /** A pink knot with cut bamboo leaves and one small horn. */
  bambooKnot: (g, a) => {
    for (const s of [-1, 1]) g.add(petal(0.3, 0.2, flatMat('#f472b6'), 0.3, 0.42, 0.34, Math.PI / 2 - s * 1.35));
    g.add(box(0.11, 0.11, 0.08, a, 0.3, 0.42, 0.38));
    for (const [t, len] of [[2.2, 0.42], [1.65, 0.34], [1.15, 0.28]] as const) g.add(petal(len, 0.1, flatMat('#65a30d'), 0.3, 0.46, 0.28, t));
    g.add(cone(0.075, 0.3, toonMat('#fff1f2'), -0.2, 0.52, 0.34, 0.18, 5), cone(0.03, 0.12, flatMat('#f43f5e'), -0.224, 0.66, 0.36, 0.18, 5));
  },
  /** A black band with a small companion pod hovering beside the head. */
  podCrest: (g, a) => {
    g.add(box(0.9, 0.07, 0.82, toonMat('#18181b'), 0, 0.3));
    for (const s of [-1, 1]) g.add(petal(0.3, 0.1, flatMat('#18181b'), s * 0.42, 0.28, 0.2, Math.PI / 2 - s * 0.9));
    g.add(box(0.24, 0.18, 0.2, toonMat('#e2e8f0'), 0.68, 0.56, 0.06), box(0.14, 0.05, 0.03, a, 0.68, 0.57, 0.17));
    for (const s of [-1, 1]) g.add(box(0.035, 0.16, 0.05, toonMat('#18181b'), 0.68 + s * 0.09, 0.42, 0.08, -s * 0.3));
  },
  /** A lavender lotus opening above the brow. */
  lotusBand: (g, a) => {
    g.add(box(0.9, 0.09, 0.82, toonMat('#312e81'), 0, 0.29));
    for (let i = -2; i <= 2; i++) g.add(petal(0.34 - Math.abs(i) * 0.05, 0.16, flatMat(i % 2 ? '#c4b5fd' : '#ede9fe'), i * 0.05, 0.34, 0.4 - Math.abs(i) * 0.01, Math.PI / 2 - i * 0.45));
    g.add(gem(0.06, a, 0, 0.34, 0.45));
    for (const s of [-1, 1]) g.add(box(0.05, 0.36, 0.04, flatMat('#c4b5fd'), s * 0.47, 0.06, 0.24, s * 0.1), ball(0.05, a, s * 0.5, -0.14, 0.24));
  },
  /** A brass compass rose pinned at the side. */
  compassPin: (g, a) => {
    g.add(box(0.9, 0.07, 0.82, toonMat('#0ea5e9'), 0, 0.29));
    g.add(torus(0.15, 0.028, toonMat('#d97706'), 0.36, 0.44, 0.4), star(0.24, a, 0.36, 0.44, 0.39, 4, 0.22), star(0.14, flatMat('#f8fafc'), 0.36, 0.44, 0.43, 4, 0.25, Math.PI / 4));
    for (const [t, len] of [[2.5, 0.3], [2.1, 0.24]] as const) g.add(petal(len, 0.11, flatMat('#fb923c'), -0.3, 0.36, 0.3, t));
  },
  /** A gold serpent coiled on the head, its hood raised. */
  serpentDiadem: (g, a) => {
    const gold = toonMat('#facc15');
    g.add(box(0.9, 0.08, 0.82, gold, 0, 0.29), torus(0.14, 0.055, gold, 0, 0.44, 0.22));
    g.add(slab([[-0.06, 0.46], [-0.18, 0.7], [-0.08, 0.86], [0.08, 0.86], [0.18, 0.7], [0.06, 0.46]], 0.07, gold, 0.3));
    for (const s of [-1, 1]) g.add(box(0.045, 0.035, 0.02, flatMat('#e11d48'), s * 0.05, 0.74, 0.35, s * 0.3), ball(0.06, a, s * 0.47, 0.12, 0.22));
    g.add(box(0.02, 0.09, 0.02, flatMat('#e11d48'), 0, 0.62, 0.35));
  },
  /** A violet blossom fan at the side, trailing small bolts. */
  stormBlossom: (g, a) => {
    for (let i = 0; i < 5; i++) g.add(petal(0.42, 0.13, flatMat(i % 2 ? '#e879f9' : '#7e22ce'), -0.36, 0.34, 0.3, 0.75 + i * 0.42));
    blossom(g, 0.12, flatMat('#f5d0fe'), a, -0.36, 0.36, 0.4);
    g.add(zigzag([[-0.46, 0.3], [-0.56, 0.1], [-0.48, 0.06], [-0.58, -0.16]], 0.035, a, 0.22));
  },
  /** White crystal blossoms with two leaves of ice. */
  snowBloom: (g, a) => {
    blossom(g, 0.2, flatMat('#f8fafc'), flatMat('#a855f7'), -0.34, 0.42, 0.4);
    blossom(g, 0.11, a, flatMat('#f8fafc'), -0.1, 0.4, 0.42);
    for (const [t, len] of [[2.35, 0.4], [1.75, 0.32]] as const) g.add(petal(len, 0.13, flatMat('#86efac'), -0.36, 0.42, 0.34, t));
    g.add(star(0.13, a, 0.42, 0.44, 0.34, 6, 0.3), box(0.03, 0.3, 0.03, a, -0.47, 0.14, 0.26), gem(0.05, flatMat('#f8fafc'), -0.47, -0.04, 0.26, 1.6));
  },
} satisfies Record<string, HeadMaker>;

export const BACKS_A = {
  /** A loop of iron chain studded with ice. */
  'ice-chain': (g, a, b) => {
    const pts: Pt[] = [];
    for (let i = 0; i <= 14; i++) {
      const t = -0.5 + (i / 14) * (Math.PI + 1);
      pts.push([Math.cos(t) * 0.92, 0.34 + Math.sin(t) * 0.8]);
    }
    chain(g, pts, 0.085, toonMat('#94a3b8'), -0.26);
    for (let i = 1; i < 14; i += 3) g.add(gem(0.11, i % 2 ? a : b, pts[i][0] * 1.14, 0.34 + (pts[i][1] - 0.34) * 1.14, -0.24, 2));
  },
  /** Flight-frame wings with burning thrusters. */
  'thruster-wings': (g, a, b) => {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) g.add(slab([[s * 0.22, 0.5 - i * 0.22], [s * (1.12 - i * 0.12), 1.05 - i * 0.38], [s * (0.95 - i * 0.12), 0.74 - i * 0.34], [s * 0.3, 0.3 - i * 0.22]], 0.05, toonMat(i === 1 ? '#f8fafc' : '#dc2626'), -0.26 - i * 0.01));
      g.add(box(0.18, 0.24, 0.14, toonMat('#334155'), s * 0.34, -0.02, -0.3), cone(0.09, 0.4, a, s * 0.34, -0.32, -0.3, Math.PI), cone(0.045, 0.24, b, s * 0.34, -0.26, -0.22, Math.PI));
    }
  },
  /** A butterfly's wings spread wide, veined and spotted. */
  'great-wings': (g, a, b) => {
    for (const s of [-1, 1]) {
      g.add(slab([[s * 0.16, 0.34], [s * 0.5, 1.14], [s * 1.0, 1.28], [s * 1.18, 0.92], [s * 0.9, 0.5]], 0.04, a, -0.34));
      g.add(slab([[s * 0.16, 0.3], [s * 0.82, 0.3], [s * 0.96, -0.04], [s * 0.66, -0.3], [s * 0.34, -0.08]], 0.04, flatMat('#2dd4bf'), -0.34));
      for (const [x, y] of [[0.94, 1.02], [0.78, 0.66], [0.66, -0.06]] as const) g.add(ball(0.08, b, s * x, y, -0.3));
      for (const [x, y] of [[0.96, 1.2], [1.08, 0.86], [0.86, -0.06]] as const) g.add(zigzag([[s * 0.2, 0.33], [s * x, y]], 0.022, toonMat('#1e1b4b'), -0.3));
    }
  },
  /** A wreath of thorned stems with roses. */
  'thorn-wreath': (g, a, b) => {
    const vine = flatMat('#14532d');
    g.add(torus(0.86, 0.035, vine, 0, 0.34, -0.28), torus(0.78, 0.02, vine, 0.04, 0.38, -0.3));
    for (let i = 0; i < 16; i++) {
      const t = (i / 16) * Math.PI * 2;
      g.add(cone(0.035, 0.16, vine, Math.cos(t) * 0.95, 0.34 + Math.sin(t) * 0.95, -0.28, t - Math.PI / 2 + 0.5));
    }
    for (const [t, r] of [[0.5, 0.2], [2.1, 0.17], [3.5, 0.14], [5.7, 0.16]] as const) blossom(g, r, a, b, Math.cos(t) * 0.86, 0.34 + Math.sin(t) * 0.86, -0.24);
  },
  /** Chains running out to hanging collar rings. */
  'leash-web': (g, a, b) => {
    for (const [x, y] of [[-1.0, 1.0], [-0.34, 1.26], [0.34, 1.26], [1.0, 1.0], [-1.08, 0.2], [1.08, 0.2]] as const) {
      chain(g, [[x * 0.2, 0.34 + (y - 0.34) * 0.2], [x * 0.86, 0.34 + (y - 0.34) * 0.86]], 0.06, b, -0.28);
      g.add(torus(0.13, 0.032, a, x, y, -0.26));
    }
  },
  /** A burst of pink fire in the shape of a flower. */
  'blaze-bloom': (g, a, b) => {
    for (let i = 0; i < 8; i++) {
      const t = Math.PI / 2 + (i * Math.PI) / 4;
      g.add(petal(i % 2 ? 0.82 : 1.05, 0.4, flatMat('#f43f5e'), 0, 0.34, -0.34 - (i % 2) * 0.01, t));
      g.add(petal(i % 2 ? 0.55 : 0.72, 0.2, i % 2 ? a : b, 0, 0.34, -0.3, t));
    }
  },
  /** Companion pods in formation, linked by sighting lines. */
  'pod-array': (g, a, b) => {
    g.add(torus(0.8, 0.012, a, 0, 0.36, -0.3), torus(0.56, 0.008, a, 0, 0.36, -0.3));
    for (const [x, y] of [[-0.92, 0.82], [0.92, 0.82], [-0.88, -0.02], [0.88, -0.02], [0, 1.24]] as const) {
      g.add(box(0.24, 0.17, 0.1, toonMat('#e2e8f0'), x, y, -0.26), box(0.13, 0.04, 0.03, b, x, y, -0.18), box(0.04, 0.3, 0.04, flatMat('#18181b'), x, y - 0.16, -0.28));
    }
  },
  /** An eight-sided field of pressure points. */
  'eight-trigrams': (g, a, b) => {
    for (const r of [0.5, 0.78, 1.04]) g.add(torus(r, 0.018, r === 0.78 ? b : a, 0, 0.36, -0.3));
    for (let i = 0; i < 8; i++) {
      const t = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const x = Math.cos(t), y = Math.sin(t);
      g.add(box(0.025, 0.56, 0.02, a, x * 0.77, 0.36 + y * 0.77, -0.3, t - Math.PI / 2));
      for (const r of [0.5, 0.78, 1.04]) g.add(ball(0.05, b, x * r, 0.36 + y * r, -0.27));
    }
  },
  /** A sea chart's compass with storm clouds. */
  'storm-chart': (g, a, b) => {
    g.add(torus(0.72, 0.03, toonMat('#d97706'), 0, 0.38, -0.34), star(1.0, a, 0, 0.38, -0.36, 4, 0.16), star(0.62, b, 0, 0.38, -0.34, 4, 0.2, Math.PI / 4));
    const cloud = toonMat('#e2e8f0');
    for (const s of [-1, 1]) {
      for (const [x, y, r] of [[0.74, 0.96, 0.17], [0.94, 0.9, 0.13], [0.58, 0.9, 0.12]] as const) g.add(ball(r, cloud, s * x, y, -0.3));
      g.add(zigzag([[s * 0.8, 0.76], [s * 0.94, 0.56], [s * 0.84, 0.52], [s * 1.02, 0.28]], 0.05, flatMat('#fde047'), -0.26));
    }
  },
  /** A great white serpent rearing behind the shoulders. */
  'great-serpent': (g, a, b) => {
    const scale = toonMat('#f8fafc');
    const pts: Pt[] = [[-0.9, -0.1], [-0.3, -0.22], [0.5, -0.04], [0.98, 0.3], [0.86, 0.72], [0.42, 0.86], [0.14, 1.08], [0.36, 1.3]];
    g.add(zigzag(pts, 0.19, scale, -0.32), zigzag(pts, 0.04, a, -0.23));
    g.add(slab([[0.24, 1.22], [0.34, 1.46], [0.66, 1.42], [0.72, 1.28], [0.48, 1.18]], 0.12, scale, -0.32));
    g.add(box(0.07, 0.05, 0.03, flatMat('#e11d48'), 0.5, 1.34, -0.24), zigzag([[0.7, 1.24], [0.86, 1.16], [0.98, 1.2]], 0.025, b, -0.3));
  },
  /** Storm drums on a broken ring, joined by lightning. */
  'thunder-drums': (g, a, b) => {
    g.add(torus(0.88, 0.035, toonMat('#3b0764'), 0, 0.36, -0.34, Math.PI * 1.4, -Math.PI * 0.2));
    for (let i = 0; i < 5; i++) {
      const t = -0.3 + (i * (Math.PI + 0.6)) / 4;
      const x = Math.cos(t) * 0.92, y = 0.36 + Math.sin(t) * 0.92;
      g.add(torus(0.17, 0.045, a, x, y, -0.3));
      for (let k = 0; k < 3; k++) g.add(petal(0.13, 0.08, b, x, y, -0.28, t + (k * Math.PI * 2) / 3));
      g.add(zigzag([[x * 0.82, 0.36 + (y - 0.36) * 0.82], [x * 0.6 + 0.08, 0.36 + (y - 0.36) * 0.6], [x * 0.55, 0.36 + (y - 0.36) * 0.55], [x * 0.3, 0.36 + (y - 0.36) * 0.3]], 0.04, b, -0.32));
    }
  },
  /** A fan of ice spires over a six-armed snowflake. */
  'frost-fan': (g, a, b) => {
    for (let i = -3; i <= 3; i++) {
      const t = Math.PI / 2 - i * 0.42;
      const len = 0.62 - Math.abs(i) * 0.04 + (i % 2 ? -0.12 : 0);
      const spire = gem(0.11, i % 2 ? b : a, Math.cos(t) * (0.3 + len), 0.3 + Math.sin(t) * (0.3 + len), -0.32, len / 0.22);
      spire.rotation.z = t - Math.PI / 2;
      g.add(spire);
    }
    g.add(star(0.56, b, 0, 0.36, -0.36, 6, 0.14));
    for (const s of [-1, 1]) g.add(star(0.14, a, s * 0.92, 0.02, -0.3, 6, 0.3), star(0.1, b, s * 0.72, -0.2, -0.3, 6, 0.3));
  },
} satisfies Record<string, BackMaker>;
