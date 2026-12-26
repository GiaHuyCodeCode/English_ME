import assert from 'node:assert/strict';
import test from 'node:test';
import { isComposing, splitList } from '../lib/text-input.ts';

test('Enter inside an IME composition is recognised, a plain Enter is not', () => {
  assert.equal(isComposing({ nativeEvent: { isComposing: true }, keyCode: 13 }), true);
  assert.equal(isComposing({ nativeEvent: { isComposing: false }, keyCode: 229 }), true);
  assert.equal(isComposing({ nativeEvent: { isComposing: false }, keyCode: 13 }), false);
});

test('lists accept the Chinese and Japanese separators', () => {
  assert.deepEqual(splitList('你好，您好、喂； hi, '), ['你好', '您好', '喂', 'hi']);
});
