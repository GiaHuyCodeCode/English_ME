import assert from 'node:assert/strict';
import test from 'node:test';
import { answerMatches, createSoloGame, soloHint, SOLO_ID } from '../lib/pvp/solo.ts';
import { initialPvpState, pvpReducer } from '../lib/pvp/reducer.ts';

const card = (word, extra = {}) => ({ id: word, word, synonyms: [], meaning: `nghĩa ${word}`, example: '', ...extra });

/** A game on a fake clock; every message goes through the real reducer, as on screen. */
function run(mode, cards, rng = () => 0.5) {
  let now = 1_000;
  let timers = [];
  let state = initialPvpState;
  const sent = [];
  const game = createSoloGame({
    mode, cards, heroId: 'zoro', name: 'Em', songId: 's', bpm: 120, durationSec: 90, rng,
    now: () => now,
    schedule: (fn, ms) => { const t = { at: now + ms, fn }; timers.push(t); return () => { timers = timers.filter((x) => x !== t); }; },
    emit: (msg) => { sent.push(msg); state = pvpReducer(state, { type: 'server', msg, now }); },
  });
  const step = () => {
    timers.sort((a, b) => a.at - b.at);
    const t = timers.shift();
    now = Math.max(now, t.at);
    t.fn();
  };
  return {
    game, sent, step,
    get state() { return state; },
    get pending() { return timers.length; },
    wait(ms) { const until = now + ms; while (timers.some((t) => t.at <= until)) step(); now = until; },
    /** Runs until the viewer's next word is open, or nothing is left to run. */
    toWord() { while (!state.question && timers.length) step(); return state.question; },
    finish() { while (timers.length) step(); },
  };
}
/** The word the open question asks for, read from its meaning hint. */
const asked = (g) => g.state.question && g.state.question.hints[0].text.replace('nghĩa ', '');

test('answers are compared as the server compares them', () => {
  assert.equal(answerMatches('  Apple. ', 'apple'), true);
  assert.equal(answerMatches('ice   cream!', 'Ice cream'), true);
  assert.equal(answerMatches('', 'apple'), false);
  assert.equal(answerMatches('appl', 'apple'), false);
});

test('the hint never gives the word away and is never empty', () => {
  assert.equal(soloHint(card('apple'), 'q').text, 'nghĩa apple');
  const blanked = soloHint(card('apple', { meaning: '', example: 'An Apple a day; apples too.' }), 'q');
  assert.equal(blanked.kind, 'EXAMPLE_BLANK');
  assert.doesNotMatch(blanked.text, /apple a day/i);
  const inflected = soloHint(card('go', { meaning: '', example: 'She went home.', detail: { answer: 'went' } }), 'q');
  assert.equal(inflected.text, 'She _____ home.');
  assert.equal(soloHint(card('apple', { meaning: '', synonyms: ['pome'] }), 'q').text, 'pome');
  const bare = soloHint(card('apple', { meaning: '', example: 'No such word here.' }), 'q');
  assert.equal(bare.kind, 'AUDIO');
  assert.equal(bare.audioUrl, 'tts:apple');
});

test('dance: right words at once score Perfect with a combo and end in a ranking', () => {
  const g = run('AUDITION', [card('apple'), card('pear'), card('plum')]);
  g.game.start();
  for (let i = 0; i < 3; i++) {
    g.toWord();
    g.wait(1000);
    g.game.answer(asked(g));
    assert.equal(g.state.audition.scores[SOLO_ID], [100, 210, 330][i]);
    while (g.state.question) g.step();
  }
  g.finish();
  assert.equal(g.state.phase, 'ended');
  assert.equal(g.state.audition.ranking[0].perfects, 3);
  assert.deepEqual(g.game.missed(), []);
});

test('dance: an unanswered word is a Miss and is listed to practise again', () => {
  const g = run('AUDITION', [card('apple')]);
  g.game.start();
  g.finish();
  assert.equal(g.state.audition.ranking[0].misses, 3);
  assert.equal(g.state.audition.ranking[0].score, 0);
  assert.deepEqual(g.game.missed().map((c) => c.word), ['apple']);
});

test('race: at least five corners, three bots, everyone gets home', () => {
  const g = run('RACING', [card('apple'), card('pear')]);
  g.game.start();
  g.toWord();
  assert.equal(g.state.race.corners, 5);
  const before = g.state.race.positions[SOLO_ID];
  g.wait(1000);
  g.game.answer(asked(g));
  assert.ok(g.state.race.positions[SOLO_ID] > before);
  while (g.state.phase !== 'ended') {
    if (g.state.question) g.game.answer(asked(g)); else g.step();
  }
  assert.equal(g.state.race.ranking.length, 4);
  assert.equal(g.state.race.ranking.find((r) => r.playerId === SOLO_ID).place, 1);
  g.finish();
  assert.deepEqual(g.game.missed(), []);
});

test('a wrong word locks the box for a second', () => {
  const g = run('RACING', [card('apple')]);
  g.game.start();
  g.toWord();
  g.game.answer('wrong');
  assert.equal(g.state.race.wrong[SOLO_ID], true);
  g.game.answer('apple');
  assert.ok(g.state.question, 'still locked');
  g.wait(1000);
  g.game.answer('apple');
  assert.equal(g.state.question, null);
});

test('leaving stops every timer', () => {
  for (const mode of ['AUDITION', 'RACING']) {
    const g = run(mode, [card('apple')]);
    g.game.start();
    g.toWord();
    g.game.stop();
    assert.equal(g.pending, 0, mode);
    const n = g.sent.length;
    g.game.answer('apple');
    assert.equal(g.sent.length, n, mode);
  }
});
