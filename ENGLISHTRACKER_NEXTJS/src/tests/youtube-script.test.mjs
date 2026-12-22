import test from 'node:test';
import assert from 'node:assert/strict';
import { extractVideoId, parseTimedScript } from '../lib/youtube-script.ts';
import { sentenceClip, wholeClip } from '../lib/lesson-audio.ts';
import { dropStaleClips } from '../lib/tts/script.ts';

test('video ids come from every common link shape and nothing else', () => {
  const id = 'dQw4w9WgXcQ';
  for (const u of [`https://www.youtube.com/watch?v=${id}`, `youtube.com/watch?v=${id}&t=30s`, `https://www.youtube.com/watch?list=x&v=${id}`, `https://youtu.be/${id}?si=abc`, `https://www.youtube.com/embed/${id}`, `https://www.youtube.com/shorts/${id}`, `https://m.youtube.com/live/${id}`, `  https://www.youtube-nocookie.com/embed/${id} `])
    assert.equal(extractVideoId(u), id, u);
  for (const u of ['', 'hello', 'https://vimeo.com/123456789', 'https://www.youtube.com/watch?v=short', 'https://evil.com/youtu.be/dQw4w9WgXcQ', 'https://www.youtube.com/watch?v=dQw4w9WgXcQextra'])
    assert.equal(extractVideoId(u), null, u);
});

test('timed lines become sentences that end where the next begins', () => {
  const { sentences, warnings } = parseTimedScript('0:05 Good morning.\n0:08.5 A: How can I help?\n[0:12] B: Two tickets, please.\n1:02:30 - Thanks.', 'dQw4w9WgXcQ');
  assert.deepEqual(warnings, []);
  assert.deepEqual(sentences.map((s) => [s.text, s.startTime, s.endTime, s.speaker]), [
    ['Good morning.', 5, 8.5, undefined], ['How can I help?', 8.5, 12, 'A'], ['Two tickets, please.', 12, 27, 'B'], ['Thanks.', 3750, 3756, undefined]]);
  assert.equal(sentences[0].videoId, 'dQw4w9WgXcQ');
  assert.deepEqual(sentences.map((s) => s.id), [1, 2, 3, 4]);
});

test('bad lines are reported and the rest still make a lesson', () => {
  const { sentences, warnings } = parseTimedScript('hello there\n0:10 One.\n0:10 Same time.\n0:05 Going back.\n0:20\n0:75 Bad seconds.\n\n0:30 Two.', 'dQw4w9WgXcQ');
  assert.deepEqual(sentences.map((s) => s.text), ['One.', 'Two.']);
  assert.equal(warnings.length, 5);
  assert.equal(parseTimedScript('', 'dQw4w9WgXcQ').sentences.length, 0);
});

test('a youtube sentence is a clip of the video and a whole lesson plays straight through', () => {
  const { sentences } = parseTimedScript('0:05 One.\n0:08 Two.\n0:11 Three.', 'dQw4w9WgXcQ');
  assert.deepEqual(sentenceClip(sentences[0]), { url: 'youtube:dQw4w9WgXcQ', start: 5, end: 8, videoId: 'dQw4w9WgXcQ' });
  assert.deepEqual(wholeClip(sentences), { url: 'youtube:dQw4w9WgXcQ', start: 5, end: 17, videoId: 'dQw4w9WgXcQ' });
  assert.equal(sentenceClip({ ...sentences[0], videoId: 'bad' }), null);
  assert.equal(wholeClip([sentences[0], sentences[2]]), null, 'a removed sentence breaks the straight play');
});

test('saving keeps a valid video clip and drops a broken one', () => {
  const { sentences } = parseTimedScript('0:05 One.', 'dQw4w9WgXcQ');
  assert.deepEqual(dropStaleClips(sentences), sentences);
  const [broken] = dropStaleClips([{ ...sentences[0], endTime: 5 }]);
  assert.equal(broken.videoId, undefined);
  assert.equal(broken.startTime, 0);
});
