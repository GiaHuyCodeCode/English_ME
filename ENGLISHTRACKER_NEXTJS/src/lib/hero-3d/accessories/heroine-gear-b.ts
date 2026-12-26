// Weapons, ★4 headgear and ★4 back effects for the group 2B heroines.
// Staves (staff / wand kinds) grow along +Y; everything else hangs along -Y. Off-hand pieces stay short, so the guard never
// raises a second weapon across the face.
import { DARK, zigzag, type Pt } from './signature-gear';
import { ball, blossom, box, chain, cone, flatMat, gem, grip, petal, shaft, slab, star, toonMat, torus, type BackMaker, type HeadMaker, type WeaponMaker } from './heroine-kit';

/** Points round a circle, for arcs drawn as chains or zigzags. */
const arc = (r: number, from: number, to: number, n: number, x = 0, y = 0): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = from + ((to - from) * i) / n;
    return [x + Math.cos(t) * r, y + Math.sin(t) * r] as const;
  });

export const WEAPONS_B = {
  // eternal_elf: a sprouting staff, a moon crook, then the great ring of the long ages.
  'sprout-staff': (g, m) => {
    shaft(g, m, 0.9, 0.055);
    g.add(gem(0.1, flatMat('#ef4444'), 0, 1.04, 0, 1.3));
    for (const s of [-1, 1]) g.add(petal(0.26, 0.13, flatMat('#4ade80'), 0, 0.93, 0, Math.PI / 2 - s * 0.9));
  },
  'moon-crook': (g, m) => {
    shaft(g, m, 0.9, 0.06);
    g.add(torus(0.2, 0.045, toonMat('#fde047'), 0, 1.12, 0, Math.PI * 1.5, Math.PI * 0.75), gem(0.11, flatMat('#ef4444'), 0, 1.12, 0, 1.25));
    g.add(gem(0.04, m.core, -0.17, 1.3), gem(0.04, m.core, 0.17, 1.3));
  },
  'era-staff': (g, m) => {
    shaft(g, m, 0.9, 0.065);
    g.add(torus(0.25, 0.035, toonMat('#fde047'), 0, 1.18), torus(0.33, 0.012, m.core, 0, 1.18), gem(0.13, flatMat('#ef4444'), 0, 1.18, 0, 1.3));
    for (let i = 0; i < 4; i++) {
      const t = Math.PI / 4 + (i * Math.PI) / 2;
      g.add(star(0.08, m.edge, Math.cos(t) * 0.33, 1.18 + Math.sin(t) * 0.33, 0.02, 4, 0.3));
    }
    blossom(g, 0.11, flatMat('#60a5fa'), flatMat('#fde047'), 0, 0.88, 0.08);
  },
  // crimson_explosion: an ember wand-staff, a clawed crook, then the cataclysm core.
  'ember-staff': (g, m) => {
    shaft(g, m, 0.88, 0.07);
    g.add(ball(0.13, flatMat('#ef4444'), 0, 1.04), box(0.04, 0.2, 0.06, m.guard, -0.13, 0.96, 0, 0.35), box(0.04, 0.2, 0.06, m.guard, 0.13, 0.96, 0, -0.35));
  },
  'ember-crook': (g, m) => {
    shaft(g, m, 0.88, 0.08);
    const wood = toonMat('#7c2d12');
    g.add(zigzag([[0, 0.9], [-0.2, 1.04], [-0.22, 1.24], [-0.06, 1.38], [0.16, 1.34], [0.2, 1.2]], 0.07, wood));
    g.add(ball(0.13, flatMat('#ef4444'), 0.01, 1.14), ball(0.055, m.core, 0.01, 1.14, 0.12));
  },
  'cataclysm-staff': (g, m) => {
    shaft(g, m, 0.88, 0.08);
    const wood = toonMat('#431407');
    for (const s of [-1, 1]) g.add(zigzag([[0, 0.88], [s * 0.24, 1.0], [s * 0.28, 1.22], [s * 0.14, 1.36]], 0.065, wood));
    g.add(star(0.29, flatMat('#f97316'), 0, 1.16, -0.02, 8, 0.55), ball(0.14, flatMat('#ef4444'), 0, 1.16, 0.02), ball(0.06, m.core, 0, 1.16, 0.16));
    g.add(torus(0.12, 0.022, toonMat('#fde047'), 0, 0.72));
  },
  // scarf_sentinel: segmented snap blades, each star a broader one; the off hand holds only the trigger grip.
  'recruit-blade': (g, m) => {
    grip(g, m, 0.12);
    g.add(slab([[-0.055, -0.12], [0.055, -0.12], [0.055, -0.98], [-0.055, -1.08]], 0.035, toonMat('#cbd5e1')));
    for (const y of [-0.4, -0.7]) g.add(box(0.13, 0.018, 0.045, flatMat(DARK), 0, y, 0, 0.5));
  },
  'scout-blade': (g, m) => {
    grip(g, m, 0.16);
    g.add(box(0.17, 0.14, 0.13, toonMat('#475569'), 0, -0.17));
    g.add(slab([[-0.075, -0.22], [0.075, -0.22], [0.075, -1.18], [-0.075, -1.34]], 0.04, toonMat('#e2e8f0')), box(0.02, 0.9, 0.05, m.edge, 0.04, -0.72));
    for (const y of [-0.46, -0.72, -0.98]) g.add(box(0.17, 0.02, 0.05, flatMat(DARK), 0, y, 0, 0.5));
  },
  'gale-blade': (g, m) => {
    grip(g, m, 0.2);
    g.add(box(0.2, 0.16, 0.14, toonMat('#334155'), 0, -0.18), torus(0.07, 0.02, flatMat('#dc2626'), 0.14, -0.18));
    g.add(slab([[-0.1, -0.24], [0.1, -0.24], [0.1, -1.14], [-0.1, -1.34]], 0.045, toonMat('#f8fafc')), box(0.028, 0.92, 0.055, flatMat('#34d399'), 0.05, -0.71));
    for (const y of [-0.52, -0.82, -1.12]) g.add(box(0.22, 0.022, 0.055, flatMat(DARK), 0, y, 0, 0.5));
    g.add(zigzag([[0.14, -0.4], [0.24, -0.7], [0.16, -0.78], [0.26, -1.08]], 0.028, flatMat('#a7f3d0')));
  },
  'trigger-grip': (g, m) => {
    grip(g, m, 0.14);
    g.add(box(0.15, 0.13, 0.12, toonMat('#475569'), 0, -0.16), torus(0.07, 0.018, m.edge, 0.12, -0.13));
  },
  // moon_sailor: heart wand, crescent wand, then the moon-prism rod.
  'heart-wand': (g, m) => {
    shaft(g, m, 0.82, 0.05);
    const pink = flatMat('#f472b6');
    g.add(slab([[0, 0.9], [-0.19, 1.08], [-0.13, 1.21], [0, 1.13], [0.13, 1.21], [0.19, 1.08]], 0.07, pink), gem(0.045, m.core, 0, 1.06, 0.07));
  },
  'crescent-wand': (g, m) => {
    shaft(g, m, 0.86, 0.05);
    g.add(torus(0.21, 0.055, toonMat('#fde047'), 0, 1.13, 0, Math.PI * 1.45, Math.PI * 0.78), gem(0.09, flatMat('#f472b6'), 0, 1.11, 0, 1.2));
    for (const s of [-1, 1]) g.add(petal(0.26, 0.1, flatMat('#f8fafc'), s * 0.04, 0.87, 0.03, Math.PI / 2 - s * 1.25));
  },
  'moonprism-rod': (g, m) => {
    shaft(g, m, 0.86, 0.06);
    const gold = toonMat('#fde047');
    g.add(torus(0.24, 0.06, gold, -0.02, 1.17, 0, Math.PI * 1.35, Math.PI * 0.55), gem(0.13, flatMat('#f9a8d4'), 0.04, 1.17, 0, 1.25), gem(0.05, m.core, 0.04, 1.17, 0.12));
    g.add(star(0.09, gold, 0.17, 1.4, 0, 5, 0.45));
    for (const s of [-1, 1]) for (const [t, len] of [[1.05, 0.36], [1.55, 0.26]] as const) g.add(petal(len, 0.1, flatMat('#f8fafc'), s * 0.05, 0.9, 0.02, Math.PI / 2 - s * t));
  },
  // clock_spirit: flintlocks with a clock that grows; the off hand holds a pocket watch.
  'minute-pistol': (g, m) => {
    g.add(box(0.11, 0.22, 0.09, toonMat('#451a03'), 0.07, 0.02, 0, 0.5), box(0.13, 0.34, 0.11, toonMat('#1f2937'), 0, -0.18), box(0.07, 0.34, 0.07, m.guard, 0, -0.48), torus(0.06, 0.016, m.guard, 0.09, -0.16));
  },
  'hour-musket': (g, m) => {
    g.add(box(0.11, 0.26, 0.09, toonMat('#451a03'), 0.09, 0.04, 0, 0.6), box(0.14, 0.4, 0.11, toonMat('#1f2937'), 0, -0.2), box(0.08, 0.62, 0.08, toonMat('#facc15'), 0, -0.68), box(0.13, 0.05, 0.12, m.guard, 0, -1.0));
    g.add(torus(0.09, 0.022, m.guard, 0, -0.2, 0.08), box(0.015, 0.07, 0.02, m.core, 0, -0.17, 0.09), box(0.05, 0.015, 0.02, m.core, 0.02, -0.2, 0.09));
  },
  'zero-hour-rifle': (g, m) => {
    g.add(box(0.12, 0.3, 0.1, toonMat('#2c050d'), 0.11, 0.06, 0, 0.6), box(0.15, 0.44, 0.12, toonMat('#2c050d'), 0, -0.2), box(0.09, 0.82, 0.09, toonMat('#facc15'), 0, -0.82), box(0.03, 0.8, 0.1, flatMat('#e11d48'), 0, -0.8), box(0.16, 0.06, 0.14, m.guard, 0, -1.24));
    g.add(ball(0.12, flatMat('#f8fafc'), 0, -0.22, 0.07), torus(0.16, 0.03, toonMat('#facc15'), 0, -0.22, 0.12));
    for (let i = 0; i < 8; i++) g.add(box(0.04, 0.07, 0.04, m.guard, Math.cos((i * Math.PI) / 4) * 0.21, -0.22 + Math.sin((i * Math.PI) / 4) * 0.21, 0.08, (i * Math.PI) / 4 - Math.PI / 2));
    g.add(box(0.018, 0.12, 0.02, flatMat(DARK), 0, -0.17, 0.2), box(0.09, 0.018, 0.02, flatMat(DARK), 0.04, -0.22, 0.2));
  },
  'pocket-watch': (g, m) => {
    g.add(torus(0.035, 0.012, m.guard, 0, -0.05), ball(0.09, toonMat('#facc15'), 0, -0.18), torus(0.1, 0.022, m.guard, 0, -0.18, 0.06), box(0.014, 0.08, 0.02, flatMat(DARK), 0, -0.15, 0.1), box(0.06, 0.014, 0.02, flatMat(DARK), 0.02, -0.18, 0.1));
  },
  // quantum_bunny: a bookmark quill, a director's slate blade, then the quill of observed light.
  'script-quill': (g, m) => {
    grip(g, m, 0.1);
    g.add(box(0.035, 0.5, 0.035, m.guard, 0, -0.36), petal(0.55, 0.22, flatMat('#c4b5fd'), 0, -0.3, 0, -Math.PI / 2), cone(0.035, 0.16, flatMat(DARK), 0, -0.9, 0, Math.PI));
  },
  'slate-quill': (g, m) => {
    grip(g, m, 0.14);
    g.add(box(0.34, 0.26, 0.05, toonMat('#1e293b'), 0, -0.3), box(0.36, 0.07, 0.06, flatMat('#f8fafc'), 0, -0.16));
    for (const x of [-0.11, 0, 0.11]) g.add(box(0.035, 0.08, 0.07, flatMat(DARK), x, -0.16, 0, 0.6));
    g.add(petal(0.66, 0.26, flatMat('#a5b4fc'), 0, -0.42, 0, -Math.PI / 2), box(0.022, 0.6, 0.05, m.core, 0, -0.72), cone(0.045, 0.2, m.edge, 0, -1.16, 0, Math.PI));
  },
  'observer-quill': (g, m) => {
    grip(g, m, 0.18);
    g.add(torus(0.13, 0.025, m.guard, 0, -0.2), torus(0.18, 0.012, m.core, 0, -0.2), gem(0.07, flatMat('#884bfd'), 0, -0.2, 0.03));
    for (const [t, len, c] of [[-0.45, 0.62, '#93c5fd'], [0, 0.82, '#e9d5ff'], [0.45, 0.62, '#93c5fd']] as const) g.add(petal(len, 0.2, flatMat(c), 0, -0.34, t ? -0.02 : 0, -Math.PI / 2 + t));
    g.add(box(0.025, 0.7, 0.05, m.core, 0, -0.72), cone(0.05, 0.2, m.core, 0, -1.2, 0, Math.PI));
  },
  'paperback': (g, m) => {
    g.add(box(0.24, 0.3, 0.09, toonMat('#884bfd'), 0, -0.1), box(0.2, 0.26, 0.1, flatMat('#f8fafc'), 0.035, -0.1), box(0.05, 0.3, 0.11, m.guard, -0.11, -0.1));
  },
  // cosplay_queen: a great needle, tailor's shears, then the stage sceptre.
  'great-needle': (g, m) => {
    grip(g, m, 0.1);
    g.add(box(0.05, 0.9, 0.05, toonMat('#cbd5e1'), 0, -0.6), cone(0.035, 0.22, m.core, 0, -1.16, 0, Math.PI), torus(0.055, 0.016, m.edge, 0, -0.24));
    g.add(zigzag([[0, -0.24], [0.17, -0.34], [0.1, -0.52], [0.2, -0.68]], 0.022, flatMat('#ec4899')));
  },
  'tailor-shears': (g, m) => {
    for (const s of [-1, 1]) {
      g.add(torus(0.1, 0.035, toonMat('#ec4899'), s * 0.11, 0.04));
      g.add(slab([[s * 0.09, -0.06], [s * 0.02, -0.04], [s * -0.19, -1.06], [s * -0.1, -0.9]], 0.04, toonMat('#e2e8f0'), s * 0.025));
    }
    g.add(gem(0.06, m.guard, 0, -0.28, 0.07));
  },
  'stage-sceptre': (g, m) => {
    grip(g, m, 0.18);
    g.add(box(0.06, 0.6, 0.06, toonMat('#38bdf8'), 0, -0.45), torus(0.09, 0.022, m.guard, 0, -0.74));
    g.add(star(0.27, flatMat('#fde047'), 0, -0.98, 0, 5, 0.5, Math.PI), gem(0.09, flatMat('#ec4899'), 0, -0.98, 0.06));
    for (const s of [-1, 1]) g.add(petal(0.42, 0.14, flatMat('#f9a8d4'), 0, -0.76, -0.03, -Math.PI / 2 + s * 1.3), zigzag([[0, -0.72], [s * 0.16, -0.52], [s * 0.12, -0.34]], 0.04, flatMat('#38bdf8'), -0.04));
  },
  // idol_mage: a stage mic, a neon mic with sound rings, then the wave baton.
  'stage-mic': (g, m) => {
    grip(g, m, 0.1);
    g.add(box(0.07, 0.3, 0.07, toonMat('#334155'), 0, -0.24), ball(0.13, toonMat('#e2e8f0'), 0, -0.48), torus(0.13, 0.018, m.edge, 0, -0.48));
  },
  'neon-mic': (g, m) => {
    grip(g, m, 0.12);
    g.add(box(0.07, 0.4, 0.07, toonMat('#1f2937'), 0, -0.3), ball(0.14, flatMat('#22d3ee'), 0, -0.62));
    for (const r of [0.21, 0.29]) g.add(torus(r, 0.016, m.core, 0, -0.62, 0, Math.PI * 0.6, -Math.PI * 0.8));
    g.add(zigzag([[0.05, -0.14], [0.19, -0.26], [0.1, -0.38], [0.2, -0.46]], 0.025, flatMat('#f472b6')));
  },
  'wave-baton': (g, m) => {
    grip(g, m, 0.16);
    g.add(box(0.07, 0.78, 0.07, toonMat('#1f2937'), 0, -0.49));
    [0.18, 0.34, 0.26, 0.42, 0.22].forEach((w, i) => g.add(box(w, 0.07, 0.05, flatMat(i % 2 ? '#f8fafc' : '#22d3ee'), 0, -0.3 - i * 0.11, 0.03)));
    g.add(ball(0.12, flatMat('#22d3ee'), 0, -0.92), torus(0.18, 0.022, m.core, 0, -0.92), star(0.08, flatMat('#f472b6'), 0, -0.92, 0.14, 5, 0.45, Math.PI));
  },
  // starlight_idol: a glow stick, a star mic, then the eye-star sceptre.
  'glow-stick': (g, m) => {
    grip(g, m, 0.1);
    g.add(box(0.1, 0.56, 0.1, flatMat('#e879f9'), 0, -0.42), box(0.035, 0.52, 0.11, m.core, 0, -0.42), cone(0.07, 0.12, flatMat('#e879f9'), 0, -0.76, 0, Math.PI));
  },
  'star-mic': (g, m) => {
    grip(g, m, 0.14);
    g.add(box(0.07, 0.34, 0.07, toonMat('#2e0738'), 0, -0.28), ball(0.11, toonMat('#f8fafc'), 0, -0.52), star(0.23, flatMat('#fde047'), 0, -0.52, -0.05, 5, 0.5, Math.PI));
    for (const s of [-1, 1]) g.add(petal(0.3, 0.1, flatMat('#e879f9'), 0, -0.14, 0.02, -Math.PI / 2 + s * 1.0));
  },
  'eyestar-sceptre': (g, m) => {
    grip(g, m, 0.18);
    g.add(box(0.065, 0.56, 0.065, toonMat('#7e22ce'), 0, -0.46), torus(0.1, 0.022, m.guard, 0, -0.34));
    g.add(star(0.29, flatMat('#fde047'), 0, -0.88, -0.02, 6, 0.35, Math.PI), star(0.19, flatMat('#ec4899'), 0, -0.88, 0.03, 6, 0.4), gem(0.07, m.core, 0, -0.88, 0.08));
    g.add(torus(0.24, 0.014, m.core, 0, -0.88));
  },
  // love_breath: a ribbon-thin blade that grows longer and more winding.
  'ribbon-blade': (g, m) => {
    grip(g, m, 0.14);
    g.add(zigzag([[0, -0.14], [0.07, -0.42], [-0.06, -0.72], [0.03, -0.98]], 0.085, toonMat('#f9a8d4')), cone(0.06, 0.18, m.core, 0.04, -1.07, 0, Math.PI - 0.3));
  },
  'whip-blade': (g, m) => {
    grip(g, m, 0.16);
    const pts: Pt[] = [[0, -0.14], [0.16, -0.36], [-0.14, -0.62], [0.16, -0.9], [-0.06, -1.14]];
    g.add(zigzag(pts, 0.095, toonMat('#f472b6')), zigzag(pts, 0.025, m.core, 0.045));
    g.add(cone(0.065, 0.2, m.core, -0.09, -1.23, 0, Math.PI + 0.6));
    for (const s of [-1, 1]) g.add(petal(0.2, 0.11, flatMat('#86efac'), 0, -0.12, 0.03, -Math.PI / 2 + s * 1.3));
  },
  'heart-whip': (g, m) => {
    grip(g, m, 0.18);
    const pts: Pt[] = [[0, -0.14], [0.24, -0.34], [0.14, -0.58], [-0.18, -0.68], [-0.22, -0.92], [0.02, -1.04], [0.2, -1.2]];
    g.add(zigzag(pts, 0.11, toonMat('#f472b6')), zigzag(pts, 0.03, m.core, 0.05));
    g.add(slab([[0.2, -1.5], [0.04, -1.3], [0.1, -1.18], [0.2, -1.25], [0.3, -1.18], [0.36, -1.3]], 0.07, toonMat('#ef4444')));
    blossom(g, 0.11, flatMat('#fbcfe8'), flatMat('#4ade80'), 0, -0.13, 0.08);
    for (const [x, y] of [[0.14, -0.58], [-0.22, -0.92]] as const) blossom(g, 0.075, flatMat('#fbcfe8'), m.core, x, y, 0.07);
  },
  // lycoris_ace: a training pistol, a café sidearm, then the spider-lily sidearm.
  'training-pistol': (g, m) => {
    g.add(box(0.11, 0.22, 0.09, toonMat('#1f2937'), 0.08, 0.03, 0, 0.35), box(0.14, 0.42, 0.11, toonMat('#475569'), 0, -0.22), box(0.07, 0.08, 0.07, m.guard, 0, -0.47), torus(0.055, 0.014, m.guard, 0.09, -0.16));
  },
  'cafe-pistol': (g, m) => {
    g.add(box(0.12, 0.24, 0.1, toonMat('#4c0519'), 0.09, 0.04, 0, 0.35), box(0.16, 0.56, 0.12, toonMat('#e2e8f0'), 0, -0.28), box(0.05, 0.5, 0.13, flatMat('#f43f5e'), -0.03, -0.28), box(0.09, 0.2, 0.09, toonMat('#1f2937'), 0.11, -0.4), box(0.09, 0.1, 0.09, m.guard, 0, -0.61), torus(0.06, 0.016, m.guard, 0.1, -0.16));
  },
  'lily-pistol': (g, m) => {
    g.add(box(0.12, 0.26, 0.1, toonMat('#4c0519'), 0.1, 0.05, 0, 0.35), box(0.18, 0.66, 0.13, toonMat('#f43f5e'), 0, -0.32), box(0.05, 0.62, 0.14, flatMat('#f8fafc'), 0, -0.32), box(0.1, 0.24, 0.1, toonMat('#1f2937'), 0.13, -0.46), box(0.13, 0.12, 0.12, toonMat('#facc15'), 0, -0.7), torus(0.065, 0.018, m.guard, 0.11, -0.16));
    for (let i = -2; i <= 2; i++) {
      const t = -Math.PI / 2 + i * 0.6;
      g.add(zigzag([[0, -0.78], [Math.cos(t) * 0.2, -0.78 + Math.sin(t) * 0.2], [Math.cos(t + i * 0.2) * 0.34, -0.78 + Math.sin(t + i * 0.2) * 0.3]], 0.04, flatMat('#ef4444'), 0.03));
    }
    g.add(ball(0.06, m.core, 0, -0.84, 0.04));
  },
} satisfies Record<string, WeaponMaker>;

