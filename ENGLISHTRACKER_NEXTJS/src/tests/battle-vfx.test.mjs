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
    spawn: layer.spawn, technique: layer.technique, cue: layer.cue, ultimate: layer.ultimate, hit: layer.hit,
    reset: () => layer.reset(),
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
  const pixels = { paints: 0, live: 0 };
  const exported = {};
  runInNewContext(compiled, {
    exports: exported,
    window: { devicePixelRatio: 3 },
    document: { createElement: canvas },
    require: (name) => {
      if (name === 'react') return {
        forwardRef: (fn) => fn,
        // Refs in order: vector canvas, state, pixel host, pixel client.
        useRef: (value) => ({ current: refs++ === 0 ? canvas() : refs === 3 ? {} : value }),
        useEffect: (fn) => { fn(); },
        useImperativeHandle: (_, fn) => { handle = fn(); },
      };
      if (name === 'react/jsx-runtime') return { jsx: () => null, jsxs: () => null, Fragment: null };
      if (name === './combat-engine') return combat;
      if (name === './boss-attack-vfx') return bossVfx;
      if (name === './pixel-fx-layer') return pixelLayer;
      if (name === './pixel-fx-catalog') return pixelCatalog;
      if (name === './hero-identity/index') return heroIdentity;
      if (name === './hero-schools') return heroSchools;
      if (name === './ulti-stage') return ultiStage;
      if (name === './domain-stage') return domainStage;
      if (name === './hero-palettes') return heroPalettes;
      if (name === './fx-warmup') return fxWarmup;
      if (name === './boss-identity/index') return bossIdentity;
      if (name === './boss-stage') return bossStage;
      if (name === '../../../lib/weapon-forge') return weaponForge;
      if (name === './perf-flags') return { killed: () => false };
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
  }  assert.ok(pixels.paints > 0 && pixels.live > 0, 'pixel effects are spawned and painted through the client');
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
});
