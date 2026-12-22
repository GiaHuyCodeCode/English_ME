import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_SPEAKER, clipKeyOf, dropStaleClips, isClipCurrent, parseScript, splitSentences } from '../lib/tts/script.ts';
import { assembleClips } from '../lib/tts/assemble.ts';
import { encodeMp3 } from '../lib/tts/encode-mp3.ts';
import { assignVoices, VOICES } from '../lib/tts/voices.ts';
import { createKokoro } from '../lib/tts/kokoro-client.ts';
import { prepareText, toPhonemes, toTokens } from '../../public/tts/kokoro-text.mjs';

test('a conversation becomes sentences with speakers', () => {
  const r = parseScript(`A: Good morning, Riverside Sports Centre. How can I help you?\nB: Hello, I'd like to book two tickets.\nThey are for Thursday evening.\n\nAnna Lee: That is no problem at all.`);
  assert.equal(r.error, undefined);
  assert.deepEqual(r.speakers, ['A', 'B', 'Anna Lee']);
  assert.deepEqual(r.sentences.map((s) => `${s.speaker}|${s.text}`), [
    'A|Good morning, Riverside Sports Centre.', 'A|How can I help you?', "B|Hello, I'd like to book two tickets.",
    'B|They are for Thursday evening.', 'Anna Lee|That is no problem at all.',
  ]);
});

test('a script without names has one reader, and a clock time is not a name', () => {
  const r = parseScript('We leave early.\nMeet me at 7: the bus is quick.\nAt 7:30 we go home.');
  assert.deepEqual(r.speakers, [DEFAULT_SPEAKER]);
  assert.equal(parseScript(' \n').error, 'Kịch bản chưa có câu nào.');
});

test('sentences are not cut inside names, times and prices', () => {
  assert.deepEqual(splitSentences('Mr. Smith arrives at 7.30 a.m. on Monday. It costs £4.50. Ask Dr. J. Brown!'), [
    'Mr. Smith arrives at 7.30 a.m. on Monday.', 'It costs £4.50.', 'Ask Dr. J. Brown!',
  ]);
  assert.deepEqual(splitSentences('So do I. Let us go now... or later? "Yes, please." She left.'), [
    'So do I.', 'Let us go now... or later?', '"Yes, please."', 'She left.',
  ]);
});

test('very short sentences join a neighbour of the same speaker only', () => {
  assert.deepEqual(parseScript('A: Yes. Of course. I can do that.\nB: Great!\nA: See you on Friday. Bye.').sentences.map((s) => s.text), [
    'Yes. Of course.', 'I can do that.', 'Great!', 'See you on Friday. Bye.',
  ]);
});

test('more than four speakers is refused with their names', () => {
  assert.match(parseScript('A: One two three.\nB: One two three.\nC: One two three.\nD: One two three.\nE: One two three.').error, /5 người nói \(A, B, C, D, E\)/);
});

test('each speaker gets a different voice and choices are kept', () => {
  const v = assignVoices(['A', 'B', 'C'], { B: VOICES[0].id, C: 'gone' });
  assert.equal(v.B, VOICES[0].id);
  assert.equal(new Set(Object.values(v)).size, 3);
});

test('audio is taken off a sentence whose text changed', () => {
  const made = { id: 1, text: 'Two | tickets', startTime: 1, endTime: 2, audioUrl: '/api/media/a', voice: 'bf_emma' };
  made.clipKey = clipKeyOf(made, 'bf_emma', 1);
  assert.equal(isClipCurrent(made), true);
  const [kept, edited, respoken, link] = dropStaleClips([
    made, { ...made, text: 'Three tickets' }, { ...made, sayAs: 'too tickets' }, { id: 2, text: 'x', startTime: 3, audioUrl: 'https://youtu.be/abcdefghijk' },
  ]);
  assert.deepEqual(kept, made);
  assert.equal(edited.audioUrl, '');
  assert.equal(edited.endTime, undefined);
  assert.equal(respoken.audioUrl, '');
  assert.equal(link.audioUrl, '', 'a hand-typed link is dropped');
});

test('joined clips keep every sentence inside its own time range', () => {
  const rate = 1000;
  const clip = (n) => { const a = new Float32Array(n + 400); a.fill(0.5, 200, 200 + n); return a; };
  const { pcm, cues } = assembleClips([clip(1000), clip(500), clip(800)], rate);
  assert.equal(cues.length, 3);
  const loud = (a, b) => pcm.slice(Math.round(a * rate), Math.round(b * rate)).reduce((n, x) => n + (x ? 1 : 0), 0);
  assert.deepEqual(cues.map((c) => loud(c.start, c.end)), [1000, 500, 800]);
  assert.ok(cues[0].start >= 0 && cues[2].end <= pcm.length / rate + 1e-9);
  for (let i = 1; i < 3; i++) assert.ok(cues[i].start > cues[i - 1].end);
});

