import assert from 'node:assert/strict';
import test from 'node:test';
import { IS_ENGLISH, LANGUAGE, languageProfile } from '../lib/language.ts';

test('English is the default and keeps the old values', () => {
  assert.deepEqual(languageProfile(''), { code: 'en', locale: 'en-US', htmlLang: 'en', name: 'tiếng Anh', brand: 'Mê English' });
  assert.equal(LANGUAGE, languageProfile(undefined));
  assert.equal(IS_ENGLISH, true);
});

test('Chinese and Japanese have their own locale and brand', () => {
  assert.equal(languageProfile('zh').locale, 'zh-CN');
  assert.equal(languageProfile('zh').htmlLang, 'zh-CN');
  assert.equal(languageProfile(' JA ').brand, 'Mê 日本語');
  assert.throws(() => languageProfile('zh-CN'), /en, zh or ja/);
});
