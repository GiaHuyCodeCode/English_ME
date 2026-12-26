// Weapons, ★4 headgear and ★4 back effects for the group 3 heroes (the men).
// card-like hand pieces and blades hang along -Y from the grip; the unarmed three get pieces worn on the fist.
import { DARK, zigzag, type Pt } from './signature-gear';
import { ball, blossom, box, chain, cone, flatMat, gem, grip, petal, slab, star, toonMat, torus, type BackMaker, type HeadMaker, type Mats, type WeaponMaker } from './heroine-kit';
import * as THREE from 'three';

/** A straight thin blade below the grip, `len` long and `w` wide, with a bright spine. */
const blade = (g: THREE.Group, m: Mats, len: number, w: number, body: THREE.Material, line: THREE.Material) => {
  const h = w / 2;
  g.add(slab([[-h, -0.12], [h, -0.12], [h, -len + 0.18], [0, -len], [-h, -len + 0.18]], 0.035, body), box(w * 0.2, len - 0.34, 0.045, line, 0, -len / 2 - 0.02));
};
/** A fist cuff the unarmed heroes wear. */
const cuff = (g: THREE.Group, c: string, trim: THREE.Material) =>
  g.add(box(0.27, 0.22, 0.27, toonMat(c), 0, 0.02), box(0.29, 0.05, 0.29, trim, 0, 0.13));

/** Pulls a back effect in towards the shoulders, so its top stays in the picture. */
const shrink = (g: THREE.Group, k: number) => {
  g.scale.set(k, k, 1);
  g.position.y = 0.38 * (1 - k);
};

