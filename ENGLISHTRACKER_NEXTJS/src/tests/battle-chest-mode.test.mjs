import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import {
  addMasteryWord, drawLineup, permanentStar, rerollLineup, resolveBattleHeroes, resolveMasteryWordsForSession, visualForm, stageAwakened,
} from '../lib/gacha/battle-heroes.ts';
import { advanceStar, initialStarState } from '../lib/hero-progress.ts';
import { INITIAL_HERO_TRANSFORM_STATE, LEGENDARY_WARRIORS, WARRIOR_ROSTER } from '../components/exercises/vocabulary-blocks/combat-engine.ts';

const regular = WARRIOR_ROSTER.map((w) => w.id).filter((id) => !LEGENDARY_WARRIORS.includes(id));
const cards = (...pairs) => pairs.map(([heroId, star]) => ({ heroId, star, mp: 0 }));
const seeded = (seed) => { let x = seed; return () => (x = (x * 16807) % 2147483647) / 2147483647; };

test('Random mode lineups only ever contain chest heroes', () => {
  const chest = cards([regular[0], 1], [regular[1], 2], [regular[2], 1], [LEGENDARY_WARRIORS[0], 3]);
  const setup = resolveBattleHeroes({ mode: 'NORMAL', hero: 'RANDOM' }, chest);
  const ids = chest.map((c) => c.heroId);
  for (let seed = 1; seed < 50; seed++) {
    const rng = seeded(seed);
    let line = drawLineup(setup, rng);
    assert.ok(line.every((id) => ids.includes(id)));
    for (let form = 1; form <= 4; form++) {
      line = rerollLineup(setup, line, form, line[form - 1], rng);
      assert.ok(line.every((id) => ids.includes(id)), 'reroll stays inside the chest');
    }
  }
});

test('Random mode: each streak step is one level up, each wrong answer one level down, whatever the permanent star', () => {
  const chest = cards([regular[0], 1], [regular[1], 3]);
  const setup = resolveBattleHeroes({ mode: 'NORMAL', hero: 'RANDOM' }, chest);
  const level = (id, form) => {
    const transform = { ...INITIAL_HERO_TRANSFORM_STATE, form };
    const drawn = visualForm(setup, transform, initialStarState(1), Array(5).fill(id));
    return stageAwakened(setup, transform, initialStarState(1)) ? drawn + 1 : drawn;
  };
  for (const id of [regular[0], regular[1]]) {
    assert.deepEqual([0, 1, 2, 3, 4].map((form) => level(id, form)), [1, 2, 3, 4, 5]);
  }
  assert.equal(permanentStar(setup, regular[1]), 3);
});

test('Random mode: heroes under 30 MP are drawn first', () => {
  const chest = regular.slice(0, 8).map((heroId, i) => ({ heroId, star: 1, mp: i < 3 ? 29 : 30 }));
  const setup = resolveBattleHeroes({ mode: 'NORMAL', hero: 'RANDOM' }, chest);
  const fresh = regular.slice(0, 3);
  for (let seed = 1; seed < 30; seed++) {
    assert.deepEqual([...drawLineup(setup, seeded(seed))].slice(0, 3).sort(), [...fresh].sort());
  }
});

test('Random mode: no hero repeats until all have fought, new heroes (under 30 MP) first', () => {
  const chest = regular.slice(0, 8).map((heroId, i) => ({ heroId, star: 1, mp: i < 3 ? 0 : 100 }));
  const setup = resolveBattleHeroes({ mode: 'NORMAL', hero: 'RANDOM' }, chest);
  for (let seed = 1; seed < 30; seed++) {
    const rng = seeded(seed);
    let line = drawLineup(setup, rng);
    let form = 0;
    const used = [];
    const fought = [line[0]];
    for (let i = 1; i < 16; i++) {
      const leaving = line[form];
      used.push(leaving);
      form = i % 5;
      line = rerollLineup(setup, line, form, leaving, rng, used);
      fought.push(line[form]);
    }
    assert.deepEqual(fought.slice(0, 3).sort(), regular.slice(0, 3).sort(), 'the three new heroes come first');
    assert.equal(new Set(fought.slice(0, 8)).size, 8, 'no repeat in the first round');
    assert.equal(new Set(fought.slice(8, 16)).size, 8, 'no repeat in the second round');
  }
});

test('a hero reaching 30 MP changes the chest signature, so the priority is not stale', async () => {
  const { chestSignature } = await import('../lib/gacha/battle-heroes.ts');
  assert.notEqual(chestSignature([{ heroId: 'a', star: 1, mp: 29 }]), chestSignature([{ heroId: 'a', star: 1, mp: 30 }]));
});

