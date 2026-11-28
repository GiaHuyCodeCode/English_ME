---
name: risk-management
description: >
  Hệ thống Quản trị Rủi ro & Cổng Phê Duyệt Bắt Buộc Trước Khi Sinh Code (Mandatory Pre-Code
  Risk & Invariant Gate v4.0) cho dự án EnglishTracker (Next.js 14 App Router + API Routes +
  Google Sheets GAS + LocalStorage Sync + Speech/Audio UI). Kết hợp Động cơ 4 Tầng (FMEA 5 dạng hỏng,
  Pre-Mortem ngược & Parity, Bất biến EnglishTracker, Adversarial Proof) cùng Ma trận 7 Trục Web App.
  BẮT BUỘC verify và cấp trạng thái APPROVED qua scripts/risk_gate.py TRƯỚC KHI bất kỳ dòng code nào
  được sinh ra hoặc sửa đổi.
metadata:
  version: "4.0"
  scope: EnglishTracker Next.js Web Application (App Router UI, API Routes, LocalStorage/GAS Sync, SRS/Audio Logic, Unit & E2E Tests)
  trigger: "Bắt buộc kích hoạt và APPROVED qua risk_gate.py trước mọi thao tác sinh hoặc sửa code"
---

# Risk Management v4.0 — Mandatory Pre-Code Verification & Approval Gate (EnglishTracker)

> [!CAUTION]
> **LUẬT CƯỠNG CHẾ TUYỆT ĐỐI (HARD TOOL-ENFORCED GATE):**
> 1. **Cấm sinh code khi chưa được `risk-management` phê duyệt (`APPROVED`)**: Bất kỳ file code nào (Next.js UI, API Route, `src/lib/*`, Unit/E2E Test, Script) đều bị hook `PreToolUse` tại `.agent/hooks.json` chặn cứng cho đến khi quy trình kiểm định bên dưới hoàn tất và lệnh `risk_gate.py approve` ghi nhận trạng thái `APPROVED` đúng phạm vi file (`--scope`).
> 2. **Chống Silent Correctness Bug**: Code chạy không crash nhưng làm hồi sinh bài đã xóa khi sync Google Sheets, tính sai giai đoạn Spaced Repetition (SRS), lệch ngày do UTC vs local timezone, làm đứt phiên Web Speech API trên mobile, hoặc dùng nhầm `src/lib/api.ts` (NestJS cũ đã xóa) là **CODE HỎNG**.
> 3. **Bảo toàn phạm vi (Surgical Changes & Out-of-Scope Guard)**: Chỉ sửa đúng file trong `--scope` đã duyệt; giữ nguyên dữ liệu người dùng thật trên Google Sheets / `localStorage`, không phá vỡ tương thích dữ liệu cũ (`parseCustomDate`, `resolveSubmissionAnswers`, legacy Dictation `number` ID vs Shadowing `string` UUID).

---

## 0. Động Cơ Quản Trị Rủi Ro 4 Tầng (4-Tier Risk Engine)

Trước khi cấp phép `APPROVED` để sinh hoặc sửa bất kỳ code nào, Agent **BẮT BUỘC** thực hiện đủ 4 tầng sau:

### Tầng 1: Domain Classification & FMEA 5 Dạng Hỏng Chức Năng
Xác định code sắp viết thuộc những Domain nào của EnglishTracker (*Cloud Sync & LocalStorage Tombstones*, *Assignments & 8 Exercise Types*, *SRS & VocabProgress*, *Date/Timezone & Scheduling*, *Audio / Speech Recognition*, *Next.js API Routes & External Integrations*, *Floral Dusk UI & Auth/Role Guard*), sau đó rà 5 dạng hỏng:
1. **No Function**: Bỏ sót bước kiểm tra `validateAssignmentData()`, quên xóa cache `/api/assignments` sau khi ghi, hoặc quên gọi `syncSubmissionToSheet` / `syncAssignmentToSheet`.
2. **Partial / Loss of Function**: Sync cloud ghi đè làm mất bài mới lưu ở local hoặc làm hồi sinh bài tập/bài nộp đã xóa; chỉ xử lý Dark mode mà làm chữ mờ/vỡ tương phản ở Light mode (`.light`); chỉ hỗ trợ 1 định dạng ngày mà hỏng chuỗi `DD/MM/YYYY` hoặc `YYYY-MM-DD` từ Google Sheets.
3. **Over / Excessive Function**: `autoSyncAllSpacedRepetition` / `rebuildAllSRAssignments` tự sinh submission giả `0ms` hoặc đè lên bài SR đã publish; `fetch` ngoài ý muốn từ `/api/proxy-pdf` hoặc `/api/fetch-dictation` tới địa chỉ nội bộ (SSRF); lộ key/mật khẩu ra client logs hoặc API response.
4. **Degraded / Distorted Output**: Sai ngưỡng fuzzy match (`isFuzzyMatch` / `fuzzyOk` ngưỡng 80% Levenshtein), lệch 1 ngày khi parse `YYYY-MM-DD` theo UTC thay vì `parseCustomDate` / `toLocalDateString`, `Math.round` sai điểm trung bình câu, hoặc input < 16px gây auto-zoom trên iOS Safari.
5. **Unintended Side Effect**: Stale `onend`/`onerror` từ phiên `SpeechRecognition` trước làm nhảy/settle nhầm câu hiện tại trên mobile; `localStorage` quota/SSR `window is undefined` gây crash hydration Next.js; double-submit tạo 2 bản ghi trùng trên Google Sheets; GAS cold-start (20–35s) làm treo UI nếu không có timeout/fallback.

