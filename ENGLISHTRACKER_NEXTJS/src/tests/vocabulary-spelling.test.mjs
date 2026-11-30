import assert from 'node:assert/strict';
import test from 'node:test';
import { spellingDiff } from '../components/exercises/vocabulary-blocks/spelling-diff.ts';

test('a missing or extra letter leaves the rest of the word aligned', () => {
  for (const [answer, word, expected] of [
    ['acommodate', 'accommodate', { studentChar: '', targetChar: 'c', isMatch: false }],
    ['grreen apple', 'green apple', { studentChar: 'r', targetChar: '', isMatch: false }],
  ]) {
    const tokens = spellingDiff(answer, word);
    assert.deepEqual(tokens.filter(({ isMatch }) => !isMatch), [expected]);
    assert.equal(tokens.map(({ studentChar }) => studentChar).join(''), answer);
    assert.equal(tokens.map(({ targetChar }) => targetChar).join(''), word);
  }
});

test('spelling corrections keep mixed-case matches and differing letters', () => {
  assert.deepEqual(spellingDiff('Cat', 'car'), [
    { studentChar: 'C', targetChar: 'c', isMatch: true },
    { studentChar: 'a', targetChar: 'a', isMatch: true },
    { studentChar: 't', targetChar: 'r', isMatch: false },
  ]);
});
