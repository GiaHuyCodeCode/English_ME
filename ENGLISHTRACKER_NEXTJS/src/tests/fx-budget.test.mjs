import assert from 'node:assert/strict';
import test from 'node:test';
import { PFX_COST_MS } from '../components/exercises/vocabulary-blocks/pixel-fx-cost.ts';
import { ULTI_PEAK_BUDGET_MS, ultiPeakMs } from '../components/exercises/vocabulary-blocks/fx-budget.ts';
import { PFX } from '../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts';
import { HERO_IDENTITY } from '../components/exercises/vocabulary-blocks/hero-identity/index.ts';

test('every catalog effect has a measured cost (run scripts/measure-fx-cost.mjs after adding one)', () => {
  assert.deepEqual(Object.keys(PFX_COST_MS).sort(), Object.keys(PFX).sort());
  for (const [name, ms] of Object.entries(PFX_COST_MS)) assert.ok(ms >= 0 && ms < 60, `${name} ${ms}`);
});

test('no hero ultimate stacks more effect work than the budget', () => {
  for (const [id, h] of Object.entries(HERO_IDENTITY)) {
    const peak = ultiPeakMs(h);
    assert.ok(peak <= ULTI_PEAK_BUDGET_MS, `${id}: ${peak.toFixed(1)} ms > ${ULTI_PEAK_BUDGET_MS}`);
  }
});

test('effects that play together add up; effects that do not overlap do not', () => {
  const ulti = (...phases) => ({ ulti: { name: 'x', phases } });
  const one = ultiPeakMs(ulti({ start: 0, fx: 'nuke' }));
  assert.equal(one, PFX_COST_MS.nuke);
  assert.equal(ultiPeakMs(ulti({ start: 0.5, fx: 'nuke' }, { start: 0.5, fx: 'nuke' })), 2 * one);
  assert.equal(ultiPeakMs(ulti({ start: 0, fx: 'nuke', fit: 0.2 }, { start: 0.9, fx: 'nuke' })), one);
});

test('no cinematic shot asks the effects worker for more than the ultimate budget', async () => {
  const { BOSS_ARCHETYPES } = await import('../components/exercises/vocabulary-blocks/boss-stages.ts');
  const { bossIntroScript, bossPhaseTwoScript, ultiCutawayScript } = await import('../components/exercises/vocabulary-blocks/cinematic-scripts.ts');
  const scripts = [
    ...Object.keys(BOSS_ARCHETYPES).flatMap((id) => [bossIntroScript(id), bossPhaseTwoScript(id)]),
    ...Object.keys(HERO_IDENTITY).map((id) => ultiCutawayScript(id)),
  ];
  for (const script of scripts) for (const shot of script.shots) assert.ok(shot.costMs <= ULTI_PEAK_BUDGET_MS, `${script.id} ${shot.costMs}`);
});

test('Cinematic adds at most 10 % to a 20-word lesson with 3 bosses, 4 milestones and 3 finishers', async () => {
  const { cinematicAddedMs, normalLessonMs } = await import('../components/exercises/vocabulary-blocks/fx-budget.ts');
  const lesson = { words: 20, bosses: 3, promotions: 4, finishers: 3 };
  const added = cinematicAddedMs(lesson);
  const normal = normalLessonMs(lesson);
  assert.ok(added > 0);
  assert.ok(added <= normal * 0.1, `${added} ms added on ${normal} ms (${((added / normal) * 100).toFixed(1)} %)`);
});