### Tầng 2: Gary Klein Pre-Mortem & Horizontal Consistency Parity
1. **Pre-Mortem Ngược**: *"Nếu Giáo viên hoặc Học viên dùng thật trên điện thoại/desktop và gặp lỗi nghiêm trọng nhất ở module sắp sửa — đó là 3 kịch bản nào?"* Liệt kê trước để phòng vệ ngay trong code & test.
2. **Horizontal Parity (Soi đồng nhất ngang)**:
   - *Single Source of Truth Parity*: Mọi dữ liệu Assignment/Submission/Vocab chỉ đi qua `src/lib/local-store.ts` + `src/lib/google-sheets.ts` + `/api/assignments` & `/api/sync-to-sheet`. Tuyệt đối không import `src/lib/api.ts` (đã deprecated).
   - *Date & Timezone Parity*: Toàn bộ thao tác parse/format ngày (hạn nộp, lịch hẹn `isScheduled`, tính diff ngày SRS) phải dùng chung `parseCustomDate`, `toLocalDateString`, `formatDDMMYYYY` trong `src/lib/utils.ts` — cấm dùng `new Date("YYYY-MM-DD")` trực tiếp gây lệch UTC.
   - *Theme & Mobile Parity*: Mọi component mới/sửa phải đọc tốt trên cả `.dark` và `.light` (`globals.css`), hoạt động mượt trên mobile (touch target, chống iOS zoom `16px` ở input, `prefers-reduced-motion`).

### Tầng 3: Bất Biến Nghiệp Vụ & Kỹ Thuật EnglishTracker (Invariants Contract)
Mọi thay đổi liên quan đến EnglishTracker phải bảo toàn các bất biến sau:
1. **Toàn vẹn Đồng bộ Cloud ↔ Local (`Sync & Tombstone Integrity`)**:
   - Xóa `Assignment` hoặc `Submission` ở local phải giữ tombstone / `_localLastUpdated` để `syncAllFromCloud()` không làm dữ liệu đã xóa "sống lại".
   - Mọi thao tác ghi qua `/api/sync-to-sheet` phải gọi `clearAssignmentsCache()` để thiết bị khác thấy dữ liệu mới ngay.
   - Chống crash SSR & quota: truy cập `localStorage`/`sessionStorage` luôn qua `safeLocalStorageGet/Set/Remove` và `safeSessionStorageGet/Set/Remove` (kiểm tra `typeof window !== 'undefined'`).
2. **Hợp đồng 8 Loại Bài Tập & Chấm Điểm (`Assignments & Scoring`)**:
   - Mọi assignment trước khi lưu/sync phải qua `validateAssignmentData()` cho đúng `type` (`vocab_context`, `multiple_choice`, `rewrite_vocab`, `dictation`, `vocabulary`, `shadowing`, `repetition`, `grammar`).
   - Bài `dictation` & `shadowing` phải giữ tương thích cả `sentences` (array) lẫn `passage` (JSON stringified sentences), và `DictationSentence.id` hỗ trợ cả `string` UUID lẫn `number` legacy.
   - Fuzzy match (`isFuzzyMatch` / `fuzzyOk`) mặc định ngưỡng `>= 0.8` (Levenshtein), chuẩn hóa chuỗi nhất quán.
3. **Bất biến Spaced Repetition (SRS) & Lịch Hẹn**:
   - 5 giai đoạn ôn tập chuẩn theo `STAGE_CONFIG` (`1, 3, 7, 14, 30 ngày`).
   - Bài `repetition` đã publish không bị ghi đè mất dữ liệu bởi `rebuildAllSRAssignments`; submission `repetition` ảo (`durationMs === 0` chưa làm thật) phải bị lọc khỏi điểm trung bình học viên.
   - Bài hẹn ngày tương lai (`isScheduled` + `isHidden`) chỉ tự mở khi đến ngày local qua `autoUnhideScheduledAssignments()`.
