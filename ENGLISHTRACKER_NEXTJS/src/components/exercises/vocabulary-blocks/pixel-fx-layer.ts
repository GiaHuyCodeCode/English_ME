// Pixel-art effects from the vendored pixelfx library (src/lib/pixelfx, MIT), drawn on a low-res frame
// whose pixels match the 64x48 sprites, then scaled up with nearest-neighbour filtering.
import { createFrame, clearFrame, createFx, composite, chibiSilhouetteProxy, actorFromPixels, PAL } from '../../../lib/pixelfx/core/index.js';
import { PFX, STRUCK_BY } from './pixel-fx-catalog';
import { PFX_COST_MS } from './pixel-fx-cost';
import { PFX_CONTACT, type FxContact } from './pixel-fx-contact';
import { PFX_MUZZLE, type FxMuzzle } from './pixel-fx-muzzle';
import { beamFinisherCues } from './hero-identity/long-range';
import { HERO_TECHNIQUE_FX } from './hero-battle-fx';
import { HERO_IDENTITY, heroKitAt, schoolOf, type FxCue } from './hero-identity/index';
import { heroUltiAt } from './hero-identity/ulti-evolution';
import type { FxMotion, FxRenderLayer } from './hero-identity/types';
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
  /** The hero's star while it casts an ultimate: an evolved form stages its own ultimate. */
  ultiForm?: number;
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
  /** Fly from this CSS y to y over the play time (arcs). */
  travelFromY?: number;
  /** Descend from this CSS y to y over the play time (sky/drop cues). */
  dropFromY?: number;
  /** Motion mode across the cue duration. */
  motion?: FxMotion;
  /** Parabolic arc apex height in art px when motion === 'arc'. */
  arcHeight?: number;
  /** Anchor in the upper sky instead of snapping to the floor. */
  sky?: boolean;
  /** Optional draw-layer filter ('back' | 'front' | 'both'). */
  layer?: FxRenderLayer;
  /** Which silhouette proxy to attach if mod.meta.actor is truthy. */
  actorProxy?: 'hero' | 'boss';
  /** Placed to the pixel (an effect worn by the boss's own body): no snapping to the floor, no fitting. */
  exact?: boolean;
  /** Draw it this many times its size (a screen cover on an arena wider than its drawing). */
  zoom?: number;
  /** A repeat tile of a full-screen effect: dropped first when frames run slow. */
  extraTile?: boolean;
  /** Part of the stage (sky, screen cover): drawn first and softened. */
  scenery?: boolean;
  /** When true, suppresses full-screen transitions/* cues inside technique() (used on normal attacks & ulti combo beats). */
  suppressTransitions?: boolean;
}

/** The boss as it stands on stage, in art px: its solid pixels, and where its feet are from the point blows aim at. */
export interface BossBody {
  w: number;
  h: number;
  rgba: Uint8ClampedArray;
  dx: number;
  dy: number;
}

/** Effects worn by a body: with the real one at hand they dress it, instead of drawing a stand-in over it. */
const WORN = new Set<unknown>(
  Object.values(PFX).filter((m) => m.meta?.actor && m.meta.tags?.some((tag: string) => tag === 'status' || tag === 'spawn')),
);

const TRANSITION_FX_NAMES: ReadonlySet<string> = new Set([
  'blinds', 'burnAway', 'crtOff', 'diamondWipe', 'glitchWipe',
  'iris', 'pixelDissolve', 'shatterWipe', 'slashWipe', 'starIris',
]);
const isTransitionMod = (fxName: string, mod?: FxModule) =>
  TRANSITION_FX_NAMES.has(fxName) || Boolean(mod?.meta?.tags?.includes('transition'));

/** Up to this much wider than its drawing, an arena gets one enlarged weather tile instead of two. */
const MAX_ZOOM = 1.35;
/** Weather and screen covers are the stage, not the blow: always behind the fighters, and this much of their strength. */
const SCENERY_ALPHA = 0.45;
/** Weather drawn as a whole sky (a 320 px box), not a single cloud. */
const isSky = (mod: FxModule) => Boolean(mod.meta?.tags?.includes('weather') && (mod.meta.size?.[0] ?? 0) >= 320);
const isCover = (mod: FxModule) => Boolean(mod.meta?.tags?.includes('transition'));
/** Thins everything drawn so far in a frame (real alpha: a dithered fade would break rain into dots). */
function soften(f: ReturnType<typeof createFrame>, k: number) {
  const { color, light } = f;
  for (let i = 0; i < color.length; i++) {
    const c = color[i];
    if (c) color[i] = ((Math.round((c >>> 24) * k) << 24) | (c & 0xffffff)) >>> 0;
    const l = light[i];
    if (l) light[i] = ((l & 0xff000000) | (Math.round(((l >>> 16) & 255) * k) << 16) | (Math.round(((l >>> 8) & 255) * k) << 8) | Math.round((l & 255) * k)) >>> 0;
  }
}
const MAX_LIVE_BACK = 8;
const MAX_LIVE_FRONT = 12;
/**
 * Most all live effects may cost at once (ms on the measuring PC, pixel-fx-cost.ts) when an ultimate's combo adds
 * one. Each beat spawned its impact, its school's slash and its technique cues while the last beat's effects and the
 * 1.4 s build-up phase were still playing, and a technique cue alone can cost 14 ms (portal, bigExplosion): the first
 * blows of an ultimate stacked up to ~23 ms a frame here, several times that on Safari/iPhone. Over the budget a
 * technique cue is held back a moment (never dropped, never cutting an effect already playing), and the blow's impact
 * always lands at once.
 */
