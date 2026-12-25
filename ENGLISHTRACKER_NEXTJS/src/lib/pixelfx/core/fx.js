// Frames and live effect instances.

import { Painter } from "./painter.js";
import { clamp } from "./math.js";
import { stockActor } from "./actor.js";
import { fit, toHex } from "./color.js";

/**
 * A frame: w x h pixels whose top-left sits at (ox, oy) in world space. `color` holds opaque pixels,
 * `light` additive glow; composite() puts them together. Same shape as Sprite Fusion's VFX frames.
 */
export function createFrame(w, h, ox = 0, oy = 0) {
  return { w, h, ox, oy, color: new Uint32Array(w * h), light: new Uint32Array(w * h) };
}
export function clearFrame(f) {
  f.color.fill(0);
  f.light.fill(0);
  return f;
}

const painters = new WeakMap();
/** The painter for a frame (one per frame, reused). */
export function painterFor(frame) {
  let p = painters.get(frame);
  if (!p) painters.set(frame, (p = new Painter(frame)));
  return p.reset();
}

const smalls = new WeakMap();
/** A cleared frame z times smaller than `frame`, for effects drawn larger than life (one per frame, reused). */
function smallerThan(frame, z) {
  const w = Math.ceil(frame.w / z) + 1, h = Math.ceil(frame.h / z) + 1;
  let s = smalls.get(frame);
  if (!s || s.w !== w || s.h !== h) smalls.set(frame, (s = createFrame(w, h)));
  return clearFrame(s);
}
/** Lay the small frame over the real one, each pixel z times its size. */
function enlarge(small, frame, z) {
  const p = painterFor(frame);
  for (let y = 0; y < frame.h; y++) {
    const row = Math.floor((y + 0.5) / z) * small.w;
    for (let x = 0; x < frame.w; x++) {
      const i = row + Math.floor((x + 0.5) / z), c = small.color[i], l = small.light[i];
      if (c) {
        const a = c >>> 24;
        if (a === 255) frame.color[y * frame.w + x] = c;
        else p.blendPx(x + p.ox, y + p.oy, c, a / 255);
      }
      if (l) p.add(x + p.ox, y + p.oy, l, 1);
    }
  }
}

const FADE = 0.3;

