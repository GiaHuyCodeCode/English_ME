# Mô Hình Domain & Các Bất Biến Bắt Buộc (`Domain & Invariants`)

Tài liệu này tổng hợp các thực thể dữ liệu, quy tắc nghiệp vụ, công thức tính điểm/SRS và các ràng buộc an toàn được trích xuất trực tiếp từ `src/lib/local-store.ts`, `src/lib/utils.ts` và các API routes.

---

## 1. Thực thể dữ liệu chính (`src/lib/local-store.ts`)

| Thực thể | Khóa `localStorage` | Mô tả & Trường quan trọng |
|---|---|---|
| `Assignment` | `et_assignments` | `id`, `title`, `type` (8 loại), `passage`, `keywords`, `questions`, `vocabCards`, `sentences` (`DictationSentence[]`), `sourceDictationId`, `isHidden`, `isScheduled`, `pdfUrl`, `linkedAssignmentId`, `_localLastUpdated`, `_isLocalOnly`, `_localCreatedAt` |
| `Submission` | `et_submissions` | `id`, `assignmentId`, `assignmentTitle`, `assignmentType`, `studentName`, `score`, `vocabAnswers`, `quizAnswers`, `rewriteAnswers`, `dictationResults`, `shadowingResults`, `feedback`, `durationMs`, `submittedAt`, `_localLastUpdated` |
| `DailyTracking` | `et_daily_tracking` | `id`, `studentName`, `category` (`Vocabulary \| Dictation \| Grammar \| Reading \| Listening`), `score`, `submittedAt` |
| `VocabCard` | `et_vocabulary` | `id`, `word`, `phonetic`, `synonyms[]`, `meaning`, `example`, `audioUrl`, `createdAt`, `detail` (bài, từ loại, `answer`, cụm từ, họ từ, sắc thái đồng nghĩa, bẫy; thẻ cũ không có, xem `src/lib/vocab-card.ts`) |
| `VocabProgress` | `et_vocab_progress` | `studentName`, `wordId`, `stage`, `interval`, `nextReviewDate`, `repetitions`, `lastReviewed` |
| `Student` | `et_students` | `id`, `name`, `color`, `avatar`, `createdAt` (mặc định có 4 học viên: Minh Uyên, Khả Nhi, Ngọc Huy, Dương Lâm) |
| `UserSession` | `et_session` | `username`, `role` (`admin` \| `student`) |

---

## 2. Tám loại bài tập & Quy tắc Validate (`validateAssignmentData`)

Mỗi `Assignment.type` bắt buộc phải thỏa mãn `ASSIGNMENT_VALIDATION_RULES` trong `src/lib/local-store.ts`:

| `type` | Nhãn hiển thị (`getAssignmentTypeLabel`) | Điều kiện dữ liệu bắt buộc |
|---|---|---|
| `vocabulary` | Học Từ Vựng | `vocabCards` là mảng không rỗng |
| `multiple_choice` | Trắc Nghiệm (Quiz) | `questions` là mảng không rỗng |
| `vocab_context` | Từ Vựng Ngữ Cảnh | `keywords` là mảng không rỗng |
| `rewrite_vocab` | Bài Tập (Viết lại câu) | `keywords` là mảng không rỗng |
| `dictation` | Nghe Chép (Dictation) | `sentences` không rỗng **hoặc** có `passage` |
| `shadowing` | Luyện Nói (Shadowing) | `sentences` không rỗng **hoặc** có `passage` |
| `grammar` | Tài Liệu Ngữ Pháp | Có `pdfUrl` **hoặc** `passage` |
| `repetition` | Spaced Repetition | `vocabCards` không rỗng **hoặc** `keywords` không rỗng **hoặc** có `passage` |

**Lưu ý tương thích legacy:**
- `rewrite_vocab` có `questions` là bài viết theo nhiệm vụ (câu, hoặc bài luận khi có `essay`); không có là bài đoạn văn với từ khóa. Server tự chấm câu; bài luận chỉ có điểm hoàn thành, điểm của giáo viên nằm ở `Submission.details.writing.marks`. Bài có `essay.speak` là bài nói tự do (`lessonKind` = `free_speaking`, không trộn với bài viết): không lưu giọng, chỉ lưu chữ máy nghe được và số giây nói; điểm hoàn thành tính theo số giây. Quy tắc chung hai phía được thử bằng `writing-cases.json`.
- Bài Nghe chép có thể kèm câu hỏi nghe hiểu ở `Assignment.questions` (`kind` `choice` hoặc `gap`, `accept[]`, `plays`). Điểm bài nộp vẫn là điểm nghe chép; điểm nghe hiểu do server chấm lại và lưu ở `details.comprehension`, không lấy từ client.
- Câu Nghe chép có thể cắt từ video YouTube (`videoId`, `startTime`/`endTime` tính bằng giây trong video). Video chỉ được nhúng bằng trình phát chính thức, không tải về.
- Sổ lỗi nghe không có bảng riêng: tính lại từ `dictationResults` đã lưu (`src/lib/listening-errors.ts`); tiến độ "đã sửa" lưu ở trình duyệt học viên.
- `DictationSentence.id` hỗ trợ `string | number` (`string` UUID cho Shadowing, `number` cho Dictation legacy).
- Khi đồng bộ lên Google Sheets, `dictation` & `shadowing` dùng `passage` để lưu JSON của `sentences[]`; `grammar` đóng gói `{ pdfUrl, linkedAssignmentId }` vào `passage`.

