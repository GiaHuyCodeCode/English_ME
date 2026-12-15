// Pixel-art effects from the vendored pixelfx library (src/lib/pixelfx, MIT), drawn on a low-res frame
// whose pixels match the 64x48 sprites, then scaled up with nearest-neighbour filtering.
import { createFrame, clearFrame, createFx, composite } from '../../../lib/pixelfx/core/index.js';
import { PFX } from './pixel-fx-catalog';
import { PFX_COST_MS } from './pixel-fx-cost';
import { HERO_TECHNIQUE_FX } from './hero-battle-fx';
import { HERO_IDENTITY, schoolOf, type FxCue } from './hero-identity/index';
import { HERO_PALETTE } from './hero-palettes';
import { SCHOOLS } from './hero-schools';
import type { HeroMove, TechniqueFx } from './combat-engine';

type Colors = readonly [string, string, string];
type Fx = ReturnType<typeof createFx>;
type FxModule = Parameters<typeof createFx>[0];

export interface PixelHit {
  /** Contact point and floor line, in CSS px of the arena. */
  x: number;
  y: number;
  floorY: number;
  /** CSS px per art pixel. */
  scale: number;
  colors: Colors;
  form: number;
  finisher: boolean;
  /** Only the first hit of a beat draws a slash, so multi-hit beats don't stack crescents. */
  firstOfBeat: boolean;
  seed: number;
  /** Seconds until the next blow: the hit's effects end by then instead of piling onto the next ones. */
  span?: number;
  /** The attacker: its school picks the impact and the slash. */
  warriorId?: string;
}

export interface PixelSpawn {
  /** Target point and floor line, in CSS px of the arena. */
  x: number;
  y: number;
  floorY: number;
  scale: number;
  seed: number;
  /** Ramp colors; omitted keeps the effect's own palette. */
  palette?: string[];
  /** Spark ramp for effects that throw sparks (hero cues with palette 'spark'). */
  sparks?: string[];
  /** Face left (pixelfx effects face right). */
  flip?: boolean;
  /** Play the whole effect within this many seconds (sped up, loops stopped), so it ends inside the exchange. */
  fit?: number;
  /** Nudges in art pixels. */
  dx?: number;
  dy?: number;
  still?: boolean;
  /** The hero's hand, in CSS px: where beams, breath and thrown things start. */
  hx?: number;
  hy?: number;
  /** Fly from this CSS x to x over the play time (projectiles). */
  travelFrom?: number;
  /** A repeat tile of a full-screen effect: dropped first when frames run slow. */
  extraTile?: boolean;
}

const MAX_LIVE = 14;
/**
 * Most all live effects may cost at once (ms on the measuring PC, pixel-fx-cost.ts) when an ultimate's combo adds
 * one. Each beat spawned its impact, its school's slash and its technique cues while the last beat's effects and the
 * 1.4 s build-up phase were still playing, and a technique cue alone can cost 14 ms (portal, bigExplosion): the first
 * blows of an ultimate stacked up to ~23 ms a frame here, several times that on Safari/iPhone. Over the budget a
 * technique cue is held back a moment (never dropped, never cutting an effect already playing), and the blow's impact
 * always lands at once.
 */
export const ULTI_COMBO_BUDGET_MS = 10;
/** A technique cue with no room in an ultimate waits at most this long, ms, before it plays anyway (never dropped). */
const COMBO_WAIT_MS = 300;

/** Runtime settings of the layer (the teacher's battle tuning, per mode). */
export interface PixelFxTuning {
  /** Most all live effects may cost at once while an ultimate plays, ms. */
  budgetMs?: number;
  /** An ultimate's build-up effect that does not fit waits up to this long for room, ms (0: plays at once). */
  staggerMaxMs?: number;
}
/** What an effect is for: an ultimate's phase is never cut; a combo effect makes way for the next blow. */
type FxRole = 'phase' | 'combo' | 'other';
const COST_OF = new Map<FxModule, number>(Object.entries(PFX).map(([name, mod]) => [mod, PFX_COST_MS[name as keyof typeof PFX_COST_MS] ?? 0]));
const STILL_MS = 400;
const SLOW_MS = 9;
/**
 * Past this smoothed paint cost (ms) the layer steps its effects at 30 Hz, the rate they are authored at, instead of
 * every display frame: half the work for the same speed. The big blast that ends an ultimate stacks 7-8 effects
 * (7-16 ms a frame in a worker, several times that on a phone), which is where frames used to be dropped.
 */
