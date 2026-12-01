# Kiến Trúc Sub-Agents Chuyên Gia & Thư Mục Skills (`.agent/`) — Dự Án EnglishTracker

Hệ sinh thái được tổ chức theo nguyên tắc **mỗi chức năng một Sub-Agent chuyên gia riêng (`.agent/agents/`)** cho dự án **EnglishTracker (`ENGLISHTRACKER_NEXTJS`)** — nền tảng theo dõi và luyện tập tiếng Anh (Next.js 14 App Router, React 18, TypeScript, Tailwind CSS Floral Dusk Design System, Google Sheets via GAS Web App + `localStorage` offline/optimistic sync), sử dụng **53 skills chuyên sâu (`.agent/skills/`)** và được kiểm soát bởi cổng cưỡng chế `risk-management` (`.agent/hooks.json`).

---

## 1. Bức Tranh Kỹ Thuật Hiện Tại Của Dự Án
- **Framework**: Next.js `14.2.14` (App Router, `src/app/`), React `18.3.1`, TypeScript `5` (`strict: false` trong `tsconfig.json`), Tailwind CSS `3.4` (`globals.css` — Floral Dusk Dark/Light theme).
- **Nguồn dữ liệu duy nhất**: Google Sheets qua Google Apps Script Web App (`NEXT_GAS_WEB_APP_URL`) + proxy tại `/api/assignments` (cache 5s, in-flight deduplication, stale fallback cho GAS cold-start 20–28s), `/api/sync-to-sheet`, `/api/upload-pdf-to-drive`, kết hợp cache + tombstone chống hồi sinh ở `localStorage` (`src/lib/local-store.ts`). *(File `src/lib/api.ts` của NestJS cũ đã `@deprecated`, tuyệt đối không sử dụng.)*
- **API Route Handlers khác**: `/api/ai-feedback` (Gemini API + rate limit 60s + rule-based fallback), `/api/transcribe` (chấm điểm phát âm với Levenshtein fuzzy match 80%), `/api/fetch-dictation`, `/api/proxy-pdf`.
- **Phân hệ & Loại bài tập**: Teacher (`/`, `/teacher/assignments/*`, `/teacher/scores`) và Student (`/student/*`) với 8 loại bài tập (`vocab_context`, `multiple_choice`, `rewrite_vocab`, `dictation`, `vocabulary`, `shadowing`, `repetition`, `grammar`), Spaced Repetition 5 stage (`STAGE_CONFIG`), Gamification (streak, badges, Ghost Pace, Rival Target, Peer Encouragement), và Web Speech API (`useSpeechRecognition`).
- **Kiểm thử hiện có**: Unit test Node thuần ESM trong `src/tests/*.test.mjs` (`shadowing-logic.test.mjs`, `speech-recognition-session.test.mjs`), `npm run lint`, `npm run build`, `npx tsc --noEmit`.

---

## 2. Danh Sách 10 Sub-Agents Chuyên Gia (`.agent/agents/`)