---

## 3. Hệ thống Spaced Repetition (SRS 5 Stage)

### Cấu hình Stage (`STAGE_CONFIG` trong `src/lib/local-store.ts`)
- **Stage 0:** Chưa học (`—`)
- **Stage 1:** `1 ngày`
- **Stage 2:** `3 ngày`
- **Stage 3:** `7 ngày`
- **Stage 4:** `14 ngày`
- **Stage 5 (Master):** `30 ngày`

### Mốc ngày tạo bài ôn tập tự động (`getSRRoundForDiff` & `getCalculatedStage`)
- Thống nhất **5 Stage** (`1, 3, 7, 14, 30 ngày`) trên cả Frontend lẫn Spring Boot Backend:
  - `diff === 1` -> Stage 1
  - `diff === 3` -> Stage 2
  - `diff === 10` -> Stage 3
  - `diff === 24` -> Stage 4
  - `diff === 54` -> Stage 5
- `getCalculatedStage(createdAt)` tính stage từ `daysPassed`: `>= 24` -> Stage 5, `>= 10` -> Stage 4, `>= 3` -> Stage 3, `>= 1` -> Stage 2, mặc định -> Stage 1.
- Bài tập SR tự sinh mang ID dạng `daily-review-YYYY-MM-DD`, quản lý trực tiếp trong PostgreSQL (`assignments.sr_review_date`) thay cho Tombstone `localStorage`.

---

## 4. Thuật toán Fuzzy Match & Chấm điểm Speech

- Hàm `isFuzzyMatch(student, correct, threshold = 0.8)` trong `src/lib/local-store.ts` (và `fuzzyOk` trong `src/tests/shadowing-logic.test.mjs`) chuẩn hóa chữ thường, loại bỏ ký tự đặc biệt ngoài `[a-z0-9\s']`, và tính khoảng cách **Levenshtein**.
- Từ được coi là đạt khi:
  $$1 - \frac{\text{levenshtein}(a, b)}{\max(|a|, |b|)} \ge 0.8$$
- **Nghe chép không dùng fuzzy match.** `alignDictation` (`src/lib/dictation-scoring.ts`) căn hai câu theo từ, mỗi từ phải đúng chính tả; các cách viết tương đương (rút gọn, số, tiền, chính tả Anh–Mỹ) được chấp nhận. Điểm câu = từ đúng ÷ (từ câu gốc + từ thừa) của **lần kiểm tra đầu tiên**. Bài nộp theo quy tắc này có `details.scoringVersion = 2`; bài cũ không tính lại.
- Session nhận diện giọng nói (`useSpeechRecognition.ts` & test `speech-recognition-session.test.mjs`) sử dụng **`sessionId` đơn điệu tăng** để chặn sự kiện `onend` / `onerror` cũ (stale session trên mobile iOS/Android) cùng bộ đếm `failsafeTimer`.

---

## 5. Xử lý ngày tháng an toàn múi giờ (`src/lib/utils.ts`)

Để tránh lỗi lệch ngày khi chuyển đổi UTC/Local Timezone (UTC+7):
- `parseCustomDate(dateOrStr)` xử lý an toàn nhiều định dạng: `DDMMYYYY` (8 chữ số), `DDMMYY` (6 chữ số), ISO/`YYYY-MM-DD` (ép `12:00:00` local time để không bị lùi ngày do offset UTC), `DD/MM/YYYY`, và `MM/DD/YYYY` legacy (khi phần tử thứ 2 > 12). Cũng tự sửa lỗi năm `< 2000 && >= 1900` (cộng thêm 100 năm nếu bị parse nhầm thế kỷ).
- `toLocalDateString`, `formatDDMMYYYY`, `formatDDMMYYYYHHMM`, `toLocal2359ISOString` đều dựa trên `parseCustomDate`.

---

## 6. Phân quyền, Khóa Giáo Viên & Ràng buộc An toàn

- **`AuthGuard` (`src/components/layout/AuthGuard.tsx`):**
  - Chưa có `et_session` -> điều hướng về `/login`.
  - Role `student` cố truy cập `/` hoặc `/teacher/*` -> đẩy về `/student`.
- **`TeacherLockScreen` (`src/components/TeacherLockScreen.tsx` + `local-store.ts`):**
  - Bảo vệ khu vực quản trị Giáo viên bằng mật khẩu (mặc định `DEFAULT_TEACHER_PASSWORD` trong `local-store.ts`, xác thực qua `verifyTeacherPassword` và lưu trạng thái phiên ở `sessionStorage`).
- **Bảo mật API:**
  - `/api/proxy-pdf`: chỉ chấp nhận `data:` hoặc `http*` URL, tự rewrite link Google Drive (`file/d/...`, `open?id=...`) sang direct download kèm fallback, cache RAM server TTL 1 giờ.
