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
  isWarriorMilestone,
  rollMatchWarriors,
  getUnlockedHeroSkills,
  HERO_SKILL_MOTION,
  WARRIOR_ULTI,
  selectHeroSkill,
  buildHeroSkillSpec,
  selectBossSkill,
  isRangedBossSkill,
  bossUltimateFor,
  bossOfSkill,
  BOSS_ULTIMATE_HITS,
  BOSS_ULTIMATE_MS,
  computeCombatSnapshot,
  isBossClearedAtStep,
  createBattleClock,
  pauseBattleClock,
  resumeBattleClock,
  getEffectiveElapsedMs,
  buildComboScript,
  buildPromotionUltiSpec,
  heroExchangeDurationMs,
  heroSequenceDurationMs,
  buildComboTimeline,
  rerollWarriorForForm,
  meleeDurationMs,
  LAUNCH_MOVES,
  LANDING_MOVES,
  LEGENDARY_WARRIORS,
  EXCLUSIVE_MOVES,
  WARRIOR_KITS, getWarriorKit,
  WARRIOR_WEAPON,
  getWarriorTechnique,
} from '../components/exercises/vocabulary-blocks/combat-engine.ts';
import { heroTempo, schoolOf } from '../components/exercises/vocabulary-blocks/hero-identity/index.ts';

test('exports expected combat timing constants', () => {
  assert.equal(STAGE_CLEAR_PAUSE_MS, 900);
  assert.equal(OVERCLOCK_WINDOW_MS, 3500);
  assert.equal(MELEE_DURATION_NORMAL_MS, 1500);
  assert.equal(MELEE_DURATION_KEYBOARD_MS, 1100);
  assert.equal(MELEE_DURATION_ULTIMATE_MS, 3550);
  assert.ok(meleeDurationMs({ isUlti: false, keyboardOpen: false, beats: 7 }) > MELEE_DURATION_NORMAL_MS);
});

test('next word waits for the ultimate, boss exit and warrior reveal', () => {
  const combo = buildPromotionUltiSpec({ fromForm: 0, fromWarriorId: WARRIOR_ROSTER[0].id, streak: 5, isFinalBoss: false }).combo;
  const attack = heroExchangeDurationMs({ combo, keyboardOpen: false, isUlti: true });
  assert.equal(heroSequenceDurationMs({ combo, keyboardOpen: false, isUlti: true, isStageClear: true, isPromoting: true }),
    attack + STAGE_CLEAR_PAUSE_MS + 1100 + 200);
});

