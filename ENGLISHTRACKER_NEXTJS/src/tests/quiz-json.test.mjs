import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanOptionText, gapAnswerMatches, MATCHING_JSON_SAMPLE, markEvidence, optionForKey, parseQuizJson, QUIZ_JSON_SAMPLE, quizAnswerMatches, quizToJson, READING_JSON_SAMPLE, sharedOptions } from '../lib/quiz-json.ts';

const q = (over = {}) => ({ question: 'She ____ to school.', options: ['go', 'goes', 'gone'], answer: 'goes', ...over });
const parse = (value) => parseQuizJson(JSON.stringify(value));
const first = (over) => parse([q(over)]).questions[0];

test('a list or an object with questions is read, and answers are stored as letters', () => {
  assert.deepEqual(parse([q()]).questions, [{ id: 1, question: 'She ____ to school.', options: ['go', 'goes', 'gone'], answer: 'B', explanation: '' }]);
  const quiz = parse({ title: 'G1', passage: ' One.\n\nTwo. ', questions: [q()] });
  assert.equal(quiz.title, 'G1');
  assert.equal(quiz.passage, 'One.\n\nTwo.');
  assert.deepEqual(quiz.warnings, []);
});

test('the answer may be the option text or a letter', () => {
  for (const answer of ['goes', 'GOES', 'B', 'b', 'B.', 'b)', 'B. goes']) assert.equal(first({ answer }).answer, 'B', answer);
  assert.equal(first({ options: ['A. go', 'B. goes'], answer: 'goes' }).answer, 'B');
  assert.equal(first({ options: [1, 2, 3], answer: 2 }).answer, 'B');
});

test('exact option text wins over a letter, and the clash is reported', () => {
  const clash = parse([q({ options: ['B', 'A', 'an'], answer: 'A' })]);
  assert.equal(clash.questions[0].answer, 'B');
  assert.match(clash.warnings[0], /^Câu 1: đáp án "A"/);
  assert.deepEqual(parse([q({ options: ['A', 'an'], answer: 'A' })]).warnings, []);
});

test('a bad question is named', () => {
  const bad = (over, message) => assert.throws(() => parse([q(), q(over)]), message);
  bad({ question: '' }, /Câu 2 thiếu "question"/);
  bad({ answer: '' }, /Câu 2 thiếu "answer"/);
  bad({ options: ['go'] }, /Câu 2 cần từ 2 đến 10 lựa chọn/);
  bad({ options: Array.from({ length: 11 }, (_, i) => `o${i}`), answer: 'o1' }, /Câu 2 cần từ 2 đến 10 lựa chọn/);
  bad({ options: ['go', '', 'goes'] }, /Câu 2: lựa chọn B đang trống/);
  bad({ options: undefined }, /"kind": "gap"/);
  bad({ answer: 'went' }, /Câu 2: đáp án "went" không trùng/);
  bad({ answer: 'D' }, /Câu 2: đáp án "D" không trùng/);
  bad({ kind: 'gap', answer: '...' }, /Câu 2 thiếu "answer"/);
  assert.throws(() => parse([q(), 'x']), /Câu 2 không phải/);
  assert.throws(() => parse({ title: 'x' }), /"questions"/);
  assert.throws(() => parse({ passage: ['a'], questions: [q()] }), /"passage"/);
  assert.throws(() => parseQuizJson('{'), /JSON sai cú pháp/);
});

test('ignored keys are listed once, whatever the number of questions', () => {
  const { warnings } = parse({ level: 'A1', questions: [q({ points: 2 }), q({ points: 1 })] });
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /"level", "points"/);
});

