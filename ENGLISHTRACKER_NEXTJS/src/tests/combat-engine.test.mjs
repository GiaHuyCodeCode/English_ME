import assert from 'node:assert/strict';
import test from 'node:test';
import {
  STAGE_CLEAR_PAUSE_MS,
  OVERCLOCK_WINDOW_MS,
  MELEE_DURATION_NORMAL_MS,
  MELEE_DURATION_KEYBOARD_MS,
  MELEE_DURATION_ULTIMATE_MS,
  computeHeroForm,
  getUnlockedHeroSkills,
  selectHeroSkill,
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
  assert.equal(MELEE_DURATION_ULTIMATE_MS, 900);
});

test('computeHeroForm handles N=0,1,2,3,9,10,11,NaN and negative/zero streaks', () => {
  // Invalid or < 3 totalWords always stays form 0
  for (const total of [0, 1, 2, -5, Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.equal(computeHeroForm(0, total), 0);
    assert.equal(computeHeroForm(5, total), 0);
  }

  // Negative / zero / NaN streak always stays form 0
  assert.equal(computeHeroForm(-1, 9), 0);
  assert.equal(computeHeroForm(0, 9), 0);
  assert.equal(computeHeroForm(Number.NaN, 9), 0);

  // N = 3 -> step = 1: streaks 0->0, 1->1, 2->2, 3->3, 4->3
  assert.deepEqual([0, 1, 2, 3, 4].map((s) => computeHeroForm(s, 3)), [0, 1, 2, 3, 3]);

  // N = 9 -> step = 3: 0..2->0, 3..5->1, 6..8->2, 9->3
  assert.deepEqual(
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((s) => computeHeroForm(s, 9)),
    [0, 0, 0, 1, 1, 1, 2, 2, 2, 3],
  );

  // N = 10 -> step = floor(10/3) = 3: 3->1, 6->2, 9->3, 10->3
  assert.deepEqual(
    [0, 2, 3, 5, 6, 8, 9, 10].map((s) => computeHeroForm(s, 10)),
    [0, 0, 1, 1, 2, 2, 3, 3],
  );

  // N = 11 -> step = floor(11/3) = 3: 3->1, 6->2, 9->3, 11->3
  assert.deepEqual(
    [0, 2, 3, 5, 6, 8, 9, 11].map((s) => computeHeroForm(s, 11)),
    [0, 0, 1, 1, 2, 2, 3, 3],
  );
});

test('getUnlockedHeroSkills returns exact pools per hero form', () => {
  assert.deepEqual(getUnlockedHeroSkills(0), ['slash', 'palmStrike']);
  assert.deepEqual(getUnlockedHeroSkills(1), ['cyberThrust', 'gearGatling', 'slash']);
  assert.deepEqual(getUnlockedHeroSkills(2), ['dragonTail', 'dragonImpact', 'cyberThrust']);
  assert.deepEqual(getUnlockedHeroSkills(3), ['cosmicNova', 'xCrossFinish', 'dragonImpact']);
});

test('selectHeroSkill rotates per attackIndex independently of bossIndex and handles stage clear & overclock', () => {
  // Rotates cleanly for each form, including negative and float attackIndex
  assert.deepEqual(
    [0, 1, 2, 3].map((i) => selectHeroSkill(0, i)),
    ['slash', 'palmStrike', 'slash', 'palmStrike'],
  );
  assert.equal(selectHeroSkill(1, -1), 'gearGatling');
  assert.equal(selectHeroSkill(1, 2.9), 'slash');
  assert.equal(selectHeroSkill(2, 0), 'dragonTail');
  assert.equal(selectHeroSkill(3, 1), 'xCrossFinish');

  // Stage clear finishers per form
  assert.equal(selectHeroSkill(0, 1, { isStageClear: true }), 'xCrossFinish');
  assert.equal(selectHeroSkill(1, 0, { isStageClear: true }), 'gearGatling');
  assert.equal(selectHeroSkill(2, 0, { isStageClear: true }), 'dragonImpact');
  assert.equal(selectHeroSkill(3, 0, { isStageClear: true }), 'xCrossFinish');

  // Final boss stage clear always returns xCrossFinish
  assert.equal(selectHeroSkill(1, 0, { isStageClear: true, isFinalBoss: true }), 'xCrossFinish');
  assert.equal(selectHeroSkill(2, 1, { isStageClear: true, isFinalBoss: true }), 'xCrossFinish');

  // Overclock prioritizes signature pool[0] on even attackIndex for form >= 1, not form 0
  assert.equal(selectHeroSkill(0, 1, { isOverclock: true }), 'palmStrike');
  assert.equal(selectHeroSkill(1, 2, { isOverclock: true }), 'cyberThrust');
  assert.equal(selectHeroSkill(1, 1, { isOverclock: true }), 'gearGatling');
  assert.equal(selectHeroSkill(2, 2, { isOverclock: true }), 'dragonTail');
  assert.equal(selectHeroSkill(3, 2, { isOverclock: true }), 'cosmicNova');
});

test('selectBossSkill and isRangedBossSkill cover all 4 bosses', () => {
  assert.deepEqual([0, 1, 2].map((i) => selectBossSkill(0, i)), ['vineWhip', 'mossSmash', 'vineWhip']);
  assert.deepEqual([0, 1, 2].map((i) => selectBossSkill(1, i)), ['thunderDash', 'voltLance', 'empShock']);
  assert.deepEqual([0, 1, 2].map((i) => selectBossSkill(2, i)), ['frostBash', 'iceSpike', 'gorgonGlare']);
  assert.deepEqual([0, 1, 2].map((i) => selectBossSkill(3, i)), ['ruinCleave', 'abyssalGaze', 'voidMeteor']);

  // Negative/float/out-of-bounds guards
  assert.equal(selectBossSkill(-1, -1), 'mossSmash');
  assert.equal(selectBossSkill(99, 1.8), 'abyssalGaze');

  // Ranged skills
  assert.equal(isRangedBossSkill('gorgonGlare'), true);
  assert.equal(isRangedBossSkill('voltLance'), true);
  assert.equal(isRangedBossSkill('abyssalGaze'), true);
  assert.equal(isRangedBossSkill('vineWhip'), false);
  assert.equal(isRangedBossSkill('thunderDash'), false);
  assert.equal(isRangedBossSkill('frostBash'), false);
  assert.equal(isRangedBossSkill('ruinCleave'), false);
  assert.equal(isRangedBossSkill('voidMeteor'), false);
});

test('computeCombatSnapshot 3-beat timeline for hero melee, keyboardOpen, stageClear, and boss ranged', () => {
  // 0, 0.2, 0.4, 0.55, 0.8, 1.0 hero attack
  const s0 = computeCombatSnapshot({ progress: 0, attacker: 'hero', isStageClear: false });
  assert.equal(s0.beat, 'idle');
  assert.equal(s0.heroX, 0.22);
  assert.equal(s0.bossX, 0.78);
  assert.equal(s0.heroPose, 'idle');
  assert.equal(s0.bossPose, 'idle');
  assert.equal(s0.shakePx, 0);

  const sApproach = computeCombatSnapshot({ progress: 0.2, attacker: 'hero', isStageClear: false });
  assert.equal(sApproach.beat, 'approach');
  assert.ok(sApproach.heroX > 0.22 && sApproach.heroX < 0.6);
  assert.equal(sApproach.heroPose, 'dash');
  assert.equal(sApproach.shakePx, 0);

  const sStrike = computeCombatSnapshot({ progress: 0.4, attacker: 'hero', isStageClear: false });
  assert.equal(sStrike.beat, 'strike');
  assert.equal(sStrike.heroX, 0.6);
  assert.equal(sStrike.heroPose, 'attack');
  assert.equal(sStrike.shakePx, 0);

  const sHitstop = computeCombatSnapshot({ progress: 0.55, attacker: 'hero', isStageClear: true });
  assert.equal(sHitstop.beat, 'hitstop');
  assert.equal(sHitstop.heroX, 0.6);
  assert.notEqual(sHitstop.shakePx, 0);
  assert.equal(sHitstop.bossPose, 'defeated');

  const sRetreat = computeCombatSnapshot({ progress: 0.8, attacker: 'hero', isStageClear: false });
  assert.equal(sRetreat.beat, 'retreat');
  assert.ok(sRetreat.heroX > 0.22 && sRetreat.heroX < 0.6);
  assert.equal(sRetreat.shakePx, 0);

  const sEnd = computeCombatSnapshot({ progress: 1.0, attacker: 'hero', isStageClear: true });
  assert.equal(sEnd.beat, 'idle');
  assert.equal(sEnd.heroX, 0.22);
  assert.equal(sEnd.bossX, 0.78);
  assert.equal(sEnd.shakePx, 0);
  assert.equal(sEnd.bossPose, 'defeated');

  // keyboardOpen base positions + NaN/clamp progress
  const sKb = computeCombatSnapshot({ progress: Number.NaN, attacker: 'hero', isStageClear: false, keyboardOpen: true });
  assert.equal(sKb.beat, 'idle');
  assert.equal(sKb.heroX, 0.2);
  assert.equal(sKb.bossX, 0.8);

  const sOver = computeCombatSnapshot({ progress: 1.5, attacker: 'hero', isStageClear: false, keyboardOpen: true });
  assert.equal(sOver.beat, 'idle');
  assert.equal(sOver.heroX, 0.2);
  assert.equal(sOver.bossX, 0.8);

  // Boss ranged attack: windup at approach, 0.70 at strike, hero stunned at hitstop
  const bApproach = computeCombatSnapshot({
    progress: 0.2,
    attacker: 'boss',
    isStageClear: false,
    isRangedBossSkill: true,
  });
  assert.equal(bApproach.beat, 'approach');
  assert.equal(bApproach.bossPose, 'windup');
  assert.ok(bApproach.bossX < 0.78 && bApproach.bossX > 0.7);

  const bStrike = computeCombatSnapshot({
    progress: 0.4,
    attacker: 'boss',
    isStageClear: false,
    isRangedBossSkill: true,
  });
  assert.equal(bStrike.beat, 'strike');
  assert.equal(bStrike.bossX, 0.7);
  assert.equal(bStrike.bossPose, 'attack');

  const bHitstop = computeCombatSnapshot({
    progress: 0.55,
    attacker: 'boss',
    isStageClear: false,
    isRangedBossSkill: true,
  });
  assert.equal(bHitstop.beat, 'hitstop');
  assert.equal(bHitstop.heroPose, 'stunned');
  assert.notEqual(bHitstop.shakePx, 0);

  // Boss melee attack: dash at approach, 0.40 at strike, hero hit at hitstop
  const bmStrike = computeCombatSnapshot({
    progress: 0.4,
    attacker: 'boss',
    isStageClear: false,
    isRangedBossSkill: false,
  });
  assert.equal(bmStrike.bossX, 0.4);
  const bmHitstop = computeCombatSnapshot({
    progress: 0.55,
    attacker: 'boss',
    isStageClear: false,
    isRangedBossSkill: false,
  });
  assert.equal(bmHitstop.heroPose, 'hit');
});

test('computeCombatSnapshot respects reducedMotion: true with zero displacement and zero shake', () => {
  for (const progress of [0, 0.2, 0.4, 0.55, 0.8, 1.0]) {
    const snap = computeCombatSnapshot({
      progress,
      attacker: 'hero',
      isStageClear: false,
      reducedMotion: true,
    });
    assert.equal(snap.heroX, 0.22);
    assert.equal(snap.bossX, 0.78);
    assert.equal(snap.heroYOffset, 0);
    assert.equal(snap.bossYOffset, 0);
    assert.equal(snap.shakePx, 0);
    if (progress === 0 || progress === 1) {
      assert.equal(snap.beat, 'idle');
    } else if (progress >= 0.28 && progress < 0.66) {
      assert.equal(snap.beat, 'strike');
    }
  }
});

test('isBossClearedAtStep checks stage end across bosses 1..4 and rejects missed/pending/empty seals', () => {
  const sizes = [2, 2, 2, 4]; // Boss 1: 0..1, Boss 2: 2..3, Boss 3: 4..5, Boss 4: 6..9

  // Not at end of Boss 1
  assert.equal(isBossClearedAtStep(0, sizes, ['broken', 'pending']), false);
  // End of Boss 1 with all broken
  assert.equal(isBossClearedAtStep(1, sizes, ['broken', 'broken']), true);
  // End of Boss 2 with broken + restored
  assert.equal(isBossClearedAtStep(3, sizes, ['broken', 'restored']), true);
  // End of Boss 2 with missed seal -> NOT cleared
  assert.equal(isBossClearedAtStep(3, sizes, ['broken', 'missed']), false);
  // End of Boss 3 with pending seal -> NOT cleared
  assert.equal(isBossClearedAtStep(5, sizes, ['broken', 'pending']), false);
  // End of Boss 4 all restored/broken -> cleared
  assert.equal(isBossClearedAtStep(9, sizes, ['broken', 'restored', 'broken', 'broken']), true);
  // Out-of-bounds or empty seals -> false
  assert.equal(isBossClearedAtStep(10, sizes, ['broken', 'broken']), false);
  assert.equal(isBossClearedAtStep(-1, sizes, ['broken', 'broken']), false);
  assert.equal(isBossClearedAtStep(1, sizes, []), false);
  assert.equal(isBossClearedAtStep(0, [], ['broken']), false);
});

test('BattleClock handles pause idempotency, resume when not paused, and effective elapsed calculation', () => {
  const clock0 = createBattleClock(1000);
  assert.equal(getEffectiveElapsedMs(clock0, 1500), 500);

  // Resume when not paused is a no-op
  const resumedUnpaused = resumeBattleClock(clock0, 1600);
  assert.equal(getEffectiveElapsedMs(resumedUnpaused, 1800), 800);

  // Pause at 2000 -> effective elapsed freezes at 1000
  const paused1 = pauseBattleClock(clock0, 2000);
  assert.equal(getEffectiveElapsedMs(paused1, 2500), 1000);

  // Pause again (idempotent) at 2400 -> must NOT shift pausedAtMs or double-count
  const paused2 = pauseBattleClock(paused1, 2400);
  assert.equal(getEffectiveElapsedMs(paused2, 2900), 1000);

  // Resume at 2900 (900ms pause) -> effective elapsed continues from 1000
  const resumed = resumeBattleClock(paused2, 2900);
  assert.equal(getEffectiveElapsedMs(resumed, 2900), 1000);
  assert.equal(getEffectiveElapsedMs(resumed, 3400), 1500);

  // Second pause/resume cycle
  const pausedAgain = pauseBattleClock(resumed, 3500);
  const resumedAgain = resumeBattleClock(pausedAgain, 4000);
  assert.equal(getEffectiveElapsedMs(resumedAgain, 4200), 1800);
});
