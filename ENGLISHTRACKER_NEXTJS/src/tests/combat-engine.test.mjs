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
  buildComboScript,
  buildComboTimeline,
  rerollWarriorForForm,
  meleeDurationMs,
} from '../components/exercises/vocabulary-blocks/combat-engine.ts';

test('exports expected combat timing constants', () => {
  assert.equal(STAGE_CLEAR_PAUSE_MS, 900);
  assert.equal(OVERCLOCK_WINDOW_MS, 3500);
  assert.equal(MELEE_DURATION_NORMAL_MS, 1500);
  assert.equal(MELEE_DURATION_KEYBOARD_MS, 1100);
  assert.equal(MELEE_DURATION_ULTIMATE_MS, 2600);
  assert.ok(meleeDurationMs({ isUlti: false, keyboardOpen: false, beats: 7 }) > MELEE_DURATION_NORMAL_MS);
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

test('buildComboScript: 3 beats at base form up to 7 legendary, finisher last, uppercut lands with a dive', () => {
  const warriors = ['steel_vanguard', 'azure_blade', 'flame_brawler', 'void_reaper', 'aurora_valkyrie'];
  for (const form of [0, 1, 2, 3, 4]) {
    for (let seed = 1; seed < 40; seed++) {
      const c = buildComboScript({ form, skillId: 'slash', warriorId: warriors[form], seed });
      assert.equal(c.beats.length, form + 3);
      assert.equal(c.beats.at(-1).move, 'finisher');
      assert.equal(c.totalHits, c.beats.reduce((s, b) => s + b.hits, 0));
      c.beats.forEach((b, i) => {
        if (i > 0 && b.move !== 'finisher' && c.beats[i - 1].move !== 'finisher') assert.notEqual(b.move, c.beats[i - 1].move);
        if (b.air) assert.ok(c.beats.slice(0, i).some((p) => p.move === 'uppercut'), 'air only after an uppercut');
      });
    }
  }
  const clear = buildComboScript({ form: 2, skillId: 'slash', warriorId: 'flame_brawler', isStageClear: true, seed: 3 });
  assert.equal(clear.beats.length, 6);
  const base = buildHeroSkillSpec({ form: 0, skillId: 'slash', streak: 1, warriorId: 'azure_blade' });
  const legend = buildHeroSkillSpec({ form: 4, skillId: 'meteorStorm', streak: 20, warriorId: 'void_reaper' });
  assert.ok(legend.hitCount >= base.hitCount + 3, 'legendary combo lands clearly more hits');
  assert.equal(legend.hitCount, legend.combo.totalHits);
});

test('buildComboTimeline: hits are ordered inside the strike window', () => {
  const c = buildComboScript({ form: 4, skillId: 'slash', warriorId: 'aurora_valkyrie', seed: 7 });
  const tl = buildComboTimeline(c);
  assert.equal(tl.hitAt.length, c.totalHits);
  for (let i = 1; i < tl.hitAt.length; i++) assert.ok(tl.hitAt[i] > tl.hitAt[i - 1]);
  assert.ok(tl.hitAt[0] > tl.approachEnd && tl.hitAt.at(-1) < tl.strikeEnd);
});

test('computeCombatSnapshot: hero dashes into melee range, lands every hit, boss is juggled, hero flips home', () => {
  const s0 = computeCombatSnapshot({ progress: 0, attacker: 'hero', isStageClear: false });
  assert.equal(s0.beat, 'idle');
  assert.equal(s0.heroX, 0.22);
  assert.equal(s0.bossX, 0.78);

  const combo = buildComboScript({ form: 3, skillId: 'titanSmash', warriorId: 'crimson_moon', seed: 11 });
  const tl = buildComboTimeline(combo);
  let maxHits = 0;
  let juggled = false;
  let minGap = 1;
  for (let i = 1; i < 400; i++) {
    const p = i / 400;
    const s = computeCombatSnapshot({ progress: p, attacker: 'hero', isStageClear: false, heroMotion: 'smash', combo, contactGap: 0.1 });
    for (const v of [s.heroX, s.bossX, s.heroYOffset, s.bossYOffset, s.shakePx, s.heroMoveT]) assert.ok(Number.isFinite(v));
    assert.ok(s.heroX > 0.1 && s.bossX < 0.9, 'actors stay inside the arena');
    maxHits = Math.max(maxHits, s.hitIndex);
    if (s.bossYOffset < -0.15) juggled = true;
    if (p > tl.approachEnd && p < tl.strikeEnd) {
      assert.ok(s.heroMove, 'a move plays during the strike window');
      minGap = Math.min(minGap, s.bossX - s.heroX);
    }
  }
  assert.equal(maxHits, combo.totalHits);
  assert.ok(minGap < 0.16, 'hero fights at close range');
  if (combo.beats.some((b) => b.move === 'uppercut')) assert.ok(juggled, 'uppercut launches the boss');

  const hitStop = computeCombatSnapshot({ progress: tl.hitAt[0] + 0.002, attacker: 'hero', isStageClear: false, combo });
  assert.equal(hitStop.beat, 'hitstop');
  assert.notEqual(hitStop.shakePx, 0);
  assert.equal(hitStop.bossPose, 'hit');

  const flip = computeCombatSnapshot({ progress: 0.9, attacker: 'hero', isStageClear: true, combo });
  assert.ok(flip.heroFlip > 0);
  assert.equal(flip.bossPose, 'defeated');

  const dodge = computeCombatSnapshot({ progress: 0.05, attacker: 'hero', isStageClear: false, heroMotion: 'slash', counter: true });
  assert.ok(dodge.heroX < 0.22 && dodge.heroYOffset < -0.15, 'counter dodges back and up');
  assert.equal(dodge.bossPose, 'attack');

  const bApproach = computeCombatSnapshot({ progress: 0.2, attacker: 'boss', isStageClear: false, isRangedBossSkill: true });
  assert.equal(bApproach.bossPose, 'windup');
  const heroHit = computeCombatSnapshot({ progress: 0.62, attacker: 'boss', isStageClear: false });
  assert.ok(heroHit.heroX < 0.22 && heroHit.heroYOffset < 0, 'hero launched backwards');
  assert.equal(heroHit.heroPose, 'hit');

  const snapReduced = computeCombatSnapshot({ progress: 0.55, attacker: 'hero', isStageClear: false, reducedMotion: true });
  assert.equal(snapReduced.shakePx, 0);
});

test('rerollWarriorForForm: new warrior each milestone, legendary only at form 4', () => {
  const legend = ['thunder_ronin', 'void_reaper', 'aurora_valkyrie'];
  for (let trial = 0; trial < 50; trial++) {
    let m = rollMatchWarriors();
    for (let f = 1; f <= 4; f++) {
      const before = m;
      m = rerollWarriorForForm(m, f);
      assert.notEqual(m[f], m[f - 1], 'warrior visibly changes');
      if (f < 4) {
        assert.ok(!legend.includes(m[f]));
        assert.notEqual(m[f], before[f], 'reaching a form again brings a different warrior');
      } else {
        assert.ok(legend.includes(m[f]));
      }
    }
    assert.ok(!legend.includes(m[0]), 'base form is never legendary');
  }
  const seq = [0.1, 0.9];
  let k = 0;
  const a = rerollWarriorForForm(rollMatchWarriors(() => 0.5), 1, () => seq[k++ % 2]);
  assert.equal(a.length, 5);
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
