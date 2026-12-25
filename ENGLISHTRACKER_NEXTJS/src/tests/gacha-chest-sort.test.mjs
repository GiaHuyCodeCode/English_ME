import assert from 'node:assert/strict';
import test from 'node:test';
import { HERO_CATALOG } from '../lib/gacha/catalog.ts';
import {
  CHEST_SORT_HINT,
  compareHeroCards,
  heroDisplayName,
  heroMpMeter,
  isLegendaryHero,
  sortHeroCards,
} from '../lib/gacha/chest-sort.ts';

const legendaries = HERO_CATALOG.filter((h) => h.legendary).sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));
const normals = HERO_CATALOG.filter((h) => !h.legendary).sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));

const legA = legendaries[0];
const legB = legendaries[1];
const legC = legendaries[2];
const normA = normals[0];
const normB = normals[1];

test('CHEST_SORT_HINT matches the agreed priority copy', () => {
  assert.equal(CHEST_SORT_HINT, 'Ưu tiên: Huyền thoại → Hình thái cao → MP');
});

test('isLegendaryHero and heroDisplayName handle catalog and unknown ids safely', () => {
  assert.equal(isLegendaryHero(legA.id), true);
  assert.equal(isLegendaryHero(normA.id), false);
  assert.equal(isLegendaryHero('unknown_hero_xyz'), false);

  assert.equal(heroDisplayName(legA.id), legA.name);
  assert.equal(heroDisplayName('unknown_hero_xyz'), 'unknown_hero_xyz');
});

test('legendary 1-star 0 MP always ranks ahead of normal 4-star 2000 MP', () => {
  const input = [
    { heroId: normA.id, star: 4, mp: 2000 },
    { heroId: legA.id, star: 1, mp: 0 },
  ];
  const sorted = sortHeroCards(input);
  assert.deepEqual(sorted.map((c) => c.heroId), [legA.id, normA.id]);
});

test('higher star ranks first within legendary and within normal groups regardless of MP', () => {
  const input = [
    { heroId: normB.id, star: 2, mp: 999 },
    { heroId: legB.id, star: 2, mp: 450 },
    { heroId: normA.id, star: 3, mp: 400 },
    { heroId: legA.id, star: 3, mp: 400 },
    { heroId: legC.id, star: 4, mp: 1000 },
  ];
  const sorted = sortHeroCards(input);
  assert.deepEqual(sorted.map((c) => c.heroId), [legC.id, legA.id, legB.id, normA.id, normB.id]);
});

test('tie-breaker uses MP descending, then hero name A-Z, with unknown id treated as non-legendary', () => {
  const input = [
    { heroId: 'zzz_unknown', star: 2, mp: 200 },
    { heroId: normB.id, star: 2, mp: 200 },
    { heroId: normA.id, star: 2, mp: 200 },
    { heroId: legB.id, star: 2, mp: 150 },
    { heroId: legA.id, star: 2, mp: 300 },
    { heroId: legC.id, star: 2, mp: 150 },
  ];
  const sorted = sortHeroCards(input);
  assert.deepEqual(sorted.map((c) => c.heroId), [
    legA.id,
    legB.id,
    legC.id,
    normA.id,
    normB.id,
    'zzz_unknown',
  ]);
  assert.ok(compareHeroCards({ heroId: normA.id, star: 2, mp: 200 }, { heroId: normB.id, star: 2, mp: 200 }) < 0);
});

test('sortHeroCards does not mutate input array and handles empty or single-item arrays', () => {
  assert.deepEqual(sortHeroCards([]), []);
  const single = [{ heroId: normA.id, star: 1, mp: 10 }];
  const singleOut = sortHeroCards(single);
  assert.deepEqual(singleOut, single);
  assert.notEqual(singleOut, single);

  const original = [
    { heroId: normA.id, star: 4, mp: 1200 },
    { heroId: legA.id, star: 1, mp: 20 },
  ];
  const snapshot = original.map((c) => ({ ...c }));
  const sorted = sortHeroCards(original);
  assert.deepEqual(original, snapshot);
  assert.deepEqual(sorted.map((c) => c.heroId), [legA.id, normA.id]);
});

test('heroMpMeter computes progress, ready, max, and defensive boundaries accurately', () => {
  // Star 1: 0..100
  assert.deepEqual(heroMpMeter({ star: 1, mp: 0 }), {
    percent: 0,
    status: 'progress',
    label: '0/100 MP',
    ariaLabel: 'Tiến độ MP: 0 trên 100 MP để lên Hình thái II',
  });
  assert.equal(heroMpMeter({ star: 1, mp: 50 }).percent, 50);
  assert.equal(heroMpMeter({ star: 1, mp: 99 }).percent, 99);
  assert.equal(heroMpMeter({ star: 1, mp: 99 }).status, 'progress');
  assert.deepEqual(heroMpMeter({ star: 1, mp: 100 }), {
    percent: 100,
    status: 'ready',
    label: 'Đủ MP (100)',
    ariaLabel: 'Đủ MP (100 trên 100 MP) để lên Hình thái II',
  });

  // Star 2: 100..400
  assert.equal(heroMpMeter({ star: 2, mp: 100 }).percent, 0);
  assert.equal(heroMpMeter({ star: 2, mp: 100 }).label, '100/400 MP');
  assert.equal(heroMpMeter({ star: 2, mp: 250 }).percent, 50);
  assert.equal(heroMpMeter({ star: 2, mp: 399 }).percent, 99);
  assert.equal(heroMpMeter({ star: 2, mp: 399 }).status, 'progress');
  assert.equal(heroMpMeter({ star: 2, mp: 400 }).status, 'ready');
  assert.equal(heroMpMeter({ star: 2, mp: 520 }).label, 'Đủ MP (520)');
  assert.equal(heroMpMeter({ star: 2, mp: 520 }).percent, 100);

  // Star 3: 400..1000
  assert.equal(heroMpMeter({ star: 3, mp: 400 }).percent, 0);
  assert.equal(heroMpMeter({ star: 3, mp: 700 }).percent, 50);
  assert.equal(heroMpMeter({ star: 3, mp: 1000 }).status, 'ready');
  assert.equal(heroMpMeter({ star: 3, mp: 1000 }).percent, 100);

  // Star 4: Max
  assert.deepEqual(heroMpMeter({ star: 4, mp: 1000 }), {
    percent: 100,
    status: 'max',
    label: '1000 MP · Tối đa',
    ariaLabel: 'Đã đạt Hình thái IV tối đa với 1000 MP',
  });
  assert.equal(heroMpMeter({ star: 4, mp: 1850 }).label, '1850 MP · Tối đa');
  assert.equal(heroMpMeter({ star: 4, mp: 1850 }).status, 'max');

  // Defensive: negative and NaN
  const neg = heroMpMeter({ star: 1, mp: -10 });
  assert.equal(neg.percent, 0);
  assert.equal(neg.status, 'progress');
  assert.equal(neg.label, '0/100 MP');

  const nan = heroMpMeter({ star: 1, mp: Number.NaN });
  assert.equal(nan.percent, 0);
  assert.equal(nan.status, 'progress');
  assert.equal(nan.label, '0/100 MP');
});
