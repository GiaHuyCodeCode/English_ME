import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

// speechSynthesis.cancel() blocks Safari's main thread: it must only run when there is speech to cancel,
// or the hero hitches on landing (the word changes there and stops the audio).
const calls = [];
const synth = {
  speaking: false,
  pending: false,
  cancel: () => calls.push('cancel'),
  speak: () => calls.push('speak'),
  getVoices: () => [],
};
const code = ts.transpileModule(readFileSync(new URL('../lib/audio.ts', import.meta.url), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const module = { exports: {} };
runInNewContext(code, {
  module, exports: module.exports, require: () => ({ killed: () => false, IS_ENGLISH: true, LANGUAGE: { locale: 'en-US' } }), setTimeout, clearTimeout, setInterval, clearInterval,
  window: { speechSynthesis: synth },
  navigator: { userAgent: 'Macintosh Safari' },
  SpeechSynthesisUtterance: class {},
});
const { audioManager } = module.exports;

audioManager.stop();
audioManager.speak('apple');
assert.deepEqual(calls, ['speak'], 'idle synthesizer: no cancel()');

for (const busy of ['speaking', 'pending']) {
  calls.length = 0;
  synth[busy] = true;
  audioManager.speak('pear');
  assert.deepEqual(calls, ['cancel', 'speak'], `${busy}: cancel once before the new word`);
  synth[busy] = false;
}
