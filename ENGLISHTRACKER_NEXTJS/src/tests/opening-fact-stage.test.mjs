import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BASE_OPENING_PFX,
  buildOpeningWarmList,
  canFastForward,
  factAccentHue,
  factStageFxPlan,
  openingAriaLabel,
  resolveStageTone,
  shouldRevealVi,
} from '../components/gacha/opening/fact-stage.ts';
import { HERO_CATALOG } from '../lib/gacha/catalog.ts';
import { RANKS, rankOfSchool } from '../lib/gacha/rank.ts';
import { PFX } from '../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts';
import { PFX_COST_MS } from '../components/exercises/vocabulary-blocks/pixel-fx-cost.ts';

const TRANSITION_FX = new Set([
  'blinds',
  'burnAway',
  'crtOff',
  'diamondWipe',
  'glitchWipe',
  'iris',
  'pixelDissolve',
  'shatterWipe',
  'slashWipe',
  'starIris',
]);

test('factStageFxPlan chooses valid, non-transition, actorless, <= 4.0ms PFX for every hero including unarmed', () => {
  assert.ok(HERO_CATALOG.some((h) => h.unarmed), 'catalog includes unarmed heroes');
  for (const hero of HERO_CATALOG) {
    const plan = factStageFxPlan(hero);
    for (const key of ['weaponFx', 'ultiFx']) {
      const fxId = plan[key];
      assert.ok(Object.hasOwn(PFX, fxId), `${hero.id} ${key}=${fxId} is in PFX`);
      assert.ok(!TRANSITION_FX.has(fxId), `${hero.id} ${key}=${fxId} must not be a transition`);
      const mod = PFX[fxId];
      assert.ok(!mod.meta?.tags?.includes('transition'), `${hero.id} ${key}=${fxId} must not have transition tag`);
      assert.ok(!mod.meta?.actor, `${hero.id} ${key}=${fxId} must not have meta.actor`);
      assert.ok(PFX_COST_MS[fxId] <= 4.0, `${hero.id} ${key}=${fxId} cost ${PFX_COST_MS[fxId]} > 4.0ms`);
    }
  }
});

test('buildOpeningWarmList always includes BASE_OPENING_PFX and keeps extra PFX <= 2 (BR-004)', () => {
  for (const expected of ['hitSpark', 'confetti', 'fireworkBurst']) {
    assert.ok(BASE_OPENING_PFX.includes(expected), `BASE_OPENING_PFX includes ${expected}`);
  }
  const baseSet = new Set(BASE_OPENING_PFX);

  for (const hero of HERO_CATALOG) {
    const regularList = buildOpeningWarmList(hero.id, false);
    for (const baseFx of BASE_OPENING_PFX) {
      assert.ok(regularList.includes(baseFx), `${hero.id} regular warm list missing ${baseFx}`);
    }
    const regularExtras = regularList.filter((fx) => !baseSet.has(fx));
    assert.ok(regularExtras.length <= 2, `${hero.id} regular extras=${regularExtras.length} > 2`);

    const companion = 'bat';
    const legList = buildOpeningWarmList(hero.id, true, companion);
    for (const baseFx of BASE_OPENING_PFX) {
      assert.ok(legList.includes(baseFx), `${hero.id} legendary warm list missing ${baseFx}`);
    }
    assert.ok(legList.includes(companion), `${hero.id} legendary warm list includes companionFxName`);
    const legExtras = legList.filter((fx) => !baseSet.has(fx) && fx !== companion);
    assert.ok(legExtras.length <= 2, `${hero.id} legendary extras=${legExtras.length} > 2`);
  }
});

test('resolveStageTone handles pityHit, legendary fakeout transition at fact 2, and regular normal tone', () => {
  for (const kind of ['bag', 'tear', 'flip']) {
    assert.equal(resolveStageTone({ kind, legendary: false, pityHit: true }), 'gold');
    assert.equal(resolveStageTone({ kind, legendary: true, pityHit: true }), 'gold');
  }
  for (let factIndex = 0; factIndex < 4; factIndex++) {
    assert.equal(resolveStageTone({ kind: 'fact', factIndex, legendary: false, pityHit: true }), 'gold');
    assert.equal(resolveStageTone({ kind: 'fact', factIndex, legendary: true, pityHit: true }), 'gold');
  }

  assert.equal(resolveStageTone({ kind: 'bag', legendary: true, pityHit: false }), 'normal');
  assert.equal(resolveStageTone({ kind: 'tear', legendary: true, pityHit: false }), 'normal');
  assert.equal(resolveStageTone({ kind: 'fact', factIndex: 0, legendary: true, pityHit: false }), 'normal');
  assert.equal(resolveStageTone({ kind: 'fact', factIndex: 1, legendary: true, pityHit: false }), 'normal');
  assert.equal(resolveStageTone({ kind: 'fact', factIndex: 2, legendary: true, pityHit: false }), 'gold');
  assert.equal(resolveStageTone({ kind: 'fact', factIndex: 3, legendary: true, pityHit: false }), 'gold');
  for (const kind of ['legendaryExtra', 'flip', 'banner', 'finale']) {
    assert.equal(resolveStageTone({ kind, legendary: true, pityHit: false }), 'gold');
  }

  for (const kind of ['bag', 'tear', 'flip', 'banner', 'finale']) {
    assert.equal(resolveStageTone({ kind, legendary: false, pityHit: false }), 'normal');
  }
  for (let factIndex = 0; factIndex < 4; factIndex++) {
    assert.equal(resolveStageTone({ kind: 'fact', factIndex, legendary: false, pityHit: false }), 'normal');
  }
});