const HALF_RATE_MS = 6;
/** Longest a finisher's effects may run, in seconds: the ultimate carries the spectacle, the finisher the blow. */
export const FINISHER_MAX_S = 0.8;
const HALF_RATE_STEP = 1 / 30 - 0.002;
const GLOW = 0.5; // pixelfx: glow 0.2-0.5 keeps colors from washing out
/** Without a known hand, the hero stands about this many art px left of the contact. */
const HAND_GAP = 60;

/**
 * Seed of one tile of a full-screen weather effect. Fog, storm, blizzard & co bake a noise field per seed (40-200 ms),
 * so tiles only alternate between the effect's own seed and one more: the worker warms exactly these two, and the
 * big blast that ends an ultimate never meets a cold bake. Neighbouring tiles still differ (checkerboard).
 */
export function weatherTileSeed(mod: FxModule, i: number, j: number): number {
  return Number(mod.meta?.options?.seed ?? 1) + ((i + j) % 2) * 13;
}

const SEED_CACHED_NAMES = new Set(['Impact frame', 'Energy core', 'Force field', 'Laser grid', 'Tractor beam', 'Storm cloud']);

/**
 * Pins modules with heavy per-seed LUT / noise bakes to seeds pre-warmed by the worker so the first Ulti hit
 * reuses the warm cache instead of stalling Safari on a cold bake.
 */
export function cachedSeedFor(mod: FxModule, seed: number): number {
  if (mod.meta?.tags?.includes('weather')) {
    const base = Number(mod.meta?.options?.seed ?? 1);
    return weatherTileSeed(mod, Math.abs(Math.trunc(seed - base)) & 1, 0);
  }
  if (mod.meta?.name && SEED_CACHED_NAMES.has(mod.meta.name)) return Number(mod.meta.options?.seed ?? 1);
  return seed;
}

