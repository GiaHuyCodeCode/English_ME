import test from 'node:test';
import assert from 'node:assert/strict';
import { alignDictation, buildDictationHint, describeErrors } from '../lib/dictation-scoring.ts';

const TEN = 'We usually walk to school with our best friends today';

test('one missing word costs one word, wherever it is', () => {
  const words = TEN.split(' ');
  for (const i of [0, 4, 9]) {
    const r = alignDictation(TEN, words.filter((_, k) => k !== i).join(' '));
    assert.equal(r.accuracy, 90, `missing word ${i}`);
    assert.equal(r.perfect, false);
    assert.deepEqual(r.ops.filter((o) => o.type !== 'correct'), [{ type: 'missing', target: words[i], targetIndex: i }]);
  }
});

test('a wrong ending is a wrong word', () => {
  const r = alignDictation('She wants two tickets', 'She want two tickets');
  assert.equal(r.accuracy, 75);
  assert.deepEqual(describeErrors(r.ops), ['want → wants']);
  assert.equal(alignDictation('The students left', 'The student left').perfect, false);
});

test('extra words lower the score, including at the end', () => {
  const r = alignDictation('I like tea', 'I like tea very');
  assert.equal(r.accuracy, 75);
  assert.equal(r.perfect, false);
  assert.deepEqual(describeErrors(r.ops), ['thừa: very']);
});

test('empty input and repeated words', () => {
  assert.equal(alignDictation(TEN, '   ').accuracy, 0);
  assert.equal(alignDictation('', 'hello').accuracy, 0);
  const r = alignDictation('No no no', 'no no');
  assert.equal(r.correct, 2);
  assert.deepEqual(describeErrors(r.ops).length, 1);
});

test('accuracy is never 100 unless the sentence is perfect', () => {
  const long = Array.from({ length: 300 }, () => 'word').join(' ');
  assert.equal(alignDictation(long, long + ' extra').accuracy, 99);
});

test('equivalent spellings are accepted in both directions', () => {
  const pairs = [
    ["I'm sure we don't know", 'i am sure we do not know'],
    ["I can't come, I won't", 'I cannot come I will not'],
    ["It's cold and he's gone", 'it is cold and he has gone'],
    ["I'd like it", 'I would like it'],
    ['I’ve got it', "I've got it"],
    ["I don't mind", 'I dont mind'],
    ['I am 15', 'I am fifteen'],
    ['Room 25', 'room twenty-five'],
    ['It costs £15', 'it costs fifteen pounds'],
    ['It costs £15.50', 'it costs fifteen pounds fifty'],
    ['It costs £15.50', 'it costs 15.50 pounds'],
    ['It costs $1', 'it costs one dollar'],
    ['Call 077', 'call oh seven seven'],
    ['Call 020 7946', 'call 0207946'],
    ['Call 077', 'call zero double seven'],
    ['At 7.30', 'at seven thirty'],
    ['At 7:30', 'at 7.30'],
    ['At 10am', 'at 10 a.m.'],
    ['Born in 1995', 'born in nineteen ninety-five'],
    ['1,250 people', 'one thousand two hundred and fifty people'],
    ['The 21st floor', 'the twenty-first floor'],
    ['The first day', 'the 1st day'],
    ['The sports centre', 'the sports center'],
    ['My favourite colour', 'my favorite color'],
    ['They organised it', 'they organized it'],
    ['A well-known man', 'a well known man'],
    ['20% off', 'twenty percent off'],
    ['20% off', 'twenty per cent off'],
    ['Mr. Smith, OK?', 'mr smith okay'],
    ['Hello — goodbye…', 'hello goodbye'],
  ];
  for (const [a, b] of pairs) {
    assert.equal(alignDictation(a, b).perfect, true, `${a} | ${b} ${JSON.stringify(alignDictation(a, b).ops)}`);
    assert.equal(alignDictation(b, a).perfect, true, `${b} | ${a}`);
  }
});

test('different things stay different', () => {
  for (const [a, b] of [
    ['I am 15', 'I am 50'], ['I am fifteen', 'I am fifty'], ['It costs £15', 'it costs $15'], ["I'm here", 'I here'],
    ["It's here", 'Its here'], ["We're here", 'We were here'], ['two apples and three pears', 'two apples three pears'],
    ['He has gone', 'He is gone'], ['the fifth day', 'the five day'],
  ]) assert.equal(alignDictation(a, b).perfect, false, `${a} | ${b}`);
});

test('typing the sentence exactly is always perfect', () => {
  for (const s of ['One and two and one hundred and one.', 'The one I want is number one hundred thousand.', "Let's meet at 9.05 on the 3rd of May, 2024.", 'Nought point five', "The teacher's car; the students' books", 'W-H-I-T-F-I-E-L-D', 'Double check it at a point.', 'Oh, seven people came', 'The constructor has a prototype'])
    assert.equal(alignDictation(s, s.toLowerCase()).perfect, true, s);
});

test('ops keep the original words for display', () => {
  const r = alignDictation("I'm at the Sports Centre.", 'I at a Sports Centre');
  assert.deepEqual(r.ops.map((o) => [o.type, o.target, o.typed]), [
    ['substitute', "I'm", 'I'], ['correct', 'at', 'at'], ['substitute', 'the', 'a'], ['correct', 'Sports', 'Sports'], ['correct', 'Centre.', 'Centre'],
  ]);
});

test('a number spread over several words is shown once', () => {
  const r = alignDictation('Call oh seven seven now', 'call 078 now');
  assert.deepEqual(r.ops.map((o) => [o.type, o.target, o.typed]), [
    ['correct', 'Call', 'call'], ['substitute', 'oh seven seven', '078'], ['correct', 'now', 'now'],
  ]);
});

test('hints grow with attempts as before', () => {
  assert.equal(buildDictationHint('She wants two tickets', 'She want', 0), null);
  assert.equal(buildDictationHint('She wants two tickets', 'She want two tickets', 1), 'She w**** *** *******');
  assert.equal(buildDictationHint('She wants two tickets', 'wants two tickets', 2), 'S** ***** *** *******');
  assert.equal(buildDictationHint('She wants two tickets', '', 6), 'She wants two tickets');
});

test('an extra word is named and does not give the sentence away', () => {
  const target = 'She goes to school by bus.';
  assert.equal(buildDictationHint(target, 'She goes to the school by bus', 1), 'Em gõ thừa từ "the". She goes to s***** ** ***.');
  assert.equal(buildDictationHint(target, 'um She goes to school um by bus', 2), 'Em gõ thừa từ "um", "um". S** **** ** ****** ** ***.');
  assert.equal(buildDictationHint('I like tea', 'I like tea very', 1), 'Em gõ thừa từ "very" ở cuối câu.');
  assert.equal(buildDictationHint(target, 'She goes to the school by bus', 6), target);
});