4. **Bất biến Speech / Audio & Bảo mật API**:
   - `useSpeechRecognition` phải kiểm tra `sessionId` hiện tại trong `onend`/`onerror`/failsafe timer để bỏ qua stale events từ câu/phiên cũ.
   - Route `/api/ai-feedback`, `/api/proxy-pdf`, `/api/fetch-dictation`, `/api/upload-pdf-to-drive`, `/api/sync-to-sheet` phải validate input, kiểm soát URL/timeout (`AbortSignal.timeout`), không lộ secret (`GEMINI_API_KEY`, `NEXT_GAS_WEB_APP_URL`) hay stack trace ra client, có fallback hợp lý khi thiếu key hoặc GAS timeout.
   - `AuthGuard` & `TeacherLockScreen` phải chặn role `student` truy cập `/` và `/teacher/*`.

### Tầng 4: Adversarial Proof & Verification Gate
- Cấm chỉ test Happy Path. Mỗi thay đổi logic cần có test biên & phản ví dụ: chuỗi rỗng/null, ngày biên chuyển tháng/năm & `DD/MM/YYYY` vs `YYYY-MM-DD`, fuzzy match tại ranh giới `0.8`, stale session ID của SpeechRecognition, deletion tombstone khi `syncAllFromCloud` chạy lại, fallback khi thiếu env key hoặc GAS lỗi.
- Sau khi sửa code, chỉ xác nhận đạt khi đã chạy thật test (`node src/tests/*.test.mjs`), `npx tsc --noEmit`, `npm run lint`, `npm run build` và `verify-code`.

---

## 1. Ba Chế Độ Vận Hành (Tri-Operational Modes)

1. **Mode 1 (`mode1`) — Pre-Code Defensive Risk Specification**: Kích hoạt trước khi viết file code/test mới cho một tính năng, trang, component, API route hoặc bài test mới.
2. **Mode 2 (`mode2`) — Adversarial Code Quality & Invariant Audit**: Kích hoạt khi audit/review code hiện hữu để tìm lỗ hổng sync, SRS, timezone, Speech API, bảo mật hoặc UI.
3. **Mode 3 (`mode3`) — Pre-Edit Health Check & Regression Gate**: Kích hoạt **MỌI LÚC** trước khi sửa code cũ (fix bug, refactor, hoặc thực hiện Change Request). Bắt buộc kiểm tra tác động lên code hiện có, giữ nguyên phần không đụng tới (`THINGS I DIDN'T TOUCH`), và kiểm tra nguy cơ hồi quy.

---

## 2. Ma Trận Rủi Ro 7 Trục Cho EnglishTracker (Bắt Buộc Trước Khi Approve)

```text
RISK VERIFICATION FOR: <Tên Module / Feature / Task>
═══════════════════════════════════════════════════════════════
[AXIS 1] INPUT, PAYLOAD & 8-TYPE VALIDATION
  [ ] Validate dữ liệu đầu vào ở form, local-store (validateAssignmentData) và API Route (400/500 rõ ràng)
  [ ] Bảo đảm tương thích ngược dữ liệu legacy (Dictation number id vs UUID, passage JSON string vs sentences[])
  [ ] Kiểm tra chuỗi rỗng, whitespace, NaN điểm số, file PDF/audio rỗng hoặc URL không hợp lệ

[AXIS 2] DOMAIN LOGIC: SRS, FUZZY MATCH & TIMEZONE-SAFE DATE
  [ ] Dùng chung parseCustomDate / toLocalDateString / formatDDMMYYYY (tránh lệch UTC ngày hẹn & SRS)
  [ ] SRS STAGE_CONFIG (1/3/7/14/30 ngày) & lọc đúng repetition 0ms chưa làm thật
  [ ] Fuzzy match / chấm điểm Levenshtein >= 0.8 & tính điểm tổng không chia cho 0

[AXIS 3] CLOUD SYNC (GOOGLE SHEETS GAS), CACHE & TOMBSTONES
  [ ] Không dùng src/lib/api.ts (deprecated); mọi sync đi qua google-sheets.ts / /api/sync-to-sheet
  [ ] Bảo toàn tombstone / _localLastUpdated khi syncAllFromCloud để không hồi sinh dữ liệu đã xóa
  [ ] Xóa cache /api/assignments (clearAssignmentsCache) sau mutate & xử lý timeout GAS cold-start (35s/45s)

[AXIS 4] CONCURRENCY, ASYNC RACE & SPEECH/AUDIO LIFECYCLE
  [ ] Chống double-submit khi lưu bài tập, nộp bài, đồng bộ điểm lên Google Sheets
  [ ] Web Speech API (useSpeechRecognition) kiểm tra sessionId để chặn stale onend/onerror trên mobile
  [ ] Cleanup timer, Audio/MediaRecorder stream, và in-flight promise deduplication (/api/assignments)

[AXIS 5] FLORAL DUSK UI, DARK/LIGHT PARITY & MOBILE UX
  [ ] Tương phản & hiển thị chuẩn trên cả Dark mode (.dark) và Light mode (.light) trong globals.css
  [ ] Đủ trạng thái Loading / Empty / Error bằng tiếng Việt; không lộ thuật ngữ kỹ thuật khó hiểu cho học viên
  [ ] An toàn iOS/Mobile (input font-size >= 16px trên mobile, touch target, prefers-reduced-motion)

[AXIS 6] SECURITY, AUTH GUARD & API HARDENING
  [ ] AuthGuard & TeacherLockScreen bảo vệ chặt route giáo viên (/, /teacher/*) khỏi role student
  [ ] API Routes (/api/proxy-pdf, /api/fetch-dictation, /api/ai-feedback) có timeout, rate-limit, kiểm tra URL/SSRF
  [ ] Không lộ GEMINI_API_KEY, NEXT_GAS_WEB_APP_URL, stack trace hay dùng dangerouslySetInnerHTML với input người dùng

[AXIS 7] DRY, SCOPE SURGICALITY & EXISTING CODE IMPACT
  [ ] Đã kiểm tra các call sites liên quan trong src/app, src/components, src/lib trước khi sửa
  [ ] Không lặp lại logic parse ngày, fuzzy match hay gọi GAS rải rác nhiều nơi
  [ ] Chỉ tác động đúng file trong --scope; liệt kê rõ các phần không đụng tới (nếu Mode 3)
```