export const WEAPONS_C = {
  // steel_alchemist: a spanner, a transmuted arm blade, a hooked halberd-blade, then the blade drawn through an array.
  'field-spanner': (g) => {
    const steel = toonMat('#94a3b8');
    g.add(box(0.08, 0.5, 0.06, steel, 0, -0.16), torus(0.11, 0.045, steel, 0, -0.47, 0, Math.PI * 1.5, -Math.PI * 0.25));
  },
  'forged-armblade': (g, m) => {
    cuff(g, '#64748b', m.guard);
    g.add(slab([[-0.09, -0.08], [0.09, -0.08], [0.1, -0.5], [-0.02, -0.86], [-0.09, -0.5]], 0.04, toonMat('#cbd5e1')), box(0.02, 0.5, 0.05, m.core, 0, -0.38));
  },
  'ridge-armblade': (g, m) => {
    cuff(g, '#475569', m.guard);
    g.add(slab([[-0.1, -0.08], [0.1, -0.08], [0.1, -0.4], [0.2, -0.5], [0.1, -0.62], [0, -1.08], [-0.1, -0.62]], 0.045, toonMat('#e2e8f0')), box(0.025, 0.72, 0.055, m.edge, 0, -0.5));
    g.add(torus(0.15, 0.018, m.core, 0, -0.14));
  },
  'array-armblade': (g, m) => {
    cuff(g, '#b45309', m.core);
    g.add(slab([[-0.11, -0.08], [0.11, -0.08], [0.11, -0.66], [0.21, -0.82], [0.08, -0.88], [0, -1.24], [-0.08, -0.88], [-0.21, -0.82], [-0.11, -0.66]], 0.045, toonMat('#fde047')), box(0.028, 0.9, 0.055, m.core, 0, -0.56));
    g.add(torus(0.2, 0.022, m.edge, 0, -0.3), star(0.15, m.edge, 0, -0.3, 0.04, 6, 0.3));
  },
  // pegasus_knight: star cuffs that grow comet spikes, wings, then a whole constellation.
  'meteor-cuff': (g, m) => {
    cuff(g, '#94a3b8', m.guard);
    g.add(star(0.11, flatMat('#fde047'), 0, 0.02, 0.15, 5, 0.45));
  },
  'comet-cuff': (g, m) => {
    cuff(g, '#e2e8f0', m.guard);
    g.add(star(0.13, flatMat('#fde047'), 0, -0.04, 0.16, 4, 0.35));
    for (const x of [-0.09, 0, 0.09]) g.add(cone(0.05, 0.22, m.core, x, -0.2, 0, Math.PI));
  },
  'wing-cuff': (g, m) => {
    cuff(g, '#f8fafc', toonMat('#fbbf24'));
    for (const s of [-1, 1]) for (const [len, t] of [[0.36, 0.5], [0.28, 0.95]] as const) g.add(petal(len, 0.11, flatMat('#f8fafc'), s * 0.12, 0, 0.04, Math.PI / 2 - s * t));
    g.add(gem(0.08, flatMat('#38bdf8'), 0, 0.02, 0.16), cone(0.08, 0.28, m.core, 0, -0.24, 0, Math.PI));
  },
  'constellation-cuff': (g, m) => {
    cuff(g, '#fde047', toonMat('#ffffff'));
    for (const s of [-1, 1]) for (const [len, t] of [[0.5, 0.45], [0.42, 0.85], [0.32, 1.25]] as const) g.add(petal(len, 0.12, flatMat('#ffffff'), s * 0.12, 0, -0.02, Math.PI / 2 - s * t));
    g.add(star(0.17, flatMat('#38bdf8'), 0, 0, 0.17, 7, 0.45), gem(0.06, m.core, 0, 0, 0.23), cone(0.1, 0.36, m.core, 0, -0.28, 0, Math.PI));
  },
  // time_sage: one throwing knife, a fan of three, clock-guard knives, then the stopped-hour fan.
  'table-knife': (g, m) => {
    grip(g, m, 0.1);
    blade(g, m, 0.62, 0.1, toonMat('#cbd5e1'), m.core);
  },
  'knife-fan': (g, m) => {
    grip(g, m, 0.1);
    for (const t of [-0.4, 0, 0.4]) g.add(slab([[-0.03 + t * 0.1, -0.1], [0.03 + t * 0.1, -0.1], [Math.sin(t) * 0.7 + 0.04, -0.52], [Math.sin(t) * 0.82, -0.72 + Math.abs(t) * 0.14], [Math.sin(t) * 0.7 - 0.04, -0.52]], 0.035, toonMat('#e2e8f0'), t * 0.05));
  },
  'gear-knife': (g, m) => {
    grip(g, m, 0.14);
    g.add(torus(0.12, 0.035, toonMat('#facc15'), 0, -0.14));
    for (let i = 0; i < 6; i++) g.add(box(0.05, 0.08, 0.05, m.guard, Math.cos((i * Math.PI) / 3) * 0.17, -0.14 + Math.sin((i * Math.PI) / 3) * 0.17, 0, (i * Math.PI) / 3 - Math.PI / 2));
    blade(g, m, 0.98, 0.15, toonMat('#e2e8f0'), flatMat('#dc2626'));
  },
  'hour-knife': (g, m) => {
    grip(g, m, 0.16);
    g.add(ball(0.11, flatMat('#f8fafc'), 0, -0.16), torus(0.14, 0.03, toonMat('#facc15'), 0, -0.16, 0.08), box(0.016, 0.09, 0.02, flatMat(DARK), 0, -0.12, 0.14), box(0.07, 0.016, 0.02, flatMat(DARK), 0.03, -0.16, 0.14));
    blade(g, m, 1.04, 0.18, toonMat('#fef08a'), m.core);
    for (const s of [-1, 1]) g.add(slab([[s * 0.08, -0.24], [s * 0.3, -0.62], [s * 0.34, -0.86], [s * 0.19, -0.66]], 0.03, toonMat('#e2e8f0')));
  },
  // fire_fairy: a spark in the fist, a blaze, flame laced with lightning, then the dragon's claw.
  'ember-fist': (g) => {
    g.add(gem(0.14, flatMat('#f97316'), 0, -0.1, 0.08, 1.3), gem(0.07, flatMat('#fde047'), 0, -0.1, 0.18));
  },
  'blaze-fist': (g) => {
    cuff(g, '#7c2d12', flatMat('#fde047'));
    for (const [x, len, t] of [[-0.12, 0.3, -0.4], [0, 0.44, 0], [0.12, 0.3, 0.4]] as const) g.add(petal(len, 0.18, flatMat(x ? '#ef4444' : '#f97316'), x, -0.04, 0.06, -Math.PI / 2 + t));
    g.add(gem(0.09, flatMat('#fde047'), 0, -0.1, 0.18));
  },
  'bolt-fist': (g, m) => {
    cuff(g, '#431407', flatMat('#facc15'));
    for (const s of [-1, 1]) g.add(petal(0.5, 0.2, flatMat('#f97316'), s * 0.09, -0.04, 0, -Math.PI / 2 + s * 0.45), zigzag([[s * 0.14, 0.06], [s * 0.32, -0.06], [s * 0.22, -0.16], [s * 0.38, -0.34]], 0.045, flatMat('#fde047'), 0.08));
    g.add(petal(0.62, 0.24, flatMat('#ef4444'), 0, -0.04, 0.03, -Math.PI / 2), gem(0.1, m.core, 0, -0.08, 0.18));
  },
  'dragon-claw': (g, m) => {
    cuff(g, '#111827', flatMat('#ef4444'));
    for (const x of [-0.11, 0, 0.11]) g.add(cone(0.055, 0.34, toonMat('#f8fafc'), x, -0.24, 0.08, Math.PI + x * 1.6));
    for (const [x, len, t] of [[-0.14, 0.42, -0.9], [0.14, 0.42, 0.9], [-0.08, 0.66, -0.3], [0.08, 0.66, 0.3]] as const) g.add(petal(len, 0.17, flatMat(Math.abs(t) > 0.5 ? '#dc2626' : '#f97316'), x, 0, -0.06, -Math.PI / 2 + t));
    g.add(gem(0.09, m.core, 0, 0.02, 0.18));
  },
  // stone_scientist: a stone mallet, a flask, a hand dynamo, then the little rocket.
  'stone-mallet': (g) => {
    g.add(box(0.07, 0.56, 0.07, toonMat('#78350f'), 0, -0.2), box(0.34, 0.2, 0.18, toonMat('#9ca3af'), 0, -0.5), box(0.1, 0.22, 0.2, toonMat('#a16207'), 0, -0.5));
  },
  'lab-flask': (g, m) => {
    g.add(box(0.09, 0.26, 0.09, toonMat('#e2e8f0'), 0, -0.14), box(0.13, 0.06, 0.13, toonMat('#78350f'), 0, 0.01));
    g.add(slab([[-0.06, -0.24], [0.06, -0.24], [0.24, -0.64], [-0.24, -0.64]], 0.12, toonMat('#e0f2fe')), slab([[-0.14, -0.45], [0.14, -0.45], [0.21, -0.61], [-0.21, -0.61]], 0.14, flatMat('#84cc16')));
    g.add(ball(0.04, m.core, -0.04, -0.52, 0.09), ball(0.025, m.core, 0.07, -0.47, 0.09));
  },
  'coil-dynamo': (g, m) => {
    g.add(box(0.08, 0.3, 0.08, toonMat('#78350f'), 0, -0.1), box(0.14, 0.44, 0.14, toonMat('#365314'), 0, -0.45));
    for (const y of [-0.3, -0.45, -0.6]) g.add(box(0.19, 0.05, 0.19, toonMat('#f59e0b'), 0, y));
    g.add(torus(0.12, 0.03, m.guard, 0.18, -0.45), ball(0.1, flatMat('#fde047'), 0, -0.78), zigzag([[-0.04, -0.76], [-0.22, -0.88], [-0.14, -0.94], [-0.26, -1.06]], 0.03, m.core));
    g.add(zigzag([[0.04, -0.78], [0.18, -0.92], [0.1, -0.98], [0.2, -1.12]], 0.03, m.core));
    for (const o of g.children) { o.position.y *= 0.84; o.scale.y *= 0.84; }
  },
  'hand-rocket': (g, m) => {
    g.add(box(0.08, 0.28, 0.08, toonMat('#78350f'), 0, -0.04), box(0.2, 0.68, 0.2, toonMat('#f8fafc'), 0, -0.5), box(0.21, 0.09, 0.21, toonMat('#84cc16'), 0, -0.34), cone(0.13, 0.3, toonMat('#dc2626'), 0, -0.99, 0, Math.PI));
    for (const s of [-1, 1]) g.add(slab([[s * 0.1, -0.2], [s * 0.3, -0.06], [s * 0.1, -0.46]], 0.04, toonMat('#dc2626')));
    g.add(ball(0.065, flatMat('#38bdf8'), 0, -0.58, 0.11), torus(0.075, 0.018, m.guard, 0, -0.58, 0.11), gem(0.1, flatMat('#f97316'), 0, 0.2, 0, 1.5));
    for (const o of g.children) { o.position.y *= 0.76; o.scale.y *= 0.76; }
  },
  // slime_king: a plain sabre, a black blade, the storm blade, then the blade of the wise.
  'plain-sabre': (g, m) => {
    grip(g, m, 0.14);
    blade(g, m, 1.0, 0.1, toonMat('#cbd5e1'), m.core);
  },
  'night-sabre': (g, m) => {
    grip(g, m, 0.18);
    g.add(slab([[-0.05, -0.12], [0.07, -0.12], [0.11, -0.9], [0.04, -1.28], [-0.05, -0.9]], 0.035, toonMat('#1f2937')), box(0.022, 0.9, 0.045, flatMat('#a78bfa'), 0.04, -0.6));
  },
  'storm-sabre': (g, m) => {
    grip(g, m, 0.2);
    g.add(ball(0.09, flatMat('#38bdf8'), 0, -0.13, 0.06));
    g.add(slab([[-0.07, -0.14], [0.08, -0.14], [0.14, -0.7], [0.09, -1.04], [0.14, -1.14], [0, -1.42], [-0.07, -1.0]], 0.04, toonMat('#1e1b4b')), zigzag([[0, -0.24], [0.08, -0.56], [-0.02, -0.7], [0.07, -1.02], [0, -1.24]], 0.03, flatMat('#c4b5fd'), 0.04));
    for (const o of g.children) { o.position.y *= 0.9; o.scale.y *= 0.9; }
  },
  'wisdom-sabre': (g, m) => {
    grip(g, m, 0.24);
    g.add(torus(0.12, 0.028, toonMat('#fde047'), 0, -0.14), ball(0.075, flatMat('#38bdf8'), 0, -0.14, 0.07));
    g.add(slab([[-0.11, -0.26], [0.11, -0.26], [0.1, -1.18], [0, -1.52], [-0.1, -1.18]], 0.035, toonMat('#312e81')), box(0.05, 1.04, 0.045, m.core, 0, -0.78));
    for (const [y, c] of [[-0.5, '#38bdf8'], [-0.8, '#a78bfa'], [-1.1, '#fde047']] as const) g.add(gem(0.055, flatMat(c), 0, y, 0.05));
    for (const s of [-1, 1]) g.add(petal(0.3, 0.1, flatMat('#e9d5ff'), s * 0.08, -0.18, 0, -Math.PI / 2 + s * 1.1));
    for (const o of g.children) { o.position.y *= 0.84; o.scale.y *= 0.84; }
  },
  // time_leaper: a short lash, a weighted chain, a shadow-thorn whip, then the unseen hand.
  'short-lash': (g, m) => {
    grip(g, m, 0.1);
    g.add(zigzag([[0, -0.12], [0.1, -0.36], [-0.06, -0.58], [0.04, -0.76]], 0.055, toonMat('#57534e')));
  },
  'weighted-chain': (g, m) => {
    grip(g, m, 0.14);
    chain(g, [[0, -0.14], [0.14, -0.44], [-0.04, -0.76]], 0.055, toonMat('#94a3b8'));
    g.add(ball(0.11, toonMat('#f97316'), -0.05, -0.9), cone(0.05, 0.16, m.core, -0.05, -1.04, 0, Math.PI));
  },
  'thorn-whip': (g, m) => {
    grip(g, m, 0.16);
    const pts: Pt[] = [[0, -0.14], [0.2, -0.38], [-0.14, -0.64], [0.14, -0.92], [-0.02, -1.14]];
    g.add(zigzag(pts, 0.095, toonMat('#4c1d95')), zigzag(pts, 0.025, flatMat('#e9d5ff'), 0.05));
    for (const [x, y] of pts.slice(1)) g.add(cone(0.05, 0.16, toonMat('#2e1065'), x + (x > 0 ? 0.08 : -0.08), y, 0, x > 0 ? -Math.PI / 2 : Math.PI / 2));
    g.add(gem(0.07, m.core, -0.02, -1.22, 0, 1.5));
    for (const o of g.children) { o.position.y *= 0.9; o.scale.y *= 0.9; }
  },
  'unseen-hand': (g, m) => {
    grip(g, m, 0.18);
    const pts: Pt[] = [[0, -0.14], [-0.14, -0.36], [0.14, -0.58], [0, -0.8]];
    g.add(zigzag(pts, 0.15, toonMat('#2e1065')), zigzag(pts, 0.035, flatMat('#c084fc'), 0.08));
    g.add(ball(0.17, toonMat('#3b0764'), 0, -0.9));
    for (let i = 0; i < 4; i++) g.add(zigzag([[(i - 1.5) * 0.09, -0.96], [(i - 1.5) * 0.19, -1.14], [(i - 1.5) * 0.14, -1.3]], 0.065, toonMat('#4c1d95')));
    g.add(ball(0.055, m.core, 0, -0.9, 0.18), torus(0.24, 0.014, flatMat('#c084fc'), 0, -0.9));
    for (const o of g.children) { o.position.y *= 0.78; o.scale.y *= 0.78; }
    for (const o of g.children) { o.position.y *= 0.9; o.scale.y *= 0.9; }
  },
  // tower_bam: a short needle, the red thorn needle, the black needle, then the needle crowned with shinsu.
  'short-needle': (g, m) => {
    grip(g, m, 0.1);
    blade(g, m, 0.9, 0.065, toonMat('#cbd5e1'), m.core);
  },
  'thorn-needle': (g, m) => {
    grip(g, m, 0.14);
    blade(g, m, 1.02, 0.09, toonMat('#b91c1c'), flatMat('#fca5a5'));
    for (const [s, y] of [[1, -0.34], [-1, -0.56]] as const) g.add(slab([[s * 0.04, y], [s * 0.2, y - 0.02], [s * 0.04, y - 0.2]], 0.035, toonMat('#dc2626')));
  },
  'midnight-needle': (g, m) => {
    grip(g, m, 0.2);
    g.add(torus(0.1, 0.025, toonMat('#a855f7'), 0, -0.14));
    blade(g, m, 1.12, 0.11, toonMat('#111827'), flatMat('#a855f7'));
    for (const y of [-0.5, -0.82]) g.add(torus(0.1, 0.016, flatMat('#38bdf8'), 0, y));
  },
  'shinsu-needle': (g, m) => {
    grip(g, m, 0.22);
    g.add(torus(0.14, 0.025, m.guard, 0, -0.14));
    blade(g, m, 1.18, 0.13, toonMat('#e0f2fe'), flatMat('#ef4444'));
    for (const s of [-1, 1]) g.add(zigzag([[s * 0.08, -0.2], [s * 0.26, -0.44], [s * 0.2, -0.66], [s * 0.3, -0.86]], 0.04, flatMat('#38bdf8')), ball(0.065, flatMat('#38bdf8'), s * 0.3, -0.94));
    g.add(gem(0.07, flatMat('#fde047'), 0, -0.24, 0.07));
  },
  // mount_hua: a training sword, a plum jian, the blooming jian, then twenty-four blossoms.
  'wooden-jian': (g, m) => {
    grip(g, m, 0.14);
    blade(g, m, 0.94, 0.11, toonMat('#a16207'), toonMat('#713f12'));
  },
  'plum-jian': (g, m) => {
    grip(g, m, 0.18);
    blade(g, m, 1.12, 0.1, toonMat('#e2e8f0'), flatMat('#db2777'));
    blossom(g, 0.1, flatMat('#f472b6'), flatMat('#fde047'), 0, -0.13, 0.08);
    g.add(zigzag([[0, 0.22], [0.14, 0.32], [0.12, 0.5]], 0.04, flatMat('#be185d')));
  },
  'blooming-jian': (g, m) => {
    grip(g, m, 0.2);
    blade(g, m, 1.16, 0.11, toonMat('#fbcfe8'), flatMat('#be185d'));
    for (const [x, y, r] of [[0, -0.13, 0.12], [0.12, -0.54, 0.09], [-0.12, -0.84, 0.08]] as const) blossom(g, r, flatMat('#f472b6'), m.core, x, y, 0.06);
  },
  'mountain-jian': (g, m) => {
    grip(g, m, 0.24);
    blade(g, m, 1.24, 0.13, toonMat('#f8fafc'), flatMat('#ec4899'));
    g.add(zigzag([[-0.02, -0.14], [0.14, -0.4], [0.08, -0.6], [0.2, -0.82]], 0.035, toonMat('#57281a'), 0.04));
    for (const [x, y, r] of [[0, -0.13, 0.15], [0.17, -0.42, 0.11], [-0.14, -0.68, 0.1], [0.22, -0.85, 0.12], [-0.13, -1.08, 0.08]] as const) blossom(g, r, flatMat(y < -0.6 ? '#fbcfe8' : '#f472b6'), flatMat('#fde047'), x, y, 0.07);
  },
  // reader_omniscient: the reading phone, a bookmark blade, the scenario tome-blade, then the unbroken faith.
  'reading-phone': (g, m) => {
    g.add(box(0.2, 0.36, 0.06, toonMat('#1f2937'), 0, -0.14), box(0.15, 0.28, 0.07, flatMat('#bae6fd'), 0, -0.14));
    for (const y of [-0.06, -0.12, -0.18]) g.add(box(0.1, 0.018, 0.075, flatMat(DARK), 0, y));
    g.add(gem(0.025, m.core, 0.14, -0.34));
  },
  'bookmark-blade': (g, m) => {
    grip(g, m, 0.12);
    g.add(slab([[-0.09, -0.12], [0.09, -0.12], [0.09, -1.0], [0, -0.86], [-0.09, -1.0]], 0.03, toonMat('#a5b4fc')), box(0.022, 0.64, 0.04, m.core, 0, -0.45), torus(0.055, 0.016, m.guard, 0, -0.24, 0.03));
  },
  'scenario-blade': (g, m) => {
    grip(g, m, 0.2);
    g.add(box(0.32, 0.24, 0.1, toonMat('#1e293b'), 0, -0.23), box(0.25, 0.18, 0.12, flatMat('#f8fafc'), 0.02, -0.23));
    g.add(slab([[-0.07, -0.34], [0.07, -0.34], [0.07, -1.1], [0, -1.32], [-0.07, -1.1]], 0.035, toonMat('#e2e8f0')), box(0.02, 0.8, 0.045, flatMat('#6366f1'), 0, -0.74));
  },
  'faith-blade': (g, m) => {
    grip(g, m, 0.26);
    for (const s of [-1, 1]) g.add(petal(0.36, 0.13, flatMat('#f8fafc'), 0, -0.13, -0.02, -Math.PI / 2 + s * 1.25));
    g.add(gem(0.09, flatMat('#6366f1'), 0, -0.14, 0.07));
    blade(g, m, 1.24, 0.15, toonMat('#f8fafc'), flatMat('#38bdf8'));
    for (const y of [-0.45, -0.72, -0.99]) g.add(star(0.065, flatMat('#c7d2fe'), 0, y, 0.04, 4, 0.3));
  },
} satisfies Record<string, WeaponMaker>;

