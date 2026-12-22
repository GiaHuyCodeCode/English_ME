import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as pixelFxLayer from '../components/exercises/vocabulary-blocks/pixel-fx-layer.ts';
import { PFX } from '../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts';
import { PFX_COST_MS } from '../components/exercises/vocabulary-blocks/pixel-fx-cost.ts';
import { PAL, createFrame, clearFrame, composite } from '../lib/pixelfx/core/index.js';

const { createPixelFxLayer, heroRamp } = pixelFxLayer;

globalThis.ImageData ??= class {
  constructor(w, h) {
    this.width = w;
    this.height = h;
    this.data = new Uint8ClampedArray(w * h * 4);
  }
};

function fakeCanvas() {
  const shots = [];
  return {
    shots,
    width: 0,
    height: 0,
    style: {},
    getContext: () => ({
      putImageData: (img) => shots.push(Uint8ClampedArray.from(img.data)),
      clearRect: () => shots.push(null),
    }),
  };
}

const lit = (data) => (data ? data.reduce((n, v, i) => n + (i % 4 === 3 && v > 0 ? 1 : 0), 0) : 0);

const centroid = (data, width) => {
  let sumX = 0;
  let sumY = 0;
  let n = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] > 0) {
      const px = i / 4;
      sumX += px % width;
      sumY += Math.floor(px / width);
      n++;
    }
  }
  return n ? { x: sumX / n, y: sumY / n, n } : { x: NaN, y: NaN, n: 0 };
};

const hasStockDummyPixel = (data) => {
  if (!data) return false;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i] === 245 && data[i + 1] === 60 && data[i + 2] === 209 && data[i + 3] > 0) return true;
  }
  return false;
};

const hueDeg = (hex) => {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (d === 0) return 0;
  let h;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return (h * 60 + 360) % 360;
};

const hueDiff = (a, b) => {
  const d = Math.abs(hueDeg(a) - hueDeg(b));
  return Math.min(d, 360 - d);
};

const WAVE_A_GROUPS = {
  critters: ['bat', 'bird', 'butterfly', 'eyeball', 'fishSchool', 'flyingSkull', 'frog', 'ghost', 'jellyfish', 'slime', 'snake', 'wisp'],
  transitions: ['blinds', 'burnAway', 'crtOff', 'diamondWipe', 'glitchWipe', 'iris', 'pixelDissolve', 'shatterWipe', 'slashWipe', 'starIris'],
  weather: ['aurora', 'blizzard', 'cherryBlossoms', 'clouds', 'fallingLeaves', 'fireflies', 'fog', 'godRays', 'rain', 'shootingStars', 'snow', 'storm'],
  water: ['bubbles', 'drip', 'fountain', 'geyser', 'rainSplash', 'ripples', 'splash', 'waterJet', 'waterOrb', 'waterfall', 'waveCrash', 'whirlpool'],
  projectiles: ['arrow', 'bulletTracer', 'cannonball', 'energyDisc', 'flare', 'homingMissile', 'laserBolt', 'magicMissile', 'muzzlePistol', 'muzzleShotgun', 'muzzleSmg', 'plasmaShot', 'rocket'],
  pickups: ['powerStar', 'crystalShard', 'lootBeam', 'potion', 'xpOrb', 'coinSpin'],
  status: ['bleeding', 'burning', 'charmed', 'confused', 'cursed', 'frozen', 'haste', 'petrified', 'poisoned', 'rage', 'sleep', 'slowed', 'stunned'],
  holyNew: ['blessing', 'divineShield', 'halo', 'heal', 'resurrection'],
  lightningNew: ['chargeUp', 'electrified', 'thunderclap'],
  arcaneNew: ['blinkIn', 'blinkOut'],
  shadowNew: ['curse', 'lifeSteal'],
  singletons: ['freeze', 'hitFlash', 'shieldBlock', 'toxicPuddle'],
  scifiNew: ['glitch', 'jetpack', 'scanner', 'teleporterPad', 'warpIn', 'warpOut'],
  spawnNew: ['disintegrate', 'dissolveBurn', 'respawnBeam', 'shatterDeath', 'soulRise'],
  fireNew: ['brazier', 'torch'],
  miscNew: ['fireworkRocket', 'confetti', 'exclamation'],
};

