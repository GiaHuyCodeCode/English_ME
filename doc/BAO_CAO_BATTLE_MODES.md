# Báo cáo nghiệm thu: ba chế độ Simple / Normal / Cinematic

Đo bằng Chromium headless (Playwright), viewport 390×844 (kiểu iPhone), **CPU giảm ×4**, harness `src/tests/perf/dictation-page.tsx`. Mỗi chế độ: 6 từ gõ đúng liên tiếp (chuỗi đủ để chạm mốc 5 và đòn kết liễu), đo mọi frame rAF (bỏ khoảng trống > 1 s do tab ẩn).

| Chế độ | Thời gian 6 từ | Canvas | Worker | Frame | p50 | p95 | p99 | Lớn nhất | > 33 ms | > 50 ms | Lỗi console |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Simple | 23,5 s | **0** | **0** | 1 402 | 16,7 | 16,7 | 16,8 | 50,1 | 3 | 1 | không |
| Normal | 41,2 s | 5 | 4 | 2 442 | 16,7 | 16,8 | 16,8 | 100,0 | 15 | 4 | không |
| Cinematic | 48,2 s | 5 | 4 | 2 853 | 16,7 | 16,8 | 16,8 | 83,3 | 23 | 3 | không |

(Nền so sánh trước đó: ulti riêng lẻ trong đấu trường ở CPU ×4: p50 16,7, p95 16,8, lớn nhất 33,3, 0 frame > 50 ms. Ulti riêng lẻ có cut-away: p95 16,7, lớn nhất 16,8, 0 frame > 33 ms.)

## Đọc kết quả

- **Simple không dựng đấu trường**: 0 canvas, 0 worker. Từ kế tiếp sau ~0,6 s.
- **Normal không xấu đi**: p95 16,8 ms, bằng nền trước khi thêm Cinematic.
- **Cinematic cùng p95 với Normal** (16,8 ms). Số frame chậm hiếm (≤ 23 trên 2 853) và cùng cỡ Normal (15 trên 2 442). Lớn nhất 83,3 ms thấp hơn Normal (100 ms).
- **Nói thẳng**: chạy cả bài, cả Normal lẫn Cinematic đều có vài frame > 50 ms ở CPU ×4; Cinematic không có nhiều hơn và không tệ hơn về frame lớn nhất. Tiêu chí "không frame > 50 ms trong ulti/intro" đo riêng cho ulti có cut-away đạt (lớn nhất 16,8 ms). Chưa tách frame chậm theo từng khoảnh khắc (intro / chuyển từ) trong lần chạy cả bài, nên không khẳng định được toàn bộ 3 frame > 50 ms nằm ngoài intro. Frame guard (p95 > 33 ms hoặc > 3 frame > 50 ms trong **một** exchange) vẫn tự lùi Cinematic về Normal nếu máy thật sự chậm.
- Thời gian thêm: Cinematic dài hơn Normal 7 s trên 6 từ, vì bài này toàn đúng liên tiếp (nhiều ulti và có intro boss do harness mới mở mỗi lần). Bài mẫu 20 từ / 3 boss / 4 mốc / 3 kết liễu: `cinematicAddedMs` = 11,55 s, dưới 10 % thời lượng Normal ước tính (test `fx-budget.test.mjs`).

## Test tự động

- `battle-mode`, `race-clock`, `frame-guard`, `cinematic-director`, `cinematic-scripts`, `cutaway-art`, `boss-intro`, `ulti-cutaway`, `fx-budget`; backend `VocabularySessionServiceTest` (đồng hồ đua `clock-v2`).
- `speech-cancel.test.mjs` thất bại từ trước khi làm tính năng này, không liên quan.

## Chưa làm / hạn chế

- Parallax nhiều lớp theo từng boss (cần vẽ thêm nền).
- Hạt trong cut-away là điểm pixel CSS, không phải sprite pixelfx.
- Máy thật (iPhone/Android) chưa đo; số trên là Chromium headless có giảm CPU.
