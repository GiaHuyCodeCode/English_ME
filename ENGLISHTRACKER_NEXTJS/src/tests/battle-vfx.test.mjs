import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import * as combat from '../components/exercises/vocabulary-blocks/combat-engine.ts';
import * as bossVfx from '../components/exercises/vocabulary-blocks/boss-attack-vfx.ts';
import { DEFAULT_BOSS_ORDER } from '../components/exercises/vocabulary-blocks/boss-stages.ts';
import * as pixelLayer from '../components/exercises/vocabulary-blocks/pixel-fx-layer.ts';
import * as pixelCatalog from '../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts';
import * as heroIdentity from '../components/exercises/vocabulary-blocks/hero-identity/index.ts';
import * as ultiEvolution from '../components/exercises/vocabulary-blocks/hero-identity/ulti-evolution.ts';
import * as heroSchools from '../components/exercises/vocabulary-blocks/hero-schools.ts';
import * as domainStage from '../components/exercises/vocabulary-blocks/domain-stage.ts';
import * as ultiStage from '../components/exercises/vocabulary-blocks/ulti-stage.ts';
import * as heroPalettes from '../components/exercises/vocabulary-blocks/hero-palettes.ts';
import * as fxWarmup from '../components/exercises/vocabulary-blocks/fx-warmup.ts';
import * as bossIdentity from '../components/exercises/vocabulary-blocks/boss-identity/index.ts';
import * as bossStage from '../components/exercises/vocabulary-blocks/boss-stage.ts';
import * as weaponForge from '../lib/weapon-forge.ts';

globalThis.ImageData ??= class { constructor(w, h) { this.width = w; this.height = h; this.data = new Uint8ClampedArray(w * h * 4); } };

/** The worker-backed client, run in-process: the same layer, painting into a fake pixel canvas. */
function localPixelClient(stats) {
  const layer = pixelLayer.createPixelFxLayer();
  const px = { width: 0, height: 0, getContext: () => ({ putImageData: () => stats.paints++, clearRect() {} }) };
  return {
    spawn: layer.spawn,
    technique: (id, move, fallback, at, nowMs, finisher, span) => {
      stats.calls.push('technique');
      stats.suppressFlags.push(Boolean(at?.suppressTransitions));
      return layer.technique(id, move, fallback, at, nowMs, finisher, span);
    },
    cue: layer.cue,
    ultimate: (id, progress, at, nowMs, still) => {
      stats.calls.push('ultimate');
      return layer.ultimate(id, progress, at, nowMs, still);
    },
    hit: (h, nowMs, still) => {
      stats.calls.push('hit');
      return layer.hit(h, nowMs, still);
    },
    reset: () => {
      stats.calls = [];
      layer.reset();
    },
    tune: () => {},
    warm: () => {},
    frame: (w, h, s, dt, frozen, now) => {
      layer.render(px, w, h, s, dt, frozen, now);
      stats.live = Math.max(stats.live, layer.count);
    },
    dispose() {},
  };
}

