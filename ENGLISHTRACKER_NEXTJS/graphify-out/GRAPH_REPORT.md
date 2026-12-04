# Graph Report - ENGLISHTRACKER_NEXTJS  (2026-12-04)

## Corpus Check
- 292 files · ~327,708 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 19 file(s) not represented in the graph (top: .woff2 7, .css 6, (none) 5)

## Summary
- 2479 nodes · 8169 edges · 118 communities (78 shown, 40 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 70 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8c6e8416`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- local-store.ts
- VocabularyExercise.tsx
- react
- pixel-sprites.ts
- combat-engine.ts
- Button
- cn
- mix
- DictationBlock.tsx
- TypeScript Compiler Config
- NPM DevDependencies Config
- dependencies
- EnglishTracker Knowledge Base
- smooth
- Shadowing Logic Unit Tests
- utils.ts
- fit
- Gemini AI Feedback Route
- Mock Database Fixtures
- Speech Session Unit Tests
- ProgressLineChart.tsx
- pixel-fx-catalog.ts
- fire/_lib.js
- rig.js
- Dictation Scraper API Route
- Utility Patch Script
- Painter
- boss-art.ts
- Package NPM Scripts
- hero-chibi.ts
- clamp
- Tailwind CSS Configuration
- Window Browser SVG Icon
- Next.js Starter README
- app.mjs
- Speech Guard and Test Docs
- Next.js Config Module
- File Document SVG Icon
- Globe SVG Icon
- Vercel Brand SVG Mark
- AudioManager
- P
- lightning-strike.js
- PostCSS Configuration
- Next.js Wordmark SVG
- Audio Manager Module Doc
- Offline IPA Phonetic Doc
- TAU
- melee/_lib.js
- VocabularyScene.tsx
- quest-map.ts
- VocabularyExercise.tsx
- BattleVfxCanvas.tsx
- earth-spike.js
- GhostRunnerTrack.tsx
- tornado.js
- index.js
- boss-stages.ts
- Rng
- QuestLobby.tsx
- boss-attack-vfx.ts
- pixel-fx-layer.ts
- PlayerScoreRadar.tsx
- act.js
- battle-audio.test.mjs
- computeCombatSnapshot
- AudioContextMock
- proxyJsonToBackend
- layout.tsx
- arena-entry.test.mjs
- scene.js
- Plume
- bootstrap-cache.ts
- Design System: ME ENGLISH
- Target
- Particles
- encouragements/route.ts
- class-progress/route.ts
- [id]/leaderboard/route.ts
- badges/route.ts
- class-leaderboard/route.ts
- teacher-sync/route.ts
- import-external/route.ts
- sync/route.ts
- spawn/_lib.js
- pixelfx/package.json
- NOTICE.md
- usePhonetic.ts
- bff-proxy.ts
- submissions/route.ts
- Product
- vercel.json
- assignments/route.ts
- review/route.ts
- proxy-pdf/route.ts
- ghost-pace/route.ts
- submissions/[id]/route.ts
- transcribe/route.ts
- integrity-check/route.ts
- preview/route.ts
- [studentId]/route.ts
- daily-trackings/route.ts
- Surface Brief: ME ENGLISH Application Shell & Workspaces
- clear-all-data/route.ts
- change-password/route.ts
- me/route.ts
- verify-teacher/route.ts
- bootstrap/route.ts
- profiles/route.ts
- stats/route.ts
- publish/route.ts
- fake/route.ts
- vocab-progress/route.ts
- vocabulary/route.ts
- SkillRadarChart.tsx
- VNFlagIcon.tsx
- GET /api/assignments Route Handler
- POST /api/sync-to-sheet Route Handler

## God Nodes (most connected - your core abstractions)
1. `clamp()` - 138 edges
2. `Button` - 100 edges
3. `proxyJsonToBackend()` - 99 edges
4. `Card()` - 96 edges
5. `Rng` - 87 edges
6. `smooth()` - 82 edges
7. `react` - 80 edges
8. `cn()` - 78 edges
9. `fit()` - 77 edges
10. `Particles` - 73 edges

## Surprising Connections (you probably didn't know these)
- `Capabilities and Constraints` --references--> `useSpeechRecognition()`  [INFERRED]
  PRODUCT.md → src/components/exercises/vocabulary-blocks/useSpeechRecognition.ts
- `GameStageShell()` --calls--> `drawLearningRoom()`  [EXTRACTED]
  src/components/game/GameStageShell.tsx → public/thap-ielts/tower-art.mjs
- `POST()` --calls--> `proxyJsonToBackend()`  [EXTRACTED]
  src/app/api/admin/clear-all-data/route.ts → src/lib/bff-proxy.ts
- `POST()` --calls--> `proxyJsonToBackend()`  [EXTRACTED]
  src/app/api/admin/integrity-check/route.ts → src/lib/bff-proxy.ts
- `GET()` --calls--> `proxyJsonToBackend()`  [EXTRACTED]
  src/app/api/assignments/[id]/leaderboard/route.ts → src/lib/bff-proxy.ts

## Import Cycles
- 2-file cycle: `src/components/exercises/vocabulary-blocks/combat-engine.ts -> src/lib/warrior-weapons.ts -> src/components/exercises/vocabulary-blocks/combat-engine.ts`

## Communities (118 total, 40 thin omitted)

### Community 0 - "local-store.ts"
Cohesion: 0.04
Nodes (78): SharedAssignmentHandler(), SharedAssignmentPage(), ScoreManagementPage(), Props, AuthGuard(), SessionWait(), PostSubmitLeaderboardPanelProps, Props (+70 more)

### Community 1 - "VocabularyExercise.tsx"
Cohesion: 0.13
Nodes (42): ExercisePage(), parseJsonSafely(), calcSentenceScore(), computeAccuracy(), DictationExercisePage(), normalizeText(), ResultScreen(), ResultScreen() (+34 more)

### Community 2 - "react"
Cohesion: 0.07
Nodes (61): lucide-react, react, LABELS, MultipleChoiceExercise(), Props, heights, TowerAudioMeter(), Props (+53 more)

### Community 3 - "pixel-sprites.ts"
Cohesion: 0.12
Nodes (22): CombatActorPose, HeroMove, WarriorArchetypeId, HeroCombatCharacterProps, DrawWarriorOptions, ChibiProfile, DrawChibiOptions, DrawHeroCombatOptions (+14 more)

### Community 4 - "combat-engine.ts"
Cohesion: 0.04
Nodes (92): accentFx, advanceHeroTransform(), AIR_MOVES, AIR_ONLY_MOVES, BASE_WARRIOR_KITS, BattlePauseState, BOSS_ATTACK_HITS, BOSS_HIT_RHYTHM (+84 more)

### Community 5 - "Button"
Cohesion: 0.12
Nodes (55): getRaceWordCount(), isFutureDatedAssignment(), TeacherArenaPage(), VocabularyRaceSettings(), EditAssignmentPage(), NewAssignmentPage(), Tab, TYPE_OPTIONS (+47 more)

### Community 6 - "cn"
Cohesion: 0.08
Nodes (52): recharts, AiFeedback, DictationResultPage(), jumpToQuestion(), StudentReviewPage(), TeacherDashboard(), TeacherOverviewContent(), fetchPdfWithCache() (+44 more)

### Community 7 - "mix"
Cohesion: 0.06
Nodes (57): BLACK, blend(), blue(), green(), hex(), INK, luma(), mix() (+49 more)

### Community 8 - "DictationBlock.tsx"
Cohesion: 0.07
Nodes (65): addCards(), BattleMemory, cardsEarned(), countsOf(), emptyMemory(), GreetingKind, HIDDEN_BOSS_PREFIX, hiddenBossUnlocked() (+57 more)

### Community 9 - "TypeScript Compiler Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, baseUrl, esModuleInterop, incremental, isolatedModules, jsx, lib (+10 more)

### Community 10 - "NPM DevDependencies Config"
Cohesion: 0.13
Nodes (18): framer-motion@^12.40.0, tailwind-merge@^3.6.0, devDependencies, eslint@^8.57.1, eslint-config-next@^14.2.14, @types/node@^20, @types/react@^19, @types/react-dom@^19 (+10 more)

### Community 11 - "dependencies"
Cohesion: 0.08
Nodes (25): dependencies, autoprefixer@^10.5.0, @base-ui/react@^1.5.0, class-variance-authority@^0.7.1, clsx@^2.1.1, date-fns@^4.4.0, lucide-react@^1.17.0, next@^14.2.14 (+17 more)

### Community 12 - "EnglishTracker Knowledge Base"
Cohesion: 0.07
Nodes (22): Graphify Skill (.agent/skills/graphify), Multi-Agent Council & Specialists Workflow, Senior Council Subagent, Agent Skills Catalog (54 Skills), Nine Role-Separated Specialist Subagents, /api/ai-feedback Route Handler, /api/fetch-dictation Route Handler, API Routes, Modules & Components Map (+14 more)

### Community 13 - "smooth"
Cohesion: 0.06
Nodes (46): bump(), fbm(), hash(), invLerp(), lerp(), loopNoise(), noise(), noise2() (+38 more)

### Community 14 - "Shadowing Logic Unit Tests"
Cohesion: 0.26
Nodes (9): assert(), assertEqual(), assertFalse(), assertTrue(), calcAccuracy(), failures, fuzzyOk(), levenshtein() (+1 more)

### Community 15 - "utils.ts"
Cohesion: 0.09
Nodes (63): RFC-4122, getDictationCount(), StudentAssignmentsPage(), LessonDetailPage(), STUDY_MODES, categories, LessonsPage(), VocabularyLibraryPage() (+55 more)

### Community 16 - "fit"
Cohesion: 0.08
Nodes (36): fit(), ease, Bits, Lights, Particles, create(), meta, OUTLINE (+28 more)

### Community 17 - "Gemini AI Feedback Route"
Cohesion: 0.23
Nodes (10): buildFallbackFeedback(), buildPrompt(), callGemini(), dynamic, FeedbackRequest, GEMINI_MODELS, POST(), pruneRateLimitStore() (+2 more)

### Community 18 - "Mock Database Fixtures"
Cohesion: 0.20
Nodes (8): mockAssignments, mockGamification, mockSubmissions, mockTrackings, mockVocabCards, mockVocabProgress, now, USE_MOCK_DB

### Community 19 - "Speech Session Unit Tests"
Cohesion: 0.27
Nodes (7): allTests, assert(), assertEqual(), assertFalse(), assertTrue(), asyncTests, failures

### Community 21 - "pixel-fx-catalog.ts"
Cohesion: 0.07
Nodes (35): Element, ELEMENT_OF, Mod, ULTI_PAYLOAD, create(), release(), meta, SMOKE (+27 more)

### Community 22 - "fire/_lib.js"
Cohesion: 0.07
Nodes (41): band(), Blazes, shock(), tilted(), create(), cracksDraw(), meta, OUTLINE (+33 more)

### Community 23 - "rig.js"
Cohesion: 0.09
Nodes (48): add(), along(), boneFrame(), CACHE, clamp01(), Col, CORE, cross() (+40 more)

### Community 24 - "Dictation Scraper API Route"
Cohesion: 0.43
Nodes (6): decodeHtmlEntities(), dynamic, extractTitle(), parseDailyDictation(), parseGeneric(), POST()

### Community 25 - "Utility Patch Script"
Cohesion: 0.29
Nodes (4): content, file, fs, path

### Community 26 - "Painter"
Cohesion: 0.10
Nodes (10): BIG, FONTS, MINI, rasterText(), textWidth(), BAYER, call(), OUT (+2 more)

### Community 27 - "boss-art.ts"
Cohesion: 0.08
Nodes (46): ACTING, applyXform(), ART, BACKDROP_PALETTES, BOSS_FALL_MS, BossActing, BossCombatPose, BossDamage (+38 more)

### Community 28 - "Package NPM Scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, start, test

### Community 29 - "hero-chibi.ts"
Cohesion: 0.11
Nodes (45): baseRig(), box(), ChibiCombatPose, ChibiLookOverride, clamp01(), computeRig(), Ctx, DEFAULT_LOOK (+37 more)

### Community 30 - "clamp"
Cohesion: 0.09
Nodes (27): at(), WHITE, clamp(), blade(), iceOf(), bead(), billow(), Drops (+19 more)

### Community 31 - "Tailwind CSS Configuration"
Cohesion: 0.50
Nodes (3): tailwindcss@^3.4.19, tailwindcss, config

### Community 32 - "Window Browser SVG Icon"
Cohesion: 0.50
Nodes (4): Browser / Application Window UI Concept, Three Window Control Button Dots, Outlined Window Frame (16x16 viewBox, #666), Browser Window SVG Icon (window.svg)

### Community 33 - "Next.js Starter README"
Cohesion: 0.50
Nodes (4): create-next-app, next/font with Geist, Next.js Starter Project, Vercel Platform Deployment

### Community 34 - "app.mjs"
Cohesion: 0.08
Nodes (56): escapeText(), floorButton(), floorState(), icon(), icons, lessonHeading(), main, motion (+48 more)

### Community 37 - "File Document SVG Icon"
Cohesion: 0.67
Nodes (3): Folded-Corner Document Page Silhouette, File Document SVG Icon (16x16, #666), Three Horizontal Text Line Bars

### Community 38 - "Globe SVG Icon"
Cohesion: 1.00
Nodes (3): 16x16 Viewport ClipPath (#a), Globe Icon SVG (globe.svg), Wireframe Globe Vector Path (#666)

### Community 39 - "Vercel Brand SVG Mark"
Cohesion: 0.67
Nodes (3): Vercel Logo SVG Asset, Vercel Brand Identity, White Triangle Brand Mark

### Community 40 - "AudioManager"
Cohesion: 0.13
Nodes (5): AudioManager, DEFAULT_HIT_TINT, Element, ELEMENT_HIT_TINT, getBestEnglishVoice()

### Community 41 - "P"
Cohesion: 0.08
Nodes (38): PAL, fract(), flare(), P, arc(), BAYER, bayer(), CROSS (+30 more)

### Community 42 - "lightning-strike.js"
Cohesion: 0.10
Nodes (36): bend(), bowed(), crackle(), CROSS, flush(), frameRng(), GRID, heat() (+28 more)

### Community 47 - "TAU"
Cohesion: 0.10
Nodes (27): TAU, B, GRAVITY, create(), FRONT, HIT_AT, meta, PLANE (+19 more)

### Community 48 - "melee/_lib.js"
Cohesion: 0.11
Nodes (29): READY, act, create(), cut(), HIGH, LOW, meta, STANCE (+21 more)

### Community 49 - "VocabularyScene.tsx"
Cohesion: 0.10
Nodes (31): BonusTag, BossLine, battleAccent(), battleHighlight(), DAMAGE_MAX_PX, DAMAGE_MIN_PX, damageFontPx(), hitDamage() (+23 more)

### Community 50 - "quest-map.ts"
Cohesion: 0.07
Nodes (62): StudentLoginPage(), StudentCharacterPicker(), StudentCharacterPickerProps, GameStageShell(), GameStageShellProps, instructions, DUE_TONE_CLASSES, MissionCard() (+54 more)

### Community 51 - "VocabularyExercise.tsx"
Cohesion: 0.08
Nodes (43): PendingVocabularySubmission, StudentVocabularyPage(), StudentVocabularyPageContent(), createBattleClock(), getEffectiveElapsedMs(), pauseBattleClock(), resumeBattleClock(), FlashcardBlockProps (+35 more)

### Community 52 - "BattleVfxCanvas.tsx"
Cohesion: 0.11
Nodes (33): Afterimage, BattleVfxCanvas, BAYER4, crispFillCircle(), crispStroke(), drawBolt(), drawDitherEdge(), drawExclusiveMove() (+25 more)

### Community 53 - "earth-spike.js"
Cohesion: 0.10
Nodes (23): PF, create(), meta, drawRock(), drawSpike(), FACE, floorCrack(), Gas (+15 more)

### Community 54 - "GhostRunnerTrack.tsx"
Cohesion: 0.15
Nodes (25): bossStageSizes(), bossOf(), ChokePoint, chokePointMessage(), findChokePoint(), seconds(), validMilestones(), GEM_STYLE (+17 more)

### Community 55 - "tornado.js"
Cohesion: 0.13
Nodes (21): rng(), burst(), cycle(), stream(), bolt(), forks(), create(), meta (+13 more)

### Community 56 - "index.js"
Cohesion: 0.14
Nodes (25): createPixelFxLayer(), createAct(), isHeld(), actorAlphaOf(), drawActor(), DUMMY_PAL, HERO, HERO2 (+17 more)

### Community 57 - "boss-stages.ts"
Cohesion: 0.12
Nodes (13): BOSS_ARCHETYPES, BOSS_STAGES, BossStageDef, currentBossIndex(), getBossStageByOrder(), rollRevengeBoss(), rollRound1BossOrder(), bossUltimateFor() (+5 more)

### Community 58 - "Rng"
Cohesion: 0.10
Nodes (16): Rng, burst(), create(), meta, spikes(), act, create(), crescent() (+8 more)

### Community 59 - "QuestLobby.tsx"
Cohesion: 0.12
Nodes (16): next, HomePage(), NavLinkItem, Sidebar(), teacherLinks, LOBBY_SPAWN, QuestLobby(), Station (+8 more)

### Community 60 - "boss-attack-vfx.ts"
Cohesion: 0.20
Nodes (24): Particle, ant(), blowT(), BOSS_MOVES, BossFxState, clamp01(), Colors, crescent() (+16 more)

### Community 61 - "pixel-fx-layer.ts"
Cohesion: 0.13
Nodes (17): TechniqueFx, WARRIOR_KITS, WARRIOR_ULTI, HERO_TECHNIQUE_FX, HERO_ULTIMATE_FX, PFX, PixelFxModule, Colors (+9 more)

### Community 62 - "PlayerScoreRadar.tsx"
Cohesion: 0.20
Nodes (19): ADR-0001, PlayerScoreRadar(), PlayerScoreRadarProps, polarPoint(), toPolygonPoints(), buildClassAverageAxes(), buildCompetitiveRadarSummary(), clamp100() (+11 more)

### Community 63 - "act.js"
Cohesion: 0.13
Nodes (20): actBounds(), actSpan(), actTiming(), carry(), DUMMY, DUST, eases, lerp() (+12 more)

### Community 64 - "battle-audio.test.mjs"
Cohesion: 0.12
Nodes (13): base, contexts, duckedVolumes, exports, intervals, newMethods, normalVolumes, server (+5 more)

### Community 65 - "computeCombatSnapshot"
Cohesion: 0.33
Nodes (13): bossBeatY(), bossUltimateSnapshot(), clamp01(), computeCombatSnapshot(), easeInCubic(), easeInOutQuad(), easeOutCubic(), heroBeatOffset() (+5 more)

### Community 67 - "proxyJsonToBackend"
Cohesion: 0.09
Nodes (25): DELETE(), dynamic, GET(), PATCH(), PUT(), dynamic, POST(), DELETE() (+17 more)

### Community 68 - "layout.tsx"
Cohesion: 0.24
Nodes (7): metadata, plexMono, plexSans, RootLayout(), viewport, MainLayout(), DictionaryPopup()

### Community 69 - "arena-entry.test.mjs"
Cohesion: 0.16
Nodes (5): typescript@^5, typescript, elements(), source, sessionStore()

### Community 70 - "scene.js"
Cohesion: 0.20
Nodes (9): BACKDROPS, BAYER, FLOOR, FLOOR_DARK, FLOOR_EDGE, MORTAR, SKY, SKY_LOW (+1 more)

### Community 72 - "bootstrap-cache.ts"
Cohesion: 0.53
Nodes (5): CacheEntry, clearBootstrapCache(), openDb(), withStore(), writeBootstrapCache()

### Community 73 - "Design System: ME ENGLISH"
Cohesion: 0.08
Nodes (25): Audio & Study Feedback Controls, Buttons, Cards / Containers, Chips & Status Badges, Colors, Components, Design System: ME ENGLISH, Do: (+17 more)

### Community 76 - "encouragements/route.ts"
Cohesion: 0.50
Nodes (3): dynamic, GET(), POST()

### Community 92 - "usePhonetic.ts"
Cohesion: 0.33
Nodes (7): COMMON_IPA_MAP, getLocalIPA(), getPhoneticTokens(), getSentencePhonetic(), getSingleWordIPA(), phoneticCache, WordPhoneticToken

### Community 120 - "bff-proxy.ts"
Cohesion: 0.23
Nodes (11): dynamic, POST(), dynamic, POST(), dynamic, GET(), dynamic, POST() (+3 more)

### Community 135 - "submissions/route.ts"
Cohesion: 0.50
Nodes (3): dynamic, GET(), POST()

### Community 168 - "Product"
Cohesion: 0.18
Nodes (10): Brand Commitments, Capabilities and Constraints, Evidence on Hand, Operating Context, Platform, Positioning, Product, Product Principles (+2 more)

### Community 169 - "vercel.json"
Cohesion: 0.25
Nodes (7): functions, src/app/api/**/*.ts, headers, ignoreCommand, regions, $schema, maxDuration

### Community 176 - "assignments/route.ts"
Cohesion: 0.50
Nodes (3): dynamic, GET(), POST()

### Community 201 - "proxy-pdf/route.ts"
Cohesion: 0.39
Nodes (8): dynamic, fetchSafeExternal(), GET(), isPrivateIpv4(), isPrivateOrLocalHostname(), pdfBufferCache, setPdfCache(), validateExternalUrl()

### Community 210 - "ghost-pace/route.ts"
Cohesion: 0.50
Nodes (3): dynamic, GET(), PUT()

### Community 212 - "submissions/[id]/route.ts"
Cohesion: 0.50
Nodes (3): DELETE(), dynamic, PATCH()

### Community 229 - "transcribe/route.ts"
Cohesion: 0.43
Nodes (5): dynamic, fuzzyOk(), levenshtein(), normalize(), POST()

### Community 263 - "daily-trackings/route.ts"
Cohesion: 0.50
Nodes (3): dynamic, GET(), POST()

### Community 280 - "stats/route.ts"
Cohesion: 0.17
Nodes (6): dynamic, GET(), dynamic, GET(), dynamic, POST()

## Knowledge Gaps
- **30 isolated node(s):** `ADR-0001`, `RFC-4122`, `/api/fetch-dictation Route Handler`, `GET /api/proxy-pdf Route Handler`, `/api/upload-pdf-to-drive Route Handler` (+25 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 715 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **40 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `QuestLobby.tsx` to `local-store.ts`, `stats/route.ts`, `VocabularyExercise.tsx`, `react`, `layout.tsx`, `transcribe/route.ts`, `cn`, `Button`, `proxy-pdf/route.ts`, `NPM DevDependencies Config`, `dependencies`, `utils.ts`, `Gemini AI Feedback Route`, `quest-map.ts`, `VocabularyExercise.tsx`, `bff-proxy.ts`, `Dictation Scraper API Route`?**
  _High betweenness centrality (0.163) - this node is a cross-community bridge._
- **What connects `ADR-0001`, `RFC-4122`, `/api/fetch-dictation Route Handler` to the rest of the system?**
  _30 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `local-store.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.038585858585858585 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `local-store.ts`, `VocabularyExercise.tsx`, `combat-engine.ts`, `Button`, `cn`, `DictationBlock.tsx`, `NPM DevDependencies Config`, `dependencies`, `utils.ts`, `VNFlagIcon.tsx`, `VocabularyScene.tsx`, `quest-map.ts`, `VocabularyExercise.tsx`, `BattleVfxCanvas.tsx`, `QuestLobby.tsx`, `PlayerScoreRadar.tsx`, `layout.tsx`, `arena-entry.test.mjs`, `usePhonetic.ts`?**
  _High betweenness centrality (0.131) - this node is a cross-community bridge._
- **Should `VocabularyExercise.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12858464384828863 - nodes in this community are weakly interconnected._
- **Why does `Painter` connect `Painter` to `index.js`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `react` be split into smaller, more focused modules?**
  _Cohesion score 0.07170143990596532 - nodes in this community are weakly interconnected._