const isRamp = (v) => Array.isArray(v) && v.length > 0 && v.every((c) => typeof c === "number" || /^#[0-9a-f]{3,8}$/i.test(c));

/**
 * An effect's options: its defaults with the caller's on top. Any color ramp (palette, or another ramp option
 * like dust or smoke) of a different length than its default is resampled to the default's length, so effects
 * can index steps by number whatever a caller passes.
 */
export function resolveOptions(meta, o = {}) {
  const opts = { ...(meta.options ?? {}), ...o };
  for (const [k, def] of Object.entries(meta.options ?? {}))
    if (isRamp(def) && isRamp(o[k]) && o[k].length !== def.length) opts[k] = fit(o[k], def.length).map(toHex);
  if (meta.actor && !opts.actor) opts.actor = stockActor(meta.actor === 2 ? 2 : 1);
  return opts;
}

/**
 * A live instance of an effect module: { update(dt), draw(frame, layer), stop(), done() }.
 * o: { x, y, flip, angle, seed, palette, light (glow strength), actor, ...the effect's own options }.
 * fitScale, shorten: [strike, dist], stretch: [from, to, more] and stopAt: [x, dir] fit it to an arena and a target (see Painter).
 * zoom (> 1) draws it that many times its size: a 320 x 180 screen cover on a wider arena.
 * draw(frame, "back") draws what goes behind a character, "front" what goes in front, nothing both.
 */
export function createFx(mod, o = {}) {
  const meta = mod.meta ?? {};
  const opts = resolveOptions(meta, o);
  const impl = mod.create ? mod.create(opts) : mod;
  const D = meta.duration ?? 1;
  let t = 0, stopAt = Infinity;
  return {
    meta,
    options: opts,
    hasBack: typeof impl.drawBack === "function",
    get t() {
      return t;
    },
    update(dt) {
      t += dt;
      if (!impl.update) return;
      // simulations step at 120 Hz or finer whatever the caller's frame rate, capped so compressed/jittery frames don't stall mobile
      const n = Math.min(12, Math.max(1, Math.ceil(dt * 120 - 1e-9)));
      for (let i = 0; i < n; i++) impl.update(dt / n, opts);
    },
    draw(target, layer) {
      const z = opts.zoom > 1 ? opts.zoom : 1, frame = z > 1 ? smallerThan(target, z) : target;
      const p = painterFor(frame);
      p.place((opts.x ?? 0) / z, (opts.y ?? 0) / z, !!opts.flip, opts.angle ?? 0);
      p.fade = stopAt === Infinity ? 1 : clamp(1 - (t - stopAt) / FADE);
      p.lightK = opts.light ?? 1;
      if (opts.fitScale) p.scale(opts.fitScale);
      if (opts.shorten) p.shorten(opts.shorten[0], opts.shorten[1]);
      if (opts.stretch) p.stretch(opts.stretch[0], opts.stretch[1], opts.stretch[2]);
      if (opts.stopAt) p.stopAt(opts.stopAt[0], opts.stopAt[1]);
      const tt = meta.loop ? t % D : Math.min(t, D);
      if (layer !== "front" && impl.drawBack) {
        p.layer = "back";
        impl.drawBack(p, tt, opts);
      }
      if (layer !== "back") {
        p.layer = "front";
        impl.draw(p, tt, opts);
      }
      if (z > 1) enlarge(frame, target, z);
    },
    /** Let it end: loops fade out, one-shots cut short. */
    stop() {
      if (stopAt === Infinity) stopAt = t;
    },
    done() {
      return t - stopAt >= FADE || (!meta.loop && t >= D);
    },
  };
}

/**
 * Color over a background, plus light, into RGBA bytes (a Uint8ClampedArray or Buffer, w * h * 4).
 * bg: null for transparent, a color number, or a Uint32Array of the frame's size. Over transparency, light
 * becomes color with alpha (its brightest channel), which reads as additive over dark backgrounds.
 */
export function composite(f, out, bg = null, lightK = 1) {
  const n = f.w * f.h, C = f.color, L = f.light, flat = typeof bg === "number";
  for (let i = 0; i < n; i++) {
    const c = C[i], l = L[i] & 0xffffff;
    // an empty pixel (most of an arena frame) skips the blend: transparent black
    if (c === 0 && l === 0 && bg === null) {
      const z = i * 4;
      out[z] = 0; out[z + 1] = 0; out[z + 2] = 0; out[z + 3] = 0;
      continue;
    }
    let r, g, b, a;
    const ca = c >>> 24;
    if (ca === 255) {
      r = c & 255; g = (c >>> 8) & 255; b = (c >>> 16) & 255; a = 255;
    } else if (bg === null) {
      // translucent color over nothing keeps its alpha
      r = c & 255; g = (c >>> 8) & 255; b = (c >>> 16) & 255; a = ca;
    } else {
      const k = flat ? bg : bg[i], f = ca / 255;
      r = (c & 255) * f + (k & 255) * (1 - f); g = ((c >>> 8) & 255) * f + ((k >>> 8) & 255) * (1 - f);
      b = ((c >>> 16) & 255) * f + ((k >>> 16) & 255) * (1 - f); a = 255;
    }
    if (l) {
      const lr = (l & 255) * lightK, lg = ((l >>> 8) & 255) * lightK, lb = ((l >>> 16) & 255) * lightK;
      if (a < 255) {
        // over transparency: premultiply what's there, add the light, divide by the new alpha
        const pa = a / 255, pr = r * pa + lr, pg = g * pa + lg, pb = b * pa + lb;
        const na = Math.min(1, Math.max(pa, Math.max(lr, lg, lb) / 255));
        if (na > 0) { r = Math.min(255, pr / na); g = Math.min(255, pg / na); b = Math.min(255, pb / na); a = na * 255; }
      } else {
        r = Math.min(255, r + lr); g = Math.min(255, g + lg); b = Math.min(255, b + lb);
      }
    }
    const j = i * 4;
    out[j] = r; out[j + 1] = g; out[j + 2] = b; out[j + 3] = a;
  }
  return out;
}
