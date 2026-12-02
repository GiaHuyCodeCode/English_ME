import assert from 'node:assert/strict';
import test from 'node:test';
import {
  STAGE_CLEAR_PAUSE_MS,
  OVERCLOCK_WINDOW_MS,
  MELEE_DURATION_NORMAL_MS,
  MELEE_DURATION_KEYBOARD_MS,
  MELEE_DURATION_ULTIMATE_MS,
  INITIAL_HERO_TRANSFORM_STATE,
  WARRIOR_ROSTER,
  computeHeroForm,
  advanceHeroTransform,
  rollMatchWarriors,
  getUnlockedHeroSkills,
  HERO_SKILL_MOTION,
  WARRIOR_ULTI,
  selectHeroSkill,
  buildHeroSkillSpec,
  selectBossSkill,
  isRangedBossSkill,
  computeCombatSnapshot,
  isBossClearedAtStep,
  createBattleClock,
  pauseBattleClock,
  resumeBattleClock,
  getEffectiveElapsedMs,
} from '../components/exercises/vocabulary-blocks/combat-engine.ts';

test('exports expected combat timing constants', () => {
  assert.equal(STAGE_CLEAR_PAUSE_MS, 900);
  assert.equal(OVERCLOCK_WINDOW_MS, 3500);
  assert.equal(MELEE_DURATION_NORMAL_MS, 560);
  assert.equal(MELEE_DURATION_KEYBOARD_MS, 380);
  assert.equal(MELEE_DURATION_ULTIMATE_MS, 2000);
});

test('advanceHeroTransform climbs at fixed 2/4/6 streak and drops exactly 1 form on wrong answer', () => {
  let s = INITIAL_HERO_TRANSFORM_STATE;
  const forms = [];
  for (let i = 0; i < 7; i++) {
    s = advanceHeroTransform(s, true, 20);
    forms.push(s.form);
  }
  assert.deepEqual(forms, [0, 1, 1, 2, 2, 3, 3]); // streak 2 -> F1, 4 -> F2, 6 -> F3
  assert.equal(s.streak, 7);

  // Wrong at Form 3 -> Form 2 (NOT 0), streak resets
  s = advanceHeroTransform(s, false, 20);
  assert.equal(s.form, 2);
  assert.equal(s.streak, 0);
  s = advanceHeroTransform(s, false, 20);
  assert.equal(s.form, 1);
  s = advanceHeroTransform(s, false, 20);
  assert.equal(s.form, 0);
  s = advanceHeroTransform(s, false, 20);
  assert.equal(s.form, 0);

  // Independent of match size: N=2 climbs at the same pace
  let small = INITIAL_HERO_TRANSFORM_STATE;
  small = advanceHeroTransform(small, true, 2);
  assert.equal(small.form, 0);
  small = advanceHeroTransform(small, true, 2);
  assert.equal(small.form, 1);

  assert.deepEqual(advanceHeroTransform(INITIAL_HERO_TRANSFORM_STATE, true, 0), INITIAL_HERO_TRANSFORM_STATE);
});

test('WARRIOR_ROSTER has 7 distinct warriors and rollMatchWarriors picks 4 unique warriors', () => {
  assert.equal(WARRIOR_ROSTER.length, 7);
  assert.equal(new Set(WARRIOR_ROSTER.map((w) => w.id)).size, 7);

  const rolled = rollMatchWarriors(() => 0.37);
  assert.equal(rolled.length, 4);
  assert.equal(new Set(rolled).size, 4);
});

