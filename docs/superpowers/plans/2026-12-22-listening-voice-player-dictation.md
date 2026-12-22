# Listening bước 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Giáo viên tạo hội thoại nhiều giọng từ kịch bản; học viên nghe đúng file đó và được chấm nghe chép công bằng.

**Architecture:** Hàm chấm và hàm phát là module thuần trong `src/lib`, dùng chung cho Nghe chép, Shadowing và trang xem lại. Giọng được tạo trong 1–2 Web Worker trên máy giáo viên, ghép thành một MP3, tải lên kho media có sẵn. Mốc từng câu nằm trong JSON câu nên không cần migration.

**Tech Stack:** Next.js 14, `onnxruntime-web` 1.31.1 (WASM một luồng), `phonemizer` 1.2.1, `@breezystack/lamejs` 1.2.7, Spring Boot.

**Spec:** `docs/superpowers/specs/2026-12-22-listening-voice-player-dictation-design.md`

## Quyết định sau khi thử trọn chuỗi

- Không dùng gói `kokoro-js`: đo được chậm hơn thời gian thực 3,5 lần. `onnxruntime-web` mới + `phonemizer`: 1 worker 1,8 lần, 2 worker 1,0 lần. Dùng 2 worker khi máy có từ 4 nhân.
- Kokoro luôn đọc cùng một câu ra cùng một kết quả, nên nút `↻` không có tác dụng. Thay bằng ô **Cách đọc** (`sayAs`) cho từng câu: chữ học viên phải gõ giữ nguyên, máy đọc theo ô này.
- "Nghe cả đoạn" chỉ có khi bài có file audio.

## Global Constraints

- Tối đa 4 người nói, 6 phút, MP3 mono 64 kbps, 4 MB; nghỉ 0,45 giây giữa các câu.
- 10 giọng: `af_heart af_bella af_nicole am_michael am_fenrir am_puck bf_emma bf_isabella bm_george bm_fable`.
- Không bật COOP/COEP. Không đổi `isFuzzyMatch`, `audioManager.speak`, chấm Shadowing và từ vựng.
- Điểm câu = từ đúng ÷ (từ câu gốc + từ thừa), theo lần kiểm tra đầu; `details.scoringVersion = 2`.
- Chữ giao diện tiếng Việt; trước khi sửa code phải qua `risk_gate.py approve`.

## Review Focus

- Sửa chữ một câu sau khi đã tạo giọng: câu đó không được phát audio cũ (Task 4, `clipKey`).
- Câu đầu có `startTime = 0`: không bị coi là "thiếu audio" (Task 2).
- Trình duyệt chặn tự phát: hiện nút bấm, không chuyển sang giọng máy (Task 2).
- Bấm nghe câu mới khi câu cũ đang tải: chỉ câu mới được phát (Task 2).
- Số trong câu: `£15.50`, `7.30`, `020 7946`, `twenty-first` khớp cả hai cách viết (Task 1).

---

### Task 1: Hàm chấm nghe chép

**Files:** Create `src/lib/dictation-scoring.ts`; Test `src/tests/dictation-scoring.test.mjs`

**Interfaces — Produces:**
- `type DictationOp = { type: 'correct'|'missing'|'extra'|'substitute'; target?: string; typed?: string; targetIndex?: number }`
- `alignDictation(target: string, typed: string): { ops: DictationOp[]; correct: number; total: number; extra: number; accuracy: number; perfect: boolean }`
- `buildDictationHint(target: string, typed: string, attempts: number): string | null`
- `describeErrors(ops: DictationOp[]): string[]` (`want → wants`, `thiếu: the`, `thừa: a`)

Hai câu được đưa về dạng chuẩn: số viết bằng chữ thành chữ số, tiền thành số + đơn vị, rút gọn tách đôi, chính tả Anh thành Mỹ. Mỗi từ chuẩn nhớ vị trí từ gốc để hiển thị. Căn bằng khoảng cách sửa tối thiểu, bằng nhau thì ưu tiên cặp từ giống nhau hơn.

- [ ] Viết test: thiếu từ đầu câu 10 từ → 90; `She want two tickets` → 75; `student`/`students` sai; từ thừa cuối bị trừ; câu rỗng → 0; mọi cặp tương đương trong spec và Review Focus → `perfect`.
- [ ] Chạy test, thấy lỗi. Viết hàm. Chạy lại, đạt. Commit.

### Task 2: Phát audio theo câu

**Files:** Create `src/lib/lesson-audio.ts`, `src/hooks/useSentenceAudio.ts`; Modify `src/lib/types.ts`; Test `src/tests/lesson-audio.test.mjs`

