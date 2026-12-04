import assert from 'node:assert/strict';
import test from 'node:test';
import { DAMAGE_MAX_PX, DAMAGE_MIN_PX, damageFontPx, hitDamage, inputStreakTier, battleAccent, battleHighlight, shouldCelebrateOvertake } from '../components/exercises/vocabulary-blocks/battle-presentation.ts';

test('simultaneous battle events get one accent and a truthful highlight', () => {
  assert.equal(battleAccent(true, true, ['revive', 'parry'], true), 'finish');
  assert.equal(battleAccent(false, true, ['parry'], true), 'transform');
  assert.equal(battleAccent(false, false, ['revive', 'parry']), 'revive');
  assert.equal(battleAccent(false, false, ['parry'], true), 'parry');
  assert.equal(battleAccent(false, false, [], true), 'mastered');
  assert.equal(battleAccent(false, false), null);
  assert.match(battleHighlight(false, false, ['parry'], false), /Phản đòn/);
  assert.match(battleHighlight(false, false, [], true), /từng trả lời sai/);
  assert.doesNotMatch(battleHighlight(false, false, [], false), /Phản đòn|kết liễu|sai/);
});

test('overtakes need a real lead change and respect the cooldown through ties', () => {
  assert.equal(shouldCelebrateOvertake(null, 1, 4000, -Infinity), false, 'mounting ahead is not an overtake');
  assert.equal(shouldCelebrateOvertake(-1, 0, 4000, 0), false, 'a tie is not a lead');
  assert.equal(shouldCelebrateOvertake(0, 1, 4000, 0), true);
  assert.equal(shouldCelebrateOvertake(1, 2, 4000, 0), false, 'extending a lead is not another overtake');
  assert.equal(shouldCelebrateOvertake(0, 1, 5999, 3000), false);
  assert.equal(shouldCelebrateOvertake(-1, 1, 6000, 3000), true);
});

test('damage numbers grow with the blow and stay within bounds', () => {
  assert.ok(hitDamage(5, 5, 3, false) > hitDamage(1, 5, 3, false), 'finisher hits harder');
  assert.ok(hitDamage(1, 5, 10, false) > hitDamage(1, 5, 0, false), 'streak adds damage');
  assert.ok(hitDamage(1, 5, 3, true) > hitDamage(1, 5, 3, false), 'ultimate adds damage');
  assert.equal(damageFontPx(0), DAMAGE_MIN_PX);
  assert.equal(damageFontPx(1e9), DAMAGE_MAX_PX);
  assert.ok(damageFontPx(600) > damageFontPx(200));
});

test('the answer box changes only at streak milestones', () => {
  assert.deepEqual([0, 2, 3, 4, 5, 9, 10, 19, 20, 99].map(inputStreakTier), [0, 0, 3, 3, 5, 5, 10, 10, 20, 20]);
});
