import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

const contexts = [];
class AudioContextMock {
  currentTime = 10;
  sampleRate = 48000;
  destination = {};
  sources = [];
  gains = [];
  closed = false;
  state = 'running';
  resumedCount = 0;
  constructor() { contexts.push(this); }
  resume() {
    this.resumedCount += 1;
    this.state = 'running';
    return Promise.resolve();
  }
  param(target) {
    return {
      setValueAtTime(value, time) {
        assert.ok(Number.isFinite(value) && time >= 10);
        if (target) target.push(value);
      },
      exponentialRampToValueAtTime(value, time) {
        assert.ok(value > 0 && time > 10);
      },
    };
  }
  source() {
    const freqValues = [];
    const source = {
      freqValues,
      connect() {},
      frequency: this.param(freqValues),
      start(time) { this.startTime = time; },
      stop(time) { assert.ok(time > this.startTime); this.stopTime = time; },
    };
    this.sources.push(source);
    return source;
  }
  createOscillator() { return this.source(); }
  createBufferSource() { return this.source(); }
  createBiquadFilter() { return { connect() {}, frequency: this.param() }; }
  createGain() {
    const gainValues = [];
    const node = { connect() {}, gainValues, gain: this.param(gainValues) };
    this.gains.push(node);
    return node;
  }
  createBuffer(channels, length) {
    assert.equal(channels, 1);
    return { getChannelData: () => new Float32Array(length) };
  }
  close() { this.closed = true; this.state = 'closed'; return Promise.resolve(); }
}

