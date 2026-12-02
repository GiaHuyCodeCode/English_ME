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
  assert.equal(MELEE_DURATION_NORMAL_MS, 900);
  assert.equal(MELEE_DURATION_KEYBOARD_MS, 600);
  assert.equal(MELEE_DURATION_ULTIMATE_MS, 2000);
});

test('advanceHeroTransform switches warrior at streak 5/10/15/20 and drops exactly 1 form on wrong answer', () => {
  let s = INITIAL_HERO_TRANSFORM_STATE;
  const forms = [];
  for (let i = 0; i < 21; i++) {
    s = advanceHeroTransform(s, true, 30);
    forms.push(s.form);
  }
  assert.deepEqual(forms.map((f, i) => [i + 1, f]).filter(([, f], i) => i === 0 || f !== forms[i - 1]),
    [[1, 0], [5, 1], [10, 2], [15, 3], [20, 4]]);
  assert.equal(s.streak, 21);

  // Wrong at Form 4 -> Form 3; next warrior is again 5 correct answers away
  s = advanceHeroTransform(s, false, 30);
  assert.equal(s.form, 3);
  assert.equal(s.streak, 15);
  for (let i = 0; i < 4; i++) s = advanceHeroTransform(s, true, 30);
  assert.equal(s.form, 3);
  s = advanceHeroTransform(s, true, 30);
  assert.equal(s.form, 4);

  for (let i = 0; i < 6; i++) s = advanceHeroTransform(s, false, 30);
  assert.equal(s.form, 0);
  assert.equal(s.streak, 0);

  assert.deepEqual(advanceHeroTransform(INITIAL_HERO_TRANSFORM_STATE, true, 0), INITIAL_HERO_TRANSFORM_STATE);
});

test('WARRIOR_ROSTER has 10 distinct warriors and rollMatchWarriors picks 5 unique, legendary last', () => {
  assert.equal(WARRIOR_ROSTER.length, 10);
  assert.equal(new Set(WARRIOR_ROSTER.map((w) => w.id)).size, 10);

  for (const r of [0, 0.37, 0.99]) {
    const rolled = rollMatchWarriors(() => r);
    assert.equal(rolled.length, 5);
    assert.equal(new Set(rolled).size, 5);
    assert.ok(['thunder_ronin', 'void_reaper', 'aurora_valkyrie'].includes(rolled[4]));
  }
});

test('computeHeroForm uses 5/10/15/20 thresholds and guards invalid input', () => {
  for (const total of [0, -5, Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.equal(computeHeroForm(5, total), 0);
  }
  assert.equal(computeHeroForm(-1, 9), 0);
  assert.equal(computeHeroForm(Number.NaN, 9), 0);
  assert.deepEqual(
    [0, 4, 5, 9, 10, 14, 15, 19, 20, 99].map((st) => computeHeroForm(st, 9)),
    [0, 0, 1, 1, 2, 2, 3, 3, 4, 4]
  );
});

test('selectHeroSkill never repeats the last 2 skills; 5 motion archetypes; 10 distinct Ulti', () => {
  for (const form of [0, 1, 2, 3, 4]) {
    const recent = [];
    for (let i = 0; i < 12; i++) {
      const skill = selectHeroSkill(form, i, { recent });
      assert.ok(!recent.slice(-2).includes(skill), `form ${form} repeated ${skill}`);
      recent.push(skill);
    }
  }
  assert.equal(new Set(Object.values(HERO_SKILL_MOTION)).size, 5);
  assert.equal(new Set(Object.values(WARRIOR_ULTI)).size, 10);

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
  assert.ok(getUnlockedHeroSkills(4).length >= 5);
  assert.equal(buildHeroSkillSpec({ form: 4, skillId: 'gigaBuster', streak: 20, warriorId: 'void_reaper' }).ultiId, 'voidSingularity');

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

test('computeCombatSnapshot: jump/slam leave the ground, buster stays put, defenders get launched', () => {
  const jump = computeCombatSnapshot({ progress: 0.24, attacker: 'hero', isStageClear: false, heroMotion: 'slash' });
  assert.ok(jump.heroYOffset < -0.25, 'jump slash peaks high');
  const slam = computeCombatSnapshot({ progress: 0.27, attacker: 'hero', isStageClear: false, heroMotion: 'smash' });
  assert.ok(slam.heroYOffset < -0.35);
  const buster = computeCombatSnapshot({ progress: 0.4, attacker: 'hero', isStageClear: false, heroMotion: 'barrage' });
  assert.ok(Math.abs(buster.heroX - 0.22) < 0.02 && buster.heroYOffset === 0);
  assert.equal(computeCombatSnapshot({ progress: 0.1, attacker: 'hero', isStageClear: false, heroMotion: 'barrage' }).heroPose, 'windup');

  const dodge = computeCombatSnapshot({ progress: 0.12, attacker: 'hero', isStageClear: false, heroMotion: 'slash', counter: true });
  assert.ok(dodge.heroX < 0.22 && dodge.heroYOffset < -0.2, 'counter dodges back and up');
  assert.equal(dodge.bossPose, 'attack');

  const launched = computeCombatSnapshot({ progress: 0.62, attacker: 'hero', isStageClear: false, heroMotion: 'smash' });
  assert.ok(launched.bossX > 0.78 && launched.bossYOffset < 0, 'boss knocked back and up');

  const heroHit = computeCombatSnapshot({ progress: 0.62, attacker: 'boss', isStageClear: false });
  assert.ok(heroHit.heroX < 0.22 && heroHit.heroYOffset < 0, 'hero launched backwards');
  assert.equal(heroHit.heroPose, 'hit');

  for (let i = 1; i < 100; i++) {
    for (const attacker of ['hero', 'boss']) {
      const s = computeCombatSnapshot({ progress: i / 100, attacker, isStageClear: i % 2 === 0, heroMotion: 'smash', counter: i % 3 === 0 });
      for (const v of [s.heroX, s.bossX, s.heroYOffset, s.bossYOffset, s.shakePx]) assert.ok(Number.isFinite(v));
      assert.ok(s.heroX > 0.1 && s.bossX < 0.9, 'actors stay inside the arena');
    }
  }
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