test('Fixed mode: one hero fills every slot and the form follows the in-match star', () => {
  const chest = cards([regular[0], 2], [regular[1], 1]);
  const setup = resolveBattleHeroes({ mode: 'NORMAL', hero: 'FIXED', fixedHeroId: regular[0] }, chest);
  assert.equal(setup.hero, 'FIXED');
  assert.deepEqual([...drawLineup(setup)], Array(5).fill(regular[0]));
  let stars = initialStarState(2);
  const forms = [];
  for (let i = 0; i < 20; i++) {
    stars = advanceStar(stars, true, 2);
    forms.push(visualForm(setup, INITIAL_HERO_TRANSFORM_STATE, stars, drawLineup(setup)));
  }
  assert.deepEqual([forms[3], forms[4], forms[9], forms[14], forms[19]], [2, 3, 4, 4, 4]);
  assert.equal(stars.awakened, true);
});

test('a fixed hero the student does not own falls back to Random from the chest', () => {
  const chest = cards([regular[0], 1]);
  const setup = resolveBattleHeroes({ mode: 'NORMAL', hero: 'FIXED', fixedHeroId: regular[5] }, chest);
  assert.equal(setup.hero, 'RANDOM');
  assert.deepEqual([...drawLineup(setup)], Array(5).fill(regular[0]));
});

test('mastery words are grouped by hero and deduplicated', () => {
  const m = {};
  addMasteryWord(m, 'a', 'w1'); addMasteryWord(m, 'a', 'w1'); addMasteryWord(m, 'b', 'w2');
  assert.deepEqual(m, { a: ['w1'], b: ['w2'] });
});

test('battle blocks no longer draw heroes outside the chest', () => {
  for (const file of ['DictationBlock.tsx', 'TestBlock.tsx']) {
    const src = readFileSync(new URL(`../components/exercises/vocabulary-blocks/${file}`, import.meta.url), 'utf8');
    assert.ok(!/drawMatchWarriors|rerollFreshWarrior|@\/lib\/warrior-deck/.test(src), `${file} still uses the old deck`);
    assert.ok(/drawLineup/.test(src), `${file} must build its lineup from the chest`);
  }
});

test('a chest refresh with the same heroes keeps the same signature, so the lineup is not re-drawn', async () => {
  const { chestSignature } = await import('../lib/gacha/battle-heroes.ts');
  const a = cards([regular[0], 1], [regular[1], 2]);
  const b = cards([regular[1], 2], [regular[0], 1]); // new array, same content, other order
  assert.equal(chestSignature(a), chestSignature(b));
  assert.notEqual(chestSignature(a), chestSignature(cards([regular[0], 2], [regular[1], 2])));
  assert.notEqual(chestSignature(a), chestSignature(cards([regular[0], 1])));
});

test('the result-screen replay is the last boss finishing blow, so it shows the hero who landed it', () => {
  const src = readFileSync(new URL('../components/exercises/vocabulary-blocks/DictationBlock.tsx', import.meta.url), 'utf8');
  assert.match(src, /showScore > bestExchange\.current\.score \|\| \(stageClearedNow && isFinalBoss\)/);
});

test("the hero whose moves are played is the one on stage, even when its star differs from its slot (Random mode)", async () => {
  const { activeWarrior } = await import('../lib/gacha/battle-heroes.ts');
  const chest = cards([regular[0], 4], [regular[1], 4], [regular[2], 4], [regular[3], 1], [LEGENDARY_WARRIORS[0], 2]);
  const setup = resolveBattleHeroes({ mode: 'NORMAL', hero: 'RANDOM' }, chest);
  for (let seed = 1; seed < 40; seed++) {
    const line = drawLineup(setup, seeded(seed));
    for (let slot = 0; slot <= 4; slot++) {
      const transform = { ...INITIAL_HERO_TRANSFORM_STATE, form: slot };
      const drawnAs = visualForm(setup, transform, initialStarState(1), line);
      assert.equal(activeWarrior(line, transform), line[slot], 'the slot picks the hero');
      if (drawnAs !== slot) assert.notEqual(line[drawnAs], line[slot], 'indexing by the drawn star would pick another hero here');
    }
  }
});

test('battle blocks build every skill from the hero on stage, not the lineup entry at its star', () => {
  for (const file of ['DictationBlock.tsx', 'TestBlock.tsx']) {
    const src = readFileSync(new URL(`../components/exercises/vocabulary-blocks/${file}`, import.meta.url), 'utf8');
    assert.ok(!/formWarriors\[newForm\]/.test(src), `${file} indexes the lineup by star`);
    assert.ok(/activeWarrior\(formWarriors, nextTransform\)/.test(src), `${file}`);
  }
});