export const ULTI_COMBO_BUDGET_MS = 10;
/**
 * While an ultimate is still in its opening (progress below the payload half) its first blows meet the backdrop that
 * the build-up phase has just put up: the blows' cues may add at most this much on top of it, whatever the mode's
 * budget says (10 ms on the measuring PC is several times that on a phone). A cue that finds no room within
 * COMBO_WAIT_MS is shed in the opening instead of playing late on top of the next blow: it belongs to a blow that
 * has already landed, and stacking it is what made the first blows of an ultimate drop frames. The blow's impact is
 * never shed, and no ultimate phase ever is.
 */
export const ULTI_OPENING_BUDGET_MS = 4;
/** Ultimate progress (0..1) below which the opening limits above apply. */
const ULTI_OPENING_END = 0.6;
/** A technique cue with no room in an ultimate waits at most this long, ms, before it plays anyway (never dropped). */
const COMBO_WAIT_MS = 300;

/** Runtime settings of the layer (the teacher's battle tuning, per mode). */
export interface PixelFxTuning {
  /** Most all live effects may cost at once while an ultimate plays, ms. */
  budgetMs?: number;
  /** An ultimate's build-up effect that does not fit waits up to this long for room, ms (0: plays at once). */
  staggerMaxMs?: number;
  /** Draw the hero's mark (its logo) with every technique; false keeps it out of the way of the technique's effect. */
  heroMark?: boolean;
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

/** A step of `t` from one colour towards another. */
const toward = (a: string, b: string, t: number) =>
  '#' + [1, 3, 5].map((i) => {
    const [x, y] = [a, b].map((hex) => parseInt(hex.slice(i, i + 2), 16));
    return Math.round(x + (y - x) * t).toString(16).padStart(2, '0');
  }).join('');
const mix = (a: string, b: string) =>
  '#' + [1, 3, 5].map((i) => Math.round((parseInt(a.slice(i, i + 2), 16) + parseInt(b.slice(i, i + 2), 16)) / 2).toString(16).padStart(2, '0')).join('');

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, l];
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s, l];
}

function hslToHex(h: number, s: number, l: number): string {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return (
    '#' +
    [r + m, g + m, b + m]
      .map((v) => Math.max(0, Math.min(255, Math.round(v * 255))).toString(16).padStart(2, '0'))
      .join('')
  );
}

/**
 * Hue-shifted pixel-art shadow: reduces lightness and shifts hue slightly toward cool indigo (250 deg)
 * instead of flat linear RGB multiplication.
 */
function hueShiftShadow(hexColor: string, lFactor: number, shiftDeg: number): string {
  const r = parseInt(hexColor.slice(1, 3), 16);
  const g = parseInt(hexColor.slice(3, 5), 16);
  const b = parseInt(hexColor.slice(5, 7), 16);
  const [h, s, l] = rgbToHsl(r, g, b);
  const targetHue = 250;
  const delta = ((targetHue - h + 540) % 360) - 180;
  const dir = Math.abs(delta) < 5 ? 1 : Math.sign(delta);
  const nh = s < 0.03 ? 240 : (h + dir * shiftDeg + 360) % 360;
  const ns = Math.min(1, s < 0.03 ? 0.14 : s * 0.92 + 0.06);
  const nl = Math.max(0.03, Math.min(0.95, l * lFactor));
  return hslToHex(nh, ns, nl);
}

/**
 * Guarded createFx wrapper: whenever an effect declares meta.actor and no actor is supplied,
 * attaches a ChibiSilhouetteProxy (hero or boss) and never falls back to stockActor().
 */
export function createFxGuarded(
  mod: FxModule,
  o: Record<string, unknown> & { actorProxy?: 'hero' | 'boss'; actor?: unknown } = {},
): Fx {
  const { actorProxy, ...rest } = o;
  const opts: Record<string, unknown> = { ...rest };
  if (mod?.meta?.actor && !opts.actor) {
    opts.actor = chibiSilhouetteProxy(actorProxy === 'boss' ? 'boss' : 'hero');
  }
  return createFx(mod, opts);
}

/** Light a colour needs to read against the night sky of the arena (3:1). */
const MIN_LIGHT = 0.12;
const lightOf = (hex: string) =>
  [0.2126, 0.7152, 0.0722].reduce(
    (sum, k, i) => sum + k * (parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255) ** 2.2,
    0,
  );
/** The same hue, bright enough to be seen: blood red, deep purple and navy sink into the backdrop. */
function visible(hex: string): string {
  let out = hex;
  for (let k = 1.1; lightOf(out) < MIN_LIGHT && k < 2.6; k += 0.1) out = shade(hex, k);
  return out;
}

/**
 * Dark-to-bright ramp from a main color into its glow color, white at the hottest step. A known hero brings its
 * own dark tone (hero-palettes); otherwise the dark steps are hue-shifted shadows of the main color.
 */