const isHex6 = (c: string) => /^#[0-9a-f]{6}$/i.test(c);
const shade = (c: string, k: number) =>
  '#' + [1, 3, 5].map((i) => Math.min(255, Math.round(parseInt(c.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('');

const mix = (a: string, b: string) =>
  '#' + [1, 3, 5].map((i) => Math.round((parseInt(a.slice(i, i + 2), 16) + parseInt(b.slice(i, i + 2), 16)) / 2).toString(16).padStart(2, '0')).join('');

/**
 * Dark-to-bright ramp from a main color into its glow color, white at the hottest step. A known hero brings its
 * own dark tone (hero-palettes); otherwise the dark steps are shades of the main color.
 */
export function heroRamp([primary, , glow]: Colors, warriorId?: string): string[] | undefined {
  if (!isHex6(primary) || !isHex6(glow)) return undefined;
  const dark = warriorId ? HERO_PALETTE[warriorId]?.[0] : undefined;
  return dark
    ? [dark, mix(dark, primary), primary, glow, '#ffffff']
    : [shade(primary, 0.3), shade(primary, 0.6), primary, glow, '#ffffff'];
}

/** Spark ramp, brightest first (pixelfx order), from the secondary color. */
export function sparkRamp([, secondary]: Colors): string[] | undefined {
  if (!isHex6(secondary)) return undefined;
  return ['#ffffff', shade(secondary, 1.35), secondary, shade(secondary, 0.6)];
}

/**
 * Where an ultimate stands: the combo before the finisher maps to 0..0.5 (charge, backdrop, summons), the finisher
 * beat to 0.5..1, so the payload always lands on the last blow whatever the combo length.
 */
export function ultiProgress(progress: number, finisherStart: number): number {
  const p = Math.max(0, Math.min(1, progress));
  if (finisherStart <= 0) return 0.5 + 0.5 * p;
  if (p < finisherStart) return (0.5 * p) / finisherStart;
  return finisherStart >= 1 ? 1 : 0.5 + (0.5 * (p - finisherStart)) / (1 - finisherStart);
}

/** An effect's play time: its usual length, cut to the time left before the next blow (never a blink). */
const fitWithin = (usual: number, span?: number) => (span && span > 0 ? Math.max(0.16, Math.min(usual, span)) : usual);

/** Ground effects have their origin near the bottom of their box: they stand on the floor, others sit on the target. */
function standsOnFloor(mod: FxModule) {
  const m = mod.meta;
  return !!m?.origin && !!m?.size && m.origin[1] / m.size[1] >= 0.7;
}

/**
 * Effects drawn from the attacker forward (slashes, thrusts, beams) have their origin at the left of their box.
 * Placed on the contact they would reach past the boss: they start this many art px before it instead.
 */
function reachOf(mod: FxModule) {
  const m = mod.meta;
  if (!m?.origin || !m?.size || m.origin[0] / m.size[0] >= 0.35) return 0;
  return (m.size[0] - m.origin[0]) * 0.5;
}

export function createPixelFxLayer(opts: { halfRateMs?: number; comboBudgetMs?: number } & PixelFxTuning = {}) {
  const halfRateMs = opts.halfRateMs ?? HALF_RATE_MS;
  let comboBudgetMs = opts.comboBudgetMs ?? opts.budgetMs ?? ULTI_COMBO_BUDGET_MS;
  let staggerMaxMs = opts.staggerMaxMs ?? 0;
  // Cinematic: an ultimate's effects that did not fit yet, retried every frame until they fit or have waited long enough.
  const waiting: { mod: FxModule; at: PixelSpawn; extra: Record<string, unknown>; since: number; cost: number; role: FxRole; maxWaitMs: number }[] = [];
  // Combo effects (a blow's technique cues) the budget had no room for in an ultimate, and that were not played at all.
  let dropped = 0;
  let spawned = 0;
  // The phase being played may wait for room (its build-up; never a landing blow, which is timed to the hit).
  let deferrable = false;
  const live: { fx: Fx; still: boolean; born: number; speed: number; stopAt: number; age: number; extraTile?: boolean; travel?: { x0: number; x1: number; dur: number }; cost: number; role: FxRole }[] = [];
  const queued: { cue: FxCue; at: PixelSpawn; due: number; fit: number; role: FxRole; optional: boolean }[] = [];
  // Role of what is being spawned (set by hit / technique / ultimate around their spawns), and whether it may be
  // dropped when the budget is spent (a school's slash repeats what the technique already shows).
  let role: FxRole = 'other';
  let optional = false;
  // An ultimate is playing (ultimate() was called since the last reset): its combo effects are held to the budget.
  let ultiActive = false;
  // In an ultimate the blow's school slash waits for its technique: it plays only if the technique does not fit.
  let pendingSlash: { mod: FxModule; at: PixelSpawn; extra: Record<string, unknown>; nowMs: number } | null = null;
  let admittedCue = false;
  /**
   * Whether an effect costing `cost` fits the budget next to everything live. Nothing already playing is ever cut to
   * make room: an effect that does not fit waits (see COMBO_WAIT_MS), and a blow's own impact is not optional.
   */
  const admit = (cost: number, _nowMs: number): boolean => {
    if (!optional) return true;
    let total = 0;
    for (const e of live) total += e.cost;
    return total + cost <= comboBudgetMs;
  };
  let frame: ReturnType<typeof createFrame> | null = null;
  let img: ImageData | null = null;
  let painted = false;
  let ultimateKey = '';
  let ultimateNext = 0;
  let lastUltimateProgress = 0;

  // Arena size in art px, as last rendered: lets full-screen weather cover it.
  let arenaW = 0;
  let arenaH = 0;
  // Smoothed cost (ms) of one paint: past SLOW_MS the layer sheds its extra weather tiles and stops adding them.
  let paintMs = 0;
  let lastPaintMs = 0;
  // Time owed to effects while painting is skipped on half-rate frames, and a spawn that must show at once.
  let carry = 0;
  let fresh = false;
  /** Plays (if `play` and it fits) or drops the blow's waiting school slash. */
  const flushSlash = (playIt: boolean) => {
    const p = pendingSlash;
    pendingSlash = null;
    if (!p || !playIt) return;
    const was = { role, optional };
    role = 'combo';
    optional = true;
    spawn(p.mod, p.at, p.nowMs, p.extra);
    ({ role, optional } = was);
  };
  const spawn = (mod: FxModule, at: PixelSpawn, nowMs: number, extra: Record<string, unknown> = {}) => {
    const cost = COST_OF.get(mod) ?? 0;
    if (ultiActive && role === 'combo' && !at.still) {
      if (!admit(cost, nowMs)) {
        if (!optional) return; // an impact is made room for above and always plays
        // A technique cue with no room is held back a moment instead of being lost: it still shows, just a little later.
        waiting.push({ mod, at, extra, since: nowMs, cost, role: 'combo', maxWaitMs: COMBO_WAIT_MS });
        admittedCue = true; // its technique is on the way: the school's slash need not stand in for it
        return;
      }
      if (optional) admittedCue = true;
    }
    if (ultiActive && role === 'phase' && deferrable && staggerMaxMs > 0 && !at.still) {
      // Room is made from earlier blows first; what still does not fit waits its turn instead of stacking.
      const wasOptional = optional;
      optional = true;
      const fits = admit(cost, nowMs);
      optional = wasOptional;
      if (!fits) {
        waiting.push({ mod, at, extra, since: nowMs, cost, role: 'phase', maxWaitMs: staggerMaxMs });
        return;
      }
    }
    const s = Math.max(1, at.scale);
    const floor = at.floorY / s;
    const hasHeight = 'height' in (mod.meta?.options ?? {});
    const onFloor = hasHeight || standsOnFloor(mod);
    const x = at.x / s + (at.dx ?? 0);
    const x0 = at.travelFrom !== undefined ? at.travelFrom / s + (at.dx ?? 0) : x;
    const fx = createFx(mod, {
      x: x0,
      y: (onFloor ? floor : at.y / s) + (at.dy ?? 0),
      flip: !!at.flip,
      seed: cachedSeedFor(mod, at.seed),
      light: GLOW,
      ...(at.palette ? { palette: at.palette } : {}),
      ...(hasHeight ? { height: Math.max(4, (at.floorY - at.y) / s) } : {}),
      ...extra,
    });
    const duration = mod.meta?.duration ?? 1;
    const loop = !!mod.meta?.loop;
    const speed = at.fit && !loop ? Math.max(1, duration / at.fit) : 1;
    if (at.still) fx.update(Math.min(0.12, duration * 0.3)); // a held frame just after the white core
    const travel = x0 !== x ? { x0, x1: x, dur: Math.max(0.1, at.fit ?? duration) } : undefined;
    fresh = true;
    live.push({ fx, still: !!at.still, born: nowMs, speed, stopAt: loop ? (at.fit ?? duration) : Infinity, age: 0, extraTile: at.extraTile, travel, cost, role });
    spawned++;
    if (live.length > MAX_LIVE) {
      live.shift();
      dropped++;
    }
  };

  /** Places one identity cue around the fighters and spawns it (or queues it when it has a delay). */
  const play = (cue: FxCue, at: PixelSpawn, nowMs: number, fit: number, still = false) => {
    if (cue.delay && cue.delay > 0 && !still) {
      queued.push({ cue: { ...cue, delay: 0 }, at, due: nowMs + cue.delay * 1000, fit, role, optional });
      return;
    }
    const mod = PFX[cue.fx];
    if (!mod) return;
    const s = Math.max(1, at.scale);
    // A boss attacks leftwards (at.flip): its hand is on the right, and forward-facing effects mirror.
    const dir = at.flip ? -1 : 1;
    const hx = at.hx ?? at.x - dir * HAND_GAP * s;
    const hy = at.hy ?? at.y;
    const where = cue.at ?? 'boss';
    let x = at.x;
    let y = at.y;
    let dx = cue.dx ?? 0;
    if (where === 'hero' || cue.travel) {
      x = hx;
      y = hy;
    } else if (where === 'floor') {
      y = at.floorY;
    } else if (where === 'screen') {
      x = (hx + at.x) / 2;
      // Weather fills a fixed 320x180 art box: centre it on the arena, sit it on the arena's bottom edge and
      // tile it (new seed per tile) so rain, sakura & co cover the whole screen, whatever its size.
      const m = mod.meta;
      if (m?.tags?.includes('weather') && m.size && m.origin && arenaW > 0 && arenaH > 0) {
        const [W, H] = m.size;
        const slow = paintMs > SLOW_MS;
        const nx = slow ? 1 : Math.min(2, Math.ceil(arenaW / W)), ny = slow ? 1 : Math.min(2, Math.ceil(arenaH / H));
        const palette = cue.palette === 'own' ? undefined : cue.palette === 'spark' ? at.sparks ?? at.palette : at.palette;
        for (let i = 0; i < nx; i++) {
          for (let j = 0; j < ny; j++) {
            spawn(mod, {
              x: (arenaW / 2 + (i - (nx - 1) / 2) * W) * s,
              y: at.y,
              floorY: (arenaH - j * H - (H - m.origin[1])) * s,
              scale: at.scale,
              // Fixed per tile, not per battle: fog, storm & co bake noise per seed (up to 240 ms), once.
              seed: weatherTileSeed(mod, i, j),
              palette,
              flip: Boolean(at.flip) !== Boolean(cue.flip),
              fit,
              dx,
              dy: 0,
              still,
              extraTile: i + j > 0,
            }, nowMs, { ...(cue.opts ?? {}) });
          }
        }
        return;
      }
    } else {
      // Never start a forward cut behind the attacker.
      dx -= dir * Math.min(reachOf(mod), Math.max(0, (dir * (at.x - hx)) / s));
    }
    const palette = cue.palette === 'own' ? undefined : cue.palette === 'spark' ? at.sparks ?? at.palette : at.palette;
    const extra: Record<string, unknown> = { ...(cue.opts ?? {}) };
    if (at.sparks && cue.palette !== 'own' && 'sparks' in (mod.meta?.options ?? {})) extra.sparks ??= at.sparks;
    spawn(mod, {
      x: cue.travel ? at.x : x,
      y,
      floorY: at.floorY,
      scale: at.scale,
      seed: at.seed,
      palette,
      flip: Boolean(at.flip) !== Boolean(cue.flip),
      fit,
      dx,
      // The arena is only ~70 art px tall above the floor: a big lift would carry the effect off screen.
      dy: Math.max(-20, Math.min(48, cue.dy ?? 0)),
      still,
      travelFrom: cue.travel && !still ? hx : undefined,
    }, nowMs, extra);
  };

  return {
    get count() {
      return live.length;
    },
    /** Cost of the paint the last render() made, ms; 0 if it painted nothing (read by the ?perf=1 probe). */
    get lastPaintMs() {
      return lastPaintMs;
    },
    reset() {
      live.length = 0;
      queued.length = 0;
      ultimateKey = '';
      ultimateNext = 0;
      lastUltimateProgress = 0;
      carry = 0;
      fresh = false;
      ultiActive = false;
      pendingSlash = null;
      waiting.length = 0;
      dropped = 0;
      spawned = 0;
      deferrable = false;
      role = 'other';
      optional = false;
    },
    spawn,
    /** Applies the battle mode's tuning (from the next spawn on). */
    tune(t: PixelFxTuning) {
      if (t.budgetMs !== undefined && Number.isFinite(t.budgetMs) && t.budgetMs > 0) comboBudgetMs = t.budgetMs;
      if (t.staggerMaxMs !== undefined && Number.isFinite(t.staggerMaxMs) && t.staggerMaxMs >= 0) staggerMaxMs = t.staggerMaxMs;
    },
    /** Effects lost to the live-effect cap (tests read this: it must stay 0 for every hero). */
    get droppedCount() {
      return dropped;
    },
    /** Effects played since the last reset (tests read this). */
    get spawnedCount() {
      return spawned;
    },
    /** What the next wipe of the layer would cut: effects still playing for more than `graceMs`, plus those still waiting. */
    cutIfClearedMs(graceMs = 60) {
      let cut = waiting.length;
      for (const e of live) {
        if (e.still || e.fx.done()) continue;
        const total = Number.isFinite(e.stopAt) ? e.stopAt : (e.fx.meta?.duration ?? 1) / e.speed;
        if ((total - e.age) * 1000 > graceMs) cut++;
      }
      return cut;
    },
    /** Effects waiting for room (tests read this). */
    get waitingCount() {
      return waiting.length;
    },
    /** Summed measured cost (ms) of the live effects with this role (tests read this). */
    liveCostMs(of?: FxRole) {
      return live.reduce((sum, e) => (of === undefined || e.role === of ? sum + e.cost : sum), 0);
    },
    /** Seconds each live effect plays for (tests read this). */
    lifetimes() {
      return live.map((e) => (Number.isFinite(e.stopAt) ? e.stopAt : (e.fx.meta?.duration ?? 1) / e.speed));
    },
    /** One identity cue, played within `fit` seconds unless the cue sets its own. */
    cue(cue: FxCue, at: PixelSpawn, nowMs: number, fit: number) {
      play(cue, at, nowMs, cue.fit ?? fit);
    },
    /**
     * A named technique: the hero's own cues for this move (or its finisher), once per beat. Heroes without an
     * identity keep the effect family of their old kit. span: the beat's length in seconds.
     */
    technique(warriorId: string | null | undefined, move: HeroMove, fallback: TechniqueFx | undefined, at: PixelSpawn, nowMs: number, finisher = false, span?: number) {
      role = 'combo';
      // In an ultimate every technique cue is held to the budget (the blow's impact has already landed).
      optional = true;
      admittedCue = false;
      try {
        const identity = warriorId ? HERO_IDENTITY[warriorId] : undefined;
        const cues = identity && (finisher ? identity.finisher.cues : identity.techniques.find((t) => t.move === move)?.cues);
        if (cues) {
          const fitOf = (cue: FxCue) => (finisher ? Math.min(cue.fit ?? FINISHER_MAX_S, FINISHER_MAX_S) : cue.fit ?? 0.55);
          for (const cue of cues) play(cue, at, nowMs, fitWithin(fitOf(cue), span));
          return;
        }
        if (!fallback) return;
        const [first, second] = HERO_TECHNIQUE_FX[fallback];
        spawn(first, { ...at, fit: fitWithin(finisher ? 0.72 : 0.38, span) }, nowMs);
        if (finisher && second) spawn(second, { ...at, dx: (at.dx ?? 0) + 12, fit: fitWithin(0.65, span) }, nowMs);
      } finally {
        // Nothing of the technique fitted (or a delayed cue is still to come): the light school slash shows the cut.
        flushSlash(!admittedCue && !queued.some((q) => q.due > nowMs && q.role === 'combo'));
        role = 'other';
        optional = false;
      }
    },
    /**
     * The hero's staged ultimate: each phase plays once when progress (0..0.5 the combo, 0.5..1 the finisher
     * beat) reaches its start. `still` (reduced motion) holds the first payload phase as one frame.
     */
    ultimate(id: string, progress: number, at: PixelSpawn, nowMs: number, still = false) {
      const phases = HERO_IDENTITY[id]?.ulti.phases;
      if (!phases) return;
      ultiActive = true;
      const key = `${id}:${at.seed}`;
      if (key !== ultimateKey || progress < lastUltimateProgress - 0.2) {
        ultimateKey = key;
        ultimateNext = 0;
      }
      lastUltimateProgress = progress;
      if (still) {
        const payload = phases.find((p) => p.start >= 0.5) ?? phases[phases.length - 1];
        if (ultimateNext < phases.length && progress >= payload.start) {
          play(payload, at, nowMs, 0.86, true);
          ultimateNext = phases.length;
        }
        return;
      }
      role = 'phase';
      while (ultimateNext < phases.length && phases[ultimateNext].start <= progress) {
        const phase = phases[ultimateNext++];
        // A phase that shakes the screen is a blow landing: it keeps its moment. The others may wait for room.
        deferrable = !phase.shake && phase.fx !== 'impactFrame';
        play(phase, at, nowMs, phase.fit ?? (phase.start < 0.5 ? 1.4 : 1.2));
      }
      deferrable = false;
      role = 'other';
    },
    /** Spawns the effects of one landed hero hit. `still` (reduced motion) keeps one held frame and no motion. */
    hit(h: PixelHit, nowMs: number, still = false) {
      const school = schoolOf(h.warriorId);
      const def = school ? SCHOOLS[school] : null;
      const at = { x: h.x, y: h.y, floorY: h.floorY, scale: h.scale, seed: h.seed, palette: heroRamp(h.colors, h.warriorId), still };
      const impact = h.finisher ? PFX.critHit : def ? PFX[def.hitFx] : PFX.hitSpark;
      role = 'combo';
      try {
        // The impact is the blow landing: always shown (older blows' effects make way for it).
        spawn(impact, { ...at, fit: fitWithin(h.finisher ? 0.6 : 0.3, h.span) }, nowMs, { aim: ((h.seed % 7) - 3) * 0.05 });
        if (still || h.finisher || !h.firstOfBeat || h.form < 1) return;
        const slash = def ? (def.slash ? PFX[def.slash] : null) : h.form >= 3 ? PFX.spinSlash : h.form === 2 ? PFX.doubleSlash : PFX.swordSlash;
        if (!slash) return;
        // Forward cuts sit at the attacker's feet with the arc reaching forward to the contact. In an ultimate the
        // school's slash is dropped when it does not fit: the technique's own cue already shows the cut.
        optional = true;
        const slashAt = { ...at, dx: -reachOf(slash), fit: fitWithin(0.42, h.span) };
        if (ultiActive) pendingSlash = { mod: slash, at: slashAt, extra: { sparks: sparkRamp(h.colors) }, nowMs };
        else spawn(slash, slashAt, nowMs, { sparks: sparkRamp(h.colors) });
      } finally {
        role = 'other';
        optional = false;
      }
    },
    /** Steps (unless frozen by hit-stop) and paints every live effect onto the pixel canvas. */
    render(canvas: HTMLCanvasElement | OffscreenCanvas | null, cssW: number, cssH: number, scale: number, dt: number, frozen: boolean, nowMs: number) {
      lastPaintMs = 0;
      // A blow whose technique was never asked for (no cue for its move) still gets its slash.
      if (pendingSlash) flushSlash(true);
      // Waiting ultimate effects, oldest first: each plays once it fits, or at most one over-budget timed-out effect per frame so they don't pile up on Safari.
      let releasedOverBudget = false;
      for (let i = 0; i < waiting.length;) {
        const w = waiting[i];
        const total = live.reduce((sum, e) => sum + e.cost, 0);
        const overBudget = total + w.cost > comboBudgetMs;
        if (overBudget && (nowMs - w.since < w.maxWaitMs || releasedOverBudget)) {
          i++;
          continue;
        }
        if (overBudget) releasedOverBudget = true;
        waiting.splice(i, 1);
        const was = role;
        role = 'other';
        spawn(w.mod, w.at, nowMs, w.extra);
        const added = live[live.length - 1];
        if (added) added.role = w.role;
        role = was;
      }
      for (let i = queued.length - 1; i >= 0; i--) {
        if (queued[i].due > nowMs) continue;
        const [q] = queued.splice(i, 1);
        role = q.role;
        optional = q.optional;
        play(q.cue, q.at, nowMs, q.fit);
        role = 'other';
        optional = false;
      }
      arenaW = cssW / Math.max(1, scale);
      arenaH = cssH / Math.max(1, scale);
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      // Slow painting: every other display frame only banks its time; the canvas keeps the last picture.
      if (!frozen && live.length && paintMs > halfRateMs) {
        carry += dt;
        if (carry < HALF_RATE_STEP && !fresh) return;
        dt = carry;
        carry = 0;
      } else if (!frozen) {
        dt += carry;
        carry = 0;
      }
      fresh = false;
      for (let i = live.length - 1; i >= 0; i--) {
        const e = live[i];
        if (e.still ? nowMs - e.born > STILL_MS : e.fx.done()) {
          live.splice(i, 1);
          continue;
        }
        if (frozen || e.still) continue;
        e.age += dt;
        if (e.travel) e.fx.options.x = e.travel.x0 + (e.travel.x1 - e.travel.x0) * Math.min(1, e.age / e.travel.dur);
        if (e.age >= e.stopAt) e.fx.stop();
        e.fx.update(dt * e.speed);
      }
      if (!live.length) {
        paintMs *= 0.8;
        if (painted) ctx.clearRect(0, 0, canvas.width, canvas.height);
        painted = false;
        return;
      }
      const s = Math.max(1, scale);
      const fw = Math.ceil(cssW / s);
      const fh = Math.ceil(cssH / s);
      if (!frame || frame.w !== fw || frame.h !== fh) {
        frame = createFrame(fw, fh);
        img = new ImageData(fw, fh);
        canvas.width = fw;
        canvas.height = fh;
        // An OffscreenCanvas (worker) has no style: its placeholder element is sized on the main thread.
        if ('style' in canvas) {
          canvas.style.width = `${fw * s}px`;
          canvas.style.height = `${fh * s}px`;
        }
      }
      if (paintMs > SLOW_MS) for (let i = live.length - 1; i >= 0; i--) if (live[i].extraTile) live.splice(i, 1);
      const t0 = performance.now();
      clearFrame(frame);
      for (const e of live) e.fx.draw(frame, undefined);
      composite(frame, img!.data, null, 1);
      ctx.putImageData(img!, 0, 0);
      lastPaintMs = performance.now() - t0;
      paintMs += (lastPaintMs - paintMs) * (lastPaintMs > paintMs ? 0.5 : 0.1);
      painted = true;
    },
  };
}