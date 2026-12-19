import assert from 'node:assert/strict';
import test from 'node:test';
import { createMusicDirector, playVoiceClip } from '../lib/audio/music-duck.ts';
import { parseMusicManifest } from '../lib/audio/music-manifest.ts';

const fakeAudio = () => ({ volume: 1 });

test('music plays at its base level until a listening clip starts', () => {
  const a = fakeAudio();
  const d = createMusicDirector(a, { base: 0.6, ducked: 0 });
  assert.equal(a.volume, 0.6);
  d.beginVoice('q1');
  assert.equal(d.targetVolume(), 0);
});

test('ducking fades down and back up instead of jumping', () => {
  const a = fakeAudio();
  const d = createMusicDirector(a, { base: 0.6, ducked: 0, fadeMsPerFullScale: 400 });
  d.beginVoice('q1');
  d.tick(100);
  assert.ok(a.volume < 0.6 && a.volume > 0, `volume ${a.volume}`);
  d.tick(1000);
  assert.equal(a.volume, 0);
  d.endVoice('q1');
  d.tick(100);
  assert.ok(a.volume > 0 && a.volume < 0.6);
  d.tick(1000);
  assert.equal(a.volume, 0.6);
});

test('music stays low until every overlapping clip has ended', () => {
  const a = fakeAudio();
  const d = createMusicDirector(a, { base: 0.5, ducked: 0.05 });
  d.beginVoice('a');
  d.beginVoice('b');
  d.endVoice('a');
  assert.equal(d.targetVolume(), 0.05);
  d.endVoice('b');
  assert.equal(d.targetVolume(), 0.5);
  d.endVoice('zzz'); // unknown ids are harmless
  assert.equal(d.targetVolume(), 0.5);
});

test('a muted director keeps the music silent', () => {
  const a = fakeAudio();
  const d = createMusicDirector(a, { base: 0.5, ducked: 0 });
  d.setMuted(true);
  d.tick(5000);
  assert.equal(a.volume, 0);
  d.setMuted(false);
  d.tick(5000);
  assert.equal(a.volume, 0.5);
});

test('playVoiceClip ducks while the clip plays and restores when it ends or fails', async () => {
  const a = fakeAudio();
  const d = createMusicDirector(a, { base: 0.5, ducked: 0 });
  const listeners = {};
  class FakeClip {
    constructor(url) { this.url = url; }
    addEventListener(n, f) { listeners[n] = f; }
    play() { return Promise.resolve(); }
  }
  await playVoiceClip(d, 'x', 'http://a/1.mp3', FakeClip);
  assert.equal(d.targetVolume(), 0);
  listeners.ended();
  assert.equal(d.targetVolume(), 0.5);

  class Broken { addEventListener() {} play() { return Promise.reject(new Error('blocked')); } }
  await playVoiceClip(d, 'y', 'http://a/2.mp3', Broken);
  assert.equal(d.targetVolume(), 0.5);
});

test('the manifest keeps valid tracks and drops malformed ones', () => {
  const tracks = parseMusicManifest({
    tracks: [
      { id: 'a', title: 'A', file: 'a.mp3', bpm: 100, durationSec: 90, credit: 'Own work' },
      { id: 'b', title: 'B', file: 'b.mp3', bpm: 0, durationSec: 90 },
      { title: 'no id', file: 'c.mp3', bpm: 90, durationSec: 60 },
      { id: 'd', title: 'D', file: '../evil.mp3', bpm: 90, durationSec: 60 },
    ],
  });
  assert.deepEqual(tracks.map((t) => t.id), ['a']);
  assert.equal(tracks[0].url, '/music/a.mp3');
  assert.deepEqual(parseMusicManifest(null), []);
});

test('the demo track is always offered last and has no audio file', async () => {
  const { withDemoTrack, DEMO_TRACK } = await import('../lib/audio/music-manifest.ts');
  const all = withDemoTrack([{ id: 'a', title: 'A', file: 'a.mp3', url: '/music/a.mp3', bpm: 100, durationSec: 90, credit: '' }]);
  assert.equal(all[all.length - 1], DEMO_TRACK);
  assert.equal(DEMO_TRACK.url, '');
  assert.ok(DEMO_TRACK.bpm >= 60 && DEMO_TRACK.durationSec >= 30);
});