export const HEADS_B = {
  /** Blue moon-weed blossoms at one side and two long gold ear drops. */
  mooncressBloom: (g, a) => {
    g.add(box(0.9, 0.06, 0.82, toonMat('#fde047'), 0, 0.3));
    blossom(g, 0.18, flatMat('#60a5fa'), a, -0.34, 0.45, 0.4);
    blossom(g, 0.12, flatMat('#93c5fd'), a, -0.11, 0.42, 0.42);
    blossom(g, 0.1, flatMat('#3b82f6'), a, -0.45, 0.62, 0.3);
    for (const s of [-1, 1]) g.add(box(0.03, 0.22, 0.03, toonMat('#fde047'), s * 0.47, -0.08, 0.2), gem(0.07, flatMat('#ef4444'), s * 0.47, -0.25, 0.2, 1.6));
  },
  /** A tall crimson hat, its tip bent, a starburst pinned to the band. */
  blastHat: (g, a) => {
    const red = toonMat('#991b1b');
    g.add(box(1.36, 0.07, 1.16, red, 0, 0.34), box(0.82, 0.2, 0.78, toonMat('#1c1917'), 0, 0.46), box(0.64, 0.24, 0.6, red, 0.02, 0.66), box(0.42, 0.24, 0.4, red, 0.1, 0.88));
    g.add(box(0.22, 0.34, 0.22, red, 0.3, 1.05, 0, -0.9), star(0.11, a, 0.49, 1.11, 0.12, 8, 0.4));
    g.add(star(0.19, toonMat('#f97316'), -0.18, 0.48, 0.42, 8, 0.5), ball(0.06, flatMat('#fef08a'), -0.18, 0.48, 0.46));
  },
  /** A crimson scarf band with a pair of crossed wing pins. */
  wingPinBand: (g, a) => {
    g.add(box(0.9, 0.1, 0.82, toonMat('#dc2626'), 0, 0.31));
    for (const s of [-1, 1]) {
      for (const [t, len, c] of [[0.55, 0.44, '#f8fafc'], [1.0, 0.36, '#334155']] as const) g.add(petal(len, 0.12, flatMat(c), 0.24, 0.42, 0.42 + (s > 0 ? 0.01 : 0), Math.PI / 2 - s * t));
    }
    g.add(gem(0.06, a, 0.24, 0.42, 0.47));
    for (const [t, len] of [[3.6, 0.44], [3.2, 0.34]] as const) g.add(petal(len, 0.16, flatMat('#b91c1c'), -0.44, 0.3, 0.1, t));
  },
  /** A gold crescent on the brow and two pearl knots. */
  moonCirclet: (g, a) => {
    g.add(box(0.9, 0.06, 0.82, toonMat('#fde047'), 0, 0.29));
    g.add(torus(0.17, 0.045, toonMat('#fde047'), 0, 0.5, 0.4, Math.PI * 1.25, Math.PI * 0.88), gem(0.05, flatMat('#f9a8d4'), 0, 0.34, 0.46, 1.4));
    for (const s of [-1, 1]) {
      g.add(ball(0.1, toonMat('#f8fafc'), s * 0.4, 0.44, 0.24), star(0.1, a, s * 0.4, 0.44, 0.36, 5, 0.45));
      g.add(petal(0.3, 0.12, flatMat('#f8fafc'), s * 0.46, 0.4, 0.14, Math.PI / 2 - s * 1.2));
    }
  },
  /** A small tilted top hat with a clock face. */
  clockHat: (g, a) => {
    const black = toonMat('#2c050d');
    const hat = [box(0.58, 0.05, 0.46, black, 0.22, 0.42, 0.1, -0.16), box(0.38, 0.36, 0.32, black, 0.25, 0.62, 0.1, -0.16), box(0.4, 0.07, 0.34, toonMat('#e11d48'), 0.22, 0.48, 0.1, -0.16)];
    g.add(...hat);
    g.add(ball(0.11, flatMat('#f8fafc'), 0.26, 0.65, 0.22), torus(0.13, 0.025, toonMat('#facc15'), 0.26, 0.65, 0.29), box(0.016, 0.09, 0.02, flatMat(DARK), 0.26, 0.69, 0.34), box(0.07, 0.016, 0.02, flatMat(DARK), 0.29, 0.65, 0.34));
    g.add(petal(0.32, 0.14, a, 0.44, 0.52, 0.2, 0.9), petal(0.24, 0.12, flatMat('#e11d48'), 0.44, 0.5, 0.21, 0.2));
  },
  /** Tall white ears on a dark band, one tipped over, with a small bow. */
  quantumEars: (g, a) => {
    g.add(box(0.9, 0.07, 0.82, toonMat('#172554'), 0, 0.3));
    g.add(petal(0.66, 0.2, flatMat('#f8fafc'), -0.2, 0.32, 0.16, Math.PI / 2 + 0.16), petal(0.46, 0.08, flatMat('#f9a8d4'), -0.22, 0.44, 0.19, Math.PI / 2 + 0.16));
    g.add(petal(0.46, 0.2, flatMat('#f8fafc'), 0.22, 0.32, 0.16, Math.PI / 2 - 0.2), petal(0.34, 0.18, flatMat('#f8fafc'), 0.3, 0.72, 0.17, -0.3));
    for (const s of [-1, 1]) g.add(petal(0.18, 0.12, flatMat('#884bfd'), 0, 0.36, 0.42, s > 0 ? 0.3 : Math.PI - 0.3));
    g.add(box(0.07, 0.07, 0.05, a, 0, 0.36, 0.44));
  },
  /** A costume-maker's beret with a heart pincushion and pins. */
  atelierBeret: (g, a) => {
    const pink = toonMat('#be185d');
    const top = ball(0.4, pink, -0.12, 0.45, 0);
    top.scale.set(1.3, 0.45, 1.15);
    g.add(top, box(0.88, 0.07, 0.8, toonMat('#4a0e36'), 0, 0.31), box(0.05, 0.1, 0.05, pink, -0.12, 0.66));
    g.add(slab([[0.26, 0.34], [0.14, 0.48], [0.19, 0.56], [0.26, 0.51], [0.33, 0.56], [0.38, 0.48]], 0.08, flatMat('#38bdf8'), 0.44));
    for (const [x, t] of [[0.34, -0.5], [0.44, -0.9]] as const) g.add(box(0.02, 0.3, 0.02, toonMat('#e2e8f0'), x, 0.62, 0.4, t), ball(0.045, a, x - Math.sin(t) * 0.16, 0.62 + Math.cos(t) * 0.16, 0.4));
  },
  /** A studio headset with a light visor band above the brow and a mic boom. */
  liveHeadset: (g, a) => {
    g.add(box(0.94, 0.08, 0.84, toonMat('#1f2937'), 0, 0.34), box(0.72, 0.08, 0.04, flatMat('#22d3ee'), 0, 0.3, 0.44));
    for (const s of [-1, 1]) {
      g.add(box(0.14, 0.32, 0.3, toonMat('#1f2937'), s * 0.5, 0.06, 0), torus(0.1, 0.028, a, s * 0.55, 0.06, 0.16));
      g.add(slab([[s * 0.46, 0.22], [s * 0.6, 0.22], [s * 0.82, 0.72], [s * 0.6, 0.52]], 0.06, flatMat('#22d3ee')));
    }
    g.add(box(0.03, 0.03, 0.34, toonMat('#1f2937'), -0.5, -0.1, 0.2), ball(0.05, flatMat('#f472b6'), -0.48, -0.14, 0.4));
  },
  /** A great ribbon at the side with a six-pointed star at its knot. */
  starRibbon: (g, a) => {
    g.add(box(0.9, 0.07, 0.82, toonMat('#2e0738'), 0, 0.3));
    for (const t of [0.5, 2.65]) g.add(petal(0.46, 0.28, flatMat('#e879f9'), 0.3, 0.46, 0.34, t));
    for (const t of [4.3, 5.1]) g.add(petal(0.34, 0.12, flatMat('#7e22ce'), 0.3, 0.44, 0.33, t));
    g.add(star(0.17, flatMat('#fde047'), 0.3, 0.47, 0.42, 6, 0.4), gem(0.05, a, 0.3, 0.47, 0.46), star(0.09, flatMat('#fde047'), -0.34, 0.46, 0.4, 4, 0.3));
  },
  /** Two blossom tufts with leaves and trailing ties. */
  blossomTufts: (g, a) => {
    g.add(box(0.9, 0.05, 0.82, toonMat('#4ade80'), 0, 0.29));
    for (const s of [-1, 1]) {
      blossom(g, 0.19, flatMat('#f9a8d4'), a, s * 0.36, 0.46, 0.36);
      g.add(petal(0.3, 0.14, flatMat('#4ade80'), s * 0.36, 0.46, 0.3, Math.PI / 2 - s * 1.0), ball(0.06, toonMat('#f472b6'), s * 0.36, 0.66, 0.28));
      g.add(zigzag([[s * 0.48, 0.36], [s * 0.58, 0.14], [s * 0.5, -0.04]], 0.05, flatMat('#86efac'), 0.2));
    }
  },
  /** A red spider lily clipped at one side. */
  lilyClip: (g, a) => {
    g.add(box(0.9, 0.05, 0.82, toonMat('#f8fafc'), 0, 0.29));
    for (let i = 0; i < 7; i++) {
      const t = -0.2 + i * 0.56;
      const tip: Pt = [-0.32 + Math.cos(t) * 0.3, 0.46 + Math.sin(t) * 0.26];
      g.add(zigzag([[-0.32, 0.46], [-0.32 + Math.cos(t - 0.3) * 0.2, 0.46 + Math.sin(t - 0.3) * 0.18], tip], 0.045, flatMat(i % 2 ? '#ef4444' : '#be123c'), 0.4), ball(0.028, a, tip[0], tip[1], 0.42));
    }
    g.add(ball(0.065, flatMat('#fde047'), -0.32, 0.46, 0.43));
    for (const t of [-0.35, -0.75]) g.add(petal(0.3, 0.12, flatMat('#f43f5e'), 0.36, 0.34, 0.36, t));
  },
} satisfies Record<string, HeadMaker>;

