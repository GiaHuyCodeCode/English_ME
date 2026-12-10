// Pixel-art effects from the vendored pixelfx library (src/lib/pixelfx, MIT), drawn on a low-res frame
// whose pixels match the 64x48 sprites, then scaled up with nearest-neighbour filtering.
import { createFrame, clearFrame, createFx, composite } from '../../../lib/pixelfx/core/index.js';
import { PFX, BOSS_FX, SKILL_BURST, type PixelFxId } from './pixel-fx-catalog';
import type { BossArchetypeId } from './boss-stages';
import { HERO_TECHNIQUE_FX } from './hero-battle-fx';
import { HERO_IDENTITY, schoolOf, type FxCue } from './hero-identity/index';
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
const STILL_MS = 400;
const SLOW_MS = 9;
/**
 * Past this smoothed paint cost (ms) the layer steps its effects at 30 Hz, the rate they are authored at, instead of
 * every display frame: half the work for the same speed. The big blast that ends an ultimate stacks 7-8 effects
 * (7-16 ms a frame in a worker, several times that on a phone), which is where frames used to be dropped.
 */
const HALF_RATE_MS = 6;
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

const isHex6 = (c: string) => /^#[0-9a-f]{6}$/i.test(c);
const channels = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const hex = (rgb: number[]) => '#' + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const shade = (c: string, k: number) => hex(channels(c).map((v) => v * k));
const mix = (c: string, to: string, k: number) => hex(channels(c).map((v, i) => v + (channels(to)[i] - v) * k));

/** A darker step of a color with its hue turned towards blue, as pixel artists shade (never a muddy multiply). */
const shadow = (c: string, k: number, cold: number) => mix(shade(c, k), shade('#1b2a8f', k + 0.25), cold);

