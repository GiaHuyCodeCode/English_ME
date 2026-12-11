import assert from 'node:assert/strict';
import test from 'node:test';
import { BOSS_MOVE_DATA, BOSS_ULTI_DATA, bossFxNames } from '../components/exercises/vocabulary-blocks/boss-identity/index.ts';
import { drawBossStage, drawTelegraph } from '../components/exercises/vocabulary-blocks/boss-stage.ts';
import {
  BOSS_ATTACK_KEYBOARD_MS, BOSS_ATTACK_MS, BOSS_ULTIMATE_HITS, BOSS_ULTIMATE_KEYBOARD_MS, BOSS_ULTIMATE_MS,
  bossAttackHits, bossSkillsFor, bossUltimateFor, classicBossSkill, isRangedBossSkill, selectBossSkill,
} from '../components/exercises/vocabulary-blocks/combat-engine.ts';
import { DEFAULT_BOSS_ORDER } from '../components/exercises/vocabulary-blocks/boss-stages.ts';
import { PFX } from '../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts';
import { BOSS_MOVE_BUDGET_MS, ULTI_PEAK_BUDGET_MS, bossPeakMs } from '../components/exercises/vocabulary-blocks/fx-budget.ts';
import { warmListFor } from '../components/exercises/vocabulary-blocks/fx-warmup.ts';

test('every boss fights with five moves and two ultimates of its own', () => {
  const skills = DEFAULT_BOSS_ORDER.flatMap((id) => bossSkillsFor(id));
  assert.equal(skills.length, 40);
  assert.equal(new Set(skills).size, 40);
  assert.deepEqual(Object.keys(BOSS_MOVE_DATA).sort(), [...skills].sort());
  const names = [...Object.values(BOSS_MOVE_DATA), ...Object.values(BOSS_ULTI_DATA).flat()].map((m) => m.name);
  assert.equal(new Set(names).size, 56, 'every move and ultimate is named differently');
  for (const u of Object.values(BOSS_ULTI_DATA).flat()) assert.ok(u.name.length <= 20, `${u.name} does not fit a phone`);
  for (const id of DEFAULT_BOSS_ORDER) {
    assert.deepEqual([0, 1, 2, 3, 4].map((i) => selectBossSkill(id, i)), [...bossSkillsFor(id)]);
    assert.equal(BOSS_ULTI_DATA[bossUltimateFor(id)].length, 2);
  }
});

test('every effect exists, cues run in order and each move lands before the last blow ends', () => {
  const all = [...Object.entries(BOSS_MOVE_DATA), ...Object.entries(BOSS_ULTI_DATA).flatMap(([id, two]) => two.map((m) => [id, m]))];
  for (const [id, move] of all) {
    assert.ok(PFX[move.hit], `${id} hit ${move.hit}`);
    assert.ok(move.cast.length >= 2, `${id} has too little to look at`);
    for (const [i, cue] of move.cast.entries()) {
      assert.ok(PFX[cue.fx], `${id} ${cue.fx}`);
      assert.ok(cue.start >= 0 && cue.start < 0.9, `${id} ${cue.start}`);
      assert.ok(i === 0 || cue.start >= move.cast[i - 1].start, `${id} cues out of order`);
    }
  }
});

test('boss moves stay inside the frame budget, with and without the keyboard', () => {
  for (const [skill, move] of Object.entries(BOSS_MOVE_DATA)) {
    for (const ms of [BOSS_ATTACK_MS, BOSS_ATTACK_KEYBOARD_MS]) {
      const peak = bossPeakMs(move, ms / 1000, bossAttackHits(skill));
      assert.ok(peak <= BOSS_MOVE_BUDGET_MS, `${skill} asks ${peak.toFixed(1)} ms at ${ms}`);
    }
  }
  for (const [id, two] of Object.entries(BOSS_ULTI_DATA)) {
    for (const [i, move] of two.entries()) {
      for (const ms of [BOSS_ULTIMATE_MS, BOSS_ULTIMATE_KEYBOARD_MS]) {
        const peak = bossPeakMs(move, ms / 1000, BOSS_ULTIMATE_HITS);
        assert.ok(peak <= ULTI_PEAK_BUDGET_MS, `${id} phase ${i + 1} asks ${peak.toFixed(1)} ms at ${ms}`);
      }
    }
  }
});

test('?classic=1 maps the newer moves onto a vector move of the same boss and reach', () => {
  for (const id of DEFAULT_BOSS_ORDER) {
    const [first, second, third, ...newer] = bossSkillsFor(id);
    for (const old of [first, second, third]) assert.equal(classicBossSkill(old), old);
    for (const skill of newer) {
      assert.ok([first, second, third].includes(classicBossSkill(skill)), `${id} ${skill}`);
      if (isRangedBossSkill(skill)) assert.ok(isRangedBossSkill(classicBossSkill(skill)) || skill === 'spiderWeb', `${skill} keeps its distance`);
    }
  }
});

test('the worker draws a boss\'s effects ahead of the fight', () => {
  const names = new Set(warmListFor('azure_blade', 'curse_king'));
  for (const fx of bossFxNames('curse_king', bossSkillsFor('curse_king'), bossUltimateFor('curse_king'))) assert.ok(names.has(fx), fx);
});

test('every arena staging draws flat shapes through the whole ultimate and nothing outside it', () => {
  let calls = 0;
  const ctx = new Proxy({}, { get: () => () => { calls++; }, set: () => true });
  const view = { width: 390, height: 160, bx: 300, by: 100, hx: 80, hy: 100, floorY: 140, scale: 2, main: '#000000', accent: '#ffffff', seed: 3 };
  for (const move of Object.values(BOSS_ULTI_DATA).flat()) {
    calls = 0;
    for (let t = 0.03; t < 1; t += 0.03) drawBossStage(ctx, move.stage, t, view);
    assert.ok(calls > 20, `${move.stage} draws nothing`);
    calls = 0;
    drawBossStage(ctx, move.stage, 0, view);
    drawBossStage(ctx, move.stage, 1, view);
    assert.equal(calls, 0, move.stage);
  }
  calls = 0;
  drawTelegraph(ctx, view, 0.2, 0.39);
  assert.ok(calls > 0, 'the warning mark shows before the blow');
  calls = 0;
  drawTelegraph(ctx, view, 0.45, 0.39);
  assert.equal(calls, 0, 'and is gone once it lands');
});
