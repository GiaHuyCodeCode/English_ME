// Plays a hero's moves through the real effects layer and measures where their pixels land around the boss.
import { heroUltiAt } from '../components/exercises/vocabulary-blocks/hero-identity/ulti-evolution.ts';
import { HERO_IDENTITY, heroKitAt } from '../components/exercises/vocabulary-blocks/hero-identity/index.ts';
import { createPixelFxLayer } from '../components/exercises/vocabulary-blocks/pixel-fx-layer.ts';

globalThis.ImageData ??= class {
  constructor(w, h) {
    this.width = w;
    this.height = h;
    this.data = new Uint8ClampedArray(w * h * 4);
  }
};

export function probeCanvas() {
  const c = { style: {}, width: 0, height: 0, last: null };
  c.getContext = () => ({ putImageData: (img) => (c.last = img.data), clearRect: () => (c.last = null) });
  return c;
}

/** The arenas a player fights in, and where the hero's hand is when it strikes (up close, or from its own side). */
export const ARENAS = [
  { name: 'phone, close', w: 360, h: 160, s: 2, hand: 0.62, floor: 0.87 },
  { name: 'phone, afar', w: 360, h: 160, s: 2, hand: 0.27, floor: 0.87 },
  { name: 'phone keyboard, close', w: 360, h: 132, s: 2, hand: 0.62, floor: 0.9 },
  { name: 'desktop, close', w: 1000, h: 352, s: 3, hand: 0.7, floor: 0.87 },
  { name: 'desktop, afar', w: 1000, h: 352, s: 3, hand: 0.27, floor: 0.87 },
];

const HALF_W = 24;
const HALF_H = 28;
const PAD = 120; // extra room on the right shows what flies past the boss

/**
 * Pixels of `play(layer, at)` on the front canvas, summed over its life: total, on the boss, short of it, behind it, and
 * the most that were on the boss at once (peak), and the biggest share of one frame that was (land).
 */
export function measure(arena, play, seconds = 1.6) {
  const { w, h, s, hand, floor } = arena;
  // HERO_MARK=off runs the sweep the way a class sees it once the teacher has switched the hero's logo off.
  const layer = createPixelFxLayer({ heroMark: process.env.HERO_MARK !== 'off' });
  const front = probeCanvas();
  const back = probeCanvas();
  const at = { x: w * 0.78, y: h * 0.58, floorY: h * floor, scale: s, seed: 7, hx: w * hand, hy: h * 0.6, suppressTransitions: true };
  layer.render(front, w + PAD, h, s, 0, false, 0, back);
  play(layer, at);
  const W = Math.ceil((w + PAD) / s);
  const bx = at.x / s;
  const by = at.y / s;
  const out = { all: 0, on: 0, short: 0, behind: 0, peak: 0, land: 0 };
  for (let ms = 0; ms <= seconds * 1000; ms += 50) {
    layer.render(front, w + PAD, h, s, 0.05, false, ms, back);
    if (ms > 0 && layer.count === 0) break; // all played out
    const d = front.last;
    if (!d) continue;
    let on = 0;
    const before = out.all;
    for (let i = 3; i < d.length; i += 4) {
      if (d[i] <= 90) continue; // faint glow is not the blow
      const p = i >> 2;
      const x = p % W;
      const y = (p / W) | 0;
      if (Math.abs(x - bx) <= HALF_W && y < by - HALF_H) continue; // over its head: pillars, clouds
      out.all++;
      if (x > bx + HALF_W) out.behind++;
      else if (x < bx - HALF_W) out.short++;
      else on++;
    }
    out.on += on;
    out.peak = Math.max(out.peak, on);
    if (on >= 40) out.land = Math.max(out.land, on / (out.all - before));
  }
  return out;
}

/** Why a measured move does not land, or null. A round burst may spill evenly around the boss. */
export function verdict(m, cues = []) {
  if (cues.some((c) => c.fx === 'graspingHands')) return m.peak ? null : 'misses'; // a grab closes around the body
  if (!m.all) return 'nothing in front of the boss';
  if (m.peak < 40 || (m.land < 0.22 && m.peak < 200)) return m.short > m.behind ? 'falls short' : 'misses';
  // Shards and sparks may fly on once the blow itself fills the body.
  if (m.behind / m.all > 0.25 && m.behind > m.short * 1.5 && m.on / m.all < 0.5) return 'lands behind';
  return null;
}

/** Every move of every hero: [hero, kind, name, play]. */
export function* heroMoves() {
  for (const [id, hero] of Object.entries(HERO_IDENTITY)) {
    for (const t of hero.techniques) yield [id, 'technique', t.name, t.cues, (layer, at) => layer.technique(id, t.move, undefined, at, 0, false)];
    yield [id, 'finisher', hero.finisher.name, hero.finisher.cues, (layer, at) => layer.technique(id, 'finisher', undefined, at, 0, true)];
    // What each star rewrites of the ordinary fight.
    for (const star of hero.stars ? [2, 3, 4] : []) {
      const kit = heroKitAt(id, star);
      const { techniques } = hero.stars[star - 2];
      for (const t of techniques) yield [id, `technique ★${star}`, t.name, t.cues, (layer, at) => layer.technique(id, t.move, undefined, { ...at, ultiForm: star }, 0, false)];
      yield [id, `finisher ★${star}`, kit.finisher.name, kit.finisher.cues, (layer, at) => layer.technique(id, 'finisher', undefined, { ...at, ultiForm: star }, 0, true)];
    }
    for (const star of [1, 2, 3, 4]) {
      const ulti = heroUltiAt(id, star);
      // The strike, then what it leaves behind: both belong on the boss.
      const last = ulti.phases.at(-1);
      const payoff = last.aftershock ? ulti.phases.at(-2) : last;
      yield [id, `ulti ★${star}`, ulti.name, [payoff], (layer, at) => layer.cue(payoff, at, 0, 1.2)];
      if (star === 4 && last.aftershock) yield [id, 'ulti ★4 aftershock', ulti.name, [last], (layer, at) => layer.cue(last, at, 0, 1.2)];
    }
  }
}
