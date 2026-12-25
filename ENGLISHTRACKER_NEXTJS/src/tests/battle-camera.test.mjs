import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MAX_ZOOM, SHAKE, cameraTransform, easeCamera, newCamera, shakeCamera, shotFor } from '../components/exercises/vocabulary-blocks/battle-camera.ts';
import { cameraAllowed } from '../components/exercises/vocabulary-blocks/battle-flags.ts';

const parse = (s) => (s === 'none' ? [0, 0, 1] : s.match(/^translate3d\((.+)px, (.+)px, 0\) scale\((.+)\)$/).slice(1).map(Number));

test('the camera never shows an edge of the world, whatever it looks at and however hard it shakes', () => {
  for (const [w, h] of [[344, 190], [1200, 350]]) for (const zoom of [1, 1.1, MAX_ZOOM]) for (const x of [-0.5, 0, 0.5, 1, 1.5]) for (const px of [0, ...Object.values(SHAKE)]) {
    const cam = { ...newCamera(), zoom, x };
    if (px) shakeCamera(cam, px, 0);
    for (let now = 0; now < 500; now += 7) {
      const [tx, ty, z] = parse(cameraTransform(cam, w, h, now));
      assert.ok(tx <= 0 && ty <= 0, 'no gap on the left or the top');
      assert.ok(tx + w * z >= w - 0.1 && ty + h * z >= h - 0.1, 'no gap on the right or the bottom');
    }
  }
});

test('at rest the camera settles to no transform at all, and no shot goes past the zoom limit', () => {
  const cam = { ...newCamera(), zoom: 1.2, x: 0.2 };
  for (let i = 0; i < 300; i++) easeCamera(cam, shotFor('rest', 0.2, 0.8), 16);
  assert.equal(cameraTransform(cam, 344, 190, 0), 'none');
  for (const kind of ['rest', 'duel', 'parry', 'counter', 'break', 'strike', 'combo', 'gather', 'ulti', 'blast', 'hurt']) assert.ok(shotFor(kind, 0.2, 0.8, 99).zoom <= MAX_ZOOM);
});

test('a light blow does not cut a heavy shake short', () => {
  const cam = newCamera();
  shakeCamera(cam, SHAKE.ulti, 0);
  shakeCamera(cam, SHAKE.hit, 20);
  assert.equal(cam.shakePx, SHAKE.ulti);
});

test('the camera moves in cinematic only, and stops when a slow device is dropped to normal', () => {
  assert.equal(cameraAllowed(), true);
  const read = (f) => readFileSync(new URL('../components/exercises/vocabulary-blocks/' + f, import.meta.url), 'utf8');
  assert.match(read('VocabularyScene.tsx'), /const cameraOn = camAllowed && duelReady && battleMode === 'cinematic'/);
  // The scene gets the mode really playing, not the one the student picked.
  assert.match(read('DictationBlock.tsx'), /battleMode=\{effectiveMode\}\s+keysTyped/);
});

test('a decision is framed once and held: its shot does not follow the fighters', () => {
  for (const kind of ['parry', 'counter', 'break', 'rest']) assert.deepEqual(shotFor(kind, 0.2, 0.8, 0), shotFor(kind, 0.45, 0.6, 5));
});

test('positions are measured with the camera out of the way, and the HUD stays outside the moving layer', () => {
  const read = (f) => readFileSync(new URL('../components/exercises/vocabulary-blocks/' + f, import.meta.url), 'utf8');
  const scene = read('VocabularyScene.tsx');
  assert.match(scene, /\[arenaBox, heroBox, bossBox\] = cameraStill\(/);
  assert.match(scene, /still: cameraStill/);
  assert.match(read('useDuelLoop.ts'), /const measure = \(\) => \(ref\.current\.still/);
  const at = (s) => scene.indexOf(s);
  for (const hud of ['className={styles.hudStrip}', 'className={styles.heartsHud}', 'className={styles.bossHpTrack}']) assert.ok(at(hud) > 0 && at(hud) < at('ref={worldRef}'));
  for (const inside of ['className={styles.backdrop}', 'className={styles.momentVeil}', 'className={styles.actors}']) assert.ok(at('ref={worldRef}') < at(inside));
});

test('no spoken line or hint is drawn over the fight; screen readers still get the hints', () => {
  const scene = readFileSync(new URL('../components/exercises/vocabulary-blocks/VocabularyScene.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(scene, /bossLine\??\.line/);
  assert.match(scene, /className="sr-only">Gõ đúng để phản đòn</);
  assert.match(scene, /className="sr-only">\{MOMENT_CUE\[moment\]\}</);
});
