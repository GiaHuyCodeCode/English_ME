import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { useSentenceAudio } from '../hooks/useSentenceAudio.ts';

const sentences = [{ id: 1, text: 'Hi.', startTime: 0, endTime: 1, audioUrl: '/api/media/a' }];

/** The hook's own functions, taken from one server render. */
function hook() {
  let api;
  renderToString(createElement(() => { api = useSentenceAudio(); return null; }));
  return api;
}
const settle = () => new Promise((r) => { setTimeout(r, 5); });

test('a listen counts only when the sound really starts', async () => {
  let refuse = true;
  globalThis.Audio = class {
    pause() {}
    async play() {
      if (refuse) throw Object.assign(new Error('tap first'), { name: 'NotAllowedError' });
    }
  };
  globalThis.fetch = async () => ({ ok: true, blob: async () => new Blob(['x']) });
  const audio = hook();
  let started = 0;
  audio.playWhole(sentences, 1, () => { started++; });
  await settle();
  assert.equal(started, 0, 'blocked by the browser');

  refuse = false;
  audio.playWhole(sentences, 1, () => { started++; });
  await settle();
  assert.equal(started, 1);
  audio.playWhole(sentences, 1, () => { started++; });
  audio.stop();
  await settle();
  assert.equal(started, 1, 'stopped before any sound');
});