**Interfaces — Produces:**
- `DictationSentence` thêm `speaker?`, `voice?`, `sayAs?`, `clipKey?`
- `parseSentences(raw: unknown): DictationSentence[]`
- `sentenceClip(s): { url: string; start: number; end: number } | null` (chỉ nhận `/api/media/` và `end > start`)
- `wholeClip(sentences): Clip | null`
- `useSentenceAudio(): { play(s, rate), playWhole(sentences, rate), stop(), isPlaying, source: 'file'|'device'|null }`

- [ ] Test `sentenceClip` (start 0 hợp lệ, link YouTube → null, thiếu end → null), `wholeClip` (khác url → null), trình phát với audio giả: dừng đúng mốc, lần bấm sau thắng, bị chặn tự phát, lỗi tải → giọng máy.
- [ ] Viết module, đạt test, commit.

### Task 3: Trang Nghe chép, kết quả, Shadowing, xem lại

**Files:** Modify `src/app/student/dictation/[id]/page.tsx`, `src/app/student/review/[id]/page.tsx`, `src/components/exercises/vocabulary-blocks/SentenceShadowingBlock.tsx`, `src/lib/local-store.ts` (`submitDictation` nhận `details`); Create `src/components/exercises/DictationSentenceReview.tsx`; Delete `src/app/student/dictation/[id]/result/page.tsx`, `src/app/api/ai-feedback/route.ts`; Docs `PRODUCT.md`, `doc/*.md`

**Consumes:** Task 1, Task 2.

- [ ] Lưu câu gõ lần đầu, `errors`, `replayCount` (không tính lần tự phát), `details: { scoringVersion: 2 }`. Điểm hiện trên màn hình = trung bình `accuracy`.
- [ ] Kết quả và trang xem lại dùng chung `DictationSentenceReview`; bài cũ không có `studentText` chỉ hiện câu gốc.
- [ ] `tsc`, lint, test, commit.

### Task 4: Kịch bản, giọng, ghép file

**Files:** Create `src/lib/tts/{script,voices,assemble,encode-mp3,kokoro-client}.ts`, `public/tts/kokoro-worker.mjs`, `public/tts/kokoro-text.mjs`, `scripts/copy-tts-assets.mjs`; Modify `package.json` (`predev`, `prebuild`), `.gitignore`; Test `src/tests/lesson-tts.test.mjs`

**Interfaces — Produces:**
- `parseScript(text): { sentences: { speaker: string; text: string }[]; speakers: string[]; error?: string }`
- `clipKeyOf(s, voice, speed): string`
- `assembleClips(clips: Float32Array[], rate): { pcm: Float32Array; cues: { start: number; end: number }[] }`
- `encodeMp3(pcm, rate): Promise<Blob>`
- `createKokoro(onProgress): { generate(text, voice, speed): Promise<Float32Array>; dispose(): void }`

- [ ] Test kịch bản (`Mr.`, `7.30`, `p.m.`, câu ngắn, 5 người nói), mốc câu, đọc số/tiền/giờ, MP3 có khung hợp lệ.
- [ ] Viết module, đạt test, commit.

### Task 5: Lưu audio ở backend

**Files:** Modify `MediaStorageService.java`, `src/lib/api-client.ts`; Test `MediaStorageServiceTest.java`

- [ ] Test loại `SENTENCE_AUDIO`: học viên 403, không phải MP3 415, quá 4 MB 413, hợp lệ lưu `sentence_audio` ở `audio/`; `deleteAllFiles` xóa `audio/`.
- [ ] Viết, chạy `mvn test`, commit.

### Task 6: Giao diện tạo giọng

**Files:** Create `src/components/forms/LessonVoicePanel.tsx`; Modify `src/components/forms/AssignmentForms.tsx`

**Consumes:** Task 2, 4, 5.

- [ ] Panel dùng cho cả Nghe chép và Shadowing. Khi lưu, câu có `clipKey` không còn khớp bị gỡ audio. Đang tạo mà lưu/rời trang thì hỏi lại. Điện thoại hiện lời nhắc.
- [ ] Link ngoài hiện "Link này chưa dùng được".

### Task 7: Kiểm tra thật

- [ ] Toàn bộ test, `tsc`, lint, build. Chạy app với backend thật: tạo bài → nghe → chép sai → nộp → xem kết quả, trên khung máy tính và điện thoại.
- [ ] Người review độc lập đọc toàn bộ thay đổi; sửa lỗi tìm được; đẩy lên nhánh.
