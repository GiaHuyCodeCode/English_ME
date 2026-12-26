import test from 'node:test';
import assert from 'node:assert/strict';
import { clearDraftText, readAnswerDraft, saveAnswerDraft } from '../lib/draft-store.ts';

const store = new Map();
globalThis.window = globalThis;
globalThis.localStorage = {
  getItem: (k) => store.get(k) ?? null,
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};

test('a draft comes back for the same student and lesson only, and goes after a submit', () => {
  saveAnswerDraft('a1', 'Nhi', ['q1'], { selected: { 1: 'B' } });
  assert.deepEqual(readAnswerDraft('a1', 'Nhi', ['q1']), { selected: { 1: 'B' } });
  assert.equal(readAnswerDraft('a1', 'Lâm', ['q1']), null);
  assert.equal(readAnswerDraft('a2', 'Nhi', ['q1']), null);
  clearDraftText('a1', 'Nhi');
  assert.equal(readAnswerDraft('a1', 'Nhi', ['q1']), null);
});

test('a draft of a lesson that changed since is thrown away', () => {
  saveAnswerDraft('a1', 'Nhi', ['q1'], { selected: { 1: 'B' } });
  assert.equal(readAnswerDraft('a1', 'Nhi', ['q1 sửa']), null);
  assert.equal(readAnswerDraft('a1', 'Nhi', ['q1']), null);
});
