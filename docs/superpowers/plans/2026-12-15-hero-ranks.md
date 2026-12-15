# Hero Ranks Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the five fame tiers with eight ranks: seven equal ones named by combat role, and Huyền Thoại above them.

**Architecture:** One pure module (`lib/gacha/rank.ts`) maps each of the 24 schools to a rank and exposes display data; the catalog carries `rank` instead of `tier`; the backend keeps only `legendary` and draws every non-legendary hero with the same weight. The UI reads rank from the catalog; only Huyền Thoại keeps the gold frame and its opening effects.

**Tech Stack:** Next.js/TypeScript (node:test via `src/tests/ts-loader.mjs`), Spring Boot 3 / JUnit 5.

**Spec:** `docs/superpowers/specs/2026-12-15-hero-ranks-design.md`

## Global Constraints

- Ranks, exactly: **Công Phá, Đại Ma Vương, Chúa Tể, Kiếm Thánh, Linh Vương, Hiền Giả, Hiệp Sĩ Đoàn** (equal) and **Huyền Thoại** (top).
- School → rank: Công Phá = onepunch, brawler, berserker, ki; Đại Ma Vương = devil, shadow, exorcist; Chúa Tể = domain, archmage, tower; Kiếm Thánh = breathing, bankai, blades, murim; Linh Vương = clan, chakra, nen; Hiền Giả = alchemy, machina, academy; Hiệp Sĩ Đoàn = knight, pirate, stage, stars. Huyền Thoại = the heroes of `LEGENDARY_WARRIORS`, whatever their school.
- Non-legendary heroes all have the same pull chance; legendary total stays **2 %** (`LEGENDARY_RATE_PERCENT`).
- Non-legendary ranks share one card frame and one set of opening effects; only colour and icon differ. No wording, colour or effect may make one of them read as better.
- No change to hero strength, MP, stars or moves. "Nâng cấp chiêu thức" (per-rank move upgrades) is **not** in this plan: the spec leaves it open.
- Tests: `cd ENGLISHTRACKER_NEXTJS && node --loader ./src/tests/ts-loader.mjs --test src/tests/<file>`; backend `cd ENGLISHTRACKER_BACKEND && mvn -q test -Dtest=<Class>`. Known unrelated failures: `speech-cancel.test.mjs`, `boss-hd.test.mjs`, `SubmissionServiceTest`.

## Review Focus

- A new school added to `SchoolId` with no rank: must fail a test, not render "undefined".
- A hero in a school pool or anime pool that holds only legendary (or only non-legendary) heroes: the draw must still work and never divide by zero.
- A legendary hero whose school maps to a normal rank: it must show Huyền Thoại, never its school's rank.
- The exported `hero-catalog.json` out of date with the catalog: the existing sync test must catch a stale `rank`/`legendary`.
- Older cached frontends receiving an open-result without `tier`: no crash (the field is simply absent).

---

### Task 1: Rank module

**Files:**
- Create: `ENGLISHTRACKER_NEXTJS/src/lib/gacha/rank.ts`
- Test: `ENGLISHTRACKER_NEXTJS/src/tests/gacha-rank.test.mjs`

