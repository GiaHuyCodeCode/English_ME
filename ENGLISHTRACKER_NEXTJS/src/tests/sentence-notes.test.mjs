import test from 'node:test';
import assert from 'node:assert/strict';
import { stressedChunks } from '../lib/sentence-notes.ts';

const show = (s) => stressedChunks(s).map((c) => c.map((w) => (w.strong ? `*${w.text}*` : w.text)).join(' ')).join(' | ');

test('chunks with the stressed words marked', () => {
  assert.equal(show({ text: 'Hi, can I help you?', chunks: ['Hi,', 'can I help you?'], stress: ['Hi', 'help'] }), '*Hi,* | can I *help* you?');
  assert.equal(show({ text: "That’s two dollars.", chunks: ["That’s two dollars."], stress: ["that's", 'two dollars'] }), '*That’s* *two* *dollars.*');
});

test('only one of the two fields', () => {
  assert.equal(show({ text: 'I like tea', stress: ['tea'] }), 'I like *tea*');
  assert.equal(show({ text: 'I like tea', chunks: ['I like', 'tea'] }), 'I like | tea');
  assert.deepEqual(stressedChunks({ text: 'I like tea' }), []);
  assert.deepEqual(stressedChunks({ text: 'I like tea', chunks: [], stress: [] }), []);
});