test('on the last word or question the warrior on stage stays, whatever the streak', () => {
  for (const [file, last] of [['DictationBlock.tsx', 'lastWordOfRound'], ['TestBlock.tsx', 'isFinalQuestion']]) {
    const src = readFileSync(new URL(`../components/exercises/vocabulary-blocks/${file}`, import.meta.url), 'utf8');
    assert.ok(new RegExp(`switchingWarrior = milestoneUlti && !${last}`).test(src), `${file}: no swap on the last word`);
    assert.ok(new RegExp(`${last} \\? \\{ \\.\\.\\.advancedTransform, form: transformState\\.form \\}`).test(src), `${file}: the form is held on the last word`);
  }
});

test('resolveMasteryWordsForSession maps assignment client card ids and words to canonical session card ids', () => {
  const localCards = [
    { id: 'client-uuid-1', word: 'Accommodate' },
    { id: 'client-uuid-2', word: 'relieve' },
    { id: '', word: 'Resilient' },
  ];
  const sessionCards = [
    { id: 'db-uuid-1', word: 'accommodate' },
    { id: 'db-uuid-2', word: 'RELIEVE' },
    { id: 'db-uuid-3', word: 'resilient' },
  ];
  const raw = {
    zoro: ['client-uuid-1', 'db-uuid-1', 'Resilient', 'unknown-id'],
    luffy: ['client-uuid-2'],
  };
  assert.deepEqual(resolveMasteryWordsForSession(raw, localCards, sessionCards), {
    zoro: ['db-uuid-1', 'db-uuid-3'],
    luffy: ['db-uuid-2'],
  });
  assert.equal(resolveMasteryWordsForSession(undefined, localCards, sessionCards), undefined);
  assert.deepEqual(resolveMasteryWordsForSession({ zoro: ['db-uuid-1'] }, undefined, undefined), { zoro: ['db-uuid-1'] });
});

test('HeroGateGuard refreshes gacha state before unlocking when chest cards are not loaded yet', () => {
  const src = readFileSync(new URL('../components/onboarding/HeroGateGuard.tsx', import.meta.url), 'utf8');
  assert.match(src, /getGachaState\(\)\.cards\.length === 0/);
});

test('lessons/[id] practice connects to finishVocabularySession so practice awards MP and coins', () => {
  const src = readFileSync(new URL('../app/student/lessons/[id]/page.tsx', import.meta.url), 'utf8');
  assert.match(src, /finishVocabularySession/);
  assert.match(src, /enableAssignedSession=\{Boolean\(/);
});

test('no chest: a streak milestone or a wrong answer still brings a different warrior', () => {
  const setup = resolveBattleHeroes({ mode: 'NORMAL', hero: 'RANDOM' }, []);
  assert.equal(setup.emptyChest, true);
  const rng = seeded(7);
  let line = drawLineup(setup, rng);
  for (let round = 0; round < 40; round++) {
    const form = 1 + (round % 4);
    const leaving = line[form - 1];
    const next = rerollLineup(setup, line, form, leaving, rng);
    assert.notEqual(next, line, 'the lineup changes');
    assert.notEqual(next[form], line[form], 'the slot gets another warrior');
    assert.notEqual(next[form], leaving, 'never the one leaving');
    line = next;
  }
  // dropping back after a wrong answer changes the slot it falls to as well
  const dropped = rerollLineup(setup, line, 0, line[2], rng);
  assert.notEqual(dropped[0], line[0]);
});

test('Random mode is random everywhere: a legendary may come in at any streak, and every hero gets drawn', () => {
  const chest = cards([regular[0], 1], [regular[1], 1], [regular[2], 1], [LEGENDARY_WARRIORS[0], 3]);
  const setup = resolveBattleHeroes({ mode: 'NORMAL', hero: 'RANDOM' }, chest);
  const rng = seeded(3);
  const seen = Array.from({ length: 4 }, () => new Set());
  let line = drawLineup(setup, rng);
  let legendAtSlot = new Set();
  for (let i = 0; i < 400; i++) {
    const form = i % 4;
    line = rerollLineup(setup, line, form, line[form], rng);
    seen[form].add(line[form]);
    if (LEGENDARY_WARRIORS.includes(line[form])) legendAtSlot.add(form);
  }
  assert.ok(legendAtSlot.size >= 3, 'the legendary shows up at several different streaks, not only the last');
  for (const s of seen) assert.ok(s.size >= 3, 'each streak step draws from the whole chest');
});

test('a new match shuffles the lineup: slot order is not fixed from match to match', () => {
  const setup = resolveBattleHeroes({ mode: 'NORMAL', hero: 'RANDOM' }, []);
  const firsts = new Set();
  const rng = seeded(11);
  for (let i = 0; i < 30; i++) firsts.add(drawLineup(setup, rng).join());
  assert.ok(firsts.size > 20);
  const lastSlots = new Set();
  for (let i = 0; i < 60; i++) lastSlots.add(drawLineup(setup, rng)[4]);
  assert.ok([...lastSlots].some((id) => !LEGENDARY_WARRIORS.includes(id)), 'the last slot is not always a legendary');
});