**Interfaces:**
- Produces:
  - `type RankId = 'cong_pha' | 'dai_ma_vuong' | 'chua_te' | 'kiem_thanh' | 'linh_vuong' | 'hien_gia' | 'hiep_si_doan' | 'huyen_thoai'`
  - `interface RankInfo { id: RankId; vi: string; en: string; hue: string; icon: string; blurb: { vi: string; en: string } }`
  - `RANKS: Readonly<Record<RankId, RankInfo>>`, `RANK_ORDER: readonly RankId[]` (seven equal ranks in the spec's order, then `huyen_thoai`)
  - `rankOfSchool(school: SchoolId): Exclude<RankId, 'huyen_thoai'>`
  - `rankOf(hero: { school: SchoolId; legendary: boolean }): RankId`
  - `LEGENDARY_RATE_PERCENT = 2`

- [ ] **Step 1: Write the failing tests** in `gacha-rank.test.mjs`:
  - `every school has exactly one rank`: every key of `SCHOOLS` (from `hero-schools.ts`) gives a `rankOfSchool` that is in `RANKS`, and no `SchoolId` is missing.
  - `the mapping is the agreed one`: assert the seven school lists from Global Constraints (e.g. `rankOfSchool('onepunch') === 'cong_pha'`, `rankOfSchool('stars') === 'hiep_si_doan'`).
  - `a legendary hero is Huyền Thoại whatever its school`: `rankOf({ school: 'devil', legendary: true }) === 'huyen_thoai'`, and `rankOf({ school: 'devil', legendary: false }) === 'dai_ma_vuong'`.
  - `the seven normal ranks are equal in presentation`: they have distinct `hue`/`icon` values, and none has `en`/`vi` text containing "common", "rare", "thường", "hiếm".
- [ ] **Step 2: Run to verify FAIL** (module missing).
- [ ] **Step 3: Implement `rank.ts`** with the signatures above; school→rank as one `Record<SchoolId, Exclude<RankId,'huyen_thoai'>>` so TypeScript rejects a missing school. `blurb` is one neutral line per rank about the fighting style (no comparison words).
- [ ] **Step 4: Run to verify PASS.**
- [ ] **Step 5: Commit** `git add ... && git commit -m "gacha: rank module (7 equal ranks + Huyền Thoại)"`

### Task 2: Catalog and facts use rank

**Files:**
- Modify: `ENGLISHTRACKER_NEXTJS/src/lib/gacha/catalog.ts`, `src/lib/gacha/facts.ts`, `src/lib/gacha/api.ts`, `scripts/export-hero-catalog.mjs`
- Delete: `src/lib/gacha/rarity.ts`
- Modify tests: `src/tests/gacha-catalog.test.mjs`, `src/tests/gacha-facts.test.mjs`, `src/tests/opening-scene.test.mjs`

**Interfaces:**
- Consumes: `rankOf`, `RANKS`, `RankId` (Task 1).
- Produces: `HeroCatalogEntry.rank: RankId` (replaces `tier`); export rows are `{ id, school, work, legendary }` (no `tier`); `api.ts` open-result type has no `tier`.

- [ ] **Step 1: Update the tests to the new behaviour (they fail first).**
  - `gacha-catalog.test.mjs`: replace the tier test (lines ~82-92) with `every hero has a rank, and exactly the LEGENDARY_WARRIORS are Huyền Thoại`; update the export-sync expectation (line ~78) to rows without `tier`.
  - `gacha-facts.test.mjs`: the `rank` fact's value is the hero's `RANKS[rank]` text (vi/en by mode); its note is the rank's `blurb`.
  - `opening-scene.test.mjs` line ~14: remove the `tier >= 4` assertion; keep the check that the ten heroes with their own reveal scene exist in `HERO_CATALOG`.
- [ ] **Step 2: Run the three files; expect FAIL.**
- [ ] **Step 3: Implement.** `catalog.ts`: `rank: rankOf({ school: identity.school, legendary })`, remove the `tierOf`/`Tier` imports and the `tier` field. `facts.ts`: build the `rank` row from `RANKS`. `api.ts`: drop `tier` from the types (grep `tier` in the file). `export-hero-catalog.mjs`: drop `tier` from `rows`. Delete `rarity.ts`.
- [ ] **Step 4: Run the three files plus `npx tsc --noEmit -p .`; expect PASS and only errors in files Task 4 will fix (`BagShop`, `CollectionGrid`, `OpeningStage`).**
- [ ] **Step 5: Commit** `"gacha: catalog carries rank instead of fame tier"`.

### Task 3: Backend draws every non-legendary hero equally

**Files:**
- Modify: `ENGLISHTRACKER_BACKEND/src/main/java/com/englishtracker/service/gacha/GachaCatalog.java`, `GachaService.java`
- Regenerate: `ENGLISHTRACKER_BACKEND/src/main/resources/gacha/hero-catalog.json` (run `cd ENGLISHTRACKER_NEXTJS && node --loader ./src/tests/ts-loader.mjs scripts/export-hero-catalog.mjs`)
- Test: `src/test/java/com/englishtracker/service/gacha/GachaCatalogTest.java` and any test constructing `CatalogHero` or `OpenResult` (grep `tier`)

**Interfaces:**
- Consumes: the regenerated JSON rows `{ id, school, work, legendary }` (Task 2's export).
- Produces: `record CatalogHero(String id, String school, String work, boolean legendary)`; `public static final int LEGENDARY_RATE_PERCENT = 2`; `int weight(CatalogHero)` (same signature); `OpenResult` without `tier` (keeps `legendary`).

- [ ] **Step 1: Replace `tierRatesAddUpAndFamousHeroesAreRarer`** with:
  - `weightsAddUpToOneHundredPercent`: sum of `weight` over `all()` is within 100 tickets of `100 * 10_000`.
  - `everyNonLegendaryHeroHasTheSameWeight`: all non-legendary weights are equal (a set of size 1).
  - `legendaryHeroesShareTwoPercent`: the summed legendary weight is within 100 tickets of `LEGENDARY_RATE_PERCENT * 10_000`.
  - `catalogJsonHasNoTier`: the JSON loads (an unknown `tier` property would fail the default `ObjectMapper`).
- [ ] **Step 2: Run `-Dtest=GachaCatalogTest`; expect FAIL.**
- [ ] **Step 3: Implement.** Remove `TIER_RATE_PERCENT`, `tierSize` and `tier`; `weight` = legendary ? `LEGENDARY_RATE_PERCENT * 10_000 / legendaryCount` : `(100 - LEGENDARY_RATE_PERCENT) * 10_000 / nonLegendaryCount`. Compute the two counts once in the constructor. In `GachaService`, drop the `tier` argument/field of `OpenResult` and its construction (`hero.tier()` call near line 151) and fix the draw comment.
- [ ] **Step 4: Regenerate `hero-catalog.json`; run `mvn -q test -Dtest='GachaCatalogTest,GachaServiceTest,GachaEconomyTest'`; expect PASS.**
- [ ] **Step 5: Commit** `"gacha: equal pull chance for every non-legendary hero"`.

### Task 4: UI shows ranks; only Huyền Thoại is gold

**Files:**
- Modify: `src/components/gacha/BagShop.tsx`, `CollectionGrid.tsx`, `opening/OpeningStage.tsx`, `opening/OpeningStage.module.css`
- Test: `src/tests/gacha-rank.test.mjs` (add), `src/tests/opening-scene.test.mjs` if it reads these components

**Interfaces:**
- Consumes: `RANKS`, `RANK_ORDER`, `LEGENDARY_RATE_PERCENT`, `HeroCatalogEntry.rank`.

- [ ] **Step 1: Add failing tests** to `gacha-rank.test.mjs` that read the component sources (the repo already tests sources this way) and assert: none of `BagShop.tsx`, `CollectionGrid.tsx`, `OpeningStage.tsx` imports `rarity` or mentions `TIERS`/`hero.tier`; `OpeningStage.module.css` has no `data-tier`, and its gold badge rule is keyed on `data-rank="huyen_thoai"` only.
- [ ] **Step 2: Run; expect FAIL.**
- [ ] **Step 3: Implement.**
  - `OpeningStage.tsx`: `const rank = RANKS[hero.rank]`; `data-rank={hero.rank}`; badge text `{rank.vi}`. CSS: replace `[data-tier="5"]` with `[data-rank="huyen_thoai"]`; for the other ranks set the badge colour from `RANKS[..].hue` via an inline `--hot`, with identical size, glow and animation.
  - `CollectionGrid.tsx`: label `RANKS[hero.rank].vi`; same neutral style for the seven ranks, amber only for `huyen_thoai`.
  - `BagShop.tsx` rates table (lines ~90-100): one row for the seven ranks together ("mỗi hero ~{(100 - LEGENDARY_RATE_PERCENT) / nonLegendaryCount}%", same for all) and one for Huyền Thoại ({LEGENDARY_RATE_PERCENT}%, mỗi hero ~x%); no fame wording.
- [ ] **Step 4: Run `npx tsc --noEmit -p .` (clean) and the gacha test files; expect PASS.**
- [ ] **Step 5: Commit** `"gacha UI: ranks instead of fame tiers; gold only for Huyền Thoại"`.

### Task 5: Whole-suite check

- [ ] **Step 1:** `cd ENGLISHTRACKER_NEXTJS && node --loader ./src/tests/ts-loader.mjs --test src/tests/*.test.mjs` — only the two known failures remain.
- [ ] **Step 2:** `cd ENGLISHTRACKER_BACKEND && mvn -q test` — only `SubmissionServiceTest` remains.
- [ ] **Step 3:** `grep -rniE "tierOf|TIERS|TIER_RATE|rarity" ENGLISHTRACKER_NEXTJS/src ENGLISHTRACKER_BACKEND/src` returns nothing except `poolPriceTier`/`priceTier` (bag prices, unrelated).
- [ ] **Step 4: Commit any leftover fix; push.**
