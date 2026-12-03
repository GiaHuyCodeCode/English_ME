import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addCards,
  cardsEarned,
  emptyMemory,
  finisherGlyph,
  hiddenBossUnlocked,
  isDodgeInput,
  OVERDRIVE_MAX,
  overdriveAfter,
  pickGreeting,
  recordEncounter,
  recordMiss,
  recordWin,
  timeOfDay,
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

test('perfect dodge needs the right first letter while the boss is charging', () => {
  assert.equal(isDodgeInput('necessary', 'n', 400), true);
  assert.equal(isDodgeInput('necessary', 'N', 400), true);
  assert.equal(isDodgeInput('necessary', 'm', 400), false);
  assert.equal(isDodgeInput('necessary', 'ne', 400), false);
  assert.equal(isDodgeInput('necessary', 'n', 9000), false);
});

test('overdrive fills on first-try answers, resets on a miss, and a full meter waits', () => {
  let meter = 0;
  for (let i = 0; i < OVERDRIVE_MAX; i++) meter = overdriveAfter(meter, true);
  assert.equal(meter, OVERDRIVE_MAX);
  assert.equal(overdriveAfter(meter, false), OVERDRIVE_MAX);
  assert.equal(overdriveAfter(3, false), 0);
});

test('finisher glyph is the last letter of the word', () => {
  assert.equal(finisherGlyph('necessary'), 'Y');
  assert.equal(finisherGlyph('look after '), 'R');
  assert.equal(finisherGlyph("rock 'n' roll!"), 'L');
  assert.equal(finisherGlyph('...'), '');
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

test('new bonus tags scale damage numbers; time of day follows the clock', () => {
  assert.equal(bonusMultiplier(['overdrive']), 2.5);
  assert.equal(bonusMultiplier(['rhythm']), 1.5);
  assert.equal(bonusMultiplier(['dodge', 'weakPoint']), 3);
  assert.equal(timeOfDay(6), 'dawn');
  assert.equal(timeOfDay(12), 'day');
  assert.equal(timeOfDay(18), 'dusk');
  assert.equal(timeOfDay(23), 'night');
  assert.equal(timeOfDay(2), 'night');
});