test('ids are unique, and unique ids that already exist are kept', () => {
  const ids = (list) => parse(list.map((id) => q(id === undefined ? {} : { id }))).questions.map((x) => x.id);
  assert.deepEqual(ids([undefined, undefined, undefined]), [1, 2, 3]);
  assert.deepEqual(ids([1, 3]), [1, 3]);
  assert.deepEqual(ids([1, 1, 2]), [1, 4, 2]);
  assert.deepEqual(ids([undefined, 1]), [3, 1]);
  assert.deepEqual(ids([7, '7', 'q3']), [7, 2, 'q3']);
});

test('a gap question needs no options', () => {
  assert.deepEqual(first({ kind: 'gap', options: undefined, accept: ['go ', ''] }), {
    id: 1, kind: 'gap', question: 'She ____ to school.', options: [], answer: 'goes', accept: ['go'], explanation: '',
  });
});

test('evidence missing from the passage is reported', () => {
  const passage = 'Tom’s shop opens\nat nine.  It closes at six.';
  assert.deepEqual(parse({ passage, questions: [q({ evidence: "tom's shop opens at nine." })] }).warnings, []);
  assert.match(parse({ passage, questions: [q({ evidence: 'It closes at five.' })] }).warnings[0], /Câu 1: không tìm thấy "evidence"/);
  assert.match(parse([q({ evidence: 'x' })]).warnings[0], /chưa có "passage"/);
});

test('a saved quiz survives an edit unchanged', () => {
  const quiz = {
    title: 'R1',
    passage: 'One.\n\nTwo "quoted".',
    questions: [
      { id: 1, question: 'a?', options: ['B', 'A'], answer: 'A', explanation: 'x', hint: 'h', translation: 't', knowledgeArea: 'k', evidence: 'One.' },
      { id: 5, kind: 'gap', question: 'b ____', options: [], answer: "it's", accept: ['it is'], explanation: '' },
    ],
  };
  const { warnings, ...again } = parseQuizJson(quizToJson(quiz));
  assert.deepEqual(again, quiz);
  assert.deepEqual(warnings, []);
  assert.ok(!quizToJson({ title: '', passage: '', questions: [quiz.questions[0]] }).includes('"id"'), 'ids 1..n stay out of the JSON');
});

test('every sample is valid without warnings', () => {
  const plain = parseQuizJson(QUIZ_JSON_SAMPLE);
  const reading = parseQuizJson(READING_JSON_SAMPLE);
  assert.deepEqual([plain.warnings, reading.warnings], [[], []]);
  const match = parseQuizJson(MATCHING_JSON_SAMPLE);
  assert.deepEqual([match.warnings, match.questions.map((x) => x.answer)], [[], ['A', 'B']]);
  assert.equal(plain.passage, '');
  assert.ok(reading.passage && reading.questions.every((x) => x.evidence));
});

// Same table as gapAnswersFollowTheSameRuleAsTheWebApp in SubmissionServiceTest.java.
const GAP_CASES = [
  ['goes', 'goes', true],
  ['goes', '  GOES ', true],
  ['goes', 'goes.', true],
  ['goes', 'goes ?!', true],
  ['goes', 'go', false],
  ['goes', 'go es', false],
  ['goes', '', false],
  ['goes', '.', false],
  ["it's", 'it’s', true],
  ["it's", 'its', false],
  ['its', "it's", false],
  ['have been', 'have \t  been', true],
  ['have been', 'have\u00a0been', true],
  ['well-known', 'well known', false],
  ['3.5', '35', false],
  ['Mr. Smith.', 'mr. smith', true],
  ['Đà Nẵng', 'đà nẵng', true],
  ['café', 'cafe', false],
];

test('typed answers are graded strictly', () => {
  for (const [answer, typed, ok] of GAP_CASES) assert.equal(gapAnswerMatches({ answer }, typed), ok, `${answer} / ${typed}`);
  assert.equal(gapAnswerMatches({ answer: 'fifteen', accept: ['15'] }, ' 15. '), true);
});

