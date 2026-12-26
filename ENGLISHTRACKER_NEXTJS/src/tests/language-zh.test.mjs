import assert from 'node:assert/strict';
import test from 'node:test';

process.env.NEXT_PUBLIC_APP_LANGUAGE = 'zh';
const { canPlayWhole, sentenceClip } = await import('../lib/lesson-audio.ts');
const { pickVoice } = await import('../lib/audio.ts');

const aiSentence = { id: 1, text: '你好', audioUrl: '/api/media/a', startTime: 0, endTime: 1, voice: 'af_heart' };

test('AI voice files are never played on a Chinese server, the device reads instead', () => {
  assert.equal(sentenceClip(aiSentence), null);
  assert.equal(canPlayWhole([aiSentence]), true);
  assert.equal(canPlayWhole([]), false);
});

test('only a Mandarin voice is chosen, never another language', () => {
  const v = (name, lang) => ({ name, lang });
  const en = v('Samantha', 'en-US');
  assert.equal(pickVoice([en, v('Sinji', 'zh-HK'), v('Meijia', 'zh-TW')], 'zh-CN').name, 'Meijia');
  assert.equal(pickVoice([en, v('Meijia', 'zh-TW'), v('Tingting', 'zh_CN')], 'zh-CN').name, 'Tingting');
  assert.equal(pickVoice([en, v('Sinji', 'zh-HK')], 'zh-CN'), null);
});
