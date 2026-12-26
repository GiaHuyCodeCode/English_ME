// Scores every hero's ★1 ultimate, finisher and six normal attacks (0-100) by drawing them with the game's own
// effects layer (back and front canvases), to filter which heroes look weak or templated. A filter only: check the frames.
// Run from ENGLISHTRACKER_NEXTJS:
//   node --loader ./src/tests/ts-loader.mjs scripts/score-fx.mjs [--json out.json] [--sheet id1,id2 out.png]
import { writeFileSync } from 'node:fs';
import { deflateSync, crc32 } from 'node:zlib';
import { createPixelFxLayer, heroRamp, sparkRamp } from '../src/components/exercises/vocabulary-blocks/pixel-fx-layer.ts';
import { HERO_IDENTITY } from '../src/components/exercises/vocabulary-blocks/hero-identity/index.ts';
import { PFX } from '../src/components/exercises/vocabulary-blocks/pixel-fx-catalog.ts';
import { WARRIOR_ROSTER, LEGENDARY_WARRIORS, buildHeroSkillSpec } from '../src/components/exercises/vocabulary-blocks/combat-engine.ts';

globalThis.ImageData ??= class { constructor(w, h) { this.width = w; this.height = h; this.data = new Uint8ClampedArray(w * h * 4); } };

const W = 240, H = 130, FPS = 30;
const BG = [86, 104, 138];
const CW = 40, CH = 22; // shape signature grid
const fakeCanvas = () => {
  const c = { width: 0, height: 0, data: null };
  c.getContext = () => ({ clearRect: () => { c.data = null; }, putImageData: (img) => { c.data = img.data; } });
  return c;
};

/** Plays one move and returns its frames as {rgb, lit}. */
function record(id, seconds, drive) {
  const layer = createPixelFxLayer({ halfRateMs: 1e9 });
  const front = fakeCanvas(), back = fakeCanvas();
  const colors = buildHeroSkillSpec({ form: 1, skillId: 'slash', streak: 1, warriorId: id }).colors;
  const at = { x: 170, y: 85, floorY: 113, scale: 1, seed: 7, palette: heroRamp(colors, id), sparks: sparkRamp(colors), hx: 70, hy: 85, suppressTransitions: true, ultiForm: 1 };
  const frames = [];
  for (let i = 0; i < seconds * FPS; i++) {
    const now = (i * 1000) / FPS;
    drive(layer, at, now, i);
    layer.render(front, W, H, 1, 1 / FPS, false, now, back);
    const rgb = new Uint8Array(W * H * 3), lit = new Uint8Array(W * H);
    for (let p = 0; p < W * H; p++) {
      let [r, g, b] = BG;
      for (const d of [back.data, front.data]) {
        const a = d ? d[p * 4 + 3] / 255 : 0;
        if (!a) continue;
        r += (d[p * 4] - r) * a; g += (d[p * 4 + 1] - g) * a; b += (d[p * 4 + 2] - b) * a;
        // Over half opaque: the softened weather and screen covers behind the fighters are stage, not the blow.
        if (a > 0.5) lit[p] = 1;
      }
      rgb[p * 3] = r; rgb[p * 3 + 1] = g; rgb[p * 3 + 2] = b;
    }
    frames.push({ rgb, lit });
  }
  return frames;
}

const lum = (r, g, b) => 0.299 * r + 0.587 * g + 0.114 * b;
const clamp = (v) => Math.max(0, Math.min(1, v));

function measure(frames, kind) {
  const area = frames.map((f) => f.lit.reduce((a, b) => a + b, 0));
  const peak = Math.max(...area);
  const at = area.indexOf(peak);
  const active = area.filter((a) => a > 40);
  const mean = active.reduce((a, b) => a + b, 0) / (active.length || 1);
  let contrast = 0;
  const hist = new Map();
  const f = frames[at];
  for (let p = 0; p < W * H; p++) {
    if (!f.lit[p]) continue;
    const r = f.rgb[p * 3], g = f.rgb[p * 3 + 1], b = f.rgb[p * 3 + 2];
    contrast += Math.abs(lum(r, g, b) - lum(...BG));
    const k = ((r >> 6) << 4) | ((g >> 6) << 2) | (b >> 6);
    hist.set(k, (hist.get(k) ?? 0) + 1);
  }
  contrast /= peak || 1;
  const colors = [...hist.values()].filter((n) => n >= 25).length;
  let changed = 0, seen = 0;
  for (let i = 1; i < frames.length; i++) {
    if (area[i] <= 40 && area[i - 1] <= 40) continue;
    let d = 0;
    for (let p = 0; p < W * H; p++) if (frames[i].lit[p] !== frames[i - 1].lit[p]) d++;
    changed += d; seen++;
  }
  const motion = seen ? changed / seen : 0;
  let payoff;
  if (kind === 'ulti') {
    const half = frames.length / 2;
    payoff = clamp(((Math.max(0, ...area.slice(half)) / (Math.max(1, ...area.slice(0, half)))) - 0.7) / 0.8);
  } else payoff = clamp((peak / (mean || 1) - 1) / 1.5);
  // Shape signature, colour-blind: coverage per cell in each quarter of the time the move is on screen.
  const on = frames.filter((_, i) => area[i] > 40);
  const sig = new Float32Array(CW * CH * 4);
  on.forEach((fr, i) => {
    const q = Math.min(3, Math.floor((i * 4) / on.length));
    for (let p = 0; p < W * H; p++) if (fr.lit[p]) sig[q * CW * CH + Math.floor(((p / W) | 0) * CH / H) * CW + Math.floor((p % W) * CW / W)] += 4 / on.length;
  });
  const n = Math.hypot(...sig) || 1;
  for (let i = 0; i < sig.length; i++) sig[i] /= n;
  return {
    size: clamp(peak / (W * H) / 0.3), contrast: clamp(contrast / 100), colors: clamp((colors - 1) / 8),
    motion: clamp(motion / (W * H) / 0.04), payoff, sig, still: f,
  };
}