test('one rule grades both kinds of question', () => {
  assert.equal(quizAnswerMatches({ answer: 'B', options: ['x', 'y'] }, ' b '), true);
  assert.equal(quizAnswerMatches({ answer: 'B', options: ['x', 'y'] }, ''), false);
  assert.equal(quizAnswerMatches({ kind: 'gap', answer: 'goes', options: [] }, 'Goes'), true);
});

test('evidence is marked inside its paragraph', () => {
  const parts = markEvidence('It opens at nine. It closes.\n\nBye.', [{ label: 'Câu 1', text: 'it  closes.' }, { label: 'Câu 2', text: 'nowhere' }]);
  assert.deepEqual(parts, [[{ text: 'It opens at nine. ', labels: [], ends: [] }, { text: 'It closes.', labels: ['Câu 1'], ends: ['Câu 1'] }], [{ text: 'Bye.', labels: [], ends: [] }]]);
  const overlap = markEvidence('One two three', [{ label: 'a', text: 'One two' }, { label: 'b', text: 'two three' }]);
  assert.deepEqual(overlap[0].map((p) => [p.text, p.labels.join(''), p.ends.join('')]), [['One ', 'a', ''], ['two', 'ab', 'a'], [' three', 'b', 'b']]);
  const across = markEvidence('One\ntwo', [{ label: 'a', text: 'one two' }]);
  assert.deepEqual(across.map((p) => p.map((s) => [s.text, s.ends.length])), [[['One', 0]], [['two', 1]]]);
});

test('IELTS statement questions fill in their own options', () => {
  const read = (kind, answer) => first({ kind, answer, options: undefined });
  assert.deepEqual(read('tfng', 'Not Given'), { id: 1, question: 'She ____ to school.', options: ['True', 'False', 'Not Given'], answer: 'C', explanation: '' });
  assert.deepEqual(['True', 'T', true, 'f', 'NG', 'not given'].map((a) => read('tfng', a).answer), ['A', 'A', 'A', 'B', 'C', 'C']);
  assert.deepEqual(['yes', 'Y', 'N', 'NG'].map((a) => read('ynng', a).answer), ['A', 'A', 'B', 'C']);
  assert.throws(() => read('tfng', 'Yes'), /Câu 1: "answer" phải là "True", "False", "Not Given"/);
  const quiz = parse({ title: 'R', passage: 'One.', questions: [q({ kind: 'tfng', answer: 'NG', options: undefined }), q({ kind: 'ynng', answer: 'N', options: undefined })] });
  assert.deepEqual(quiz.warnings, []);
  const json = quizToJson(quiz);
  assert.ok(!json.includes('options') && json.includes('"tfng"'), 'the short form comes back on edit');
  assert.deepEqual(parseQuizJson(json), quiz);
});

test('TOEIC part 5: one sentence, four options, (A)-(D) as printed on the test', () => {
  const { questions, warnings } = parse([
    { question: 'The report ____ by Friday.', options: ['(A) finish', '(B) must finish', '(C) must be finished', '(D) finishing'], answer: '(C)' },
    { question: 'The report ____ by Friday.', options: ['(A) finish', '(B) must be finished'], answer: 'must be finished' },
  ]);
  assert.deepEqual(questions.map((x) => x.answer), ['C', 'B']);
  assert.deepEqual(warnings, []);
  assert.equal(cleanOptionText('(C) must be finished', 'C'), 'must be finished');
});

test('TOEIC part 6: a passage with numbered blanks, a question may be just the number', () => {
  const passage = 'Dear Ms. Lee,\n\nThank you for your (131) ____. It will (132) ____ on Monday.\n(133) ____';
  const quiz = parse({
    passage,
    questions: [
      { question: 131, options: ['order', 'ordered', 'orders', 'ordering'], answer: 'A', evidence: '(131) ____' },
      { question: '(132)', options: ['ship', 'shipped', 'shipping', 'ships'], answer: 'ship' },
      { question: '(133)', options: ['Please call us with any questions.', 'He was late.', 'The shop is closed.', 'It is red.'], answer: 'A' },
    ],
  });
  assert.deepEqual(quiz.warnings, []);
  assert.deepEqual(quiz.questions.map((x) => [x.question, x.answer]), [['131', 'A'], ['(132)', 'A'], ['(133)', 'A']]);
  assert.equal(markEvidence(quiz.passage, [{ label: 'Câu 1', text: '(131) ____' }])[1][1].text, '(131) ____');
});

