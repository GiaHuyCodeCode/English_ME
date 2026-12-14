import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addCards,
  awardBattleCards,
  PITY_BATTLES,
  cardsEarned,
  emptyMemory,
  hiddenBossUnlocked,
  pickGreeting,
  recordEncounter,
  recordMiss,
  recordWin,
  typingRhythm,
} from '../components/exercises/vocabulary-blocks/battle-extras.ts';
import { bonusMultiplier, pickBossLine } from '../components/exercises/vocabulary-blocks/battle-flavor.ts';
import { DEFAULT_BOSS_ORDER } from '../components/exercises/vocabulary-blocks/boss-stages.ts';

test('typing rhythm: a steady flow counts, a pause or a short word does not', () => {
  assert.equal(typingRhythm([0, 150, 300, 460, 600, 750]), 'perfect');
  assert.equal(typingRhythm([0, 150, 300, 2200, 2350]), null, 'long hesitation');
  assert.equal(typingRhythm([0, 40, 700, 740, 1400]), null, 'uneven bursts');
  assert.equal(typingRhythm([0, 100, 200]), null, 'too short');
});

test('the boss remembers missed words, rematches and defeats', () => {
  let memory = emptyMemory();
  assert.equal(pickGreeting(memory, 'magma_demon', ['necessary']), null);
  memory = recordEncounter(recordEncounter(memory, 'magma_demon'), 'magma_demon');
  assert.equal(pickGreeting(memory, 'magma_demon', ['apple'])?.kind, 'greetReturn');
  memory = recordWin(recordWin(memory, 'magma_demon'), 'magma_demon');
  assert.equal(pickGreeting(memory, 'magma_demon', ['apple'])?.kind, 'greetRival');
  memory = recordMiss(recordMiss(memory, 'Necessary'), 'necessary ');
  const greet = pickGreeting(memory, 'magma_demon', ['apple', 'necessary']);
  assert.deepEqual(greet, { kind: 'greetWeakness', word: 'necessary' });
  const line = pickBossLine('greetWeakness', 'magma_demon', 'k', greet.word);
  assert.match(line.line, /necessary/);
  for (const id of DEFAULT_BOSS_ORDER) {
    for (const kind of ['greetWeakness', 'greetRival', 'greetReturn', 'phaseTwo']) {
      assert.ok(pickBossLine(kind, id, 's', 'word').line.length > 0, `${id} ${kind}`);
    }
  }
});

test('boss cards: S earns every boss of the battle, A the last; eight unlock the hidden boss', () => {
  const order = DEFAULT_BOSS_ORDER.slice(0, 3);
  assert.deepEqual(cardsEarned('S', order), order);
  assert.deepEqual(cardsEarned('A', order), [order[2]]);
  assert.deepEqual(cardsEarned('B', order), []);
  let memory = emptyMemory();
  const first = addCards(memory, cardsEarned('S', order));
  assert.deepEqual(first.added, order);
  const again = addCards(first.memory, [order[0]]);
  assert.deepEqual(again.added, []);
  assert.equal(hiddenBossUnlocked(first.memory), false);
  memory = addCards(first.memory, DEFAULT_BOSS_ORDER).memory;
  assert.equal(hiddenBossUnlocked(memory), true);
});

test('new bonus tags scale damage numbers', () => {
  assert.equal(bonusMultiplier(['rhythm']), 1.5);
  assert.equal(bonusMultiplier(['dodge', 'weakPoint']), 3);
});

test('pity timer: B-or-better battles without a new card eventually grant the last missing boss', () => {
  const order = DEFAULT_BOSS_ORDER.slice(0, 3);
  let memory = emptyMemory();
  for (let i = 1; i < PITY_BATTLES; i++) {
    const r = awardBattleCards(memory, 'B', order);
    assert.deepEqual(r.added, []);
    memory = r.memory;
  }
  const granted = awardBattleCards(memory, 'B', order);
  assert.deepEqual(granted.added, [order[2]]);
  assert.equal(granted.byPity, true);
  assert.equal(granted.memory.pity, 0);
});

test('pity timer: a C does not count, a new card resets it, and it waits when nothing is missing', () => {
  const order = DEFAULT_BOSS_ORDER.slice(0, 3);
  const afterC = awardBattleCards({ ...emptyMemory(), pity: 2 }, 'C', order);
  assert.equal(afterC.memory.pity, 2);
  const afterS = awardBattleCards({ ...emptyMemory(), pity: 3 }, 'S', order);
  assert.equal(afterS.memory.pity, 0);
  const owned = { ...emptyMemory(), cards: [...order], pity: PITY_BATTLES - 1 };
  const waits = awardBattleCards(owned, 'B', order);
  assert.deepEqual(waits.added, []);
  assert.equal(waits.memory.pity, PITY_BATTLES);
});