export function heroRamp([primary, , glow]: Colors, warriorId?: string): string[] | undefined {
  if (!isHex6(primary) || !isHex6(glow)) return undefined;
  const own = warriorId ? HERO_PALETTE[warriorId] : undefined;
  const evolved = own && (primary !== own[1] || glow !== own[2]);
  if (own && evolved && HERO_IDENTITY[warriorId!]?.stars && glow.toLowerCase() === '#ffffff') {
    // An evolved look hands over its pale aura and plain white, which bleaches the moves. A hero whose stars change the
    // moves themselves keeps her own colour at every star; the aura only lightens the bright step.
    const sig = visible(own[1]);
    return [own[0], toward(own[0], sig, 0.45), sig, toward(sig, own[2], primary === own[2] ? 0.62 : 0.5), toward(sig, '#ffffff', 0.85)];
  }
  const dark = own?.[0];
  return dark
    ? [dark, mix(dark, primary), visible(primary), glow, '#ffffff']
    : [hueShiftShadow(primary, 0.32, 18), hueShiftShadow(primary, 0.6, 9), primary, glow, '#ffffff'];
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

const CONTACT_OF = new Map<FxModule, FxContact>(
  Object.entries(PFX_CONTACT).map(([name, contact]) => [PFX[name as keyof typeof PFX], contact as FxContact]),
);
const MUZZLE_OF = new Map<FxModule, FxMuzzle>(
  Object.entries(PFX_MUZZLE).map(([name, muzzle]) => [PFX[name as keyof typeof PFX], muzzle as FxMuzzle]),
);
/** The hit of a stretched effect keeps its form from this far before its point of contact, art px. */
const HIT_ROOM = 20;
/** From this far, art px, the hero has stepped back to fire. */
const FAR_THROW = 90;
/** Longest throw an effect is told to cover, art px: from one side of the widest arena to the other. */
const MAX_THROW = 480;
/** Things in flight drawn on the spot (they loop): fired from afar they cross the arena instead of burning on the target. */
const FLOWN: ReadonlySet<FxModule> = new Set([PFX.fireball, PFX.iceLance, PFX.energyDisc, PFX.laserBolt, PFX.rocket, PFX.homingMissile]);
/** Half a fighter's body, in art px: a forward effect breaks up just past it instead of running on behind the target. */
const BODY_HALF = 22;
/** Closest a forward effect starts from its target: at arm's length a beam still needs room for its muzzle and its hit. */
const MIN_THROW = 48;
/** Smallest a tall effect is drawn to fit under the top of a low arena. */
const MIN_FIT = 0.5;
/** Breaths widen as they go: close up the body stands in the cone, squeezing it would leave a puff. */
/** Hangs in the air above its origin: its heart, art px up, belongs on the body. */
const HEART_OF: ReadonlyMap<FxModule, number> = new Map([[PFX.blackHole, 84]]);
const CONE_MODS: ReadonlySet<FxModule> = new Set([PFX.fireBreath, PFX.frostBreath]);
/** Share of its play time a thrown effect flies for; the rest is spent on the target. */
const FLIGHT_SHARE = 0.55;

/** Effects that dress a fighter or the stage without hitting anything: a technique made only of these gets its school's blow. */
const PASSIVE_FX: ReadonlySet<string> = new Set([
  'halo', 'blessing', 'haste', 'rage', 'heal', 'healAoe', 'slowed', 'bleeding', 'poisoned', 'sleep', 'magicCircle', 'runeCircle', 'hexSigil',
  'fishSchool', 'xpOrb', 'flyingSkull', 'slime', 'butterfly', 'wisp', 'eyeball', 'cherryBlossoms', 'fireflies', 'confetti', 'shootingStars', 'divineShield',
  'forceField', 'shieldBlock', 'resurrection', 'soulRise', 'jetpack', 'blinkIn', 'blinkOut', 'poof', 'glitch', 'electrified', 'chargeUp', 'spellCharge',
  'muzzlePistol', 'lootBeam', 'hologram', 'eclipse', 'godRays', 'spiritFlame', 'powerStar', 'fireworkRocket',
]);

/** Whether a cue lands a blow on the target. */
export function cueStrikes(cue: FxCue): boolean {
  const mod = PFX[cue.fx];
  if (!mod || cue.layer === 'back' || PASSIVE_FX.has(cue.fx) || mod.meta?.tags?.includes('weather') || isTransitionMod(cue.fx, mod)) return false;
  if (cue.motion === 'travel' || cue.motion === 'arc' || cue.travel || CONTACT_OF.get(mod)?.forward) return true;
  return cue.at !== 'hero' && cue.at !== 'screen';
}

/**
 * Lines the point where an effect strikes up with its target. x: where its origin goes, art px. A ranged effect shorter than
 * the throw is stretched from the hand to the target (see pixel-fx-muzzle); a forward one longer
 * than the throw is shortened; one that is told the distance gets it; both stop at the target's body.
 */
export function aimAt(mod: FxModule, hand: number, target: number, dir: number): { x: number; extra: Record<string, unknown> } {
  const c = CONTACT_OF.get(mod);
  const muzzle = MUZZLE_OF.get(mod);
  if (muzzle) {
    // Drawn for a target closer than this one: the hand stays on the hero, the hit on the target, the shaft grows.
    const to = muzzle.to ?? c?.strike ?? 0;
    const throwLen = dir * (target - hand);
    // Longer than the picture up to its usual point of contact: it leaves the hand, and grows if it would still fall short.
    if (throwLen > (c?.strike ?? to) - muzzle.from) {
      const more = Math.max(0, Math.round(throwLen - (to - muzzle.from)));
      const extra: Record<string, unknown> = { stretch: [muzzle.grip, to - (muzzle.room ?? HIT_ROOM), more] };
      if (c?.forward) extra.stopAt = [Math.round(target + dir * BODY_HALF), dir];
      return { x: hand - dir * muzzle.from, extra };
    }
  }
  if (!c) return { x: target, extra: {} };
  if (!c.forward) return { x: target - dir * c.strike, extra: {} };
  const extra: Record<string, unknown> = { stopAt: [Math.round(target + dir * BODY_HALF), dir] };
  const dist = Math.max(MIN_THROW, dir * (target - hand));
  if (c.reach) {
    extra.reach = Math.max(MIN_THROW, Math.min(MAX_THROW, dist + c.reach - c.strike));
    return { x: target - dir * dist, extra };
  }
  if (dist >= c.strike) return { x: target - dir * c.strike, extra };
  if (CONE_MODS.has(mod)) return { x: target - dir * dist, extra };
  extra.shorten = [c.strike, dist];
  return { x: target - dir * dist, extra };
}

export function createPixelFxLayer(opts: { halfRateMs?: number; comboBudgetMs?: number } & PixelFxTuning = {}) {
  const explicitHalfRate = opts.halfRateMs !== undefined;
  const halfRateMs = opts.halfRateMs ?? HALF_RATE_MS;
  let comboBudgetMs = opts.comboBudgetMs ?? opts.budgetMs ?? ULTI_COMBO_BUDGET_MS;
  let staggerMaxMs = opts.staggerMaxMs ?? 0;
  let heroMark = opts.heroMark ?? false;
  // Cinematic: an ultimate's effects that did not fit yet, retried every frame until they fit or have waited long enough.
  const waiting: { mod: FxModule; at: PixelSpawn; extra: Record<string, unknown>; since: number; cost: number; role: FxRole; maxWaitMs: number }[] = [];
  // Combo effects (a blow's technique cues) the budget had no room for in an ultimate, and that were not played at all.
  let dropped = 0;
  let spawned = 0;
  // The phase being played may wait for room (its build-up; never a landing blow, which is timed to the hit).
  let deferrable = false;
  const live: {
    fx: Fx;
    still: boolean;
    born: number;
    speed: number;
    stopAt: number;
    age: number;
    extraTile?: boolean;
    scenery?: boolean;
    travel?: { kind: 'travel' | 'arc' | 'drop'; x0: number; x1: number; y0: number; y1: number; arcH: number; dur: number };
    layer?: 'back' | 'front';
    cost: number;
    role: FxRole;
  }[] = [];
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
    return total + cost <= budgetNow();
  };
  let frame: ReturnType<typeof createFrame> | null = null;
  let img: ImageData | null = null;
  let paintedFront = false;
  let backFrame: ReturnType<typeof createFrame> | null = null;
  let backImg: ImageData | null = null;
  let paintedBack = false;
  let ultimateKey = '';
  let ultimateNext = 0;
  let lastUltimateProgress = 0;
  /** The budget in force now: tighter while the ultimate is still in its opening. */
  const budgetNow = () => (ultiActive && lastUltimateProgress < ULTI_OPENING_END ? Math.min(comboBudgetMs, ULTI_OPENING_BUDGET_MS) : comboBudgetMs);

  // Arena size in art px, as last rendered: lets full-screen weather cover it.
  let arenaW = 0;
  let arenaH = 0;
  // Smoothed cost (ms) of one paint: past SLOW_MS the layer sheds its extra weather tiles and stops adding them.
  let paintMs = 0;
  let lastPaintMs = 0;
  // Time owed to effects while painting is skipped on half-rate frames, and a spawn that must show at once.
  let carry = 0;
  let fresh = false;
  let body: { actor: unknown; dx: number; dy: number } | null = null;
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
    const onFloor = !at.sky && at.dropFromY === undefined && (hasHeight || standsOnFloor(mod));
    const isFullScreen = Boolean(mod.meta?.tags?.includes('weather') || mod.meta?.tags?.includes('transition'));
    let x1 = at.x / s + (at.dx ?? 0);
    if (!at.exact && !isFullScreen && !at.travelFrom && arenaW > 24) {
      x1 = Math.max(12, Math.min(arenaW - 12, x1));
    }
    let y1 = (onFloor && !at.exact ? floor : at.y / s) + (at.dy ?? 0);
    if (!at.exact && !isFullScreen && !at.sky && arenaH > 24) {
      y1 = Math.max(14, Math.min(arenaH - 4, y1));
    }
    // A tall effect is drawn small enough to stand under the top of the arena instead of losing its head.
    const contact = CONTACT_OF.get(mod);
    const rise = contact?.forward ? undefined : contact?.rise;
    const fitScale = !at.exact && rise && arenaH > 24 && !at.sky && y1 - 2 < rise ? Math.max(MIN_FIT, (y1 - 2) / rise) : undefined;
    const heart = HEART_OF.get(mod);
    if (heart && !at.sky && !at.exact) y1 = at.y / s + heart * (fitScale ?? 1);
    if (fitScale && contact?.strike) x1 += (at.flip ? -1 : 1) * contact.strike * (1 - fitScale);
    const x0 = at.travelFrom !== undefined ? at.travelFrom / s + (at.dx ?? 0) : x1;
    const y0 =
      at.dropFromY !== undefined && !at.still
        ? at.dropFromY / s + (at.dy ?? 0)
        : at.travelFromY !== undefined && !at.still
          ? at.travelFromY / s + (at.dy ?? 0)
          : at.motion === 'drop' && !at.still
            ? Math.max(8, y1 - 60)
            : y1;
    const duration = mod.meta?.duration ?? 1;
    const loop = !!mod.meta?.loop;
    const speed = at.fit && !loop ? Math.max(1, duration / at.fit) : 1;
    const dur = Math.max(0.1, (at.fit ?? duration) * FLIGHT_SHARE);
    let travel: { kind: 'travel' | 'arc' | 'drop'; x0: number; x1: number; y0: number; y1: number; arcH: number; dur: number } | undefined;
    if (!at.still) {
      if (at.motion === 'arc' && (x0 !== x1 || y0 !== y1)) {
        const arcH = at.arcHeight ?? Math.max(18, Math.min(36, Math.abs(x1 - x0) * 0.25));
        travel = { kind: 'arc', x0, x1, y0, y1, arcH, dur };
      } else if (at.motion === 'drop' || at.dropFromY !== undefined) {
        travel = { kind: 'drop', x0: x1, x1, y0, y1, arcH: 0, dur };
      } else if (x0 !== x1 || y0 !== y1) {
        travel = { kind: 'travel', x0, x1, y0, y1, arcH: 0, dur };
      }
    }
    const fx = createFxGuarded(mod, {
      x: x0,
      y: y0,
      flip: !!at.flip,
      seed: cachedSeedFor(mod, at.seed),
      light: GLOW,
      ...(at.palette ? { palette: at.palette } : {}),
      ...(hasHeight ? { height: Math.max(4, (at.floorY - at.y) / s) } : {}),
      ...(at.actorProxy ? { actorProxy: at.actorProxy } : {}),
      ...extra,
      ...(fitScale ? { fitScale } : {}),
      ...(at.zoom && at.zoom > 1 ? { zoom: at.zoom } : {}),
    });
    if (at.still) fx.update(Math.min(0.12, duration * 0.3)); // a held frame just after the white core
    const layer = at.layer === 'back' || at.layer === 'front' ? at.layer : undefined;
    fresh = true;
    live.push({ fx, still: !!at.still, born: nowMs, speed, stopAt: loop ? (at.fit ?? duration) : Infinity, age: 0, extraTile: at.extraTile, scenery: at.scenery, travel, layer, cost, role });
    spawned++;
    if (layer === 'back') {
      let backCount = 0;
      for (const e of live) if (e.layer === 'back') backCount++;
      if (backCount > MAX_LIVE_BACK) {
        const idx = live.findIndex((e) => e.layer === 'back');
        if (idx >= 0) {
          live.splice(idx, 1);
          dropped++;
        }
      }
    } else {
      let frontCount = 0;
      for (const e of live) if (e.layer !== 'back') frontCount++;
      if (frontCount > MAX_LIVE_FRONT) {
        const idx = live.findIndex((e) => e.layer !== 'back');
        if (idx >= 0) {
          live.splice(idx, 1);
          dropped++;
        }
      }
    }
  };

  /** Places one identity cue around the fighters and spawns it (or queues it when it has a delay). */
  const play = (cue: FxCue, at: PixelSpawn, nowMs: number, fit: number, still = false) => {
    if (cue.delay && cue.delay > 0 && !still) {
      queued.push({ cue: { ...cue, delay: 0 }, at, due: nowMs + cue.delay * 1000, fit, role, optional });
      return;
    }
    const asked = PFX[cue.fx];
    if (!asked) return;
    const onBoss = !at.flip && (cue.actorProxy ?? 'boss') === 'boss' && ['boss', 'floor'].includes(cue.at ?? 'boss');
    const struck = onBoss && !still ? STRUCK_BY[cue.fx] : undefined;
    const mod = struck ? PFX[struck] : asked;
    const s = Math.max(1, at.scale);
    // A boss attacks leftwards (at.flip): its hand is on the right, and forward-facing effects mirror.
    const dir = at.flip ? -1 : 1;
    const effectiveFlip = Boolean(at.flip) !== Boolean(cue.flip);
    const effDir = effectiveFlip ? -1 : 1;
    const hx = at.hx ?? at.x - dir * HAND_GAP * s;
    const hy = at.hy ?? at.y;
    // A screen cover is a 320x180 box drawn from its top-left corner: anchored on a fighter it hid the corner next to
    // it under a dark block, so it always covers the whole arena.
    // A sky does the same: hung on the hero, it stopped short of the far side of the arena.
    const where = isCover(mod) || isSky(mod) ? 'screen' : (cue.at ?? 'boss');
    let motion = cue.motion ?? (cue.travel ? 'travel' : undefined);
    const thrown = (dir * (at.x - hx)) / s;
    // A bow or a beam does not fly across as a whole: it stays in the hand and its shot goes (aimAt stretches it).
    const muzzle = MUZZLE_OF.get(mod);
    const stretched = muzzle !== undefined && cue.layer !== 'back' && thrown > (CONTACT_OF.get(mod)?.strike ?? muzzle.to ?? 0) - muzzle.from;
    if (stretched && (motion === 'travel' || motion === 'arc')) motion = 'static';
    if (!motion && !still && cue.layer !== 'back' && (where === 'boss' || where === 'floor') && FLOWN.has(mod) && thrown > FAR_THROW) motion = 'travel';
    const isHorizTravel = motion === 'travel' || motion === 'arc';
    const isDrop = motion === 'drop';
    const resolveCuePalette = (pal: FxCue['palette']): string[] | undefined => {
      if (pal === 'own') return undefined;
      if (pal === 'spark') return at.sparks ?? at.palette;
      if (pal && pal !== 'hero' && pal in PAL) return PAL[pal as keyof typeof PAL];
      return at.palette;
    };
    const actorProxy = mod.meta?.actor
      ? (cue.actorProxy ?? (where === 'hero' ? 'hero' : 'boss'))
      : (cue.actorProxy ?? (where === 'hero' ? 'hero' : where === 'boss' ? 'boss' : at.actorProxy));
    let x = at.x;
    let y = at.y;
    let dropFromY: number | undefined;
    let sky = false;
    let dx = cue.dx ?? 0;
    if (where === 'hero' || isHorizTravel) {
      x = hx;
      y = hy;
    } else if (where === 'mid') {
      x = (hx + at.x) / 2;
      y = (hy + at.y) / 2;
    } else if (where === 'sky') {
      const skyY = Math.max(8, at.floorY / s - 82) * s;
      sky = true;
      if (isDrop && standsOnFloor(mod) && !mod.meta?.tags?.includes('weather') && !CONTACT_OF.get(mod)?.forward) {
        // A meteor or a tornado comes down by itself onto its own ground: dropped as a whole, that ground hung in the air.
        sky = false;
        y = at.floorY;
        motion = undefined;
      } else if (isDrop) {
        dropFromY = skyY;
        y = at.y;
      } else {
        y = skyY;
      }
    } else if (where === 'floor') {
      y = at.floorY;
    } else if (where === 'screen') {
      x = (hx + at.x) / 2;
      // Weather fills a fixed 320x180 art box: centre it on the arena, sit it on the arena's bottom edge and
      // tile it (new seed per tile) so rain, sakura & co cover the whole screen, whatever its size.
      const m = mod.meta;
      // A screen cover (transition wipe) is a fixed 320x180 box with its origin at the top-left: anchored on the
      // action it painted a dark block from there to the arena's bottom-right corner. It is centred on the arena.
      if (m?.tags?.includes('transition') && m.size && m.origin && arenaW > 0 && arenaH > 0) {
        const [W, H] = m.size;
        const zoom = Math.max(1, arenaW / W, arenaH / H);
        const cy = (arenaH / 2 - (H / 2 - m.origin[1]) * zoom) * s;
        spawn(mod, {
          x: (arenaW / 2 - (W / 2 - m.origin[0]) * zoom) * s,
          zoom,
          y: cy,
          floorY: cy,
          scale: at.scale,
          seed: at.seed,
          palette: resolveCuePalette(cue.palette),
          flip: Boolean(at.flip) !== Boolean(cue.flip),
          fit,
          dx,
          dy: 0,
          still,
          layer: 'back',
          scenery: true,
          actorProxy,
        }, nowMs, { ...(cue.opts ?? {}) });
        return;
      }
      if (m?.tags?.includes('weather') && m.size && m.origin && arenaW > 0 && arenaH > 0) {
        const [W, H] = m.size;
        const single = ultiActive || paintMs > SLOW_MS || arenaW <= W * MAX_ZOOM;
        const nx = single ? 1 : Math.min(2, Math.ceil(arenaW / W)), ny = single ? 1 : Math.min(2, Math.ceil(arenaH / H));
        // One tile alone is drawn large enough to reach both sides, instead of ending in a hard edge.
        const zoom = single ? Math.max(1, arenaW / W) : 1;
        const palette = resolveCuePalette(cue.palette);
        for (let i = 0; i < nx; i++) {
          for (let j = 0; j < ny; j++) {
            spawn(mod, {
              x: (arenaW / 2 + (i - (nx - 1) / 2) * W) * s,
              y: at.y,
              floorY: (arenaH - j * H - (H - m.origin[1]) * zoom) * s,
              zoom,
              scale: at.scale,
              // Fixed per tile, not per battle: fog, storm & co bake noise per seed (up to 240 ms), once.
              seed: weatherTileSeed(mod, i, j),
              palette,
              flip: Boolean(at.flip) !== Boolean(cue.flip),
              fit,
              dx,
              dy: 0,
              still,
              layer: 'back',
              scenery: true,
              actorProxy,
              extraTile: i + j > 0,
            }, nowMs, { ...(cue.opts ?? {}) });
          }
        }
        return;
      }
    }
    if (body && !at.flip && actorProxy === 'boss' && (where === 'boss' || where === 'floor') && !isHorizTravel && WORN.has(mod)) {
      spawn(mod, {
        x: at.x + body.dx * s, y: at.y + body.dy * s, floorY: at.floorY, scale: at.scale, seed: at.seed, palette: resolveCuePalette(cue.palette),
        fit, still, layer: cue.layer ?? at.layer, exact: true,
      }, nowMs, { ...(cue.opts ?? {}), actor: body.actor });
      return;
    }
    const contact = CONTACT_OF.get(mod);
    const extra: Record<string, unknown> = { ...(cue.opts ?? {}) };
    let targetX = at.x;
    let handX = hx;
    // Whatever strikes is aimed at the target, wherever the cue anchors it; auras, summons and weather stay put.
    if (where !== 'screen' && (where !== 'sky' || contact?.forward) && cue.layer !== 'back' && (where === 'boss' || where === 'floor' || isHorizTravel || contact?.forward || stretched)) {
      const aim = aimAt(mod, hx / s, at.x / s, effDir);
      targetX = aim.x * s;
      Object.assign(extra, { ...aim.extra, ...extra });
      if (!isHorizTravel) {
        x = targetX;
        if (stretched) {
          dx = 0;
          if (where === 'hero') y = at.y;
        }
        if (contact?.forward) {
          dx = 0;
          if (sky) [sky, y, dropFromY] = [false, at.y, undefined]; // it brings its own flight
        }
      } else if (dir * (targetX - hx) <= 0) handX = targetX; // too close to fly: it goes off where it stands
    }
    const palette = resolveCuePalette(cue.palette);
    if (at.sparks && cue.palette !== 'own' && 'sparks' in (mod.meta?.options ?? {})) extra.sparks ??= at.sparks;
    // Signature moves that fly on their own learn how far the boss is, in art px, without overshooting off-screen.
    if ('reach' in (mod.meta?.options ?? {})) extra.reach ??= Math.max(MIN_THROW, Math.min(MAX_THROW, Math.abs(at.x - hx) / s + 12));
    spawn(mod, {
      x: isHorizTravel ? targetX : x,
      y: isHorizTravel ? at.y : y,
      floorY: at.floorY,
      scale: at.scale,
      seed: at.seed,
      palette,
      flip: effectiveFlip,
      fit,
      dx,
      // The arena is only ~70 art px tall above the floor: a big lift would carry the effect off screen.
      dy: Math.max(-20, Math.min(48, cue.dy ?? 0)),
      still,
      travelFrom: isHorizTravel && !still ? handX : undefined,
      travelFromY: isHorizTravel && !still ? hy : undefined,
      dropFromY: !still ? dropFromY : undefined,
      motion,
      sky,
      layer: cue.layer ?? at.layer,
      actorProxy,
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
    /** The boss on stage, for the effects it wears (null: a stand-in is drawn). */
    boss(b: BossBody | null) {
      body = b && { actor: { ...actorFromPixels(b.rgba, b.w, b.h), bare: true }, dx: b.dx, dy: b.dy };
    },
    /** Applies the battle mode's tuning (from the next spawn on). */
    tune(t: PixelFxTuning) {
      if (t.budgetMs !== undefined && Number.isFinite(t.budgetMs) && t.budgetMs > 0) comboBudgetMs = t.budgetMs;
      if (t.staggerMaxMs !== undefined && Number.isFinite(t.staggerMaxMs) && t.staggerMaxMs >= 0) staggerMaxMs = t.staggerMaxMs;
      if (t.heroMark !== undefined) heroMark = t.heroMark;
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
        const kit = heroKitAt(warriorId, at.ultiForm ?? 1);
        const cues = kit && (finisher ? beamFinisherCues(warriorId, kit.finisher.cues) : kit.techniques.find((t) => t.move === move)?.cues);
        if (cues) {
          const activeCues = cues.filter(
            (cue) => !(at.suppressTransitions && isTransitionMod(cue.fx, PFX[cue.fx])) && (heroMark || !PFX[cue.fx]?.meta?.tags?.includes('mark')),
          );
          if (activeCues.length > 0) {
            const fitOf = (cue: FxCue) => (finisher ? Math.min(cue.fit ?? FINISHER_MAX_S, FINISHER_MAX_S) : cue.fit ?? 0.55);
            for (const cue of activeCues) play(cue, at, nowMs, fitWithin(fitOf(cue), span));
          }
          // An aura, a charge or a change of sky is not a blow: the school's own lands with it.
          if (!activeCues.some(cueStrikes)) {
            const school = schoolOf(warriorId);
            if (school) play({ fx: SCHOOLS[school].strikeFx }, at, nowMs, fitWithin(finisher ? FINISHER_MAX_S : 0.55, span));
          }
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
      const phases = heroUltiAt(id, at.ultiForm ?? 1)?.phases;
      if (!phases) return;
      ultiActive = true;
      const key = `${id}:${at.seed}`;
      if (key !== ultimateKey || progress < lastUltimateProgress - 0.2) {
        ultimateKey = key;
        ultimateNext = 0;
      }
      lastUltimateProgress = progress;
      if (still) {
        const payload =
          phases.find((p) => p.start >= 0.5 && p.fx !== 'impactFrame') ??
          phases.find((p) => p.fx !== 'impactFrame') ??
          phases[phases.length - 1];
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
        const impactAim = aimAt(impact, h.x / h.scale - MIN_THROW, h.x / h.scale, 1);
        spawn(impact, { ...at, x: impactAim.x * h.scale, fit: fitWithin(h.finisher ? 0.6 : 0.3, h.span) }, nowMs, { ...impactAim.extra, aim: ((h.seed % 7) - 3) * 0.05 });
        if (still || h.finisher || !h.firstOfBeat || h.form < 1) return;
        // A hero with a mark of its own already leaves it with every technique: the school's shared cut would hide it.
        if (HERO_IDENTITY[h.warriorId ?? '']?.stars) return;
        const slash = def ? (def.slash ? PFX[def.slash] : null) : h.form >= 3 ? PFX.spinSlash : h.form === 2 ? PFX.doubleSlash : PFX.swordSlash;
        if (!slash) return;
        // Forward cuts sit at the attacker's feet with the arc reaching forward to the contact. In an ultimate the
        // school's slash is dropped when it does not fit: the technique's own cue already shows the cut.
        optional = true;
        const aim = aimAt(slash, (h.x / h.scale) - MIN_THROW, h.x / h.scale, 1);
        const slashAt = { ...at, x: aim.x * h.scale, fit: fitWithin(0.42, h.span) };
        if (ultiActive) pendingSlash = { mod: slash, at: slashAt, extra: { ...aim.extra, sparks: sparkRamp(h.colors) }, nowMs };
        else spawn(slash, slashAt, nowMs, { ...aim.extra, sparks: sparkRamp(h.colors) });
      } finally {
        role = 'other';
        optional = false;
      }
    },
    /** Steps (unless frozen by hit-stop) and paints every live effect onto the pixel canvas(es). */
    render(
      canvas: HTMLCanvasElement | OffscreenCanvas | null,
      cssW: number,
      cssH: number,
      scale: number,
      dt: number,
      frozen: boolean,
      nowMs: number,
      backCanvas?: HTMLCanvasElement | OffscreenCanvas | null,
    ) {
      lastPaintMs = 0;
      // A blow whose technique was never asked for (no cue for its move) still gets its slash.
      if (pendingSlash) flushSlash(true);
      // Waiting ultimate effects, oldest first: each plays once it fits, or at most one over-budget timed-out effect per frame,
      // and expired combo cues wait off any tick that just spawned a direct hit so openings don't pile onto Safari.
      const hadFreshSpawn = fresh;
      let releasedOverBudget = false;
      for (let i = 0; i < waiting.length;) {
        const w = waiting[i];
        const total = live.reduce((sum, e) => sum + e.cost, 0);
        const overBudget = total + w.cost > budgetNow();
        // A blow's cue that found no room in the opening is shed, not played late on top of the next blow.
        if (overBudget && w.role === 'combo' && lastUltimateProgress < ULTI_OPENING_END && nowMs - w.since >= w.maxWaitMs) {
          waiting.splice(i, 1);
          dropped++;
          continue;
        }
        if (overBudget && (nowMs - w.since < w.maxWaitMs || releasedOverBudget || (w.role === 'combo' && hadFreshSpawn))) {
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
      if (queued.length > 1) queued.sort((a, b) => a.due - b.due);
      while (queued[0]?.due <= nowMs) {
        const q = queued.shift()!;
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
      const backCtx = backCanvas ? backCanvas.getContext('2d') : null;
      // Slow painting (and during ultimates, from frame 2 onward): step at 30 Hz while keeping fresh hit frames immediate.
      const effectiveHalfRateMs = explicitHalfRate ? halfRateMs : ultiActive ? 0 : halfRateMs;
      if (!frozen && live.length && paintMs > effectiveHalfRateMs) {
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
        if (e.travel) {
          const p = Math.min(1, e.age / e.travel.dur);
          e.fx.options.x = e.travel.x0 + (e.travel.x1 - e.travel.x0) * p;
          e.fx.options.y =
            e.travel.y0 +
            (e.travel.y1 - e.travel.y0) * p -
            (e.travel.kind === 'arc' ? 4 * e.travel.arcH * p * (1 - p) : 0);
        }
        if (e.age >= e.stopAt) e.fx.stop();
        e.fx.update(dt * e.speed);
      }
      if (!live.length) {
        paintMs *= 0.8;
        if (paintedFront) ctx.clearRect(0, 0, canvas.width, canvas.height);
        paintedFront = false;
        if (backCanvas && backCtx && paintedBack) backCtx.clearRect(0, 0, backCanvas.width, backCanvas.height);
        paintedBack = false;
        return;
      }
      const s = Math.max(1, scale);
      const fw = Math.ceil(cssW / s);
      const fh = Math.ceil(cssH / s);
      if (paintMs > SLOW_MS) for (let i = live.length - 1; i >= 0; i--) if (live[i].extraTile) live.splice(i, 1);
      const t0 = performance.now();
      if (backCanvas && backCtx) {
        let hasBack = false;
        let hasFront = false;
        for (const e of live) {
          if (e.layer === 'back') hasBack = true;
          else if (e.layer === 'front') hasFront = true;
          else {
            hasFront = true;
            if (e.fx.hasBack) hasBack = true;
          }
          if (hasBack && hasFront) break;
        }
        if (hasBack) {
          if (!backFrame || backFrame.w !== fw || backFrame.h !== fh) {
            backFrame = createFrame(fw, fh);
            backImg = new ImageData(fw, fh);
            backCanvas.width = fw;
            backCanvas.height = fh;
            if ('style' in backCanvas) {
              backCanvas.style.width = `${fw * s}px`;
              backCanvas.style.height = `${fh * s}px`;
            }
          }
          clearFrame(backFrame);
          let sceneryUp = false;
          for (const e of live) if (e.scenery) {
            e.fx.draw(backFrame, undefined);
            sceneryUp = true;
          }
          if (sceneryUp) soften(backFrame, SCENERY_ALPHA);
          for (const e of live) {
            if (e.scenery) continue;
            if (e.layer === 'back') e.fx.draw(backFrame, undefined);
            else if (e.layer === undefined && e.fx.hasBack) e.fx.draw(backFrame, 'back');
          }
          composite(backFrame, backImg!.data, null, 1);
          backCtx.putImageData(backImg!, 0, 0);
          paintedBack = true;
        } else if (paintedBack) {
          backCtx.clearRect(0, 0, backCanvas.width, backCanvas.height);
          paintedBack = false;
        }
        if (hasFront) {
          if (!frame || frame.w !== fw || frame.h !== fh) {
            frame = createFrame(fw, fh);
            img = new ImageData(fw, fh);
            canvas.width = fw;
            canvas.height = fh;
            if ('style' in canvas) {
              canvas.style.width = `${fw * s}px`;
              canvas.style.height = `${fh * s}px`;
            }
          }
          clearFrame(frame);
          for (const e of live) {
            if (e.layer === 'front') e.fx.draw(frame, undefined);
            else if (e.layer === undefined) e.fx.draw(frame, e.fx.hasBack ? 'front' : undefined);
          }
          composite(frame, img!.data, null, 1);
          ctx.putImageData(img!, 0, 0);
          paintedFront = true;
        } else if (paintedFront) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          paintedFront = false;
        }
      } else {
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
        clearFrame(frame);
        // Single-canvas fallback (no backCanvas): draw both back and front layers onto the single frame.
        for (const e of live) e.fx.draw(frame, e.layer === 'front' ? 'front' : undefined);
        composite(frame, img!.data, null, 1);
        ctx.putImageData(img!, 0, 0);
        paintedFront = true;
      }
      lastPaintMs = performance.now() - t0;
      paintMs += (lastPaintMs - paintMs) * (lastPaintMs > paintMs ? 0.5 : 0.1);
    },
  };
}