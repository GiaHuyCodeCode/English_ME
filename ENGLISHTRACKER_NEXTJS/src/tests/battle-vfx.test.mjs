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
  const exported = {};
  runInNewContext(compiled, {
    exports: exported,
    window: { devicePixelRatio: 3 },
    document: { createElement: canvas },
    require: (name) => {
      if (name === 'react') return {
        forwardRef: (fn) => fn,
        useRef: (value) => ({ current: refs++ === 0 ? canvas() : value }),
        useEffect() {},
        useImperativeHandle: (_, fn) => { handle = fn(); },
      };
      if (name === 'react/jsx-runtime') return { jsx: () => null, jsxs: () => null, Fragment: null };
      if (name === './combat-engine') return combat;
      if (name === './boss-attack-vfx') return bossVfx;
      if (name === './pixel-fx-layer') return pixelLayer;
      if (name === './pixel-fx-catalog') return pixelCatalog;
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
  const before = calls;
  handle.draw({ progress: 0.5, nowMs: 4000, width: 360, height: 160, reducedMotion: true, wrong: false, bossCenter: [280, 90], snapshot: { hitIndex: 1 } });
  assert.ok(calls - before <= 4, 'reduced motion leaves the vector canvas still (one held pixel frame instead)');
});