// An effect is "own" when at most two heroes use it anywhere in their ★1 kit; logos do not count as a blow.
const users = new Map();
for (const [id, h] of Object.entries(HERO_IDENTITY)) {
  for (const c of [...h.techniques.flatMap((t) => t.cues), ...h.finisher.cues, ...h.ulti.phases]) {
    if (!users.has(c.fx)) users.set(c.fx, new Set());
    users.get(c.fx).add(id);
  }
}
const isMark = (fx) => Boolean(PFX[fx]?.meta?.tags?.includes('mark')) || /Mark$/.test(fx);
const isOwn = (fx) => !isMark(fx) && users.get(fx).size <= 2;

const args = process.argv.slice(2);
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const sheet = opt('--sheet')?.split(',');
const heroes = WARRIOR_ROSTER.filter((w) => !sheet || sheet.includes(w.id)).map(({ id }) => {
  const h = HERO_IDENTITY[id];
  const tech = (move, finisher) => record(id, 1.3, (layer, at, now, i) => { if (!i) layer.technique(id, move, undefined, at, now, finisher); });
  const moves = [
    { kind: 'ulti', cues: h.ulti.phases, ...measure(record(id, 4.5, (layer, at, now, i) => { if (i < 4 * FPS) layer.ultimate(id, i / (4 * FPS), at, now); }), 'ulti') },
    { kind: 'fin', cues: h.finisher.cues, ...measure(tech('finisher', true), 'fin') },
    ...h.techniques.map((t) => ({ kind: 'atk', name: t.name, cues: t.cues, ...measure(tech(t.move, false), 'atk') })),
  ];
  return { id, moves, legendary: LEGENDARY_WARRIORS.includes(id) };
});

// Contact sheet: one row per hero, the fullest frame of the ultimate, the finisher and the six attacks.
if (sheet) {
  const ids = sheet;
  const out = args[args.indexOf('--sheet') + 2];
  const SW = W * 8, SH = H * ids.length;
  const raw = Buffer.alloc((SW * 3 + 1) * SH);
  ids.forEach((id, row) => heroes.find((h) => h.id === id).moves.forEach((m, col) => {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const to = (row * H + y) * (SW * 3 + 1) + 1 + (col * W + x) * 3;
      const edge = x === 0 || y === 0;
      // A dim block where the boss stands.
      const boss = Math.abs(x - 170) < 17 && y > 62 && y < 113 && !m.still.lit[y * W + x];
      for (let k = 0; k < 3; k++) raw[to + k] = edge ? 255 : boss ? 40 : m.still.rgb[(y * W + x) * 3 + k];
    }
  }));
  const chunk = (type, data) => {
    const b = Buffer.concat([Buffer.from(type), data]);
    const len = Buffer.alloc(4), crc = Buffer.alloc(4);
    len.writeUInt32BE(data.length); crc.writeUInt32BE(crc32(b));
    return Buffer.concat([len, b, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(SW, 0); ihdr.writeUInt32BE(SH, 4); ihdr[8] = 8; ihdr[9] = 2;
  writeFileSync(out, Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
  process.exit(0);
}

for (const hero of heroes) {
  for (const m of hero.moves) {
    let max = 0, twin = '';
    for (const other of heroes) {
      if (other === hero) continue;
      for (const o of other.moves) {
        if (o.kind !== m.kind) continue;
        let dot = 0;
        for (let i = 0; i < m.sig.length; i++) dot += m.sig[i] * o.sig[i];
        if (dot > max) [max, twin] = [dot, other.id];
      }
    }
    m.sim = max; m.twin = twin;
    m.own = m.cues.some((c) => isOwn(c.fx));
    const unique = clamp((0.95 - max) / 0.3);
    m.score = Math.round(100 * (0.25 * m.size + 0.12 * m.contrast + 0.08 * m.colors + 0.15 * m.motion + 0.15 * m.payoff + 0.15 * unique + 0.1 * (m.own ? 1 : 0)));
  }
}

const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const rows = heroes.map((hero) => {
  const [ulti, fin, ...atk] = hero.moves;
  const part = (m) => ({ score: m.score, size: m.size, contrast: m.contrast, colors: m.colors, motion: m.motion, payoff: m.payoff, sim: m.sim, twin: m.twin, own: m.own, fx: m.cues.map((c) => c.fx) });
  return {
    id: hero.id, legendary: hero.legendary, ulti: part(ulti), fin: part(fin),
    atk: Math.round(avg(atk.map((m) => m.score))),
    // Normal attacks with no effect of the hero's own / whose shape all but matches another hero's.
    generic: atk.filter((m) => !m.own).length,
    twins: atk.filter((m) => m.sim > 0.85).length,
    atkSim: avg(atk.map((m) => m.sim)),
  };
});
const mean = { ulti: avg(rows.map((r) => r.ulti.score)), fin: avg(rows.map((r) => r.fin.score)), atk: avg(rows.map((r) => r.atk)) };
console.log('mean', mean, 'non-legendary', rows.filter((r) => !r.legendary).length);

if (opt('--json')) writeFileSync(opt('--json'), JSON.stringify({ mean, rows }));
else for (const r of rows.filter((r) => !r.legendary).sort((a, b) => a.ulti.score + a.fin.score - b.ulti.score - b.fin.score)) console.log(r.id, r.ulti.score, r.fin.score, r.atk, r.generic, r.twins);