---

## 3. Quy Trình Cưỡng Chế Cổng Phê Duyệt (`risk_gate.py`)

**Mọi lần sinh hoặc sửa code đều phải đi qua đúng 4 bước:**

1. **Bước A — Verify theo Skill**: Phân tích 4 Tầng + điền Ma trận 7 Trục ở trên cho phạm vi file sắp tạo/sửa. Nếu còn rủi ro Critical chưa có phương án xử lý -> **DỪNG LẠI**, chưa được approve.
2. **Bước B — Cấp Phê Duyệt (`APPROVED`)**: Chạy lệnh sau để ghi nhận kết quả verify và mở khóa cổng `PreToolUse` cho đúng danh sách/glob file trong phạm vi task:
   ```bash
   python .agent/skills/risk-management/scripts/risk_gate.py approve \
     --entity "<Assignment|Submission|SRS|Audio|Sync|Auth|UI>" \
     --mode "<mode1|mode2|mode3>" \
     --scope "<path/or/glob1,path/or/glob2>" \
     --fmea --premortem --invariants --seven-axis \
     --summary "<Tóm tắt các rủi ro, bất biến và edge cases đã kiểm chứng>"
   ```
3. **Bước C — Sinh / Sửa Code Trong Scope**: Thực thi ghi/sửa các file đã được phê duyệt. Nếu phát sinh nhu cầu sửa file ngoài `--scope`, hook `PreToolUse` sẽ **chặn cứng (`deny`)** -> phải verify và `approve` lại cho phạm vi mới.
4. **Bước D — Hậu Kiểm & Đóng Cổng**: Sau khi chạy test/build thành công (kèm `verification-before-completion`), chạy kiểm tra nhanh & đóng cổng cho entity vừa xong:
   ```bash
   python .agent/skills/risk-management/scripts/risk_gate.py verify-code <file1> <file2>
   python .agent/skills/risk-management/scripts/risk_gate.py revoke
   ```

---

## 4. Mẫu Báo Cáo Kiểm Định Trước Khi Approve

```markdown
# Risk Verification Gate — <Module / Feature>
- **Chế độ**: `mode1` | `mode2` | `mode3`
- **Phạm vi file (`--scope`)**: `<danh sách file/glob>`
- **Căn cứ thiết kế / File liên quan**: `<RD/BD/DD hoặc các file src/ liên quan>`

## 1. Tóm Tắt 4 Tầng & FMEA
| Thành phần / Hàm | Dạng hỏng FMEA tiềm ẩn | Bất biến / Rủi ro | Biện pháp phòng vệ bắt buộc |
|---|---|---|---|

## 2. Pre-Mortem & Counter-Examples Phải Test
1. `<Kịch bản lỗi nặng 1 + test case tương ứng>`
2. `<Kịch bản lỗi nặng 2 + test case tương ứng>`

## 3. Kết Quả Ma Trận 7 Trục & Phán Quyết
- Trạng thái: **APPROVED** / **BLOCKED**
- Lý do / Điều kiện kèm theo: `<...>`
```
