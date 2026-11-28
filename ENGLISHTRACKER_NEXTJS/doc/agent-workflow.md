# Hệ Thống Agent, Skills & Tích Hợp `@graphify` (`.agent/`)

## 1. Quy trình Multi-Agent (`workflow-council-and-specialists.md`)

Dự án áp dụng mô hình **Hội đồng Chuyên gia Senior** kết hợp **tách biệt từng vai trò thành subagent chuyên trách** trong `.agent/agents/`:

| Subagent | File | Vai trò & Giai đoạn |
|---|---|---|
| `senior-council` | `.agent/agents/senior-council.md` | Họp phản biện liên vai trò song song với Bước 1 khi nhận Requirement / Change Request mới. |
| `ba-specialist` | `.agent/agents/ba-specialist.md` | Bước 1 — Định nghĩa nghiệp vụ (`01_RD/`) theo chuẩn EARS (`FR/US/AC/BR`). |
| `architect-specialist` | `.agent/agents/architect-specialist.md` | Bước 2 — Kiến trúc hệ thống & ADR (`02_BD/`), hợp đồng dữ liệu Next.js - GAS - `localStorage`. |
| `database-specialist` | `.agent/agents/database-specialist.md` | Lưu trữ & đồng bộ Google Sheets GAS, schema `localStorage`, Tombstones, SRS Progress. |
| `backend-specialist` | `.agent/agents/backend-specialist.md` | Next.js API Routes (`src/app/api/*`) & Domain Logic (`src/lib/*`). |
| `frontend-specialist` | `.agent/agents/frontend-specialist.md` | UI/UX Floral Dusk Design System, 8 loại bài tập, Web Speech API. |
| `tdd-unit-test-specialist` | `.agent/agents/tdd-unit-test-specialist.md` | RED-GREEN-REFACTOR & Unit tests (`src/tests/*.test.mjs`). |
| `reviewer-specialist` | `.agent/agents/reviewer-specialist.md` | Code review độc lập (CHỈ ĐỌC, không sửa code). |
| `qa-e2e-specialist` | `.agent/agents/qa-e2e-specialist.md` | Verification (`build`, `lint`, `tsc`, tests, E2E Playwright). |
| `debugger-specialist` | `.agent/agents/debugger-specialist.md` | Chẩn đoán lỗi Root Cause khi phát sinh sự cố. |

---

## 2. Cổng kiểm soát rủi ro (`risk-management` Hook)

- **Hook config:** `.agent/hooks.json` kích hoạt `risk_gate.py` ở `SessionStart` và `PreToolUse` (chặn `write_file`, `edit_file`, `run_command`, ... đối với file code).
- **Quy tắc (`.agent/rules/risk-management-gate.md`):**
  - Mọi chỉnh sửa file code trong `src/` đều phải hoàn tất phân tích 4 Tầng (FMEA, Pre-Mortem & Parity, Bất biến EnglishTracker, Counter-Examples) + Ma trận 7 Trục Web App và chạy `risk_gate.py approve`.
  - File tài liệu `.md` (`DOC_EXTENSIONS`) và file trong `.agent/skills/` được miễn trừ cổng khóa code trong `risk_gate.py`.

---

## 3. Kỹ năng `@graphify` đã thêm từ GitHub (`Graphify-Labs/graphify`)

- **Vị trí cài đặt:**
  - `.agent/skills/graphify/SKILL.md` (bản Windows PowerShell từ `graphify/skill-windows.md`)
  - `.agent/skills/graphify/references/` (`add-watch.md`, `exports.md`, `extraction-spec.md`, `github-and-merge.md`, `hooks.md`, `query.md`, `transcribe.md`, `update.md`)
- **Mục đích:** Khi môi trường có Python `3.11.5–3.14` và `uv`/`pipx`, agent có thể kích hoạt `/graphify` để:
  1. Quét toàn bộ mã nguồn bằng Tree-sitter AST (offline, 0 LLM token cho phần code).
  2. Trích xuất ngữ nghĩa cho `doc/` hoặc PDF/hình ảnh.
  3. Phân cụm cộng đồng (Leiden), xác định God Nodes, gắn nhãn tin cậy (`EXTRACTED` / `INFERRED` / `AMBIGUOUS`).
  4. Xuất `graphify-out/graph.json`, `graphify-out/GRAPH_REPORT.md` và `graphify-out/graph.html` để truy vấn thay cho việc đọc lại toàn bộ file thô.

---

## 4. Danh mục Skills hiện có trong `.agent/skills/`

Dự án hiện có **54 skills** trong `.agent/skills/`, chia thành các nhóm chính:
- **Tri thức & Điều phối:** `graphify` *(mới thêm từ GitHub)*, `council`, `dispatching-parallel-agents`, `planning-and-task-breakdown`, `using-agent-skills`, `skill-creator`, `change-impact`, `context-engineering`, `documentation-and-adrs`
- **Phân tích & Đặc tả:** `interview-me`, `idea-refine`, `requirements-writing`, `spec-driven-development`, `domain-modeling`, `cross-artifact-convergence`, `constraint-driven-development`, `source-driven-development`, `doubt-driven-development`
- **Kiến trúc, API & Dữ liệu:** `api-design`, `api-and-interface-design`, `backend-patterns`, `database-design`, `database-migrations`, `postgres-patterns`, `typescript-patterns`
- **Frontend & UI/UX:** `design-taste-frontend`, `impeccable`, `frontend-design`, `frontend-ui-engineering`, `accessibility-engineering`, `react-patterns`, `vercel-composition-patterns`, `vercel-react-best-practices`, `web-design-guidelines`
- **Kiểm thử, Review & An toàn:** `tdd-workflow`, `test-driven-development`, `react-testing`, `e2e-testing`, `webapp-testing`, `browser-testing-with-devtools`, `code-review-and-quality`, `requesting-code-review`, `receiving-code-review`, `code-simplification`, `systematic-debugging`, `verification-before-completion`, `verification-loop`, `incremental-implementation`, `full-output-enforcement`, `git-workflow-and-versioning`, `risk-management`, `security-and-hardening`, `security-review`, `ponytail`
