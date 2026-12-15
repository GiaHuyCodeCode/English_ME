import assert from 'node:assert/strict';
import test from 'node:test';
import { SCHOOLS } from '../components/exercises/vocabulary-blocks/hero-schools.ts';
import { LEGENDARY_RATE_PERCENT, RANKS, RANK_ORDER, rankOf, rankOfSchool } from '../lib/gacha/rank.ts';

test('every school has exactly one rank', () => {
  for (const school of Object.keys(SCHOOLS)) {
    const rank = rankOfSchool(school);
    assert.ok(rank in RANKS && rank !== 'huyen_thoai', `${school} -> ${rank}`);
  }
});

test('the mapping is the agreed one', () => {
  const expected = {
    cong_pha: ['onepunch', 'brawler', 'berserker', 'ki'],
    dai_ma_vuong: ['devil', 'shadow', 'exorcist'],
    chua_te: ['domain', 'archmage', 'tower'],
    kiem_thanh: ['breathing', 'bankai', 'blades', 'murim'],
    linh_vuong: ['clan', 'chakra', 'nen'],
    hien_gia: ['alchemy', 'machina', 'academy'],
    hiep_si_doan: ['knight', 'pirate', 'stage', 'stars'],
  };
  for (const [rank, schools] of Object.entries(expected)) for (const s of schools) assert.equal(rankOfSchool(s), rank, s);
  assert.equal(Object.values(expected).flat().length, Object.keys(SCHOOLS).length);
});

test('a legendary hero is Huyền Thoại whatever its school', () => {
  assert.equal(rankOf({ school: 'devil', legendary: true }), 'huyen_thoai');
  assert.equal(rankOf({ school: 'devil', legendary: false }), 'dai_ma_vuong');
});

test('the seven normal ranks are equal in presentation', () => {
  const normal = RANK_ORDER.filter((r) => r !== 'huyen_thoai');
  assert.equal(normal.length, 7);
  assert.equal(RANK_ORDER.at(-1), 'huyen_thoai');
  assert.equal(new Set(normal.map((r) => RANKS[r].hue)).size, 7);
  assert.equal(new Set(normal.map((r) => RANKS[r].icon)).size, 7);
  for (const r of RANK_ORDER) assert.doesNotMatch(`${RANKS[r].en} ${RANKS[r].vi} ${RANKS[r].blurb.vi} ${RANKS[r].blurb.en}`, /common|rare|thường|hiếm|weak|yếu/i);
  assert.equal(LEGENDARY_RATE_PERCENT, 2);
});

test('the gacha screens read ranks, not fame tiers, and only Huyền Thoại is gold', async () => {
  const { readFileSync } = await import('node:fs');
  const read = (p) => readFileSync(new URL(`../components/gacha/${p}`, import.meta.url), 'utf8');
  for (const f of ['BagShop.tsx', 'CollectionGrid.tsx', 'opening/OpeningStage.tsx']) {
    const src = read(f);
    assert.doesNotMatch(src, /rarity|TIERS|TIER_ORDER|hero\.tier|h\.tier/, f);
  }
  const css = read('opening/OpeningStage.module.css');
  assert.doesNotMatch(css, /data-tier/);
  assert.match(css, /\[data-rank="huyen_thoai"\] \.tierBadge/);
  assert.doesNotMatch(css, /data-rank="(?!huyen_thoai)/);
});
