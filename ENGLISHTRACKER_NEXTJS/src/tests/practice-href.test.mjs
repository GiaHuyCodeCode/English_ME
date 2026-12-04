import assert from 'node:assert/strict';
import test from 'node:test';
import { getPracticeHref } from '../lib/quest-map.ts';

test('practice routes match each assignment task', () => {
  for (const type of ['vocabulary', 'repetition']) {
    assert.equal(getPracticeHref({ id: 'lesson', type, vocabCards: [{ id: 'word' }] }), '/student/lessons/lesson');
    assert.equal(getPracticeHref({ id: 'lesson', type, vocabCards: [] }), '/student/assignments/lesson?practice=true');
  }
  for (const type of ['multiple_choice', 'vocab_context', 'rewrite_vocab', 'grammar']) {
    assert.equal(getPracticeHref({ id: 'lesson', type }), '/student/assignments/lesson?practice=true');
  }
  assert.equal(getPracticeHref({ id: 'lesson', type: 'dictation' }), '/student/dictation/lesson?practice=true');
  assert.equal(getPracticeHref({ id: 'lesson', type: 'shadowing' }), '/student/shadowing/lesson?practice=true');
});
