import test from 'node:test';
import assert from 'node:assert/strict';
import { extractVideoId } from '../lib/youtube-script.ts';
import { sentenceClip, wholeClip } from '../lib/lesson-audio.ts';
import { dropStaleClips } from '../lib/tts/script.ts';

test('video ids come from every common link shape and nothing else', () => {
  const id = 'dQw4w9WgXcQ';
  for (const u of [`https://www.youtube.com/watch?v=${id}`, `youtube.com/watch?v=${id}&t=30s`, `https://www.youtube.com/watch?list=x&v=${id}`, `https://youtu.be/${id}?si=abc`, `https://www.youtube.com/embed/${id}`, `https://www.youtube.com/shorts/${id}`, `https://m.youtube.com/live/${id}`, `  https://www.youtube-nocookie.com/embed/${id} `])
    assert.equal(extractVideoId(u), id, u);
  for (const u of ['', 'hello', 'https://vimeo.com/123456789', 'https://www.youtube.com/watch?v=short', 'https://evil.com/youtu.be/dQw4w9WgXcQ', 'https://www.youtube.com/watch?v=dQw4w9WgXcQextra'])
    assert.equal(extractVideoId(u), null, u);
});

const clip = (id, startTime, endTime) => ({ id, text: `Line ${id}.`, startTime, endTime, videoId: 'dQw4w9WgXcQ' });

test('a youtube sentence is a clip of the video and a whole lesson plays straight through', () => {
  const sentences = [clip(1, 5, 8), clip(2, 8, 11), clip(3, 11, 17)];
  assert.deepEqual(sentenceClip(sentences[0]), { url: 'youtube:dQw4w9WgXcQ', start: 5, end: 8, videoId: 'dQw4w9WgXcQ' });
  assert.deepEqual(wholeClip(sentences), { url: 'youtube:dQw4w9WgXcQ', start: 5, end: 17, videoId: 'dQw4w9WgXcQ' });
  assert.equal(sentenceClip({ ...sentences[0], videoId: 'bad' }), null);
  assert.deepEqual(wholeClip([sentences[0], sentences[2]]), { url: 'youtube:dQw4w9WgXcQ', start: 5, end: 17, videoId: 'dQw4w9WgXcQ' }, 'pauses in a video are fine');
  assert.equal(wholeClip([sentences[2], sentences[0]]), null, 'reordered sentences are not');
});

test('saving keeps a valid video clip and drops a broken one', () => {
  const sentences = [clip(1, 5, 11)];
  assert.deepEqual(dropStaleClips(sentences), sentences);
  const [broken] = dropStaleClips([{ ...sentences[0], endTime: 5 }]);
  assert.equal(broken.videoId, undefined);
  assert.equal(broken.startTime, 0);
});