test('advanceHeroTransform marks every fifth answer and drops exactly 1 form on wrong answer', () => {
  let s = INITIAL_HERO_TRANSFORM_STATE;
  const forms = [];
  for (let i = 0; i < 36; i++) {
    s = advanceHeroTransform(s, true, 30);
    forms.push(s.form);
    if (isWarriorMilestone(s.streak)) assert.equal(s.hitsInForm, 0);
  }
  assert.deepEqual(forms.map((f, i) => [i + 1, f]).filter(([, f], i) => i === 0 || f !== forms[i - 1]),
    [[1, 0], [5, 1], [10, 2], [15, 3], [20, 4]]);
  assert.equal(s.streak, 36);
  assert.equal(s.form, 4);
  assert.deepEqual([5, 10, 15, 20, 25, 30, 35].map(isWarriorMilestone), Array(7).fill(true));
  assert.equal(isWarriorMilestone(21), false);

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

test('WARRIOR_ROSTER has 100 distinct warriors and rollMatchWarriors picks 5 unique, legendary last', () => {
  assert.equal(WARRIOR_ROSTER.length, 150);
  assert.equal(new Set(WARRIOR_ROSTER.map((w) => w.id)).size, 150);
  assert.equal(new Set(WARRIOR_ROSTER.map((w) => w.name)).size, 150, 'every warrior has its own name');
  assert.equal(new Set(WARRIOR_ROSTER.map((w) => w.title)).size, 150, 'every warrior has its own title');

  for (const r of [0, 0.37, 0.99]) {
    const rolled = rollMatchWarriors(() => r);
    assert.equal(rolled.length, 5);
    assert.equal(new Set(rolled).size, 5);
    assert.ok(LEGENDARY_WARRIORS.includes(rolled[4]));
  }
});

test('opening and legendary picks visit every warrior in their pool before repeating', () => {
  const regularCount = WARRIOR_ROSTER.length - LEGENDARY_WARRIORS.length;
  const recent = [];
  const recentLegendary = [];
  const opening = [];
  const legendary = [];
  for (let i = 0; i < regularCount; i++) {
    const lineup = rollMatchWarriors(() => 0.37, recent, recentLegendary);
    opening.push(lineup[0]);
    legendary.push(lineup[4]);
    recent.unshift(lineup[0]);
    recent.splice(regularCount - 1);
    recentLegendary.unshift(lineup[4]);
    recentLegendary.splice(LEGENDARY_WARRIORS.length - 1);
  }
  assert.equal(new Set(opening).size, regularCount);
  for (let i = 0; i + LEGENDARY_WARRIORS.length <= legendary.length; i += LEGENDARY_WARRIORS.length) {
    assert.equal(new Set(legendary.slice(i, i + LEGENDARY_WARRIORS.length)).size, LEGENDARY_WARRIORS.length);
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

test('selectHeroSkill never repeats the last 2 skills; 5 motion archetypes; one distinct Ulti per warrior', () => {
  for (const form of [0, 1, 2, 3, 4]) {
    const recent = [];
    for (let i = 0; i < 12; i++) {
      const skill = selectHeroSkill(form, i, { recent });
      assert.ok(!recent.slice(-2).includes(skill), `form ${form} repeated ${skill}`);
      recent.push(skill);
    }
  }
  assert.equal(new Set(Object.values(HERO_SKILL_MOTION)).size, 5);
  assert.equal(new Set(Object.values(WARRIOR_ULTI)).size, WARRIOR_ROSTER.length);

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
  assert.equal(buildHeroSkillSpec({ form: 4, skillId: 'gigaBuster', streak: 20, warriorId: 'void_reaper', isStageClear: true }).ultiId, 'voidSingularity');

  const s0 = buildHeroSkillSpec({ form: 0, skillId: 'slash', streak: 1, warriorId: 'azure_blade' });
  const s3 = buildHeroSkillSpec({ form: 3, skillId: 'crescentWave', streak: 8, warriorId: 'crimson_moon', isStageClear: true });
  assert.ok(s3.hitCount > s0.hitCount);
  assert.equal(s0.isUlti, false);
  assert.equal(s3.isUlti, true);
  assert.equal(buildHeroSkillSpec({ form: 4, skillId: 'slash', streak: 22, warriorId: 'azure_blade' }).isUlti, false, 'legendary form does not ulti every hit');
  assert.equal(s0.colors.length, 3);

  assert.equal(selectHeroSkill(1, 0, { isStageClear: true }), 'starFlurry');
  assert.equal(selectHeroSkill(3, 0, { isStageClear: true, isFinalBoss: true }), 'crescentWave');
});

test('selectBossSkill and isRangedBossSkill cover the 8 boss archetypes', () => {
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
  assert.deepEqual(
    [0, 1, 2].map((i) => selectBossSkill('shadow_monarch', i)),
    ['shadowLegion', 'shadowExchange', 'rulerAuthority']
  );
  assert.deepEqual(
    [0, 1, 2].map((i) => selectBossSkill('curse_king', i)),
    ['curseCleave', 'dismantleGrid', 'flameArrow']
  );
  assert.deepEqual(
    [0, 1, 2].map((i) => selectBossSkill('six_eyed_swordsman', i)),
    ['moonCrescent', 'moonDragonTail', 'crescentFlurry']
  );
  assert.deepEqual(
    [0, 1, 2].map((i) => selectBossSkill('ant_emperor', i)),
    ['antRush', 'clawFrenzy', 'royalRoar']
  );
  assert.deepEqual(
    [0, 1, 2].map((i) => selectBossSkill('storm_dragon', i)),
    ['dragonThunder', 'thunderBagua', 'dragonTwister']
  );

  // Numeric fallback & bounds guard
  assert.equal(selectBossSkill(-1, -1), 'azurePhantomBolt');
  assert.equal(selectBossSkill(99, 2), 'dragonTwister');

  // Ranged skills
  assert.equal(isRangedBossSkill('azurePhantomBolt'), true);
  assert.equal(isRangedBossSkill('necroticNova'), true);
  assert.equal(isRangedBossSkill('infernoManeRoar'), true);
  assert.equal(isRangedBossSkill('crimsonOverdrive'), true);
  assert.equal(isRangedBossSkill('shadowLegion'), true);
  assert.equal(isRangedBossSkill('moonCrescent'), true);
  assert.equal(isRangedBossSkill('dragonThunder'), true);
  assert.equal(isRangedBossSkill('curseCleave'), false);
  assert.equal(isRangedBossSkill('antRush'), false);
  assert.equal(isRangedBossSkill('soulReap'), false);
  assert.equal(isRangedBossSkill('magmaClaw'), false);
  assert.equal(isRangedBossSkill('shieldRam'), false);
  assert.equal(isRangedBossSkill('runeGauntletSmash'), false);
});

test('buildComboScript: 4 beats at base form up to 8 legendary, finisher last, launches land again', () => {
  const warriors = ['steel_vanguard', 'azure_blade', 'flame_brawler', 'void_reaper', 'aurora_valkyrie'];
  for (const form of [0, 1, 2, 3, 4]) {
    for (let seed = 1; seed < 40; seed++) {
      const c = buildComboScript({ form, skillId: 'slash', warriorId: warriors[form], seed });
      assert.equal(c.beats.length, form + 4);
      if (form >= 1) assert.ok(c.beats.some((b) => LAUNCH_MOVES.has(b.move)), 'form 1+ always launches the boss');
      assert.equal(c.beats.at(-1).move, 'finisher');
      assert.equal(c.totalHits, c.beats.reduce((s, b) => s + b.hits, 0));
      c.beats.forEach((b, i) => {
        if (i > 0 && b.move !== 'finisher' && c.beats[i - 1].move !== 'finisher') assert.notEqual(b.move, c.beats[i - 1].move);
        if (b.air) assert.ok(c.beats.slice(0, i).some((p) => LAUNCH_MOVES.has(p.move)), 'air only after a launch');
        if (['aerialRave', 'heelDrop', 'diveSlam'].includes(b.move)) assert.ok(b.air, b.move + ' starts in the air');
      });
    }
  }
  const clear = buildComboScript({ form: 2, skillId: 'slash', warriorId: 'flame_brawler', isStageClear: true, seed: 3 });
  assert.equal(clear.beats.length, 7);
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
  if (combo.beats.some((b) => LAUNCH_MOVES.has(b.move))) assert.ok(juggled, 'launch moves throw the boss');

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
  for (const [progress, hits] of [[0.4, 1], [0.53, 2], [0.66, 3]]) {
    const snap = computeCombatSnapshot({ progress, attacker: 'boss', isStageClear: false });
    assert.equal(snap.hitIndex, hits);
    assert.ok(snap.hitPulse > 0);
    assert.equal(snap.bossPose, 'attack');
  }

  // The boss tenses up (flex) before it moves, and heavy blows knock it off its feet.
  assert.equal(computeCombatSnapshot({ progress: 0.05, attacker: 'boss', isStageClear: false }).bossPose, 'flex');
  const knocked = computeCombatSnapshot({ progress: 0.97, attacker: 'hero', isStageClear: false, combo, knockdown: true });
  assert.equal(knocked.bossPose, 'fall');

  const snapReduced = computeCombatSnapshot({ progress: 0.55, attacker: 'hero', isStageClear: false, reducedMotion: true });
  assert.equal(snapReduced.shakePx, 0);
});

test('rerollWarriorForForm: new warrior each milestone, legendary only at form 4', () => {
  const legend = LEGENDARY_WARRIORS;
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
  let legendaryLineup = rollMatchWarriors(() => 0.5);
  for (const streak of [20, 25, 30, 35]) {
    assert.equal(isWarriorMilestone(streak), true);
    const previous = legendaryLineup[4];
    legendaryLineup = rerollWarriorForForm(legendaryLineup, 4, () => 0.5);
    assert.notEqual(legendaryLineup[4], previous);
    assert.ok(legend.includes(legendaryLineup[4]));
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

test('every warrior fights only with its own kit, uses all of it, and animates safely', () => {
  for (const { id: warriorId } of WARRIOR_ROSTER) {
    // A star may rewrite part of the kit, so each form answers for its own six.
    const kitAt = [0, 1, 2, 3, 4].map((form) => new Set(getWarriorKit(warriorId, form).techniques.map((t) => t.move)));
    const usedAt = kitAt.map(() => new Set());
    for (let seed = 1; seed < 160; seed++) {
      const form = seed % 5;
      const kitMoves = kitAt[form], used = usedAt[form];
      const combo = buildComboScript({ form, skillId: 'slash', warriorId, seed });
      combo.beats.forEach((b) => {
        if (b.move === 'finisher') return;
        assert.ok(kitMoves.has(b.move), `${warriorId} used ${b.move} outside its kit`);
        used.add(b.move);
      });
      if (seed % 16 !== 0) continue;
      for (let i = 1; i < 200; i++) {
        const s = computeCombatSnapshot({ progress: i / 200, attacker: 'hero', isStageClear: false, heroMotion: 'slash', combo, contactGap: 0.1 });
        for (const v of [s.heroX, s.bossX, s.heroYOffset, s.bossYOffset, s.heroMoveT]) assert.ok(Number.isFinite(v));
        assert.ok(s.heroX >= 0.12 && s.bossX <= 0.885);
        assert.ok(s.heroYOffset <= 0 && s.bossYOffset <= 0);
      }
    }
    const rewritten = [2, 3, 4].some((form) => getWarriorKit(warriorId, form) !== getWarriorKit(warriorId));
    const owned = new Set(kitAt.flatMap((s) => [...s])), used = new Set(usedAt.flatMap((s) => [...s]));
    assert.deepEqual([...used].sort(), [...owned].sort(), warriorId + ' gets to use every technique it owns');
    if (rewritten) for (const form of [2, 3, 4]) assert.deepEqual([...usedAt[form]].sort(), [...kitAt[form]].sort(), `${warriorId} ★${form} uses its whole kit`);
  }

  // Phantom dash really passes through the boss.
  let through = false;
  for (let seed = 1; seed < 200 && !through; seed++) {
    const combo = buildComboScript({ form: 1, skillId: 'slash', warriorId: 'lunar_samurai', seed });
    if (!combo.beats.some((b) => b.move === 'phantomDash')) continue;
    for (let i = 1; i < 400; i++) {
      const s = computeCombatSnapshot({ progress: i / 400, attacker: 'hero', isStageClear: false, combo, contactGap: 0.1 });
      if (s.heroMove === 'phantomDash' && s.heroX > s.bossX) { through = true; break; }
    }
  }
  assert.ok(through, 'iaido dash ends behind the boss');
});

test('buildPromotionUltiSpec: the outgoing warrior fires its own ultimate, longer than a normal attack', () => {
  const normal = buildHeroSkillSpec({ form: 1, skillId: 'cyberThrust', streak: 9, warriorId: 'azure_blade' });
  const ult = buildPromotionUltiSpec({ fromForm: 1, fromWarriorId: 'azure_blade', streak: 10 });
  assert.equal(ult.promotion, true);
  assert.equal(ult.isUlti, true);
  assert.equal(ult.warriorId, 'azure_blade');
  assert.equal(ult.paletteTier, 1);
  assert.equal(ult.ultiId, 'tideBreaker');
  assert.equal(ult.combo.beats.length, normal.combo.beats.length + 1, 'one extra beat');
  assert.equal(ult.combo.beats.at(-1).move, 'finisher');
  const tUlt = heroExchangeDurationMs({ combo: ult.combo, keyboardOpen: false, isUlti: true });
  const tNormal = heroExchangeDurationMs({ combo: normal.combo, keyboardOpen: false, isUlti: false });
  assert.ok(tUlt > tNormal, 'farewell ultimate plays longer');

  const base = buildPromotionUltiSpec({ fromForm: 0, fromWarriorId: 'steel_vanguard', streak: 5 });
  assert.equal(base.ultiId, 'ironTempest');
  assert.ok(base.combo.beats.some((b) => LAUNCH_MOVES.has(b.move)), 'even the base warrior launches the boss in its ultimate');
});

test('all warriors have distinct named attacks and move sets; exclusive moves stay inside one school', () => {
  const names = new Map();
  const sets = new Map();
  const owners = new Map();
  for (const { id } of WARRIOR_ROSTER) {
    const kit = WARRIOR_KITS[id];
    assert.ok(kit, id + ' has a kit');
    assert.equal(kit.techniques.length, 6);
    const moves = kit.techniques.map((t) => t.move);
    assert.equal(new Set(moves).size, 6, id + ' never lists the same move twice');
    assert.ok(moves.some((m) => LAUNCH_MOVES.has(m)), id + ' can launch');
    assert.ok(moves.some((m) => LANDING_MOVES.has(m)), id + ' can land');
    assert.ok(!moves.includes('finisher'));
    for (const t of kit.techniques) {
      assert.ok(!names.has(t.name), `"${t.name}" is used by both ${names.get(t.name)} and ${id}`);
      names.set(t.name, id);
      assert.equal(getWarriorTechnique(id, t.move), t);
      if (EXCLUSIVE_MOVES.includes(t.move)) {
        // School moves are shared only by heroes of the same school.
        const school = schoolOf(id);
        assert.ok(!owners.has(t.move) || owners.get(t.move) === school, `${t.move} is used by ${owners.get(t.move)} and ${id} (${school})`);
        owners.set(t.move, school);
      }
    }
    const sig = [...moves].sort().join(',');
    assert.ok(!sets.has(sig), `${id} has the same move set as ${sets.get(sig)}`);
    sets.set(sig, id);
  }
  assert.equal(owners.size, EXCLUSIVE_MOVES.length, 'every exclusive move has an owning school');
  assert.equal(Object.keys(WARRIOR_WEAPON).length, WARRIOR_ROSTER.length, 'every warrior has a rendered weapon');
  assert.equal(getWarriorTechnique('azure_blade', 'finisher'), null);
});

test('exclusive moves animate, land every hit and launch launches the boss', () => {
  for (const move of EXCLUSIVE_MOVES) {
    const warriorId = WARRIOR_ROSTER.find((w) => WARRIOR_KITS[w.id].techniques.some((t) => t.move === move)).id;
    const launch = LAUNCH_MOVES.has(move);
    const beats = launch
      ? [{ move, hits: 3, air: false }, { move: 'finisher', hits: 2, air: true }]
      : [{ move, hits: 3, air: false }, { move: 'finisher', hits: 2, air: false }];
    const combo = { beats, totalHits: 5 };
    let maxHits = 0;
    let lifted = false;
    let seen = false;
    for (let i = 1; i < 400; i++) {
      const s = computeCombatSnapshot({ progress: i / 400, attacker: 'hero', isStageClear: false, combo, contactGap: 0.1 });
      for (const v of [s.heroX, s.bossX, s.heroYOffset, s.bossYOffset, s.heroMoveT]) assert.ok(Number.isFinite(v), move);
      assert.ok(s.heroX >= 0.12 && s.bossX <= 0.885, move + ' stays in the arena');
      if (s.heroMove === move) seen = true;
      if (s.heroMove === move && s.bossYOffset < -0.15) lifted = true;
      maxHits = Math.max(maxHits, s.hitIndex);
    }
    assert.ok(seen, move + ' plays');
    assert.equal(maxHits, 5, move + ' lands every hit');
    if (launch) assert.ok(lifted, move + ' throws the boss up');
    assert.ok(warriorId);
  }
});

test('rollMatchWarriors opens with a warrior not seen recently, cycling the regular roster', () => {
  const regulars = WARRIOR_ROSTER.map((w) => w.id).filter((id) => !LEGENDARY_WARRIORS.includes(id));
  const recent = [];
  const seen = new Set();
  for (let i = 0; i < regulars.length; i++) {
    const lineup = rollMatchWarriors(Math.random, recent);
    assert.ok(!recent.includes(lineup[0]), `${lineup[0]} repeated too soon`);
    assert.equal(new Set(lineup).size, 5);
    seen.add(lineup[0]);
    recent.unshift(lineup[0]);
    recent.splice(12);
  }
  assert.ok(seen.size >= 13, `only ${seen.size} different openers in ${regulars.length} matches`);
});

test('dropping back to a lower form brings a fresh warrior, never one already in the lineup', () => {
  for (let trial = 0; trial < 50; trial++) {
    const m = rollMatchWarriors();
    for (const [from, to] of [[1, 0], [2, 1], [4, 3]]) {
      const next = rerollWarriorForForm(m, to, Math.random, m[from]);
      assert.ok(!m.includes(next[to]), `${next[to]} was already in the lineup`);
      assert.ok(!LEGENDARY_WARRIORS.includes(next[to]), 'lower forms stay regular');
      assert.deepEqual(next.filter((_, i) => i !== to), m.filter((_, i) => i !== to), 'other forms keep their warrior');
    }
  }
  assert.equal(LEGENDARY_WARRIORS.length, 50);
});

test('boss ultimate: powers up, lands four blows, then gloats', () => {
  for (const id of ['spectral_lich', 'magma_demon', 'crimson_juggernaut', 'shadow_monarch', 'curse_king', 'six_eyed_swordsman', 'ant_emperor', 'storm_dragon']) {
    assert.ok(bossUltimateFor(id), id + ' has an ultimate');
  }
  assert.equal(new Set(['spectral_lich', 'magma_demon', 'crimson_juggernaut', 'shadow_monarch', 'curse_king', 'six_eyed_swordsman', 'ant_emperor', 'storm_dragon'].map(bossUltimateFor)).size, 8);
  const snap = (progress) => computeCombatSnapshot({ progress, attacker: 'boss', isStageClear: false, bossUltimate: true });
  assert.equal(snap(0.2).bossPose, 'flex');
  assert.ok(snap(0.2).bossYOffset < 0, 'the boss rises while powering up');
  assert.equal(snap(0.2).hitIndex, 0);
  assert.equal(snap(0.85).hitIndex, BOSS_ULTIMATE_HITS.length);
  assert.equal(snap(0.5).bossPose, 'attack');
  assert.equal(snap(0.95).bossPose, 'laugh');
  assert.ok(snap(0.75).heroX < 0.22, 'the hero is thrown back');
  assert.ok(BOSS_ULTIMATE_MS > 950);
  assert.equal(bossOfSkill('dismantleGrid'), 'curse_king');
  assert.equal(bossOfSkill('thunderBagua'), 'storm_dragon');
});

test('rerollWarriorForForm: prefers warriors not seen recently, oldest first when all were seen', () => {
  const m = rollMatchWarriors(() => 0.5);
  const pool = WARRIOR_ROSTER.map((w) => w.id).filter((id) => !LEGENDARY_WARRIORS.includes(id) && !m.includes(id));
  const recent = pool.slice(1);
  assert.equal(rerollWarriorForForm(m, 1, () => 0.9, undefined, recent)[1], pool[0]);
  assert.equal(rerollWarriorForForm(m, 1, () => 0, undefined, pool)[1], pool[pool.length - 1]);
});

test('hit-stop holds only the last blow of a heavy beat; other blows flow on with a flinch', () => {
  const spec = buildHeroSkillSpec({ form: 3, skillId: 'slash', streak: 12, warriorId: 'azure_blade' });
  const tl = buildComboTimeline(spec.combo);
  for (const beat of tl.beats) {
    beat.freezes.forEach((f, k) => {
      if (k < beat.freezes.length - 1) assert.equal(f, 0, `${beat.move}: only its last blow may hold`);
    });
    if (beat.move === 'finisher') assert.ok(beat.freezes.at(-1) > 0, 'the finisher lands with a hold');
  }
  const plain = tl.beats.find((b) => b.freezes.every((f) => f === 0));
  if (plain) {
    const after = computeCombatSnapshot({ progress: plain.hitAt[0] + 0.004, attacker: 'hero', isStageClear: false, combo: spec.combo });
    const later = computeCombatSnapshot({ progress: plain.hitAt[0] + 0.012, attacker: 'hero', isStageClear: false, combo: spec.combo });
    assert.ok(after.hitPulse > 0, 'the boss still flinches');
    assert.ok(later.heroMoveT > after.heroMoveT, 'but the hero keeps moving');
  }
});

test('slower schools stretch the exchange by their tempo; unknown heroes keep the base length', () => {
  const combo = buildPromotionUltiSpec({ fromForm: 0, fromWarriorId: WARRIOR_ROSTER[0].id, streak: 5, isFinalBoss: false }).combo;
  for (const isUlti of [false, true]) {
    const base = heroExchangeDurationMs({ combo, keyboardOpen: false, isUlti });
    assert.equal(heroExchangeDurationMs({ combo, keyboardOpen: false, isUlti, warriorId: 'thunder_ronin' }), Math.round(base * heroTempo('thunder_ronin')));
    assert.equal(heroExchangeDurationMs({ combo, keyboardOpen: false, isUlti, warriorId: 'nobody' }), base);
    assert.equal(
      heroSequenceDurationMs({ combo, keyboardOpen: false, isUlti, isStageClear: false, isPromoting: false, warriorId: 'thunder_ronin' }),
      Math.round(base * heroTempo('thunder_ronin')) + 200,
    );
  }
  assert.ok(heroExchangeDurationMs({ combo, keyboardOpen: false, isUlti: true, warriorId: 'shadow_atomic' }) <= 4800, 'an ultimate stays under ~4.8 s');
});

test('hero keeps the dash frame until it is back at its spot, ultimate included', async () => {
  const { computeCombatSnapshot } = await import('../components/exercises/vocabulary-blocks/combat-engine.ts');
  for (const isUlti of [false, true]) {
    for (let i = 1; i < 1000; i++) {
      const s = computeCombatSnapshot({ progress: i / 1000, attacker: 'hero', isStageClear: isUlti, isUlti });
      if (s.beat === 'retreat' && s.heroPose === 'idle') {
        assert.ok(Math.abs(s.heroX - 0.22) < 0.002, `idle frame while ${(s.heroX - 0.22).toFixed(4)} away (ulti=${isUlti})`);
      }
    }
  }
});

/** Every frame of a hero's fights: which moves ended up behind the boss. */
function movesBehindBoss(warriorId) {
  const behind = new Set();
  for (let seed = 1; seed <= 60; seed++) {
    const combo = buildComboScript({ form: 1, skillId: 'slash', warriorId, seed });
    for (let i = 1; i < 500; i++) {
      const s = computeCombatSnapshot({ progress: i / 500, attacker: 'hero', isStageClear: false, heroMotion: 'slash', combo, contactGap: 0.11 });
      if (s.heroMove && s.heroX > s.bossX + 0.05) behind.add(s.heroMove);
      // The iaido dash goes deeper, as it always has.
      if (s.heroMove !== 'phantomDash') assert.ok(s.heroX <= 0.95, `${warriorId} stays inside the arena: ${s.heroX} at ${s.heroMove}`);
    }
  }
  return behind;
}

test('blade heroes cut through the boss on their ordinary blows, not only on the iaido dash', () => {
  for (const id of ['chainsaw_heart', 'insect_breath', 'lunar_samurai']) {
    const behind = movesBehindBoss(id);
    assert.ok(behind.has('finisher'), `${id} finishes behind the boss`);
    assert.ok([...behind].some((m) => m !== 'finisher' && m !== 'phantomDash'), `${id} cuts through mid-combo: ${[...behind]}`);
  }
});

test('bare-handed heroes keep fighting face to face', () => {
  const behind = movesBehindBoss('flame_brawler');
  behind.delete('phantomDash');
  assert.deepEqual([...behind], []);
});

test('a cut through the boss moves the hero without jumps', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const combo = buildComboScript({ form: 1, skillId: 'slash', warriorId: 'chainsaw_heart', seed });
    let was = null;
    for (let i = 1; i < 1000; i++) {
      const s = computeCombatSnapshot({ progress: i / 1000, attacker: 'hero', isStageClear: false, heroMotion: 'slash', combo, contactGap: 0.11 });
      if (was !== null) assert.ok(Math.abs(s.heroX - was) < 0.06, `seed ${seed} at ${i}: ${was} -> ${s.heroX}`);
      was = s.heroX;
    }
  }
});