export const BACKS_B = {
  /** Open grimoires circling over a fine spell ring. */
  'grimoire-orbit': (g, a, b) => {
    g.add(torus(0.82, 0.018, a, 0, 0.38, -0.34), torus(0.62, 0.01, b, 0, 0.38, -0.34), star(0.6, a, 0, 0.38, -0.38, 6, 0.1));
    for (const [x, y, t] of [[-0.95, 0.72, 0.3], [0.95, 0.72, -0.3], [-0.9, -0.02, -0.2], [0.9, -0.02, 0.2], [0, 1.24, 0]] as const) {
      g.add(box(0.36, 0.26, 0.04, toonMat('#7c2d12'), x, y, -0.3, t));
      for (const s of [-1, 1]) g.add(box(0.15, 0.21, 0.03, flatMat('#fef9c3'), x + s * 0.08 * Math.cos(t), y + s * 0.08 * Math.sin(t), -0.26, t + s * 0.1));
    }
  },
  /** A stacked blast circle throwing out spikes of fire. */
  'detonation': (g, a, b) => {
    g.add(star(1.04, flatMat('#dc2626'), 0, 0.38, -0.42, 12, 0.55), star(0.82, flatMat('#f97316'), 0, 0.38, -0.39, 12, 0.6, Math.PI / 12));
    for (const [r, m] of [[0.56, a], [0.82, b]] as const) g.add(torus(r, 0.026, m, 0, 0.38, -0.32));
    for (let i = 0; i < 6; i++) {
      const t = (i * Math.PI) / 3;
      g.add(torus(0.1, 0.022, b, Math.cos(t) * 1.02, 0.38 + Math.sin(t) * 1.02, -0.3));
    }
  },
  /** Anchor wires with hooks, puffs of gas and two streaming scarf ends. */
  'anchor-wires': (g, a, b) => {
    for (const [x, y] of [[-1.15, 1.15], [1.15, 1.15], [-1.22, 0.16], [1.22, 0.16]] as const) {
      g.add(zigzag([[0, 0.2], [x * 0.9, 0.2 + (y - 0.2) * 0.9]], 0.022, toonMat('#94a3b8'), -0.3));
      g.add(cone(0.08, 0.24, a, x * 0.94, 0.2 + (y - 0.2) * 0.94, -0.3, Math.atan2(y - 0.2, x) - Math.PI / 2));
    }
    for (const s of [-1, 1]) {
      g.add(zigzag([[s * 0.1, 0.3], [s * 0.45, 0.72], [s * 0.7, 0.62], [s * 1.0, 0.82]], 0.13, flatMat('#dc2626'), -0.36));
      for (const [x, y, r] of [[0.52, -0.1, 0.13], [0.72, -0.16, 0.1], [0.86, -0.26, 0.07]] as const) g.add(ball(r, b, s * x, y, -0.3));
    }
  },
  /** The phases of the moon round one great crescent. */
  'moon-phases': (g, a, b) => {
    const gold = toonMat('#fde047');
    g.add(torus(0.62, 0.12, gold, 0, 0.42, -0.36, Math.PI * 1.15, Math.PI * 0.93));
    arc(0.98, -0.1, Math.PI + 0.1, 6, 0, 0.38).forEach(([x, y], i) => {
      const r = 0.07 + 0.02 * (3 - Math.abs(i - 3));
      g.add(ball(r, i === 3 ? b : flatMat('#f9a8d4'), x, y, -0.32), torus(r + 0.04, 0.012, a, x, y, -0.3));
    });
    for (const s of [-1, 1]) g.add(star(0.14, b, s * 0.86, -0.06, -0.3, 4, 0.25), petal(0.6, 0.16, flatMat('#f8fafc'), s * 0.2, 0.2, -0.4, Math.PI / 2 - s * 1.75));
  },
  /** A great clock dial with its two hands. */
  'clock-dial': (g, a, b) => {
    const gold = toonMat('#facc15');
    g.add(torus(1.02, 0.04, gold, 0, 0.38, -0.34), torus(0.82, 0.015, a, 0, 0.38, -0.34));
    for (let i = 0; i < 12; i++) {
      const t = (i * Math.PI) / 6;
      g.add(box(i % 3 ? 0.04 : 0.08, 0.16, 0.03, i % 3 ? b : gold, Math.cos(t) * 0.92, 0.38 + Math.sin(t) * 0.92, -0.33, t - Math.PI / 2));
    }
    g.add(slab([[-0.05, 0.38], [0.05, 0.38], [0.6, 0.98], [0.52, 1.02]], 0.04, flatMat('#e11d48'), -0.3), slab([[0, 0.33], [0, 0.43], [-0.96, 0.62], [-0.96, 0.56]], 0.04, flatMat('#e11d48'), -0.31));
  },
  /** Two tilted orbits and the particles seen on them. */
  'probability-orbit': (g, a, b) => {
    for (const s of [-1, 1]) {
      const ring = torus(1.04, 0.022, s > 0 ? a : b, 0, 0.38, -0.34);
      ring.scale.set(1, 0.42, 1);
      ring.rotation.z = s * 0.62;
      g.add(ring);
      for (const t of [0.15, Math.PI + 0.15, 2.0]) {
        const x = Math.cos(t) * 1.04, y = Math.sin(t) * 0.44;
        g.add(ball(0.08, s > 0 ? b : a, x * Math.cos(s * 0.62) - y * Math.sin(s * 0.62), 0.38 + x * Math.sin(s * 0.62) + y * Math.cos(s * 0.62), -0.3));
      }
    }
    for (const [x, y] of [[0, 1.26], [-0.98, 0.3], [0.98, 0.3]] as const) g.add(gem(0.12, a, x, y, -0.36, 1.6));
  },
  /** A fan of photo frames with camera flashes. */
  'photo-fan': (g, a, b) => {
    ['#f472b6', '#38bdf8', '#fde047', '#38bdf8', '#f472b6'].forEach((c, i) => {
      const t = Math.PI / 2 - (i - 2) * 0.62;
      const x = Math.cos(t) * 0.94, y = 0.3 + Math.sin(t) * 0.9;
      const turn = t - Math.PI / 2;
      g.add(box(0.4, 0.5, 0.04, a, x, y, -0.34 - Math.abs(i - 2) * 0.01, turn), box(0.3, 0.32, 0.03, flatMat(c), x + Math.cos(t) * 0.05, y + Math.sin(t) * 0.05, -0.29 - Math.abs(i - 2) * 0.01, turn));
    });
    for (const s of [-1, 1]) g.add(star(0.19, b, s * 0.9, -0.04, -0.3, 4, 0.2), star(0.11, a, s * 1.12, 0.3, -0.3, 4, 0.2));
  },
  /** A ring of sound bars. */
  'equalizer-ring': (g, a, b) => {
    g.add(torus(0.58, 0.028, a, 0, 0.38, -0.34));
    const lens = [0.34, 0.18, 0.28, 0.14];
    for (let i = 0; i < 24; i++) {
      const t = (i / 24) * Math.PI * 2 + Math.PI / 2;
      const len = lens[Math.min(i % 8, 8 - (i % 8)) % 4];
      const r = 0.64 + len / 2;
      g.add(box(0.09, len, 0.04, i % 2 ? b : a, Math.cos(t) * r, 0.38 + Math.sin(t) * r, -0.32, t - Math.PI / 2));
    }
  },
  /** Stage light beams crossing behind a burst of stars. */
  'stage-starburst': (g, a, b) => {
    for (let i = -3; i <= 3; i++) {
      const t = Math.PI / 2 - i * 0.45;
      const c = Math.cos(t), s = Math.sin(t);
      g.add(slab([[0, 0.1], [c * 1.14 - s * 0.12, 0.1 + s * 1.14 + c * 0.12], [c * 1.14 + s * 0.12, 0.1 + s * 1.14 - c * 0.12]], 0.02, flatMat(i % 2 ? '#7e22ce' : '#e879f9'), -0.44));
      g.add(star(i % 2 ? 0.11 : 0.17, i % 2 ? b : a, c * 1.02, 0.3 + s * 0.84, -0.34, 5, 0.45));
    }
    g.add(star(0.72, flatMat('#fde047'), 0, 0.42, -0.4, 6, 0.4));
  },
  /** A heart drawn in ribbon, hung with blossoms. */
  'love-ribbon': (g, a, b) => {
    const pts: Pt[] = Array.from({ length: 33 }, (_, i) => {
      const t = (i / 32) * Math.PI * 2;
      return [0.068 * 16 * Math.sin(t) ** 3, 0.45 + 0.064 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))] as const;
    });
    g.add(zigzag(pts, 0.1, flatMat('#f472b6'), -0.36), zigzag(pts, 0.03, b, -0.29));
    for (const i of [3, 7, 12, 20, 25, 29]) blossom(g, 0.15, a, flatMat('#4ade80'), pts[i][0], pts[i][1], -0.27);
  },
  /** Red spider lilies curling out behind the shoulders. */
  'spider-lily': (g, a, b) => {
    for (let i = 0; i < 11; i++) {
      const t = -0.45 + (i * (Math.PI + 0.9)) / 10;
      const at = (r: number, d: number): Pt => [Math.cos(t + d) * r, 0.34 + Math.sin(t + d) * r];
      g.add(zigzag([at(0.2, 0), at(0.75, 0.04), at(1.08, -0.04), at(1.14, -0.2)], 0.055, flatMat(i % 2 ? '#ef4444' : '#be123c'), -0.34));
      if (i % 2 === 0) g.add(ball(0.06, i % 4 ? a : b, ...at(1.3, 0.1), -0.32));
    }
    g.add(torus(0.5, 0.016, b, 0, 0.36, -0.38));
    chain(g, arc(0.64, -0.3, Math.PI + 0.3, 6, 0, 0.36), 0.035, a, -0.36);
  },
} satisfies Record<string, BackMaker>;