test('computeHeroForm uses fixed 2/4/6 thresholds and guards invalid input', () => {
  for (const total of [0, -5, Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.equal(computeHeroForm(5, total), 0);
  }
  assert.equal(computeHeroForm(-1, 9), 0);
  assert.equal(computeHeroForm(Number.NaN, 9), 0);
  assert.deepEqual(
    [0, 1, 2, 3, 4, 5, 6, 7, 20].map((st) => computeHeroForm(st, 9)),
    [0, 0, 1, 1, 2, 2, 3, 3, 3]
  );
});

test('selectHeroSkill never repeats the last 2 skills; 5 motion archetypes; 7 distinct Ulti', () => {
  for (const form of [0, 1, 2, 3]) {
    const recent = [];
    for (let i = 0; i < 12; i++) {
      const skill = selectHeroSkill(form, i, { recent });
      assert.ok(!recent.slice(-2).includes(skill), `form ${form} repeated ${skill}`);
      recent.push(skill);
    }
  }
  assert.equal(new Set(Object.values(HERO_SKILL_MOTION)).size, 5);
  assert.equal(new Set(Object.values(WARRIOR_ULTI)).size, 7);

  const u = buildHeroSkillSpec({ form: 3, skillId: 'crescentWave', streak: 8, warriorId: 'azure_blade', isStageClear: true });
  assert.equal(u.ultiId, 'tideBreaker');
  assert.equal(u.motion, 'wave');
  assert.equal(buildHeroSkillSpec({ form: 0, skillId: 'slash', streak: 1, warriorId: 'azure_blade' }).ultiId, undefined);
});

test('getUnlockedHeroSkills provides 4+ skills per form and buildHeroSkillSpec escalates hitCount & Ulti', () => {
  assert.ok(getUnlockedHeroSkills(0).length >= 4);
  assert.ok(getUnlockedHeroSkills(1).length >= 4);
  assert.ok(getUnlockedHeroSkills(2).length >= 4);
  assert.ok(getUnlockedHeroSkills(3).length >= 5);

  const s0 = buildHeroSkillSpec({ form: 0, skillId: 'slash', streak: 1, warriorId: 'azure_blade' });
  const s3 = buildHeroSkillSpec({ form: 3, skillId: 'crescentWave', streak: 8, warriorId: 'crimson_moon', isStageClear: true });
  assert.ok(s3.hitCount > s0.hitCount);
  assert.equal(s0.isUlti, false);
  assert.equal(s3.isUlti, true);
  assert.equal(s0.colors.length, 3);

  assert.equal(selectHeroSkill(1, 0, { isStageClear: true }), 'starFlurry');
  assert.equal(selectHeroSkill(3, 0, { isStageClear: true, isFinalBoss: true }), 'crescentWave');
});

test('selectBossSkill and isRangedBossSkill cover all 3 new boss archetypes', () => {
  assert.deepEqual(
    [0, 1, 2].map((i) => selectBossSkill('spectral_lich', i)),
    ['soulReap', 'azurePhantomBolt', 'necroticNova']
  );
  assert.deepEqual(
    [0, 1, 2].map((i) => selectBossSkill('magma_demon', i)),
    ['magmaClaw', 'infernoManeRoar', 'volcanicEruption']
  );
  assert.deepEqual(
    [0, 1, 2].map((i) => selectBossSkill('crimson_juggernaut', i)),
    ['shieldRam', 'runeGauntletSmash', 'crimsonOverdrive']
  );

  // Numeric fallback & bounds guard
  assert.equal(selectBossSkill(-1, -1), 'azurePhantomBolt');
  assert.equal(selectBossSkill(99, 2), 'crimsonOverdrive');

  // Ranged skills
  assert.equal(isRangedBossSkill('azurePhantomBolt'), true);
  assert.equal(isRangedBossSkill('necroticNova'), true);
  assert.equal(isRangedBossSkill('infernoManeRoar'), true);
  assert.equal(isRangedBossSkill('crimsonOverdrive'), true);
  assert.equal(isRangedBossSkill('soulReap'), false);
  assert.equal(isRangedBossSkill('magmaClaw'), false);
  assert.equal(isRangedBossSkill('shieldRam'), false);
  assert.equal(isRangedBossSkill('runeGauntletSmash'), false);
});

test('computeCombatSnapshot 3-beat timeline for hero melee, keyboardOpen, stageClear, and boss ranged', () => {
  const s0 = computeCombatSnapshot({ progress: 0, attacker: 'hero', isStageClear: false });
  assert.equal(s0.beat, 'idle');
  assert.equal(s0.heroX, 0.22);
  assert.equal(s0.bossX, 0.78);

  const sHitstop = computeCombatSnapshot({ progress: 0.55, attacker: 'hero', isStageClear: true });
  assert.equal(sHitstop.beat, 'hitstop');
  assert.notEqual(sHitstop.shakePx, 0);
  assert.equal(sHitstop.bossPose, 'defeated');

  const bApproach = computeCombatSnapshot({
    progress: 0.2,
    attacker: 'boss',
    isStageClear: false,
    isRangedBossSkill: true,
  });
  assert.equal(bApproach.bossPose, 'windup');

  const snapReduced = computeCombatSnapshot({
    progress: 0.55,
    attacker: 'hero',
    isStageClear: false,
    reducedMotion: true,
  });
  assert.equal(snapReduced.shakePx, 0);
});

test('isBossClearedAtStep checks stage end across 3 bosses and 1-boss Round 2+', () => {
  const sizes = [3, 3, 4];
  assert.equal(isBossClearedAtStep(1, sizes, ['broken', 'broken', 'pending']), false);
  assert.equal(isBossClearedAtStep(2, sizes, ['broken', 'broken', 'broken']), true);
  assert.equal(isBossClearedAtStep(5, sizes, ['broken', 'restored', 'broken']), true);
  assert.equal(isBossClearedAtStep(5, sizes, ['broken', 'missed', 'broken']), false);
  assert.equal(isBossClearedAtStep(9, sizes, ['broken', 'restored', 'broken', 'broken']), true);

  // Round 2+ single boss [2]
  assert.equal(isBossClearedAtStep(0, [2], ['broken', 'pending']), false);
  assert.equal(isBossClearedAtStep(1, [2], ['broken', 'broken']), true);
});

test('BattleClock handles pause idempotency, resume when not paused, and effective elapsed calculation', () => {
  const clock0 = createBattleClock(1000);
  assert.equal(getEffectiveElapsedMs(clock0, 1500), 500);
  const paused1 = pauseBattleClock(clock0, 2000);
  const paused2 = pauseBattleClock(paused1, 2400);
  assert.equal(getEffectiveElapsedMs(paused2, 2900), 1000);
  const resumed = resumeBattleClock(paused2, 2900);
  assert.equal(getEffectiveElapsedMs(resumed, 3400), 1500);
});