test('battle VFX render every accent and boss attack without text or invalid canvas coordinates', () => {
  const source = readFileSync(new URL('../components/exercises/vocabulary-blocks/BattleVfxCanvas.tsx', import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  let calls = 0;
  const ctx = new Proxy({}, { get: (_, name) => {
    if (name === 'fillText' || name === 'strokeText') return () => assert.fail('combat canvas must stay free of text');
    if (String(name).startsWith('create')) return () => ({ addColorStop() {} });
    return (...args) => {
      calls++;
      for (const value of args) if (typeof value === 'number') assert.ok(Number.isFinite(value), `${String(name)} has an invalid coordinate`);
    };
  }, set: () => true });
  const canvas = () => ({ width: 64, height: 48, getContext: () => ctx });
  let handle;
  let refs = 0;
  const pixels = { paints: 0, live: 0, calls: [], suppressFlags: [] };
  const exported = {};
  runInNewContext(compiled, {
    setTimeout: () => 0,
    clearTimeout: () => {},
    exports: exported,
    window: { devicePixelRatio: 3 },
    document: { createElement: canvas },
    require: (name) => {
      if (name === 'react') return {
        forwardRef: (fn) => fn,
        // Refs in order: canvasRef (0), state (1), backHostRef (2), pxHostRef (3), pxLayer (4).
        useRef: (value) => ({ current: refs++ === 0 ? canvas() : refs === 3 || refs === 4 ? { style: {} } : value }),
        useEffect: (fn) => { fn(); },
        useImperativeHandle: (_, fn) => { handle = fn(); },
      };
      if (name === 'react/jsx-runtime') return { jsx: () => null, jsxs: () => null, Fragment: null };
      if (name === './combat-engine') return combat;
      if (name === './boss-attack-vfx') return bossVfx;
      if (name === './pixel-fx-layer') return pixelLayer;
      if (name === './pixel-fx-catalog') return pixelCatalog;
      if (name === './hero-identity/index') return heroIdentity;
      if (name === './hero-identity/ulti-evolution') return ultiEvolution;
      if (name === './hero-schools') return heroSchools;
      if (name === './ulti-stage') return ultiStage;
      if (name === './domain-stage') return domainStage;
      if (name === './hero-palettes') return heroPalettes;
      if (name === './fx-warmup') return fxWarmup;
      if (name === './boss-identity/index') return bossIdentity;
      if (name === './boss-stage') return bossStage;
      if (name === '../../../lib/weapon-forge') return weaponForge;
      if (name === './perf-flags') return { killed: () => false };
      if (name === './device-tier') return { touchFirstNow: () => true, tuneForDevice: (fx) => fx };
      if (name === './battle-tuning') return { useBattleTuning: () => ({ heroMark: true }) };
      if (name === './pixel-fx-client') return { createPixelFxClient: () => localPixelClient(pixels) };
      throw new Error(name);
    },
  });
  exported.default({}, {});
  const spec = combat.buildHeroSkillSpec({ form: 1, skillId: 'slash', streak: 5, warriorId: 'azure_blade' });
  const timeline = combat.buildComboTimeline(spec.combo);
  for (const bossId of DEFAULT_BOSS_ORDER) {
    for (const accent of ['parry', 'revive', 'mastered', 'finish', 'transform', null]) {
      for (const wrong of [false, true]) {
        handle.begin();
        for (let frame = 0; frame <= 60; frame++) {
          const progress = frame / 60;
          handle.draw({
            progress, nowMs: frame * 30 + 1000, width: 360, height: 160,
            wrong, timeline, heroSkill: 'slash', heroSkillSpec: spec,
            bossSkill: combat.selectBossSkill(bossId, 0), bossUltimate: wrong ? combat.bossUltimateFor(bossId) : null,
            isStageClear: accent === 'finish', form: 1, keyboardOpen: true,
            hero: { rect: { x: 60, y: 60, w: 64, h: 48 }, canvas: canvas(), hand: [90, 80], tip: [120, 80], swinging: true, jab: false, charge: 0.5 },
            bossCenter: [280, 90], bossId, accent, reducedMotion: false,
            snapshot: combat.computeCombatSnapshot({ progress, attacker: wrong ? 'boss' : 'hero', combo: spec.combo, keyboardOpen: true, isStageClear: accent === 'finish', bossUltimate: wrong }),
          });
        }
        handle.clear();
      }
    }
  }
  // Every hero's staged ultimate, normal and reduced motion: finite coordinates, effects painted.
  for (const { id } of combat.WARRIOR_ROSTER) {
    const ulti = combat.buildPromotionUltiSpec({ fromForm: 1, fromWarriorId: id, streak: 5, isFinalBoss: false });
    const ultiTimeline = combat.buildComboTimeline(ulti.combo);
    for (const reducedMotion of [false, true]) {
      handle.begin();
      const paintsBefore = pixels.paints;
      for (let frame = 0; frame <= 40; frame++) {
        const progress = frame / 40;
        handle.draw({
          progress, nowMs: frame * 80 + 1000, width: 360, height: 160,
          wrong: false, timeline: ultiTimeline, heroSkill: ulti.skillId, heroSkillSpec: ulti,
          bossSkill: combat.selectBossSkill(DEFAULT_BOSS_ORDER[0], 0), bossUltimate: null,
          isStageClear: true, form: 1, keyboardOpen: false,
          hero: { rect: { x: 60, y: 60, w: 64, h: 48 }, canvas: canvas(), hand: [90, 80], tip: [120, 80], swinging: true, jab: false, charge: 0.5 },
          bossCenter: [280, 90], bossId: DEFAULT_BOSS_ORDER[0], accent: 'finish', reducedMotion,
          snapshot: combat.computeCombatSnapshot({ progress, attacker: 'hero', combo: ulti.combo, keyboardOpen: false, isStageClear: true }),
        });
      }
      assert.ok(pixels.paints > paintsBefore, `${id} ultimate paints (reduced motion: ${reducedMotion})`);
      handle.clear();
    }
  }
  assert.ok(pixels.paints > 0 && pixels.live > 0, 'pixel effects are spawned and painted through the client');
  assert.ok(pixels.suppressFlags.length > 0 && pixels.suppressFlags.every(Boolean), 'BattleVfxCanvas suppresses screen transitions in technique()');

  // On frame 0 of an ultimate, ultimate() must run before hit()/technique() so ultiActive is true on the first blow.
  pixels.calls = [];
  const reaperUlti = combat.buildPromotionUltiSpec({ fromForm: 1, fromWarriorId: 'soul_swordsman', streak: 5, isFinalBoss: false });
  const reaperTimeline = combat.buildComboTimeline(reaperUlti.combo);
  handle.begin();
  pixels.calls = [];
  handle.draw({
    progress: 0.15, nowMs: 1200, width: 360, height: 160,
    wrong: false, timeline: reaperTimeline, heroSkill: reaperUlti.skillId, heroSkillSpec: reaperUlti,
    bossSkill: combat.selectBossSkill(DEFAULT_BOSS_ORDER[0], 0), bossUltimate: null,
    isStageClear: true, form: 1, keyboardOpen: false,
    hero: { rect: { x: 60, y: 60, w: 64, h: 48 }, canvas: canvas(), hand: [90, 80], tip: [120, 80], swinging: true, jab: false, charge: 0.5 },
    bossCenter: [280, 90], bossId: DEFAULT_BOSS_ORDER[0], accent: 'finish', reducedMotion: false,
    snapshot: combat.computeCombatSnapshot({ progress: 0.15, attacker: 'hero', combo: reaperUlti.combo, keyboardOpen: false, isStageClear: true }),
  });
  const firstUlt = pixels.calls.indexOf('ultimate');
  const firstHit = pixels.calls.indexOf('hit');
  assert.ok(firstUlt >= 0 && (firstHit === -1 || firstUlt < firstHit), `ultimate() must precede hit() on the first blow (${pixels.calls.join(',')})`);
  handle.clear();

  const before = calls;
  handle.draw({ progress: 0.5, nowMs: 4000, width: 360, height: 160, reducedMotion: true, wrong: false, bossCenter: [280, 90], snapshot: { hitIndex: 1 } });
  assert.ok(calls - before <= 4, 'reduced motion leaves the vector canvas still (one held pixel frame instead)');
});

test("the hero's domain is painted behind the fighters, not on the effects canvas above them", async () => {
  const { readFileSync } = await import('node:fs');
  const dir = new URL('../components/exercises/vocabulary-blocks/', import.meta.url);
  const scene = readFileSync(new URL('VocabularyScene.tsx', dir), 'utf8');
  const at = (s) => scene.indexOf(s);
  assert.ok(at('className={styles.backdrop}') < at('className={styles.domain}'), 'domain above the backdrop');
  assert.ok(at('className={styles.domain}') < at('className={styles.actors}'), 'domain below the hero and the boss');
  assert.ok(at('className={styles.actors}') < at('<BattleVfxCanvas'), 'effects above the fighters');
  assert.match(scene, /domainCanvas=\{domainRef\}/);
  const canvas = readFileSync(new URL('BattleVfxCanvas.tsx', dir), 'utf8');
  assert.match(canvas, /drawDomain\(dctx \?\? ctx,/);
  assert.match(canvas, /drawUltiStage\(dctx \?\? ctx,/, 'ulti stage veil & pillars also paint on domainCanvas behind fighters and ulti FX');
  assert.match(canvas, /drawUltiOverlays\(ctx,\s*s\.overlays,\s*frame\.nowMs,\s*width,\s*height,\s*s\.overlayCaches,\s*frame\.hero\?\.rect,\s*dctx/, 'dim vignette routes to domainCanvas');

  const { PFX } = await import('../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts');
  for (const domainFx of ['unlimitedVoid', 'domainDome', 'malevolentShrine', 'domainShrineCut']) {
    assert.equal(typeof PFX[domainFx].drawBack, 'function', `${domainFx} separates domain backdrop into drawBack behind hero & ulti`);
  }
});

test('VocabularyScene uses minimal outer hudStrip (no bossHud/domainHud/progress/heroNameplate/bossMoveName) and clears ultiDef on settle', async () => {
  const { readFileSync } = await import('node:fs');
  const dir = new URL('../components/exercises/vocabulary-blocks/', import.meta.url);
  const scene = readFileSync(new URL('VocabularyScene.tsx', dir), 'utf8');
  const css = readFileSync(new URL('VocabularyScene.module.css', dir), 'utf8');
  assert.match(scene, /resolveDomainHud/);
  assert.match(scene, /setSettledExchangeKey\(exchangeKey\)/);
  assert.match(scene, /styles\.battleStage/);
  assert.match(scene, /styles\.hudStrip/);
  assert.doesNotMatch(scene, /styles\.bossHud/);
  assert.doesNotMatch(scene, /styles\.domainHud/);
  assert.doesNotMatch(scene, /styles\.progress/);
  assert.doesNotMatch(scene, /styles\.heroNameplate/);
  assert.doesNotMatch(scene, /styles\.bossMoveName/);
  assert.match(scene, /styles\.ultiTitle/);
  assert.match(css, /\.hudStrip/);
  assert.match(css, /:global\(\.light\)\s*\.hudStrip/);
  assert.doesNotMatch(css, /\.bossHud\b/);
  assert.doesNotMatch(css, /\.domainHud\b/);

  const warrior = combat.getWarriorDef('water_breather');
  const palette = heroPalettes.HERO_PALETTE[warrior.id];
  const baseInput = {
    combatPhase: true,
    isWrongPhase: false,
    isUlti: true,
    isGhostMode: false,
    hasTransformFx: false,
    exchangeKey: 'w5|first-correct',
    settledExchangeKey: null,
    hasIdentity: Boolean(heroIdentity.HERO_IDENTITY[warrior.id]),
    warrior,
    palette,
  };

  // While domain is active (frame 0 before driving flips true and mid-ulti), domainHud replaces bossHud and ultiTitle stays hidden.
  const open = domainStage.resolveDomainHud(baseInput);
  assert.ok(open.ultiDef && open.domainHud, 'domainHud renders during active hero ultimate');
  assert.equal(open.domainHud.heroName, warrior.name);
  assert.equal(open.domainHud.title, warrior.title);

  // When settle() completes (e.g. during 900ms STAGE_CLEAR_PAUSE_MS at HP 0/8 or after slowMotion highlight replay while phase is still first-correct):
  // BOTH domainHud and ultiDef must become null so bossHud returns and ultiTitle does not flash back.
  const settled = domainStage.resolveDomainHud({ ...baseInput, settledExchangeKey: 'w5|first-correct' });
  assert.equal(settled.domainHud, null, 'domainHud closes after settle() so bossHud (HP 0/8) is restored');
  assert.equal(settled.ultiDef, null, 'ultiDef clears with domainHud so ultiTitle does not resurrect after domain closes');

  // Ghost race and transformFx never display domainHud.
  assert.equal(domainStage.resolveDomainHud({ ...baseInput, isGhostMode: true }).domainHud, null);
  assert.equal(domainStage.resolveDomainHud({ ...baseInput, hasTransformFx: true }).domainHud, null);
});