test('the recording is a real MP3 of the right size', async () => {
  const pcm = Float32Array.from({ length: 24000 * 2 }, (_, i) => Math.sin(i / 20) * 2);
  const bytes = new Uint8Array(await (await encodeMp3(pcm, 24000)).arrayBuffer());
  assert.equal(bytes[0], 0xff);
  assert.equal(bytes[1] & 0xe0, 0xe0);
  assert.ok(Math.abs(bytes.length - 16000) < 1500, String(bytes.length));
});

test('numbers are read the way people say them', () => {
  const cases = {
    'Call 020 7946 0958.': 'Call oh two oh, seven nine four six, oh nine five eight.',
    'Room 077 now': 'Room oh seven seven now',
    'It is £15.50.': 'It is 15 pounds 50.',
    'It is £1.': 'It is 1 pound.',
    'It costs $20.': 'It costs 20 dollars.',
    'Come at 7.30 on Monday.': 'Come at 7 30 on Monday.',
    'Come at 10:00.': "Come at 10 o'clock.",
    'It opens 10:05 a.m. daily': 'It opens 10 oh 5 AM daily',
    'In 1995 and 2024': 'In 19 95 and 20 24',
    'About 1,250 people': 'About 1250 people',
    'It cost £12,500 then': 'It cost 12500 pounds then',
    'It is 3.14 long': 'It is 3 point 1 4 long',
    'Mr. Hall and Mrs. Hall': 'Mister Hall and Missus Hall',
    'pages 10-15': 'pages 10 to 15',
  };
  for (const [from, to] of Object.entries(cases)) assert.equal(prepareText(from), to);
});

test('phonemes keep punctuation, pick the accent and become known tokens', async () => {
  const asked = [];
  const fake = async (t, lang) => { asked.push(lang); return [t.trim()]; };
  assert.equal(await toPhonemes('hello, you!', 'bf_emma', fake), 'hello, you!');
  assert.deepEqual(asked, ['en', 'en']);
  asked.length = 0;
  await toPhonemes('hi', 'af_heart', fake);
  assert.deepEqual(asked, ['en-us']);
  assert.equal(toTokens('hello, 漢').length, 7);
});

function fakeWorker(log, behaviour) {
  const w = { terminate: () => log.push('end'), postMessage: (m) => { log.push(m.type); queueMicrotask(() => behaviour(w, m)); } };
  return w;
}

test('two sentences are made at once and one failure does not stop the others', async () => {
  const log = [];
  const k = createKokoro(() => {}, () => fakeWorker(log, (w, m) => {
    if (m.type === 'load') w.onmessage({ data: { type: 'ready' } });
    else if (m.text === 'bad') w.onmessage({ data: { type: 'error', message: 'quá dài' } });
    else w.onmessage({ data: { type: 'clip', pcm: new Float32Array([m.speed]) } });
  }), 8);
  const r = await Promise.allSettled(['a', 'bad', 'c'].map((t, i) => k.generate(t, 'v', i)));
  assert.deepEqual(r.map((x) => x.status), ['fulfilled', 'rejected', 'fulfilled']);
  assert.equal(log.filter((x) => x === 'load').length, 2);
});

test('a failed download can be retried, and stopping rejects what is waiting', async () => {
  let tries = 0;
  const k = createKokoro(() => {}, () => fakeWorker([], (w, m) => {
    if (m.type === 'load') w.onmessage({ data: tries++ === 0 ? { type: 'error', message: 'mạng' } : { type: 'ready' } });
  }), 1);
  await assert.rejects(k.ready(), /mạng/);
  await k.ready();
  const waiting = [k.generate('a', 'v', 1), k.generate('b', 'v', 1)];
  await new Promise((r) => setTimeout(r, 5));
  k.dispose();
  for (const r of await Promise.allSettled(waiting)) assert.equal(r.status, 'rejected');
});

test('stopping during the download ends the worker at once', async () => {
  const log = [];
  const k = createKokoro(() => {}, () => fakeWorker(log, () => {}), 8);
  const waiting = k.generate('a', 'v', 1);
  k.dispose();
  await assert.rejects(waiting, /dừng/);
  assert.deepEqual(log, ['load', 'end']);
});