export const HEADS_C = {
  /** A tall gold forelock over a band carrying a six-point array plate. */
  arrayCrest: (g, a) => {
    g.add(box(0.9, 0.07, 0.82, toonMat('#1f2937'), 0, 0.31), torus(0.17, 0.028, toonMat('#fde047'), 0, 0.49, 0.42), star(0.15, a, 0, 0.49, 0.42, 6, 0.4));
    g.add(zigzag([[-0.04, 0.6], [0.04, 0.84], [0.26, 0.92], [0.36, 0.78]], 0.075, toonMat('#fde047')));
  },
  /** A blue brow band with two silver wings and a flowing mane plume. */
  skyMane: (g, a) => {
    g.add(box(0.9, 0.1, 0.82, toonMat('#1d4ed8'), 0, 0.31), gem(0.09, a, 0, 0.34, 0.46, 1.4));
    for (const s of [-1, 1]) for (const [len, t, y] of [[0.56, 0.5, 0.34], [0.46, 0.2, 0.26], [0.36, -0.1, 0.2]] as const) g.add(petal(len, 0.14, flatMat('#f8fafc'), s * 0.46, y, 0.1, Math.PI / 2 - s * (Math.PI / 2 - t)));
    g.add(zigzag([[0, 0.36], [0.06, 0.7], [-0.16, 0.9], [-0.46, 0.86], [-0.6, 0.66]], 0.13, flatMat('#38bdf8'), -0.1));
  },
  /** An hourglass on the brow between two clock hands. */
  hourCrest: (g, a) => {
    const gold = toonMat('#facc15');
    g.add(box(0.9, 0.07, 0.82, toonMat('#14532d'), 0, 0.31));
    g.add(slab([[-0.14, 0.66], [0.14, 0.66], [-0.14, 0.38], [0.14, 0.38]], 0.07, a, 0.42), box(0.34, 0.05, 0.1, gold, 0, 0.68, 0.42), box(0.34, 0.05, 0.1, gold, 0, 0.37, 0.42));
    for (const s of [-1, 1]) g.add(slab([[s * 0.2, 0.34], [s * 0.3, 0.34], [s * 0.66, 0.86], [s * 0.5, 0.74]], 0.05, gold, 0.3));
    for (const o of g.children) if (o.position.y > 0.5) o.position.y -= 0.06;
  },
  /** Swept dark horns over a scale band, a tongue of flame between. */
  emberHorns: (g, a) => {
    g.add(box(0.9, 0.08, 0.82, toonMat('#111827'), 0, 0.31));
    for (const s of [-1, 1]) g.add(zigzag([[s * 0.36, 0.34], [s * 0.6, 0.56], [s * 0.62, 0.84]], 0.13, toonMat('#1f2937'), 0.1), cone(0.065, 0.24, flatMat('#ef4444'), s * 0.61, 0.95, 0.1));
    for (const x of [-0.24, 0, 0.24]) g.add(gem(0.07, a, x, 0.33, 0.45));
    g.add(petal(0.4, 0.2, flatMat('#f97316'), 0, 0.38, 0.4, Math.PI / 2), petal(0.22, 0.11, flatMat('#fde047'), 0, 0.38, 0.43, Math.PI / 2));
    for (const o of g.children) if (o.position.y > 0.5) o.position.y -= 0.1;
  },
  /** A strap with a jeweller's loupe, a sprout of copper aerial and a bulb. */
  loupeRig: (g, a) => {
    g.add(box(0.92, 0.09, 0.84, toonMat('#78350f'), 0, 0.33), torus(0.15, 0.045, toonMat('#f59e0b'), -0.24, 0.45, 0.45), ball(0.08, flatMat('#bae6fd'), -0.24, 0.45, 0.44));
    g.add(box(0.035, 0.42, 0.035, toonMat('#f59e0b'), 0.34, 0.58, 0.1, -0.28), ball(0.12, flatMat('#fde047'), 0.4, 0.83, 0.1), torus(0.07, 0.022, a, 0.37, 0.72, 0.1));
    g.add(box(0.3, 0.16, 0.08, toonMat('#365314'), 0.18, 0.44, 0.43), ball(0.035, a, 0.12, 0.44, 0.49), ball(0.035, flatMat('#f97316'), 0.24, 0.44, 0.49));
  },
  /** A water droplet jewel between two slim curled horns. */
  dropletHorns: (g, a) => {
    g.add(box(0.9, 0.06, 0.82, toonMat('#312e81'), 0, 0.3));
    g.add(slab([[0, 0.76], [-0.15, 0.48], [-0.09, 0.36], [0.09, 0.36], [0.15, 0.48]], 0.09, flatMat('#67e8f9'), 0.42), ball(0.04, flatMat('#ffffff'), -0.05, 0.5, 0.49));
    for (const s of [-1, 1]) g.add(zigzag([[s * 0.34, 0.34], [s * 0.56, 0.54], [s * 0.54, 0.76], [s * 0.38, 0.84]], 0.085, toonMat('#f8fafc'), 0.14), gem(0.06, a, s * 0.38, 0.86, 0.14));
  },
  /** A dark band with a turning arrow and a splinter of clock glass. */
  rewindBand: (g, a) => {
    g.add(box(0.9, 0.1, 0.82, toonMat('#111827'), 0, 0.31));
    g.add(torus(0.18, 0.045, toonMat('#f97316'), -0.18, 0.5, 0.43, Math.PI * 1.55, Math.PI * 0.2), cone(0.08, 0.14, flatMat('#f97316'), 0, 0.55, 0.43, Math.PI), gem(0.05, a, -0.18, 0.5, 0.45));
    g.add(slab([[0.2, 0.34], [0.46, 0.88], [0.4, 0.5], [0.56, 0.62], [0.36, 0.34]], 0.04, flatMat('#e9d5ff'), 0.36), zigzag([[-0.46, 0.3], [-0.6, 0.06], [-0.52, -0.16]], 0.07, flatMat('#c084fc'), 0.1));
  },
  /** A red thorn crescent at one side with a small shinsu bead. */
  thornClasp: (g, a) => {
    g.add(box(0.9, 0.06, 0.82, toonMat('#172554'), 0, 0.3));
    g.add(torus(0.22, 0.05, toonMat('#dc2626'), 0.28, 0.5, 0.4, Math.PI * 1.3, -Math.PI * 0.15));
    for (const t of [0.2, 1.3, 2.4]) g.add(cone(0.05, 0.2, toonMat('#ef4444'), 0.28 + Math.cos(t) * 0.31, 0.5 + Math.sin(t) * 0.31, 0.4, t - Math.PI / 2));
    g.add(ball(0.09, flatMat('#38bdf8'), 0.28, 0.5, 0.42), ball(0.03, a, 0.25, 0.53, 0.51), gem(0.06, a, -0.3, 0.42, 0.44, 1.5));
  },
  /** A topknot held by a flowering plum branch, two ribbons trailing. */
  plumBranchPin: (g, a) => {
    g.add(box(0.9, 0.06, 0.82, toonMat('#9d174d'), 0, 0.3), ball(0.2, toonMat('#57281a'), 0, 0.56, -0.06));
    g.add(zigzag([[-0.56, 0.5], [-0.1, 0.6], [0.3, 0.76], [0.52, 0.74]], 0.05, toonMat('#713f12'), 0.14));
    for (const [x, y, r] of [[-0.46, 0.53, 0.12], [0.34, 0.8, 0.15], [0.54, 0.69, 0.09]] as const) blossom(g, r, flatMat('#f9a8d4'), a, x, y, 0.2);
    for (const s of [-1, 1]) g.add(zigzag([[s * 0.46, 0.3], [s * 0.6, 0.04], [s * 0.54, -0.24]], 0.07, flatMat('#db2777'), 0));
  },
  /** Two white horns and a single star over the brow. */
  storyHorns: (g, a) => {
    g.add(box(0.9, 0.06, 0.82, toonMat('#1e293b'), 0, 0.3), star(0.15, a, 0, 0.48, 0.43, 4, 0.3), gem(0.05, flatMat('#ffffff'), 0, 0.48, 0.47));
    for (const s of [-1, 1]) g.add(slab([[s * 0.26, 0.3], [s * 0.46, 0.3], [s * 0.66, 0.6], [s * 0.6, 0.94], [s * 0.48, 0.62]], 0.1, toonMat('#f8fafc'), 0.12), box(0.18, 0.045, 0.13, flatMat('#6366f1'), s * 0.5, 0.48, 0.12, s * 0.8));
  },
} satisfies Record<string, HeadMaker>;