test('TOEIC part 7: several texts in one passage, each kept as its own paragraphs', () => {
  const quiz = parse({
    passage: 'Email 1\nThe meeting is on May 3.\n\nEmail 2\nMay 3 is fine.',
    questions: [q({ question: 'When is the meeting?', options: ['May 1', 'May 2', 'May 3', 'May 4'], answer: 'May 3', evidence: 'The meeting is on May 3.' })],
  });
  assert.deepEqual(quiz.warnings, []);
  assert.equal(markEvidence(quiz.passage, []).length, 4);
});

const HEADINGS = ['Early trade', 'A new road', 'The cost', 'Who came', 'Food', 'Later years'];
const matching = (over = {}) => ({ title: 'M', options: HEADINGS, questions: [{ question: 'Paragraph 1', answer: 'The cost' }, { question: 'Paragraph 2', answer: 'F' }], ...over });

test('IELTS matching: one list of options for every question without its own', () => {
  const quiz = parse(matching());
  assert.deepEqual(quiz.questions.map((x) => [x.options, x.answer]), [[HEADINGS, 'C'], [HEADINGS, 'F']]);
  assert.deepEqual(quiz.warnings, []);
  const json = quizToJson(quiz);
  assert.equal(json.match(/"options"/g).length, 1);
  assert.deepEqual(JSON.parse(json).options, HEADINGS);
  assert.deepEqual(parseQuizJson(json), quiz);
});

test('a shared list stays shared beside gaps, statements and questions with their own options', () => {
  const quiz = parse(matching({ questions: [...matching().questions, { kind: 'gap', question: 'x ____', answer: 'y' }, { kind: 'tfng', question: 'z', answer: 'T' }, q()] }));
  assert.deepEqual(quiz.questions[4].options, ['go', 'goes', 'gone']);
  assert.deepEqual(quiz.warnings, []);
  const json = quizToJson(quiz);
  assert.equal(json.match(/"options"/g).length, 2);
  assert.deepEqual(parseQuizJson(json), quiz);
});

test('a shared list is checked once, and named when no question uses it', () => {
  assert.throws(() => parse(matching({ options: ['one'] })), /^Error: "options" chung cần từ 2 đến 10/);
  assert.throws(() => parse(matching({ options: ['one', '', 'two'] })), /"options" chung: lựa chọn B đang trống/);
  assert.equal(parse(matching({ options: ['Dan', 'Eva', 'dan'], questions: [{ question: 'a', answer: 'Eva' }, { question: 'b', answer: 'Eva' }] })).warnings.length, 1);
  assert.match(parse({ options: HEADINGS, questions: [q()] }).warnings.join(), /"options"/);
});

test('only matching questions share: a short list repeated here and there stays with its questions', () => {
  const be = ['am', 'is', 'are'];
  const mixed = [q({ options: be, answer: 'is' }), q({ options: be, answer: 'are' }), q()];
  assert.equal(sharedOptions(parse(mixed).questions), undefined);
  assert.deepEqual(sharedOptions(parse(mixed.slice(0, 2)).questions), be);
  assert.equal(sharedOptions(parse([q()]).questions), undefined);
  const twoLists = [HEADINGS, HEADINGS, HEADINGS.map((h) => h + '!'), HEADINGS.map((h) => h + '!'), HEADINGS.map((h) => h + '!')];
  assert.equal(sharedOptions(parse(twoLists.map((options) => q({ options, answer: 'A' }))).questions)[0], 'Early trade!');
});