test('Wave A catalog contains all ~205-214 pixelfx groups and excludes moves/*', () => {
  const catalogSrc = readFileSync(
    fileURLToPath(new URL('../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts', import.meta.url)),
    'utf8',
  );

  assert.ok(!/pixelfx\/fx\/moves\//.test(catalogSrc), 'pixel-fx-catalog.ts must never import moves/*');
  assert.equal('dashStrike' in PFX, false, 'dashStrike (moves/*) must not be in PFX');
  assert.equal('swordCombo' in PFX, false, 'swordCombo (moves/*) must not be in PFX');

  const missing = [];
  for (const [group, ids] of Object.entries(WAVE_A_GROUPS)) {
    for (const id of ids) {
      const mod = PFX[id];
      if (!mod || !(mod.meta?.duration > 0) || typeof (mod.create ?? mod.draw) !== 'function') {
        missing.push(`${group}:${id}`);
      }
    }
  }
  assert.deepEqual(missing, [], `missing or invalid Wave A modules: ${missing.join(', ')}`);
  assert.ok(Object.keys(PFX).length >= 205, `expected >= 205 catalog modules, got ${Object.keys(PFX).length}`);
});

test('PFX_COST_MS has a valid numeric cost (>= 0) for 100% of PFX keys', () => {
  const pfxKeys = Object.keys(PFX);
  const missingCost = pfxKeys.filter((id) => typeof PFX_COST_MS[id] !== 'number' || !Number.isFinite(PFX_COST_MS[id]) || PFX_COST_MS[id] < 0);
  assert.deepEqual(missingCost, [], `missing/invalid PFX_COST_MS entries: ${missingCost.join(', ')}`);
});

test('cue.palette supports all 27 PAL.* hue-shifted palettes directly', () => {
  const palIds = Object.keys(PAL);
  assert.equal(palIds.length, 27, 'pixelfx color.js defines 27 PAL.* palettes');

  const grayRamp = ['#101010', '#202020', '#303030', '#404040', '#505050'];
  const at = { x: 240, y: 100, floorY: 140, scale: 2, seed: 5, palette: grayRamp };

  // Every PalId in 27 PAL.* must render cleanly.
  for (const palId of palIds) {
    const layer = createPixelFxLayer();
    const canvas = fakeCanvas();
    assert.doesNotThrow(() => layer.cue({ fx: 'hitSpark', palette: palId }, at, 0, 0.5), `cue.palette="${palId}"`);
    layer.render(canvas, 360, 160, 2, 1 / 60, false, 16);
    assert.ok(lit(canvas.shots.at(-1)) > 0, `cue.palette="${palId}" draws visible pixels`);
  }

  // Verify representative chromatic PAL.* palettes actually override grayRamp with expected hue dominance.
  const renderCue = (palId) => {
    const layer = createPixelFxLayer();
    const canvas = fakeCanvas();
    layer.cue({ fx: 'hitSpark', palette: palId }, at, 0, 0.5);
    layer.render(canvas, 360, 160, 2, 1 / 60, false, 16);
    const d = canvas.shots.at(-1);
    let rSum = 0;
    let gSum = 0;
    let bSum = 0;
    let colored = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      const r = d[i], g = d[i + 1], b = d[i + 2];
      if (Math.max(r, g, b) - Math.min(r, g, b) > 15) {
        rSum += r;
        gSum += g;
        bSum += b;
        colored++;
      }
    }
    return { colored, rAvg: rSum / Math.max(1, colored), gAvg: gSum / Math.max(1, colored), bAvg: bSum / Math.max(1, colored) };
  };

  const fire = renderCue('fire');
  assert.ok(fire.colored > 5 && fire.rAvg > fire.bAvg + 40, `PAL.fire should paint warm red/orange pixels, got ${JSON.stringify(fire)}`);

  const ice = renderCue('ice');
  assert.ok(ice.colored > 5 && ice.bAvg > ice.rAvg + 40, `PAL.ice should paint cool blue pixels, got ${JSON.stringify(ice)}`);

  const volt = renderCue('volt');
  assert.ok(volt.colored > 5 && volt.rAvg > volt.bAvg + 40 && volt.gAvg > volt.bAvg + 30, `PAL.volt should paint yellow/amber pixels, got ${JSON.stringify(volt)}`);

  const arcane = renderCue('arcane');
  assert.ok(arcane.colored > 5 && arcane.bAvg > arcane.gAvg + 25, `PAL.arcane should paint purple pixels, got ${JSON.stringify(arcane)}`);

  const cyber = renderCue('cyber');
  assert.ok(cyber.colored > 5 && cyber.gAvg > cyber.rAvg + 30 && cyber.bAvg > cyber.rAvg + 30, `PAL.cyber should paint cyan pixels, got ${JSON.stringify(cyber)}`);
});