test('factAccentHue hides legendary gold on fact 0 in normal tone and shifts to #ffd24a in gold tone', () => {
  const legHero = HERO_CATALOG.find((h) => h.legendary);
  const regHero = HERO_CATALOG.find((h) => !h.legendary);
  assert.ok(legHero && regHero);

  const main = '#f2678e';
  const hot = '#ffe3ea';

  const legFact0Normal = factAccentHue(legHero, 0, 'normal', main, hot);
  assert.equal(legFact0Normal, RANKS[rankOfSchool(legHero.school)].hue);
  assert.notEqual(legFact0Normal, RANKS.huyen_thoai.hue);

  assert.equal(factAccentHue(legHero, 2, 'gold', main, hot), '#ffd24a');
  assert.equal(factAccentHue(regHero, 0, 'gold', main, hot), '#ffd24a');

  assert.equal(factAccentHue(regHero, 0, 'normal', main, hot), RANKS[regHero.rank].hue);
});

test('shouldRevealVi gates Vietnamese translation at 0.55s on normal speed for new heroes, and reveals immediately when fast/duplicate/reduced', () => {
  assert.equal(shouldRevealVi({ speed: 1, isNew: true, reducedMotion: false, beatElapsed: 0 }), false);
  assert.equal(shouldRevealVi({ speed: 1, isNew: true, reducedMotion: false, beatElapsed: 0.54 }), false);
  assert.equal(shouldRevealVi({ speed: 1, isNew: true, reducedMotion: false, beatElapsed: 0.55 }), true);
  assert.equal(shouldRevealVi({ speed: 1, isNew: true, reducedMotion: false, beatElapsed: 1.0 }), true);

  assert.equal(shouldRevealVi({ speed: 2.5, isNew: true, reducedMotion: false, beatElapsed: 0 }), true);
  assert.equal(shouldRevealVi({ speed: 1, isNew: false, reducedMotion: false, beatElapsed: 0 }), true);
  assert.equal(shouldRevealVi({ speed: 1, isNew: true, reducedMotion: true, beatElapsed: 0 }), true);
});

test('canFastForward disables fast-forward on bag, done, toChest, and null stepKind, and enables during play beats', () => {
  assert.equal(canFastForward('bag', 'tear'), false);
  assert.equal(canFastForward('done', 'finale'), false);
  assert.equal(canFastForward('play', 'toChest'), false);
  assert.equal(canFastForward('play', null), false);

  for (const kind of ['tear', 'fact', 'flip', 'banner', 'finale', 'legendaryExtra', 'mpSurge', 'starUp']) {
    assert.equal(canFastForward('play', kind), true, `canFastForward('play', '${kind}')`);
  }
});

test('openingAriaLabel hides heroName before reveal and includes it once revealed', () => {
  assert.equal(openingAriaLabel('Gojo Satoru', false), 'Mở rương anh hùng');
  assert.ok(!openingAriaLabel('Gojo Satoru', false).includes('Gojo Satoru'));
  assert.ok(openingAriaLabel('Gojo Satoru', true).includes('Gojo Satoru'));
});

test('text on the hero accent always reads (large text, 3:1 or better)', async () => {
  const { onAccent } = await import('../components/gacha/opening/fact-stage.ts');
  assert.equal(onAccent('#38bdf8'), '#101808');
  assert.equal(onAccent('#6b21a8'), '#ffffff');
});

test('every fact room has readable text and never hints at a legend before the gold', async () => {
  const { factTheme } = await import('../components/gacha/opening/fact-stage.ts');
  const { HERO_PALETTE } = await import('../components/exercises/vocabulary-blocks/hero-palettes.ts');
  const lum = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  for (const hero of HERO_CATALOG) {
    for (const tone of ['normal', 'gold']) {
      for (let i = 0; i < 4; i++) {
        const t = factTheme(hero, i, tone, HERO_PALETTE[hero.id]);
        assert.ok(ratio(t.plate, t.ink) >= 4, `${hero.id} fact ${i} ${tone}: text on ${t.plate}`);
        assert.ok(ratio(t.frame, t.frameInk) >= 4, `${hero.id} fact ${i} ${tone}: sign on ${t.frame}`);
      }
    }
    assert.notEqual(factTheme(hero, 0, 'normal', HERO_PALETTE[hero.id]).plate, RANKS.huyen_thoai.hue);
  }
});

test('the series room never shows a hero the student does not own', async () => {
  const { revealedHeroIds, seriesPosters } = await import('../components/gacha/opening/fact-stage.ts');
  for (const hero of HERO_CATALOG) {
    const mates = HERO_CATALOG.filter((h) => h.work === hero.work && h.id !== hero.id);
    assert.deepEqual(seriesPosters(hero, new Set()), { owned: [], locked: Math.min(4, mates.length) });
    const one = mates.at(-1);
    if (one) assert.deepEqual(seriesPosters(hero, new Set([one.id, hero.id])).owned.map((h) => h.id), [one.id]);
  }
  // A new hero still waiting in the queue is not revealed early; a duplicate is already known.
  const seen = revealedHeroIds([{ heroId: 'a' }, { heroId: 'b' }, { heroId: 'c' }], [{ heroId: 'b', isNew: true }, { heroId: 'c', isNew: false }]);
  assert.deepEqual([...seen], ['a', 'c']);
});
