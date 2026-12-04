import assert from 'node:assert/strict';
import test from 'node:test';
import { watchSpeechEnd, speechWaitMs } from '../components/exercises/vocabulary-blocks/speech-wait.ts';
import { buildHeroSkillSpec, heroExchangeDurationMs, heroSequenceDurationMs } from '../components/exercises/vocabulary-blocks/combat-engine.ts';

function run(t, speaking, word = 'schedule') {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let done = 0;
  const cancel = watchSpeechEnd(word, 1, speaking, () => { done += 1; });
  return { cancel, done: () => done, tick: (ms) => { for (let i = 0; i < ms; i += 50) t.mock.timers.tick(50); } };
}

test('a missing end event does not hold the word for 6 seconds', (t) => {
  const w = run(t, () => false);
  w.tick(speechWaitMs('schedule', 1) - 50);
  assert.equal(w.done(), 0, 'still leaves time to hear the word');
  w.tick(100);
  assert.equal(w.done(), 1);
  assert.ok(speechWaitMs('schedule', 1) < 2000);
});

test('waits while the browser is still speaking, then finishes once', (t) => {
  let speaking = true;
  const w = run(t, () => speaking);
  w.tick(speechWaitMs('schedule', 1) + 500);
  assert.equal(w.done(), 0);
  speaking = false;
  w.tick(1000);
  assert.equal(w.done(), 1);
});

test('a stuck speaking flag is capped', (t) => {
  const w = run(t, () => true);
  w.tick(5000);
  assert.equal(w.done(), 1);
});

test('cancel (word change or unmount) drops the timer', (t) => {
  const w = run(t, () => false);
  w.cancel();
  w.tick(10000);
  assert.equal(w.done(), 0);
});

test('slower speech and longer phrases get more time', () => {
  assert.ok(speechWaitMs('schedule', 0.85) > speechWaitMs('schedule', 1));
  assert.ok(speechWaitMs('take into consideration', 1) > speechWaitMs('schedule', 1));
});

test('rhythm speed shortens the combo wait but not the stage clear or transform pauses', () => {
  const combo = buildHeroSkillSpec({ form: 0, skillId: 'slash', streak: 1, warriorId: 'megaman', isStageClear: false }).combo;
  const base = { combo, keyboardOpen: true, isUlti: false, isStageClear: true, isPromoting: true };
  const exchange = heroExchangeDurationMs(base);
  assert.equal(heroSequenceDurationMs(base) - heroSequenceDurationMs({ ...base, speed: 0.82 }), exchange - Math.round(exchange * 0.82));
});