test('heroRamp produces hue-shifted dark shadows instead of linear RGB shade(primary, 0.3)', () => {
  const ramp = heroRamp(['#38bdf8', '#facc15', '#e0f2fe']);
  assert.ok(Array.isArray(ramp) && ramp.length === 5, 'heroRamp returns a 5-step ramp');
  assert.equal(ramp[2], '#38bdf8');
  assert.equal(ramp[3], '#e0f2fe');
  assert.equal(ramp[4], '#ffffff');

  // Linear RGB shade('#38bdf8', 0.3) === '#11394a'; hue-shifted dark shadow must differ and shift hue.
  assert.notEqual(ramp[0], '#11394a', 'heroRamp[0] must not be linear RGB shade(primary, 0.3)');
  assert.ok(hueDiff(ramp[0], '#38bdf8') >= 3, `expected hue shift >= 3 deg from #38bdf8, got ${ramp[0]} (${hueDiff(ramp[0], '#38bdf8').toFixed(2)} deg)`);
});

test("cue.at === 'mid' centers effect at the midpoint between hx and at.x", () => {
  const at = { x: 300, y: 90, floorY: 140, scale: 2, seed: 4, hx: 60, hy: 90 };

  // hx/scale = 30, at.x/scale = 150 -> midpoint = 90 art px (manaBurst has centered origin, reachOf === 0).
  const measureX = (where) => {
    const layer = createPixelFxLayer();
    const canvas = fakeCanvas();
    layer.cue({ fx: 'manaBurst', at: where, palette: 'own' }, at, 0, 0.5);
    layer.render(canvas, 360, 160, 2, 1 / 60, false, 16);
    layer.render(canvas, 360, 160, 2, 1 / 60, false, 32);
    return centroid(canvas.shots.at(-1), canvas.width);
  };

  const mid = measureX('mid');
  const boss = measureX('boss');
  const hero = measureX('hero');
  assert.ok(mid.n > 0, 'mid cue draws visible pixels');
  assert.ok(Math.abs(mid.x - 90) < 12, `expected centroid x near midpoint 90, got ${mid.x}`);
  assert.ok(mid.x > hero.x + 35 && mid.x < boss.x - 35, `mid (${mid.x}) must sit strictly between hero (${hero.x}) and boss (${boss.x})`);
});

test("cue.at === 'sky' with cue.motion === 'drop' starts overhead and descends toward target over dt", () => {
  const layer = createPixelFxLayer();
  const canvas = fakeCanvas();
  const at = { x: 260, y: 120, floorY: 160, scale: 2, seed: 4, hx: 80, hy: 120 };

  layer.cue({ fx: 'energyDisc', at: 'sky', motion: 'drop', palette: 'own' }, at, 0, 0.5);
  layer.render(canvas, 360, 200, 2, 1 / 60, false, 16);
  const start = centroid(canvas.shots.at(-1), canvas.width);
  assert.ok(start.n > 0 && start.y < 35, `sky+drop should start near top (< 35 art px), got y=${start.y}`);

  for (let i = 0; i < 20; i++) {
    layer.render(canvas, 360, 200, 2, 1 / 60, false, 32 + i * 16);
  }
  const later = centroid(canvas.shots.at(-1), canvas.width);
  assert.ok(later.y > start.y + 15, `sky+drop should descend over dt (${start.y} -> ${later.y})`);
});

