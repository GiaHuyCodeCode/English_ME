import test from 'node:test';
import assert from 'node:assert/strict';
import { markPieces, scoreSpeaking } from '../lib/speaking-score.ts';

const marks = (target, heard) => scoreSpeaking(target, heard).words.map((w) => (w.ok === null ? '.' : w.ok ? '1' : '0')).join('');

test('a missed first word costs one word, not the whole sentence', () => {
  const r = scoreSpeaking('Can I have a coffee, please?', 'I have a coffee please');
  assert.equal(r.accuracy, 83);
  assert.deepEqual(r.words[0], { word: 'Can', ok: false });
  assert.ok(r.words.slice(1).every((w) => w.ok));
});

test('extra words do not shift or lower the rest', () => {
  assert.equal(scoreSpeaking('Can I have a coffee', 'um can I have a a coffee').accuracy, 100);
  assert.equal(scoreSpeaking('cat', 'the cat sat on the mat').accuracy, 100);
});

test('contractions and their full forms are the same', () => {
  assert.equal(scoreSpeaking("I'm sorry, I can't come.", 'I am sorry I cannot come').accuracy, 100);
  assert.equal(marks("I'm fine", 'I fine'), '01');
});

test('numbers and money, written or spoken', () => {
  assert.equal(scoreSpeaking("That's two dollars.", "that's $2").accuracy, 100);
  assert.equal(marks("That's $2 only", 'that is two dollars only'), '111');
  assert.equal(marks('I have 5 apples', 'I have five apples'), '1111');
  assert.equal(marks('It costs 15000 dong', 'it costs 16000 dong'), '1101', 'a wrong number is never close enough');
});

test('each word keeps the 80% allowance; silence and wrong words fail', () => {
  assert.equal(scoreSpeaking('Hello world', 'helo world').accuracy, 100);
  assert.equal(scoreSpeaking('She sells seashells by the seashore', 'she sells seashells by the shore').accuracy, 83);
  assert.deepEqual(scoreSpeaking('Hello world', '  '), { accuracy: 0, words: [{ word: 'Hello', ok: false }, { word: 'world', ok: false }] });
  assert.deepEqual(scoreSpeaking('', 'hello'), { accuracy: 0, words: [] });
});

test('a dash on its own is not a word to say', () => {
  assert.equal(marks('Yes – I do', 'yes I do'), '1.11');
  assert.equal(scoreSpeaking('Yes – I do', 'yes I do').accuracy, 100);
  assert.equal(marks('Yes – I do', ''), '0.00');
});

test('accuracy is 100 only when every word is right', () => {
  const long = Array.from({ length: 250 }, (_, i) => (i % 2 ? 'dog' : 'cat')).join(' ');
  assert.equal(scoreSpeaking(`${long} house`, long).accuracy, 99);
});

test('colours follow the displayed word through digits and dashes', () => {
  // Same split as getPhoneticTokens: letters are words, everything between them is not.
  const tokens = (s) => s.split(/([a-zA-Z]+(?:['\-][a-zA-Z]+)*)/).map((text) => ({ text, isWord: /[a-zA-Z]/.test(text), ipa: '' }));
  const colours = (target, heard) =>
    markPieces(tokens(target), scoreSpeaking(target, heard).words).filter((p) => p.ok !== undefined).map((p) => `${p.text.trim()}:${p.ok}`);
  assert.deepEqual(colours('I have 5 apples', 'I have five bananas'), ['I:true', 'have:true', '5:true', 'apples:false']);
  assert.deepEqual(colours('Yes – I do', 'yes I'), ['Yes:true', 'I:true', 'do:false']);
  assert.deepEqual(colours("  It's $2, please", "it's please"), ["It's:true", '$2,:false', 'please:true']);
  assert.deepEqual(markPieces(tokens('A, 5'), undefined).map((p) => p.text), ['', 'A', ', 5'], 'without a result the text is left as it is');
});

test('a word card is right even when more is said around the word', () => {
  assert.equal(scoreSpeaking('cat', 'the cat').accuracy, 100);
  assert.equal(scoreSpeaking('go to school', 'I go to school').accuracy, 100);
  assert.equal(scoreSpeaking('comfortable', 'confortable').accuracy, 100);
  assert.equal(scoreSpeaking('go to school', 'go to').accuracy, 67);
  assert.equal(scoreSpeaking('apple', 'orange').accuracy, 0);
});