/** Dark-to-bright ramp from a main color into its glow color. Pure white stays for the impact effects' own cores. */
export function heroRamp([primary, , glow]: Colors): string[] | undefined {
  if (!isHex6(primary) || !isHex6(glow)) return undefined;
  return [shadow(primary, 0.38, 0.3), shadow(primary, 0.66, 0.18), primary, glow, mix(glow, '#fff2cf', 0.5)];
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

/** Art pixels along one side of the pixel frame, in steps of 8 so a resizing arena rarely reallocates it. */
export const frameSize = (css: number, scale: number) => Math.ceil(css / Math.max(1, scale) / 8) * 8;

/** Ground circles and skies: painted behind the fighters. */
const BEHIND = new Set<unknown>([PFX.magicCircle, PFX.runeCircle, PFX.hexSigil, PFX.fireRing, PFX.shadowTendrils, PFX.eclipse, PFX.blackHole, PFX.stormCloud]);
const isWeather = (mod: FxModule) => !!mod.meta?.tags?.includes('weather');
const behind = (mod: FxModule) => isWeather(mod) || BEHIND.has(mod);
/** Skies and circles are slow: repainting them 15 times a second is enough. */
const BACK_STEP = 1 / 15 - 0.002;

/**
 * Effects this fight can spawn, for the worker to run once before they are needed: the hero's own cues and
 * school, the boss's, and the shared impacts. Warming the whole catalog cost every phone seconds of CPU.
 */
export function warmList(warriorId: string | null | undefined, bossId: BossArchetypeId | undefined, extra: readonly PixelFxId[] = []): PixelFxId[] {
  const out = new Set<PixelFxId>(['impactFrame', 'critHit', 'hitSpark', 'swordSlash', 'doubleSlash', 'spinSlash', 'implosion', 'shatterWipe', 'parry', 'heartLost']);
  const names = new Map<unknown, PixelFxId>(Object.entries(PFX).map(([name, mod]) => [mod, name as PixelFxId]));
  const add = (mod: unknown) => {
    const name = names.get(mod);
    if (name) out.add(name);
  };
  const identity = warriorId ? HERO_IDENTITY[warriorId] : undefined;
  if (identity) for (const cue of [...identity.techniques.flatMap((t) => t.cues), ...identity.finisher.cues, ...identity.ulti.phases]) out.add(cue.fx);
  const school = schoolOf(warriorId ?? undefined);
  if (school) for (const id of [SCHOOLS[school].hitFx, SCHOOLS[school].slash, SCHOOLS[school].entry, SCHOOLS[school].weather]) if (id) out.add(id);
  if (bossId) Object.values(BOSS_FX[bossId] ?? {}).forEach(add);
  Object.values(SKILL_BURST).forEach(add);
  extra.forEach((id) => out.add(id));
  return Array.from(out);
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

export function createPixelFxLayer(opts: { halfRateMs?: number } = {}) {
  const halfRateMs = opts.halfRateMs ?? HALF_RATE_MS;
  const live: { fx: Fx; still: boolean; born: number; speed: number; stopAt: number; age: number; back: boolean; extraTile?: boolean; travel?: { x0: number; x1: number; dur: number } }[] = [];
  const queued: { cue: FxCue; at: PixelSpawn; due: number; fit: number }[] = [];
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
  // Time owed to effects while painting is skipped on half-rate frames, and a spawn that must show at once.
  let carry = 0;
  let fresh = false;
  // The back layer: its own pixels, its own slower clock.
  let backFrame: ReturnType<typeof createFrame> | null = null;
  let backImg: ImageData | null = null;
  let backPainted = false;
  let backCarry = 0;
  let backFresh = false;

  /** Paints one set of effects onto its canvas, keeping the pixel buffer while the size holds. */
  const paint = (
    canvas: HTMLCanvasElement | OffscreenCanvas, ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
    entries: typeof live, buf: ReturnType<typeof createFrame> | null, data: ImageData | null, fw: number, fh: number, s: number,
  ) => {
    if (!buf || buf.w !== fw || buf.h !== fh) {
      buf = createFrame(fw, fh);
      data = new ImageData(fw, fh);
      canvas.width = fw;
      canvas.height = fh;
      // An OffscreenCanvas (worker) has no style: its placeholder element is sized on the main thread.
      if ('style' in canvas) {
        canvas.style.width = `${fw * s}px`;
        canvas.style.height = `${fh * s}px`;
      }
    }
    clearFrame(buf);
    for (const e of entries) e.fx.draw(buf, undefined);
    composite(buf, data!.data, null, 1);
    ctx.putImageData(data!, 0, 0);
    return [buf, data] as const;
  };

  const spawn = (mod: FxModule, at: PixelSpawn, nowMs: number, extra: Record<string, unknown> = {}) => {
    // Reduced motion: no skies.
    if (at.still && isWeather(mod)) return;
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
      seed: at.seed,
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
    const back = behind(mod);
    if (back) backFresh = true;
    else fresh = true;
    live.push({ back, fx, still: !!at.still, born: nowMs, speed, stopAt: loop ? (at.fit ?? duration) : Infinity, age: 0, extraTile: at.extraTile, travel });
    if (live.length > MAX_LIVE) live.shift();
  };

  /** Places one identity cue around the fighters and spawns it (or queues it when it has a delay). */
  const play = (cue: FxCue, at: PixelSpawn, nowMs: number, fit: number, still = false) => {
    if (cue.delay && cue.delay > 0 && !still) {
      queued.push({ cue: { ...cue, delay: 0 }, at, due: nowMs + cue.delay * 1000, fit });
      return;
    }
    const mod = PFX[cue.fx];
    if (!mod) return;
    const s = Math.max(1, at.scale);
    const hx = at.hx ?? at.x - HAND_GAP * s;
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
        const nx = slow ? 1 : Math.min(3, Math.ceil(arenaW / W)), ny = slow ? 1 : Math.min(2, Math.ceil(arenaH / H));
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
              flip: cue.flip ?? false,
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
      // Never start a forward cut behind the hero.
      // Mirrored (the boss swinging leftwards) the same rule applies on the other side.
      if (cue.flip) dx += Math.min(reachOf(mod), Math.max(0, (hx - at.x) / s));
      else dx -= Math.min(reachOf(mod), Math.max(0, (at.x - hx) / s));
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
      flip: cue.flip ?? false,
      fit,
      dx,
      // The arena is only ~70 art px tall above the floor: a big lift would carry the effect off screen.
      dy: Math.max(-20, Math.min(30, cue.dy ?? 0)),
      still,
      travelFrom: cue.travel && !still ? hx : undefined,
    }, nowMs, extra);
  };

  return {
    get count() {
      return live.length;
    },
    reset() {
      live.length = 0;
      queued.length = 0;
      ultimateKey = '';
      ultimateNext = 0;
      lastUltimateProgress = 0;
      carry = 0;
      fresh = false;
      backCarry = 0;
      backFresh = false;
    },
    spawn,
    /** One identity cue, played within `fit` seconds unless the cue sets its own. */
    cue(cue: FxCue, at: PixelSpawn, nowMs: number, fit: number) {
      play(cue, at, nowMs, cue.fit ?? fit, at.still);
    },
    /**
     * A named technique: the hero's own cues for this move (or its finisher), once per beat. Heroes without an
     * identity keep the effect family of their old kit. span: the beat's length in seconds.
     */
    technique(warriorId: string | null | undefined, move: HeroMove, fallback: TechniqueFx | undefined, at: PixelSpawn, nowMs: number, finisher = false, span?: number) {
      const identity = warriorId ? HERO_IDENTITY[warriorId] : undefined;
      const cues = identity && (finisher ? identity.finisher.cues : identity.techniques.find((t) => t.move === move)?.cues);
      if (cues) {
        for (const cue of cues) play(cue, at, nowMs, fitWithin(cue.fit ?? (finisher ? 0.8 : 0.55), span));
        return;
      }
      if (!fallback) return;
      const [first, second] = HERO_TECHNIQUE_FX[fallback];
      spawn(first, { ...at, fit: fitWithin(finisher ? 0.72 : 0.38, span) }, nowMs);
      if (finisher && second) spawn(second, { ...at, dx: (at.dx ?? 0) + 12, fit: fitWithin(0.65, span) }, nowMs);
    },
    /**
     * The hero's staged ultimate: each phase plays once when progress (0..0.5 the combo, 0.5..1 the finisher
     * beat) reaches its start. `still` (reduced motion) holds the first payload phase as one frame.
     */
    ultimate(id: string, progress: number, at: PixelSpawn, nowMs: number, still = false) {
      const phases = HERO_IDENTITY[id]?.ulti.phases;
      if (!phases) return;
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
      while (ultimateNext < phases.length && phases[ultimateNext].start <= progress) {
        const phase = phases[ultimateNext++];
        play(phase, at, nowMs, phase.fit ?? (phase.start < 0.5 ? 1.4 : 1.2));
      }
    },
    /** Spawns the effects of one landed hero hit. `still` (reduced motion) keeps one held frame and no motion. */
    hit(h: PixelHit, nowMs: number, still = false) {
      const school = schoolOf(h.warriorId);
      const def = school ? SCHOOLS[school] : null;
      const at = { x: h.x, y: h.y, floorY: h.floorY, scale: h.scale, seed: h.seed, palette: heroRamp(h.colors), still };
      const impact = h.finisher ? PFX.critHit : def ? PFX[def.hitFx] : PFX.hitSpark;
      spawn(impact, { ...at, fit: fitWithin(h.finisher ? 0.6 : 0.3, h.span) }, nowMs, { aim: ((h.seed % 7) - 3) * 0.05 });
      if (still || h.finisher || !h.firstOfBeat || h.form < 1) return;
      const slash = def ? (def.slash ? PFX[def.slash] : null) : h.form >= 3 ? PFX.spinSlash : h.form === 2 ? PFX.doubleSlash : PFX.swordSlash;
      if (!slash) return;
      // Forward cuts sit at the attacker's feet with the arc reaching forward to the contact.
      spawn(slash, { ...at, dx: -reachOf(slash), fit: fitWithin(0.42, h.span) }, nowMs, { sparks: sparkRamp(h.colors) });
    },
    /**
     * Steps (unless frozen by hit-stop) and paints every live effect. Skies and circles go to `back`, behind the
     * fighters, at 15 Hz; without a back canvas everything shares the front one.
     */
    render(canvas: HTMLCanvasElement | OffscreenCanvas | null, cssW: number, cssH: number, scale: number, dt: number, frozen: boolean, nowMs: number, back: HTMLCanvasElement | OffscreenCanvas | null = null) {
      for (let i = queued.length - 1; i >= 0; i--) {
        if (queued[i].due > nowMs) continue;
        const [q] = queued.splice(i, 1);
        play(q.cue, q.at, nowMs, q.fit);
      }
      arenaW = cssW / Math.max(1, scale);
      arenaH = cssH / Math.max(1, scale);
      if (!canvas) return;
      const ctx = canvas.getContext('2d') as CanvasRenderingContext2D | null;
      if (!ctx) return;
      const backCtx = (back?.getContext('2d') ?? null) as CanvasRenderingContext2D | null;
      const isBack = (e: (typeof live)[number]) => !!backCtx && e.back;

      let backDt = 0;
      if (!frozen) backCarry += dt;
      const backDue = !!backCtx && (backFresh || backCarry >= BACK_STEP);
      if (backDue) {
        backDt = backCarry;
        backCarry = 0;
        backFresh = false;
      }
      // Slow painting: every other display frame only banks its time; the canvas keeps the last picture.
      let frontDue = true;
      if (!frozen && live.length && paintMs > halfRateMs) {
        carry += dt;
        if (carry < HALF_RATE_STEP && !fresh) frontDue = false;
        else {
          dt = carry;
          carry = 0;
        }
      } else if (!frozen) {
        dt += carry;
        carry = 0;
      }
      if (frontDue) fresh = false;
      for (let i = live.length - 1; i >= 0; i--) {
        const e = live[i];
        const behindNow = isBack(e);
        if (behindNow ? !backDue : !frontDue) continue;
        if (e.still ? nowMs - e.born > STILL_MS : e.fx.done()) {
          live.splice(i, 1);
          continue;
        }
        if (frozen || e.still) continue;
        const step = behindNow ? backDt : dt;
        e.age += step;
        if (e.travel) e.fx.options.x = e.travel.x0 + (e.travel.x1 - e.travel.x0) * Math.min(1, e.age / e.travel.dur);
        if (e.age >= e.stopAt) e.fx.stop();
        e.fx.update(step * e.speed);
      }
      if (paintMs > SLOW_MS) for (let i = live.length - 1; i >= 0; i--) if (live[i].extraTile) live.splice(i, 1);
      const s = Math.max(1, scale);
      const fw = frameSize(cssW, s);
      const fh = frameSize(cssH, s);
      const t0 = performance.now();
      let work = false;
      if (backCtx && backDue) {
        const entries = live.filter((e) => e.back);
        if (entries.length) {
          [backFrame, backImg] = paint(back!, backCtx, entries, backFrame, backImg, fw, fh, s);
          backPainted = true;
          work = true;
        } else if (backPainted) {
          backCtx.clearRect(0, 0, back!.width, back!.height);
          backPainted = false;
        }
      }
      if (frontDue) {
        const entries = live.filter((e) => !isBack(e));
        if (entries.length) {
          [frame, img] = paint(canvas, ctx, entries, frame, img, fw, fh, s);
          painted = true;
          work = true;
        } else if (painted) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          painted = false;
        }
      }
      if (work) paintMs += (performance.now() - t0 - paintMs) * 0.1;
      else if (!live.length) paintMs *= 0.8;
    },
  };
}