test("cue.motion === 'arc' travels along a parabolic arc from hx to at.x", () => {
  const layer = createPixelFxLayer();
  const canvas = fakeCanvas();
  // It flies for the first 55% of its play time, then spends the rest on the target.
  // Both hy and at.y are 110 CSS px (55 art px), so straight line has constant y = 55.
  const at = { x: 300, y: 110, floorY: 150, scale: 2, seed: 4, hx: 60, hy: 110 };

  layer.cue({ fx: 'energyDisc', at: 'hero', motion: 'arc', palette: 'own' }, at, 0, 0.6);
  layer.render(canvas, 360, 200, 2, 1 / 60, false, 16);
  const start = centroid(canvas.shots.at(-1), canvas.width);

  for (let i = 1; i <= 9; i++) {
    layer.render(canvas, 360, 200, 2, 1 / 60, false, 16 + i * 16);
  }
  const mid = centroid(canvas.shots.at(-1), canvas.width);

  for (let i = 10; i <= 24; i++) {
    layer.render(canvas, 360, 200, 2, 1 / 60, false, 16 + i * 16);
  }
  const end = centroid(canvas.shots.at(-1), canvas.width);

  assert.ok(mid.x > start.x + 20, `arc moves horizontally (${start.x} -> ${mid.x})`);
  assert.ok(mid.y < start.y - 8, `arc curves upward at mid-flight (${start.y} -> ${mid.y})`);
  assert.ok(end.x > mid.x + 15, `arc continues toward boss (${mid.x} -> ${end.x})`);
  assert.ok(end.y > mid.y + 5, `arc descends back toward target y (${mid.y} -> ${end.y})`);
});

test('createFxGuarded and actorProxy completely block stockActor() fallback on meta.actor effects', () => {
  const { createFxGuarded } = pixelFxLayer;
  assert.equal(typeof createFxGuarded, 'function', 'createFxGuarded must be exported from pixel-fx-layer.ts');

  const actorEffects = ['thunderclap', 'divineShield', 'burning'];
  for (const id of actorEffects) {
    const mod = PFX[id];
    assert.ok(mod?.meta?.actor, `${id} must exist and declare meta.actor`);

    // Direct createFxGuarded check without actor passed in options
    const fx = createFxGuarded(mod, { x: 90, y: 70, seed: 5 });
    assert.ok(fx.options.actor, `${id}: createFxGuarded populates actor proxy instead of stockActor fallback`);
    assert.ok(fx.options.actor.mask?.data, `${id}: proxy provides silhouette mask`);
    if (fx.options.actor.pixels) {
      const hasMagenta = Array.from(fx.options.actor.pixels).some((c) => (c & 0xffffff) === 0xd13cf5);
      assert.equal(hasMagenta, false, `${id}: proxy pixels must never contain stockActor #f53cd1`);
    }

    const frame = createFrame(180, 90);
    const out = new Uint8ClampedArray(180 * 90 * 4);
    fx.update(0.1);
    clearFrame(frame);
    fx.draw(frame, undefined);
    composite(frame, out, null, 1);
    assert.ok(lit(out) > 0, `${id}: guarded fx draws visible pixels`);
    assert.equal(hasStockDummyPixel(out), false, `${id}: guarded fx never draws stockActor #f53cd1`);

    // Layer spawn with actorProxy = default / 'hero' / 'boss'
    for (const actorProxy of [undefined, 'hero', 'boss']) {
      const layer = createPixelFxLayer();
      const canvas = fakeCanvas();
      layer.spawn(mod, {
        x: 180,
        y: 120,
        floorY: 140,
        scale: 2,
        seed: 5,
        ...(actorProxy ? { actorProxy } : {}),
      }, 0);
      for (let f = 0; f < 4; f++) {
        layer.render(canvas, 360, 160, 2, 0.08, false, (f + 1) * 80);
        const shot = canvas.shots.at(-1);
        assert.ok(lit(shot) > 0, `${id} (actorProxy=${String(actorProxy)}) draws visible pixels`);
        assert.equal(hasStockDummyPixel(shot), false, `${id} (actorProxy=${String(actorProxy)}) never draws stockActor #f53cd1`);
      }
    }
  }
});
