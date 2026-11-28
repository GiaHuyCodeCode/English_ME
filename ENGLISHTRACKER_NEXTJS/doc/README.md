# EnglishTracker Knowledge Base (`doc/`)

Tài liệu tri thức tổng hợp cho dự án **EnglishTracker (`ENGLISHTRACKER_NEXTJS`)** — nền tảng học và theo dõi luyện tập tiếng Anh (Next.js 14 App Router + Google Sheets GAS + `localStorage`).

---

## 1. Mục lục tài liệu Knowledge

| Tài liệu | Nội dung chính |
|---|---|
| [architecture.md](./architecture.md) | Kiến trúc tổng thể Next.js App Router, Single Source of Truth (Google Sheets GAS + `localStorage`), luồng đồng bộ & Tombstone chống hồi sinh, sơ đồ Mermaid. |
| [domain-and-invariants.md](./domain-and-invariants.md) | Mô hình thực thể (`Assignment`, `Submission`, `VocabCard`, `VocabProgress`, `DailyTracking`, `Student`), 8 loại bài tập, SRS 5 stage, Fuzzy Match 80%, xử lý ngày theo múi giờ local, và bảo mật/phân quyền. |
| [api-and-modules.md](./api-and-modules.md) | Bản đồ chi tiết 7 API Routes (`src/app/api/*`), các module lõi (`src/lib/*`), nhóm UI/Exercise Components (`src/components/*`), và Unit Tests (`src/tests/*`). |
| [agent-workflow.md](./agent-workflow.md) | Hệ thống Multi-Agent trong `.agent/` (Hội đồng Senior, 10 Specialist Subagents, cổng `risk-management`, danh sách 54+ skills và tích hợp `@graphify`). |

---

## 2. Tổng quan Tech Stack (`package.json`)

- **Framework:** Next.js `^14.2.14` (App Router, `src/app/`), React `^18.3.1`, TypeScript `^5`
- **Styling & Animation:** Tailwind CSS `^3.4.19`, `@base-ui/react`, `shadcn`, `lucide-react`, `framer-motion` — theo **Floral Dusk Design System** (`src/app/globals.css`, Dark & Light mode)
- **Biểu đồ:** `recharts` `^3.8.1`
- **Lưu trữ & Backend:** Google Apps Script Web App (`NEXT_GAS_WEB_APP_URL`) qua Next.js API Routes + cache/optimistic sync ở `localStorage` (`src/lib/local-store.ts`)
- **AI / Audio / PDF:**
  - Gemini REST API (`gemini-1.5-flash` -> `gemini-1.5-pro` -> `gemini-1.0-pro` + rule-based fallback) cho nhận xét Dictation (`/api/ai-feedback`)
  - Web Speech API (`SpeechSynthesis` & `SpeechRecognition`) + mock server scoring (`/api/transcribe`)
  - Google Drive PDF Upload (`/api/upload-pdf-to-drive`) & PDF Proxy + RAM cache (`/api/proxy-pdf`)
  - Tự động lấy transcript Dictation (`/api/fetch-dictation`)
- **Kiểm thử hiện có:** Node ESM tests trong `src/tests/` (`shadowing-logic.test.mjs`, `speech-recognition-session.test.mjs`)

---

## 3. Cấu trúc thư mục dự án

```text
ENGLISHTRACKER_NEXTJS/
├── .agent/                      # Cấu hình Agent, Rules, Hooks & 54 Skills (bao gồm @graphify)
├── doc/                         # Cơ sở tri thức dự án (Knowledge Base này)
├── public/                      # Tài nguyên tĩnh (hình nền Floral Dusk, assets)
└── src/
    ├── app/
    │   ├── api/                 # 7 Route Handlers (assignments, sync-to-sheet, ai-feedback, ...)
    │   ├── login/               # Đăng nhập Student / Admin
    │   ├── student/             # Dashboard học viên & 8 trang làm bài/ôn tập/theo dõi
    │   ├── teacher/             # Tạo/sửa bài tập & quản lý điểm
    │   ├── layout.tsx           # RootLayout (Plus Jakarta Sans, theme script, AuthGuard)
    │   ├── globals.css          # Floral Dusk Design System tokens (Dark / Light)
    │   └── page.tsx             # Dashboard Giáo viên
    ├── components/
    │   ├── TeacherLockScreen.tsx
    │   ├── charts/              # ProgressLineChart, SkillRadarChart
    │   ├── exercises/           # 6 component bài tập + vocabulary-blocks/ (13 modules)
    │   ├── forms/               # AssignmentForms.tsx
    │   ├── layout/              # AuthGuard, MainLayout, Sidebar
    │   ├── modals/              # GhostPaceModal
    │   └── ui/                  # 16 UI primitives & domain widgets
    ├── lib/                     # local-store, google-sheets, assignments-cache, utils, audio, ipa...
    └── tests/                   # shadowing-logic.test.mjs, speech-recognition-session.test.mjs
```

---

## 4. Tích hợp `@graphify` (Knowledge Graph AST tự động)

Skill `@graphify` từ GitHub (`Graphify-Labs/graphify`, phiên bản Windows PowerShell) đã được cài vào:
- [SKILL.md](../.agent/skills/graphify/SKILL.md)
- Thư mục tham chiếu: [references/](../.agent/skills/graphify/references/)

### Lưu ý môi trường hiện tại & Cách chạy CLI `graphify`
CLI `graphify` (`graphifyy` trên PyPI) dùng **Python `3.11.5–3.14`** + `tree-sitter` để phân tích AST toàn bộ mã nguồn tạo ra `graphify-out/graph.json`, `graphify-out/GRAPH_REPORT.md` và `graphify-out/graph.html`.

Hiện máy chưa cài sẵn `python` hoặc `uv`/`pipx`. Khi cần sinh đồ thị AST tự động bằng CLI `graphify`, cài đặt theo các bước sau trên PowerShell:

```powershell
# 1. Cài Python 3.12 và uv (hoặc tải từ python.org)
winget install Python.Python.3.12
winget install astral-sh.uv

# 2. Cài graphifyy CLI
uv tool install graphifyy

# 3. Sinh Knowledge Graph cho toàn bộ dự án
cd d:\English\ENGLISHTRACKER_NEXTJS
graphify .
```

Sau khi chạy, `graphify` sẽ tạo thư mục `graphify-out/` hỗ trợ truy vấn nhanh bằng `graphify query "<câu hỏi>"`, `graphify path "<A>" "<B>"`, và `graphify explain "<concept>"`.
