import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { jsx, jsxs } from 'react/jsx-runtime';
import { ANSWER_FEEDBACK_MS, answerRating, battleAccent, battleHighlight, shouldCelebrateOvertake } from '../components/exercises/vocabulary-blocks/battle-presentation.ts';

test('submit feedback covers corrections, leaves idle silent and expires within half a second', () => {
  assert.equal(answerRating('first-correct'), 'perfect');
  assert.equal(answerRating('corrected'), 'perfect');
  assert.equal(answerRating('wrong'), 'miss');
  for (const phase of ['idle', 'listening', 'typing', 'review']) assert.equal(answerRating(phase), null);
  assert.ok(ANSWER_FEEDBACK_MS > 0 && ANSWER_FEEDBACK_MS <= 500);
});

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

test('feedback renders immediately, replaces a rapid submission and cleans up its timer', () => {
  const source = readFileSync(new URL('../components/exercises/vocabulary-blocks/AnswerFeedback.tsx', import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  let expired = '';
  let deps;
  let cleanup;
  const timers = new Map();
  let nextId = 0;
  const exported = {};
  runInNewContext(compiled, {
    exports: exported,
    require: (name) => {
      if (name === 'react/jsx-runtime') return { jsx, jsxs };
      if (name === 'react') return {
        useState: () => [expired, (value) => { expired = value; }],
        useEffect: (fn, next) => {
          if (!deps || next.some((value, i) => value !== deps[i])) {
            cleanup?.(); deps = next; cleanup = fn();
          }
        },
      };
      if (name === './battle-presentation') return { answerRating, ANSWER_FEEDBACK_MS };
      if (name.endsWith('.css')) return { default: {} };
      throw new Error(name);
    },
    setTimeout: (fn, delay) => { assert.equal(delay, ANSWER_FEEDBACK_MS); timers.set(++nextId, fn); return nextId; },
    clearTimeout: (id) => timers.delete(id),
  });
  const render = (phase, eventKey, enabled = true) => exported.default({ phase, eventKey, enabled, children: null }).props.children;
  assert.equal(render('first-correct', 'word:1').props.children, 'PERFECT');
  assert.equal(render('wrong', 'word:2').props.children, 'MISS');
  assert.equal(timers.size, 1, 'old submission timer cancelled');
  [...timers.values()][0]();
  assert.equal(render('wrong', 'word:2'), null, 'label unmounted after expiry');
  assert.equal(render('corrected', 'word:3').props.children, 'PERFECT');
  assert.equal(render('wrong', 'boss-release', false), null, 'automatic attack does not say MISS');
  assert.equal(timers.size, 0);
  render('first-correct', 'word:4');
  cleanup();
  assert.equal(timers.size, 0, 'unmount cancels the pending timeout');
});