test('ten options, A to J, survive an edit', () => {
  const options = Array.from({ length: 10 }, (_, i) => `choice ${i}`);
  const quiz = parse([q({ options, answer: 'J' })]);
  assert.equal(quiz.questions[0].answer, 'J');
  const { questions } = parseQuizJson(quizToJson(quiz));
  assert.deepEqual(questions, quiz.questions);
});

test('headings numbered i, ii, iii: the numeral is the answer, not the letter I', () => {
  const options = ['i. One', 'ii. Two', 'iii. Three', 'iv. Four', 'v. Five', 'vi. Six', 'vii. Seven', 'viii. Eight', 'ix. Nine'];
  const quiz = parse({ options, questions: ['i', 'IV', '(ix)', 'ii. Two', 'Three', 'B'].map((answer) => ({ question: 'Paragraph', answer })) });
  assert.deepEqual(quiz.questions.map((x) => x.answer), ['A', 'D', 'I', 'B', 'C', 'B']);
  assert.deepEqual(parseQuizJson(quizToJson(quiz)).questions, quiz.questions);
});

test('keys pick only options that are there', () => {
  assert.deepEqual(['1', '4', '5', 'a', 'D', 'e', '0', 'Enter', 'F1'].map((k) => optionForKey(k, 4)), ['A', 'D', '', 'A', 'D', '', '', '', '']);
  assert.deepEqual(['9', 'j', 'k'].map((k) => optionForKey(k, 10)), ['I', 'J', '']);
});

test('editing a saved quiz never moves the right answer, however odd its options are', () => {
  const lists = [
    ['A. an', 'B. a', 'C. the', 'D. some'], ['(A) b', '(B) a'], ['B', 'A'], ['A. B', 'B. A'], ['b', 'c', 'd', 'a'], ['x', 'A', 'A. x'],
    ['D. A', 'A', 'B. C'], ['i. A', 'ii. B', 'iii. i'], ['1', '2', '3'], ['go', 'go', 'goes'], ['I', 'you', 'he', 'she', 'it', 'we', 'they', 'x', 'y'],
    ['i. a', 'ii. b', 'iii. c', 'iv. d', 'v. e', 'vi. f', 'vii. g', 'viii. h', 'ix. i'],
  ];
  for (const options of lists) {
    options.forEach((_, i) => {
      const answer = String.fromCharCode(65 + i);
      const json = quizToJson({ title: 'x', questions: [{ id: 1, question: 'q', options, answer, explanation: '' }] });
      assert.equal(parseQuizJson(json).questions[0].answer, answer, json);
    });
  }
});

test('a saved lesson keeps its ids when a question is added above them', () => {
  const saved = parse([q({ question: 'one' }), q({ question: 'two' })]);
  const json = JSON.parse(quizToJson(saved, { withIds: true }));
  json.questions.unshift(q({ question: 'new' }));
  assert.deepEqual(parse(json).questions.map((x) => [x.question, x.id]), [['new', 4], ['one', 1], ['two', 2]]);
});

test('odd options that were saved before only give a warning', () => {
  const saved = [
    { id: 1, question: 'a', options: ['only'], answer: 'A', explanation: '' },
    { id: 2, question: 'b', options: ['x', '', 'z'], answer: 'C', explanation: '' },
    { id: 3, question: 'c', options: Array.from({ length: 12 }, (_, i) => `o${i}`), answer: 'L', explanation: '' },
  ];
  const json = quizToJson({ title: 't', questions: saved }, { withIds: true });
  assert.throws(() => parseQuizJson(json), /Câu 1 cần từ 2/);
  const quiz = parseQuizJson(json, saved);
  assert.deepEqual(quiz.questions, saved);
  assert.equal(quiz.warnings.length, 3);
  assert.throws(() => parseQuizJson(json.replace('"x"', '"new"'), saved), /Câu 2: lựa chọn B đang trống/);
});
