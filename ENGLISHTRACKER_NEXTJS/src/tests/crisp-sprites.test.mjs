import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOSS_TO_HERO_RATIO,
  computeArenaSpriteSizes,
  crispSizes,
} from '../components/exercises/vocabulary-blocks/useCrispSprites.ts';

test('BOSS_TO_HERO_RATIO is locked at 1.5 across valid and invalid DPR values', () => {
  assert.equal(BOSS_TO_HERO_RATIO, 1.5);
  for (const dpr of [1, 1.25, 1.5, 2, 3, 0, NaN, -1]) {
    const s = crispSizes(dpr);
    assert.ok(Number.isFinite(s.heroW) && s.heroW > 0, `dpr ${dpr}: heroW=${s.heroW}`);
    assert.ok(Number.isFinite(s.heroH) && s.heroH > 0, `dpr ${dpr}: heroH=${s.heroH}`);
    assert.equal(s.bossW, s.heroW * 1.5, `dpr ${dpr}: bossW ratio`);
    assert.equal(s.bossH, s.heroH * 1.5, `dpr ${dpr}: bossH ratio`);
  }
});

test('dpr=1 regression guard: boss is strictly larger than hero at exact 1.5x ratio', () => {
  const s = crispSizes(1);
  assert.ok(s.bossW > s.heroW, `expected bossW (${s.bossW}) > heroW (${s.heroW})`);
  assert.equal(s.bossW, s.heroW * 1.5);
  assert.equal(s.bossH, s.heroH * 1.5);
});

test('hero sprite is shown at a whole number of device pixels per sprite pixel', () => {
  for (const dpr of [1, 1.25, 1.5, 2, 2.625, 3, 3.5]) {
    const { heroW, heroH, bossW } = crispSizes(dpr);
    const k = (heroW * dpr) / 64;
    assert.ok(Math.abs(k - Math.round(k)) < 1e-9, `dpr ${dpr}: ${k}`);
    assert.ok(Math.abs((heroH * dpr) / 48 - k) < 1e-9);
    const bk = (bossW * dpr) / 96;
    assert.ok(Math.abs(bk - Math.round(bk)) < 1e-9, `boss dpr ${dpr}`);
  }
});

test('common screens keep the old 96x72 hero', () => {
  assert.deepEqual([crispSizes(2).heroW, crispSizes(2).heroH], [96, 72]);
  assert.deepEqual([crispSizes(3).heroW > 80, crispSizes(1).heroW], [true, 128]);
});

test('computeArenaSpriteSizes preserves 1.5x boss ratio and 4:3 hero ratio across screen sizes', () => {
  const cases = [
    { dpr: 2, arenaWidth: 1200, arenaHeight: 600 },
    { dpr: 2, arenaWidth: 820, arenaHeight: 500 },
    { dpr: 2, arenaWidth: 760, arenaHeight: 420 },
    { dpr: 2, arenaWidth: 375, arenaHeight: 240 },
    { dpr: 2, arenaWidth: 320, arenaHeight: 220 },
    { dpr: 2, arenaWidth: 760, arenaHeight: 360, isLandscapeShort: true },
    { dpr: 2, arenaWidth: 760, arenaHeight: 360, isLandscapeShort: true, isKeyboardOpen: true },
    { dpr: 2, arenaWidth: 1200, arenaHeight: 700, isFullscreen: true },
    { dpr: 1, arenaWidth: 100, arenaHeight: 80 },
    { dpr: 2, arenaWidth: 0, arenaHeight: 0 },
  ];

  for (const input of cases) {
    const s = computeArenaSpriteSizes(input);
    assert.ok(Number.isFinite(s.heroW) && s.heroW >= 64, JSON.stringify({ input, s }));
    assert.ok(Number.isFinite(s.heroH) && s.heroH > 0, JSON.stringify({ input, s }));
    assert.equal(s.bossW, s.heroW * 1.5, JSON.stringify({ input, s }));
    assert.equal(s.bossH, s.heroH * 1.5, JSON.stringify({ input, s }));
    assert.ok(Math.abs(s.heroH - s.heroW * 0.75) < 1e-9, JSON.stringify({ input, s }));
  }
});

test('computeArenaSpriteSizes scales down for landscape short and keyboard open', () => {
  const normal = computeArenaSpriteSizes({ dpr: 2, arenaWidth: 820, arenaHeight: 500 });
  const landscape = computeArenaSpriteSizes({
    dpr: 2,
    arenaWidth: 820,
    arenaHeight: 500,
    isLandscapeShort: true,
  });
  const keyboard = computeArenaSpriteSizes({
    dpr: 2,
    arenaWidth: 820,
    arenaHeight: 500,
    isLandscapeShort: true,
    isKeyboardOpen: true,
  });

  assert.ok(landscape.heroW < normal.heroW, `landscape ${landscape.heroW} < normal ${normal.heroW}`);
  assert.ok(keyboard.heroW < landscape.heroW, `keyboard ${keyboard.heroW} < landscape ${landscape.heroW}`);
});

test('computeArenaSpriteSizes handles tiny 100x80 arena without crashing and clamps heroW >= 64', () => {
  const s = computeArenaSpriteSizes({ dpr: 2, arenaWidth: 100, arenaHeight: 80 });
  assert.equal(s.heroW, 64);
  assert.equal(s.heroH, 48);
  assert.equal(s.bossW, 96);
  assert.equal(s.bossH, 72);
});

test('computeArenaSpriteSizes stays larger on wide desktop than narrow mobile', () => {
  const desktop = computeArenaSpriteSizes({ dpr: 2, arenaWidth: 960, arenaHeight: 520 });
  const mobile = computeArenaSpriteSizes({ dpr: 2, arenaWidth: 320, arenaHeight: 220 });
  assert.ok(desktop.heroW > mobile.heroW, `desktop ${desktop.heroW} > mobile ${mobile.heroW}`);
});

test('phones draw a smaller hero and boss, leaving room for the effects around them', () => {
  for (const arenaWidth of [358, 390, 430]) {
    const s = computeArenaSpriteSizes({ dpr: 3, arenaWidth, arenaHeight: 220 });
    assert.ok(s.heroW <= arenaWidth * 0.22 + 0.01, JSON.stringify({ arenaWidth, s }));
    assert.equal(s.bossW, s.heroW * 1.5);
  }
});