export const BACKS_C = {
  /** A great transmutation array with stone spikes rising out of it. */
  'transmute-array': (g, a, b) => {
    for (const r of [0.72, 1.06]) g.add(torus(r, 0.028, a, 0, 0.38, -0.36));
    for (const spin of [0, Math.PI]) g.add(...[0, 1, 2].map((i) => {
      const p = (k: number): Pt => [Math.cos(spin + Math.PI / 2 + (k * Math.PI * 2) / 3) * 0.72, 0.38 + Math.sin(spin + Math.PI / 2 + (k * Math.PI * 2) / 3) * 0.72];
      return zigzag([p(i), p(i + 1)], 0.026, b, -0.34);
    }));
    for (const s of [-1, 1]) for (const [x, y, t, len] of [[0.82, -0.12, -0.5, 0.56], [1.02, 0.0, -0.9, 0.42], [0.6, -0.2, -0.2, 0.36]] as const) g.add(cone(0.11, len, toonMat('#a8a29e'), s * x, y, -0.3, s * t));
  },
  /** The winged horse's stars joined up, great wings behind. */
  'winged-constellation': (g, a, b) => {
    for (const s of [-1, 1]) for (const [len, t] of [[1.14, 0.62], [1.06, 0.3], [0.9, -0.02], [0.7, -0.34]] as const) g.add(petal(len, 0.22, flatMat('#f8fafc'), s * 0.22, 0.34, -0.42, Math.PI / 2 - s * (Math.PI / 2 - t)));
    const pts: Pt[] = [[-1.0, 0.92], [-0.55, 1.14], [-0.12, 0.96], [0.3, 1.24], [0.72, 1.08], [1.02, 0.72]];
    g.add(zigzag(pts, 0.022, a, -0.34));
    for (const [x, y] of pts) g.add(star(0.12, b, x, y, -0.3, 4, 0.3), ball(0.04, a, x, y, -0.27));
    shrink(g, 0.88);
  },
  /** Knives hung motionless in a ring of hour marks. */
  'frozen-knives': (g, a, b) => {
    g.add(torus(0.6, 0.02, a, 0, 0.38, -0.36));
    for (let i = 0; i < 12; i++) {
      const t = (i * Math.PI) / 6;
      const at = (r: number, side: number): Pt => [Math.cos(t) * r - Math.sin(t) * side, 0.38 + Math.sin(t) * r + Math.cos(t) * side];
      g.add(slab([at(0.66, 0), at(0.86, 0.07), at(1.18, 0.06), at(1.18, -0.06), at(0.86, -0.07)], 0.035, toonMat('#e2e8f0'), -0.34));
      g.add(box(0.08, 0.12, 0.05, i % 3 ? b : a, ...at(1.24, 0), -0.34, t - Math.PI / 2));
    }
    shrink(g, 0.82);
  },
  /** A fire dragon coiling up behind the shoulders, jaws open. */
  'ember-dragon': (g, a, b) => {
    const pts: Pt[] = [[0.3, -0.2], [1.0, 0.1], [0.96, 0.66], [0.4, 0.86], [-0.5, 0.66], [-1.02, 0.86], [-1.0, 1.2], [-0.62, 1.36]];
    g.add(zigzag(pts, 0.2, a, -0.42), zigzag(pts, 0.09, flatMat('#f97316'), -0.3));
    for (const [x, y] of pts.slice(1, -1)) g.add(petal(0.3, 0.14, flatMat('#fde047'), x, y, -0.45, Math.atan2(y - 0.4, x)));
    g.add(slab([[-0.72, 1.46], [-0.22, 1.48], [-0.4, 1.36], [-0.24, 1.2], [-0.72, 1.24]], 0.08, a, -0.34), gem(0.06, flatMat('#ffffff'), -0.52, 1.4, -0.27));
    for (const t of [1.7, 2.3]) g.add(cone(0.06, 0.26, b, -0.66 + Math.cos(t) * 0.18, 1.44 + Math.sin(t) * 0.14, -0.36, t - Math.PI / 2));
    shrink(g, 0.8);
  },
  /** A molecule lattice round a small rocket's trail. */
  'molecule-lattice': (g, a, b) => {
    const pts: Pt[] = [[-0.56, -0.1], [-1.05, 0.34], [-0.8, 0.94], [-0.22, 1.22], [0.42, 1.12], [0.96, 0.76], [1.08, 0.16], [0.6, -0.14]];
    pts.forEach(([x, y], i) => {
      const next = pts[(i + 1) % pts.length];
      if (i < pts.length - 1) g.add(zigzag([[x, y], next], 0.035, a, -0.38));
      g.add(ball(i % 2 ? 0.12 : 0.17, i % 2 ? b : a, x, y, -0.36));
    });
    g.add(torus(0.62, 0.018, b, 0, 0.42, -0.4), zigzag([[-0.8, 0.94], [-0.3, 0.6]], 0.035, a, -0.4), zigzag([[0.96, 0.76], [0.4, 0.56]], 0.035, a, -0.4));
  },
  /** A devouring whirl of arcs with slime beads flung off it. */
  'devour-vortex': (g, a, b) => {
    for (let i = 0; i < 6; i++) {
      const t0 = (i * Math.PI) / 3;
      const pts: Pt[] = Array.from({ length: 6 }, (_, k) => {
        const t = t0 + k * 0.34, r = 0.34 + k * 0.17;
        return [Math.cos(t) * r, 0.38 + Math.sin(t) * r] as const;
      });
      g.add(zigzag(pts, 0.085, i % 2 ? a : b, -0.38));
      const [x, y] = pts[5];
      g.add(ball(0.085, flatMat('#67e8f9'), x, y, -0.34), ball(0.028, flatMat('#ffffff'), x - 0.02, y + 0.03, -0.26));
    }
  },
  /** Looping arrows that turn back on themselves, shadow fingers below. */
  'return-loop': (g, a, b) => {
    for (const [r, from, m] of [[1.08, 0.4, a], [0.82, 3.6, b]] as const) {
      g.add(torus(r, 0.05, m, 0, 0.38, -0.36, Math.PI * 1.45, from));
      const end = from + Math.PI * 1.45;
      g.add(cone(0.14, 0.3, m, Math.cos(end) * r, 0.38 + Math.sin(end) * r, -0.36, end));
    }
    for (const s of [-1, 1]) for (const [x, y] of [[0.9, 1.0], [1.18, 0.56], [1.1, -0.02]] as const) g.add(zigzag([[s * 0.2, 0.1], [s * x * 0.6, y * 0.6 + 0.14], [s * x, y]], 0.09, toonMat('#3b0764'), -0.45), ball(0.085, toonMat('#3b0764'), s * x, y, -0.44));
  },
  /** Five shinsu spheres in an arch, threaded with a red thorn. */
  'shinsu-spheres': (g, a, b) => {
    const red = flatMat('#ef4444');
    for (let i = 0; i < 5; i++) {
      const t = -0.15 + (i * (Math.PI + 0.3)) / 4;
      const x = Math.cos(t) * 1.02, y = 0.34 + Math.sin(t) * 0.94;
      g.add(ball(0.16, a, x, y, -0.36), ball(0.05, b, x - 0.05, y + 0.06, -0.21), torus(0.23, 0.016, b, x, y, -0.34));
    }
    g.add(torus(0.6, 0.03, red, 0, 0.36, -0.42));
    for (let i = 0; i < 8; i++) {
      const t = (i * Math.PI) / 4;
      g.add(cone(0.05, 0.2, red, Math.cos(t) * 0.68, 0.36 + Math.sin(t) * 0.68, -0.42, t - Math.PI / 2));
    }
  },
  /** An old plum tree spreading behind, in full flower. */
  'plum-tree': (g, a, b) => {
    const wood = toonMat('#57281a');
    for (const [pts, w] of [[[[0, -0.2], [-0.2, 0.3], [-0.72, 0.66], [-1.12, 1.1]], 0.11], [[[0, 0.1], [0.34, 0.66], [0.84, 0.8], [1.14, 1.18]], 0.09], [[[-0.3, 0.4], [-0.16, 0.96], [0.12, 1.3]], 0.07], [[[0.3, 0.6], [1.12, 0.34]], 0.06], [[[-0.66, 0.62], [-1.16, 0.38]], 0.06]] as const) g.add(zigzag(pts, w, wood, -0.42));
    ([[-1.12, 1.1], [1.14, 1.18], [0.12, 1.3], [1.12, 0.34], [-1.16, 0.38], [-0.66, 0.9], [0.7, 1.04], [-0.3, 1.16]] as const).forEach(([x, y], i) => blossom(g, i < 5 ? 0.2 : 0.14, i % 2 ? b : a, flatMat('#fde047'), x, y, -0.36));
  },
  /** The wall between reader and story, cracked into flying panes. */
  'fourth-wall': (g, a, b) => {
    for (const [x, y, w, h, t] of [[-0.92, 0.9, 0.46, 0.5, 0.24], [-1.04, 0.24, 0.38, 0.46, -0.18], [0.94, 0.86, 0.44, 0.52, -0.22], [1.02, 0.2, 0.4, 0.44, 0.2], [-0.32, 1.24, 0.42, 0.32, -0.12], [0.36, 1.26, 0.4, 0.34, 0.16]] as const) {
      g.add(box(w, h, 0.035, a, x, y, -0.4, t), box(w - 0.08, h - 0.08, 0.04, toonMat('#1e1b4b'), x, y, -0.39, t));
      for (const dy of [-0.08, 0, 0.08]) g.add(box(w * 0.55, 0.022, 0.02, b, x, y + dy, -0.36, t));
    }
    g.add(zigzag([[-0.6, -0.06], [-0.4, 0.4], [-0.66, 0.62]], 0.025, b, -0.34), zigzag([[0.6, -0.06], [0.42, 0.34], [0.66, 0.66]], 0.025, b, -0.34), star(0.5, a, 0, 0.6, -0.46, 4, 0.14));
  },
} satisfies Record<string, BackMaker>;