const source = readFileSync(new URL('../lib/audio.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const storage = new Map();
const window = {
  AudioContext: AudioContextMock,
  speechSynthesis: { speaking: false, getVoices: () => [], cancel: () => {} },
  localStorage: {
    getItem: (key) => (storage.has(key) ? storage.get(key) : null),
    setItem: (key, val) => storage.set(key, String(val)),
  },
};
const exports = {};
const intervals = new Map();
let nextId = 1;
const timers = {
  setInterval: (fn) => { intervals.set(nextId, fn); return nextId++; },
  clearInterval: (id) => { intervals.delete(id); },
};
runInNewContext(compiled, { exports, window, ...timers, require: () => ({ killed: () => false }) });
const audio = exports.audioManager;

// 1. Single shared AudioContext reused across all SFX (no close per SFX, no leak)
for (const method of ['playDashSlash', 'playBusterLaser', 'playRankCrack', 'playBossWarning', 'playArmorUp']) {
  audio[method]();
}
assert.equal(contexts.length, 1, 'all battle SFX reuse one shared AudioContext');
const sharedCtx = contexts[0];
assert.equal(sharedCtx.closed, false, 'shared AudioContext must not be closed per SFX');

// Suspended context resumes automatically
sharedCtx.state = 'suspended';
audio.playDashSlash();
assert.equal(sharedCtx.resumedCount, 1, 'suspended sharedCtx must call resume()');
assert.equal(sharedCtx.state, 'running');

const sourcesBeforeCharge = sharedCtx.sources.length;
audio.playBusterLaser(2);
assert.equal(sharedCtx.sources.length - sourcesBeforeCharge, 2, 'charged laser adds bass');
assert.equal(contexts.length, 1, 'charged laser still uses the same shared AudioContext');

// 2. TTS ducking: battle SFX plays when speechSynthesis.speaking === true, at reduced volume
sharedCtx.gains.length = 0;
window.speechSynthesis.speaking = false;
audio.playSkillSlash();
const normalVolumes = sharedCtx.gains.map((g) => g.gainValues[0]);
assert.ok(normalVolumes.length > 0);

sharedCtx.gains.length = 0;
window.speechSynthesis.speaking = true;
audio.playSkillSlash();
const duckedVolumes = sharedCtx.gains.map((g) => g.gainValues[0]);
assert.equal(duckedVolumes.length, normalVolumes.length, 'SFX still plays while TTS is speaking');
for (let i = 0; i < normalVolumes.length; i++) {
  assert.ok(duckedVolumes[i] < normalVolumes[i], 'SFX volume is ducked while TTS speaks');
  assert.ok(Math.abs(duckedVolumes[i] / normalVolumes[i] - 0.35) < 1e-6, 'duck factor is 0.35');
}
window.speechSynthesis.speaking = false;

// 3. Mute flag (et_sfx_muted === 'true') silences SFX and music
storage.set('et_sfx_muted', 'true');
const countWhileMuted = sharedCtx.sources.length;
audio.playSuccess();
audio.playError();
audio.playCombo();
audio.playSkillCosmic();
audio.playBossSmash();
audio.playTransform();
audio.playStageClear();
assert.equal(sharedCtx.sources.length, countWhileMuted, 'muted state suppresses all SFX');
storage.set('et_sfx_muted', 'false');

// 4. All 8 new SFX methods + playHeroSkill + playBossSkill work without throw
const newMethods = [
  'playSkillSlash',
  'playSkillBlitz',
  'playSkillDragon',
  'playSkillCosmic',
  'playBossSmash',
  'playBossFreeze',
  'playTransform',
  'playStageClear',
];
for (const m of newMethods) {
  const before = sharedCtx.sources.length;
  assert.doesNotThrow(() => audio[m]());
  assert.ok(sharedCtx.sources.length > before, `${m} must emit audio nodes`);
}

for (const heroSkill of [
  'slash',
  'palmStrike',
  'cyberThrust',
  'rapidBarrage',
  'dragonTail',
  'dragonImpact',
  'cosmicNova',
  'xCrossFinish',
]) {
  const before = sharedCtx.sources.length;
  assert.doesNotThrow(() => audio.playHeroSkill(heroSkill));
  assert.ok(sharedCtx.sources.length > before, `playHeroSkill(${heroSkill}) emits audio`);
}

for (const bossSkill of [
  'mossSmash',
  'vineWhip',
  'frostBash',
  'ruinCleave',
  'voidMeteor',
  'gorgonGlare',
  'iceSpike',
  'abyssalGaze',
  'voltLance',
  'empShock',
  'thunderDash',
]) {
  const before = sharedCtx.sources.length;
  assert.doesNotThrow(() => audio.playBossSkill(bossSkill));
  assert.ok(sharedCtx.sources.length > before, `playBossSkill(${bossSkill}) emits audio`);
}

// Missing AudioContext & SSR safety for new methods
const origAudioCtx = window.AudioContext;
delete window.AudioContext;
for (const m of newMethods) {
  assert.doesNotThrow(() => audio[m]());
}
assert.doesNotThrow(() => audio.playHeroSkill('cosmicNova'));
assert.doesNotThrow(() => audio.playBossSkill('gorgonGlare'));
window.AudioContext = origAudioCtx;

const server = {};
runInNewContext(compiled, { exports: server, require: () => ({ killed: () => false }) });
for (const m of ['playBossWarning', ...newMethods]) {
  assert.doesNotThrow(() => server.audioManager[m]());
}
assert.doesNotThrow(() => server.audioManager.playHeroSkill('dragonImpact'));
assert.doesNotThrow(() => server.audioManager.playBossSkill('voidMeteor'));

// 5. Pitch escalation + adaptive BPM (100, 112, 124, 138)
const lastFreq = () => sharedCtx.sources.at(-1).freqValues[0];
audio.resetPitch();
audio.playSuccess();
const base = lastFreq();
audio.setStreak(3);
audio.playSuccess();
assert.ok(Math.abs(lastFreq() / base - 2 ** (3 / 12)) < 1e-9, 'three semitones up');
audio.setStreak(99);
audio.playSuccess();
assert.ok(Math.abs(lastFreq() / base - 2) < 1e-9, 'capped at one octave');
audio.setStreak(5);
audio.playError();
audio.playSuccess();
assert.equal(lastFreq(), base, 'playError resets pitch');

const beforeMusic = contexts.length;
audio.startBattleMusic(0);
assert.equal(contexts.length, beforeMusic, 'battle music reuses sharedCtx');
assert.equal(intervals.size, 1);
const tick = [...intervals.values()][0];
tick();
const beatGap = () => {
  sharedCtx.sources.length = 0;
  for (let i = 0; i < 12; i++) { sharedCtx.currentTime += 0.15; tick(); }
  const bass = sharedCtx.sources.filter((_, i) => i % 2 === 0).map((n) => n.startTime);
  return bass[1] - bass[0];
};
assert.ok(Math.abs(beatGap() - 60 / 104) < 1e-9, '104 BPM');
for (const [stage, bpm] of [[1, 120], [2, 136], [3, 136], [9, 136], [-1, 104]]) {
  audio.startBattleMusic(stage);
  assert.equal(contexts.length, beforeMusic, 'tempo change reuses context');
  assert.ok(Math.abs(beatGap() - 60 / bpm) < 1e-9, bpm + ' BPM');
}

// Music silent while TTS speaks or muted
window.speechSynthesis.speaking = true;
sharedCtx.sources.length = 0;
sharedCtx.currentTime += 10;
tick();
assert.equal(sharedCtx.sources.length, 0, 'music silent while speech plays');
window.speechSynthesis.speaking = false;

storage.set('et_sfx_muted', 'true');
sharedCtx.sources.length = 0;
sharedCtx.currentTime += 10;
tick();
assert.equal(sharedCtx.sources.length, 0, 'music silent while muted');
storage.set('et_sfx_muted', 'false');

audio.stopBattleMusic();
assert.equal(intervals.size, 0);
assert.equal(sharedCtx.closed, false, 'stopBattleMusic keeps sharedCtx alive for SFX');
assert.doesNotThrow(() => audio.stopBattleMusic());

const server2 = {};
runInNewContext(compiled, { exports: server2, require: () => ({ killed: () => false }) });
assert.doesNotThrow(() => { server2.audioManager.startBattleMusic(1); server2.audioManager.stopBattleMusic(); });
console.log('Battle audio: sharedCtx, mute sync, TTS ducking, 8 chiptune SFX, pitch & BPM passed.');

// Every presentation cue honours speech ducking, mute and the shared context.
for (const cue of ['parry', 'revive', 'mastered', 'overtake', 'finish']) {
  window.speechSynthesis.speaking = false;
  sharedCtx.gains.length = 0;
  audio.playBattleCue(cue);
  const normal = sharedCtx.gains.map((g) => g.gainValues[0]);
  assert.ok(normal.length > 0, cue + ' emits audio');
  window.speechSynthesis.speaking = true;
  sharedCtx.gains.length = 0;
  audio.playBattleCue(cue);
  const quiet = sharedCtx.gains.map((g) => g.gainValues[0]);
  assert.equal(quiet.length, normal.length);
  quiet.forEach((volume, i) => assert.ok(Math.abs(volume / normal[i] - 0.35) < 1e-6));
  storage.set('et_sfx_muted', 'true');
  const count = sharedCtx.sources.length;
  audio.playBattleCue(cue);
  assert.equal(sharedCtx.sources.length, count);
  storage.set('et_sfx_muted', 'false');
  assert.doesNotThrow(() => server.audioManager.playBattleCue(cue));
}
window.speechSynthesis.speaking = false;
assert.equal(contexts.length, 1, 'presentation cues share the existing AudioContext');
