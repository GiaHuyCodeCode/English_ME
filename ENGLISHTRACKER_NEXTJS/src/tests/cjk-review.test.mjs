import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MarkedLine } from '../components/exercises/DictationSentenceReview.tsx';
import { alignDictation } from '../lib/dictation-scoring.ts';

const shown = (target, typed) => renderToStaticMarkup(h(MarkedLine, { ops: alignDictation(target, typed).ops })).replace(/<[^>]+>/g, '');

test('a marked Chinese sentence has no gaps between its characters, an English one keeps them', () => {
  assert.equal(shown('我喜欢喝茶', '我喜欢喝茶'), '我喜欢喝茶');
  assert.equal(shown('I like tea', 'I like tea'), 'I like tea');
});