| Giai đoạn | Sub-Agent | Trách nhiệm chuyên biệt cho EnglishTracker | Skills chuyên trách |
|---|---|---|---|
| **Bước 1 (Song song)** | `senior-council` | Cuộc họp Hội đồng các chuyên gia Senior có role liên quan để phản biện, phát hiện điểm mơ hồ & trade-offs ngay khi nhận Requirement / CR | `council`, `dispatching-parallel-agents`, `interview-me`, `idea-refine`, `change-impact` |
| **Bước 1 (RD)** | `ba-specialist` | Làm rõ yêu cầu cho Giáo viên / Học viên, đặt câu hỏi chỗ mơ hồ, viết `01_RD/` chuẩn EARS (`FR/US/AC/BR`), khóa `Ngoài phạm vi` | `interview-me`, `requirements-writing`, `spec-driven-development`, `idea-refine` |
| **Bước 2 (BD & ADR)** | `architect-specialist` | Thiết kế kiến trúc Next.js App Router – API Routes – GAS/LocalStorage, domain model (8 loại bài tập, SRS, Gamification), contracts & ADR | `domain-modeling`, `api-design`, `api-and-interface-design`, `documentation-and-adrs`, `change-impact` |
| **Bước 2 & 5 (Data/Sync)** | `database-specialist` | Thiết kế schema `localStorage` (`et_*`), payload Google Sheets GAS, cơ chế merge & tombstone chống hồi sinh (`_localLastUpdated`), dữ liệu `VocabProgress` SRS & `database_mockup.ts` | `database-design`, `database-migrations`, `change-impact`, `risk-management` |
| **Bước 3 & 5 (API & Core Logic)** | `backend-specialist` | Thiết kế chi tiết & cài đặt Next.js API Route Handlers (`/api/*`) + core logic (`local-store.ts`, `google-sheets.ts`, `assignments-cache.ts`, `utils.ts`), validation, fuzzy match, SRS, GAS cold-start/retry, bảo mật SSRF/API | `backend-patterns`, `api-design`, `typescript-patterns`, `security-and-hardening`, `incremental-implementation`, `planning-and-task-breakdown`, `source-driven-development`, `full-output-enforcement`, `ponytail`, `code-simplification`, `risk-management` |
| **Bước 3 & 5 (FE)** | `frontend-specialist` | Thiết kế & cài đặt UI chống AI-slop theo **Floral Dusk Design System** (Dark/Light, SVG hoa thủ công) với **Impeccable** + **Taste Skill**, 8 dạng bài tập, Web Speech API mobile-safe, trạng thái Loading/Empty/Error & WCAG a11y | `impeccable`, `design-taste-frontend`, `frontend-design`, `frontend-ui-engineering`, `react-patterns`, `vercel-react-best-practices`, `vercel-composition-patterns`, `accessibility-engineering`, `web-design-guidelines`, `full-output-enforcement`, `risk-management` |
| **Bước 3 & 5 (UT)** | `tdd-unit-test-specialist` | TDD (`RED -> GREEN -> REFACTOR`), viết unit/component test (`src/tests/*.test.mjs`, React/API tests) cho fuzzy match, SRS, timezone date (`parseCustomDate`/`toLocalDateString`), tombstones & speech session | `tdd-workflow`, `test-driven-development`, `react-testing`, `doubt-driven-development`, `full-output-enforcement`, `risk-management` |
| **Bước 6 (Review)** | `reviewer-specialist` | **Phiên riêng, CHỈ ĐỌC** — đối chiếu `git diff` với yêu cầu/thiết kế, rà bất biến sync/tombstone, bảo mật `/api/*`, Floral Dusk dark/light parity & không dùng `src/lib/api.ts` cũ, cấp `APPROVE` / `REQUEST_CHANGES` | `requesting-code-review`, `code-review-and-quality`, `security-review`, `web-design-guidelines`, `risk-management` *(Mode 2)* |
| **Bước 7 (QA)** | `qa-e2e-specialist` | Chạy `verification-loop` (build, typecheck `tsc --noEmit`, lint, `src/tests/*.test.mjs`), Playwright/DevTools E2E trên luồng Teacher & Student thật, đối soát `cross-artifact-convergence` | `e2e-testing`, `webapp-testing`, `browser-testing-with-devtools`, `verification-loop`, `cross-artifact-convergence`, `verification-before-completion`, `constraint-driven-development` |
| **On-Demand (Debug)** | `debugger-specialist` | Truy vết nguyên nhân gốc (`5 Whys`, `root-cause-tracing`) cho lỗi hydration SSR/localStorage, GAS sync/tombstone, Web Speech API mobile, SRS/date lệch múi giờ trước khi sửa | `systematic-debugging`, `receiving-code-review` |

---

## 3. Nguồn Các Skill Bổ Sung Từ GitHub Repo Nhiều Star
* **`obra/superpowers`** (~327.7k★): `verification-before-completion`, `systematic-debugging`, `requesting-code-review`, `receiving-code-review`, `dispatching-parallel-agents`
* **`affaan-m/ECC`** (~311.4k★): `council`, `backend-patterns`, `api-design`, `typescript-patterns`, `database-migrations`, `postgres-patterns` *(dự phòng nếu nâng cấp SQL sau này)*, `react-patterns`, `tdd-workflow`, `react-testing`, `e2e-testing`, `security-review`, `verification-loop`, `change-impact`
* **`anthropics/skills`** (~201.2k★): `skill-creator`, `webapp-testing`, `frontend-design`
* **`Leonxlnx/taste-skill`** (~122.1k★): `design-taste-frontend` *(Taste Skill v2.5.1)*
* **`addyosmani/agent-skills`** (~120.7k★): `using-agent-skills`, `constraint-driven-development`, `accessibility-engineering`
* **`pbakaus/impeccable`** (~117.7k★): `impeccable` *(v4.11.1 — đầy đủ 63 file, có chế độ Operate cho App/Admin UI & `craft-floor.md`)*
* **`sickn33/agentic-awesome-skills`** (~50.4k★): `database-design`, `domain-modeling`, `requirements-writing`
* **`vercel-labs/agent-skills`** (~35.0k★): `vercel-react-best-practices`, `vercel-composition-patterns`, `web-design-guidelines`
