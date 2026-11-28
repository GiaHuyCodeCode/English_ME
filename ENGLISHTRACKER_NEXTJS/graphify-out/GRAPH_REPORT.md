# Graph Report - ENGLISHTRACKER_NEXTJS  (2026-11-28)

## Corpus Check
- 104 files · ~122,587 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 1, .ico 1)

## Summary
- 736 nodes · 2191 edges · 47 communities (38 shown, 9 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Teacher Dashboard and Assignments
- Student Lessons and Shadowing
- Dictation Exercise and Scoring
- Media Proxy and Transcription APIs
- Authentication and Daily Tracking
- Assignment Builder and Constraints
- Student Overview and Local Store
- Base UI Primitives
- Legacy NestJS API Client
- TypeScript Compiler Config
- NPM DevDependencies Config
- NPM Runtime Dependencies
- GAS Sync Architecture Docs
- Agent Workflow and Skills Docs
- Shadowing Logic Unit Tests
- Assignments Cache and Route
- Hero Dark Floral Artwork
- Gemini AI Feedback Route
- Mock Database Fixtures
- Speech Session Unit Tests
- Recharts Progress Visualizations
- Premium Dark Hero Artwork
- Light Watercolor Floral Background
- Light Premium Floral Background
- Dictation Scraper API Route
- Utility Patch Script
- Rose-Gold Corner Floral Motif
- API Security and Stack Docs
- Package NPM Scripts
- Login Peony Macro Photography
- Animation and Autoprefixer Packages
- Tailwind CSS Configuration
- Window Browser SVG Icon
- Next.js Starter README
- Google Sheet Sync Route
- Speech Guard and Test Docs
- Next.js Config Module
- File Document SVG Icon
- Globe SVG Icon
- Vercel Brand SVG Mark
- Clsx Utility Package
- Date-fns Utility Package
- Tailwind Animate CSS Package
- PostCSS Configuration
- Next.js Wordmark SVG
- Audio Manager Module Doc
- Offline IPA Phonetic Doc

## God Nodes (most connected - your core abstractions)
1. `react` - 54 edges
2. `TeacherDashboard()` - 45 edges
3. `getSubmissions()` - 44 edges
4. `lucide-react` - 43 edges
5. `StudentDashboard()` - 43 edges
6. `getStudentAvatar()` - 42 edges
7. `getStudentColors()` - 40 edges
8. `write()` - 38 edges
9. `next` - 34 edges
10. `getStudentNames()` - 34 edges

## Surprising Connections (you probably didn't know these)
- `Gemini Dictation Feedback Fallback Pipeline` --semantically_similar_to--> `Proxy-First Write with CORS/no-cors Fallback`  [INFERRED] [semantically similar]
  doc/README.md → doc/architecture.md
- `NewAssignmentPage()` --indirect_call--> `FilePdf()`  [INFERRED]
  src/app/teacher/assignments/new/page.tsx → src/components/ui/FilePdf.tsx
- `Props` --references--> `Submission`  [EXTRACTED]
  src/components/ui/StudentPerformanceChart.tsx → src/lib/local-store.ts
- `EnglishTracker Knowledge Base` --cites--> `Domain Model & Invariants`  [EXTRACTED]
  doc/README.md → doc/domain-and-invariants.md
- `LoginPage()` --calls--> `setTeacherAuthenticated()`  [EXTRACTED]
  src/app/login/page.tsx → src/lib/local-store.ts

## Import Cycles
- 2-file cycle: `src/lib/google-sheets.ts -> src/lib/local-store.ts -> src/lib/google-sheets.ts`

## Hyperedges (group relationships)
- **Bidirectional Google Sheets Cloud Sync Pipeline** — src_lib_local_store, src_lib_google_sheets, doc_api_and_modules_api_sync_to_sheet, doc_api_and_modules_api_assignments, src_lib_assignments_cache, doc_architecture_gas_web_app [EXTRACTED 1.00]
- **Speech Recognition, Fuzzy Scoring & Unit Verification** — doc_domain_and_invariants_fuzzy_match_speech, doc_api_and_modules_api_transcribe, doc_api_and_modules_exercise_components, doc_api_and_modules_unit_tests [EXTRACTED 1.00]
- **Premium Dark-Mode Hero Floral Asset Composition** — public_flower_hero_premium_image, public_flower_hero_premium_floral_arrangement, public_flower_hero_premium_negative_space_layout, public_flower_hero_premium_moody_editorial_style [INFERRED 0.95]
- **Floral Color Palette (Crimson, Blush Pink, White, Golden Amber, Forest Black)** — public_flower_hero_crimson_roses, public_flower_hero_pink_peonies, public_flower_hero_white_orchids, public_flower_hero_golden_chrysanthemums, public_flower_hero_dark_emerald_backdrop [EXTRACTED 1.00]
- **Diagonal Corner Floral Framing Around Open Center** — public_flower_light_bg_pink_peonies, public_flower_light_bg_white_blossoms, public_flower_light_bg_yellow_wildflowers, public_flower_light_bg_cream_canvas [INFERRED 0.95]
- **Light-Theme Botanical Asset Composition** — public_flower_light_premium_asset, public_flower_light_premium_floral_bouquet, public_flower_light_premium_pastel_palette, public_flower_light_premium_negative_space_layout, public_flower_light_premium_light_theme_background [INFERRED 0.95]

## Communities (47 total, 9 thin omitted)

### Community 0 - "Teacher Dashboard and Assignments"
Cohesion: 0.07
Nodes (96): ChangeTeacherPasswordModal(), ScoreBadge(), TeacherDashboard(), getDictationCount(), ScorePill(), StudentAssignmentsPage(), SharedAssignmentHandler(), SharedAssignmentPage() (+88 more)

### Community 1 - "Student Lessons and Shadowing"
Cohesion: 0.06
Nodes (71): lucide-react, react, LessonDetailPage(), STAGE_CONFIG, VocabularyLibraryPage(), ResultScreen(), ShadowingExercisePage(), StudentVocabularyPage() (+63 more)

### Community 2 - "Dictation Exercise and Scoring"
Cohesion: 0.10
Nodes (49): ExercisePage(), calcSentenceScore(), computeAccuracy(), computeWordDiff(), DictationExercisePage(), normalizeText(), ResultScreen(), AiFeedback (+41 more)

### Community 3 - "Media Proxy and Transcription APIs"
Cohesion: 0.06
Nodes (31): next, dynamic, pdfBufferCache, dynamic, fuzzyOk(), levenshtein(), normalize(), POST() (+23 more)

### Community 4 - "Authentication and Daily Tracking"
Cohesion: 0.08
Nodes (38): LoginPage(), StudentAvatar(), StudentModal(), StudentPicker(), CATEGORIES, compressImage(), DailyTrackingPage(), StudentModal() (+30 more)

### Community 5 - "Assignment Builder and Constraints"
Cohesion: 0.14
Nodes (28): RFC-4122, EditAssignmentPage(), NewAssignmentPage(), Tab, LABELS, Props, DictationForm(), GrammarPdfForm() (+20 more)

### Community 6 - "Student Overview and Local Store"
Cohesion: 0.11
Nodes (31): FAlert(), FBloom(), FBook(), FBrain(), FCheck(), FChevronRight(), FClock(), FFileJson() (+23 more)

### Community 7 - "Base UI Primitives"
Cohesion: 0.14
Nodes (23): @base-ui/react@^1.5.0, @base-ui/react, Avatar(), AvatarBadge(), AvatarFallback(), AvatarGroup(), AvatarGroupCount(), AvatarImage() (+15 more)

### Community 8 - "Legacy NestJS API Client"
Cohesion: 0.15
Nodes (18): apiFetch(), Assignment, createAssignment(), CreateAssignmentPayload, deleteAssignment(), fetchAssignment(), fetchAssignments(), fetchStudentNames() (+10 more)

### Community 9 - "TypeScript Compiler Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, baseUrl, esModuleInterop, incremental, isolatedModules, jsx, lib (+10 more)

### Community 10 - "NPM DevDependencies Config"
Cohesion: 0.16
Nodes (16): devDependencies, eslint@^8.57.1, eslint-config-next@^14.2.14, @types/node@^20, @types/react@^19, @types/react-dom@^19, typescript@^5, name (+8 more)

### Community 11 - "NPM Runtime Dependencies"
Cohesion: 0.12
Nodes (16): dependencies, class-variance-authority@^0.7.1, lucide-react@^1.17.0, next@^14.2.14, postcss@^8.5.15, react@^18.3.1, react-dom@^18.3.1, shadcn@^4.11.0 (+8 more)

### Community 12 - "GAS Sync Architecture Docs"
Cohesion: 0.16
Nodes (7): /api/upload-pdf-to-drive Route Handler, Deprecated NestJS Backend (src/lib/api.ts), Google Apps Script Web App (NEXT_GAS_WEB_APP_URL), Architecture God Nodes & Five Communities, EnglishTracker System Architecture, Core Domain Entities (Assignment, Submission, DailyTracking, VocabCard, VocabProgress, Student, UserSession), Domain Model & Invariants

### Community 13 - "Agent Workflow and Skills Docs"
Cohesion: 0.17
Nodes (11): Graphify Skill (.agent/skills/graphify), Multi-Agent Council & Specialists Workflow, Senior Council Subagent, Agent Skills Catalog (54 Skills), Nine Role-Separated Specialist Subagents, API Routes, Modules & Components Map, Next.js App Router Pages (src/app/), Exercise & Vocabulary Block Components (+3 more)

### Community 14 - "Shadowing Logic Unit Tests"
Cohesion: 0.26
Nodes (9): assert(), assertEqual(), assertFalse(), assertTrue(), calcAccuracy(), failures, fuzzyOk(), levenshtein() (+1 more)

### Community 15 - "Assignments Cache and Route"
Cohesion: 0.36
Nodes (9): GET /api/assignments Route Handler, POST /api/sync-to-sheet Route Handler, dynamic, fetchAssignmentsFromGAS(), GET(), getCachedAssignments(), getInFlightPromise(), setCachedAssignments() (+1 more)

### Community 16 - "Hero Dark Floral Artwork"
Cohesion: 0.18
Nodes (11): flower-hero.png Hero Botanical Image, Chiaroscuro Editorial Still-Life Photography Style, Deep Crimson Velvet Roses, Moody Dark Botanical Arrangement Motif, Deep Forest-Black Studio Backdrop, Diagonal Floral Composition (Bottom-Left to Top-Right), Scattered Floating Flower Petals, Golden Amber Chrysanthemums (+3 more)

### Community 17 - "Gemini AI Feedback Route"
Cohesion: 0.24
Nodes (9): buildFallbackFeedback(), buildPrompt(), callGemini(), dynamic, FeedbackRequest, GEMINI_MODELS, POST(), rateLimitStore (+1 more)

### Community 18 - "Mock Database Fixtures"
Cohesion: 0.20
Nodes (8): mockAssignments, mockGamification, mockSubmissions, mockTrackings, mockVocabCards, mockVocabProgress, now, USE_MOCK_DB

### Community 19 - "Speech Session Unit Tests"
Cohesion: 0.27
Nodes (7): allTests, assert(), assertEqual(), assertFalse(), assertTrue(), asyncTests, failures

### Community 20 - "Recharts Progress Visualizations"
Cohesion: 0.25
Nodes (4): recharts@^3.8.1, recharts, ProgressLineChartProps, SkillRadarChartProps

### Community 21 - "Premium Dark Hero Artwork"
Cohesion: 0.25
Nodes (8): Blush-Pink and Green-Edged Anthuriums, Upper-Right Tropical Floral Bouquet, Dewy Monstera Leaf, Eucalyptus, Fern, and Trailing Ivy, flower-hero-premium.png Hero Botanical Image, Moody Studio Lighting and Jewel-Tone Color Palette, Solid Black Background with Left Negative Space Hero Layout, Deep Purple Vanda and Cascading Phalaenopsis Orchids, Cream-Yellow Ranunculus and Goldenrod Accents

### Community 22 - "Light Watercolor Floral Background"
Cohesion: 0.32
Nodes (8): Flower Light Background Image (flower-light-bg.png), Warm Cream Textured Paper Canvas with Central Negative Space, Light-Mode Corner-Framed Background Layout Purpose, Pastel Botanical Palette (Cream, Blush Pink, Buttercup Yellow, Sage Green), Top-Right Blush Pink Peony Blooms, Buds, and Sage Leaves, Botanical Watercolor Illustration Style, White Blossom Twigs and Drifting Pale Pink Petals, Bottom-Left Yellow Buttercup Wildflowers and Muted Foliage

### Community 23 - "Light Premium Floral Background"
Cohesion: 0.29
Nodes (7): Blush Pink Peonies, Sage-Green Eucalyptus and Seeded Stems, Botanical Floral Bouquet Motif, Light-Mode Premium Decorative UI Background, Bottom-Left Corner Anchor with Upper-Right White Negative Space, Light Pastel Color Palette (White, Blush Pink, Sage Green), White Anthurium Blooms

### Community 24 - "Dictation Scraper API Route"
Cohesion: 0.43
Nodes (6): decodeHtmlEntities(), dynamic, extractTitle(), parseDailyDictation(), parseGeneric(), POST()

### Community 25 - "Utility Patch Script"
Cohesion: 0.29
Nodes (4): content, file, fs, path

### Community 26 - "Rose-Gold Corner Floral Motif"
Cohesion: 0.29
Nodes (6): Five-Petal Cherry Blossom Branches and Buds, L-Shaped Corner Frame with Open Negative Space, Textured Dark Forest Green Background, Top-Left Floral Corner Motif, Rose-Gold Botanical Line Art Style, Spiral Rose Blooms and Serrated Leaves

### Community 27 - "API Security and Stack Docs"
Cohesion: 0.33
Nodes (4): /api/ai-feedback Route Handler, /api/fetch-dictation Route Handler, GET /api/proxy-pdf Route Handler, Next.js 14 & Floral Dusk Tech Stack

### Community 28 - "Package NPM Scripts"
Cohesion: 0.40
Nodes (5): scripts, build, dev, lint, start

### Community 29 - "Login Peony Macro Photography"
Cohesion: 0.40
Nodes (4): Coral-Rose, Golden Yellow, and Deep Forest Green Palette, Dew-Covered Pink Peony Bloom, Login Page Decorative Visual Asset, Moody Low-Key Macro Botanical Photography

### Community 30 - "Animation and Autoprefixer Packages"
Cohesion: 0.33
Nodes (4): autoprefixer@^10.5.0, framer-motion@^12.40.0, autoprefixer, framer-motion

### Community 31 - "Tailwind CSS Configuration"
Cohesion: 0.50
Nodes (3): tailwindcss@^3.4.19, tailwindcss, config

### Community 32 - "Window Browser SVG Icon"
Cohesion: 0.50
Nodes (4): Browser / Application Window UI Concept, Three Window Control Button Dots, Outlined Window Frame (16x16 viewBox, #666), Browser Window SVG Icon (window.svg)

### Community 33 - "Next.js Starter README"
Cohesion: 0.50
Nodes (4): create-next-app, next/font with Geist, Next.js Starter Project, Vercel Platform Deployment

### Community 34 - "Google Sheet Sync Route"
Cohesion: 0.67
Nodes (3): dynamic, POST(), clearAssignmentsCache()

### Community 37 - "File Document SVG Icon"
Cohesion: 0.67
Nodes (3): Folded-Corner Document Page Silhouette, File Document SVG Icon (16x16, #666), Three Horizontal Text Line Bars

### Community 38 - "Globe SVG Icon"
Cohesion: 1.00
Nodes (3): 16x16 Viewport ClipPath (#a), Globe Icon SVG (globe.svg), Wireframe Globe Vector Path (#666)

### Community 39 - "Vercel Brand SVG Mark"
Cohesion: 0.67
Nodes (3): Vercel Logo SVG Asset, Vercel Brand Identity, White Triangle Brand Mark

## Knowledge Gaps
- **60 isolated node(s):** `RFC-4122`, `create-next-app`, `next/font with Geist`, `Vercel Platform Deployment`, `Senior Council Subagent` (+55 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 204 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Media Proxy and Transcription APIs` to `Teacher Dashboard and Assignments`, `Student Lessons and Shadowing`, `Google Sheet Sync Route`, `Dictation Exercise and Scoring`, `Authentication and Daily Tracking`, `Assignment Builder and Constraints`, `Student Overview and Local Store`, `NPM DevDependencies Config`, `NPM Runtime Dependencies`, `Assignments Cache and Route`, `Gemini AI Feedback Route`, `Dictation Scraper API Route`?**
  _High betweenness centrality (0.125) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `StudentDashboard()` (e.g. with `FBook()` and `FCheck()`) actually correct?**
  _`StudentDashboard()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4122`, `create-next-app`, `next/font with Geist` to the rest of the system?**
  _60 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Teacher Dashboard and Assignments` be split into smaller, more focused modules?**
  _Cohesion score 0.07344322344322345 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Student Lessons and Shadowing` to `Teacher Dashboard and Assignments`, `Dictation Exercise and Scoring`, `Media Proxy and Transcription APIs`, `Authentication and Daily Tracking`, `Assignment Builder and Constraints`, `Student Overview and Local Store`, `Base UI Primitives`, `NPM DevDependencies Config`, `NPM Runtime Dependencies`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Should `Student Lessons and Shadowing` be split into smaller, more focused modules?**
  _Cohesion score 0.05933094887439512 - nodes in this community are weakly interconnected._
- **Why does `lucide-react` connect `Student Lessons and Shadowing` to `Teacher Dashboard and Assignments`, `Dictation Exercise and Scoring`, `Authentication and Daily Tracking`, `Assignment Builder and Constraints`, `NPM DevDependencies Config`, `NPM Runtime Dependencies`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._