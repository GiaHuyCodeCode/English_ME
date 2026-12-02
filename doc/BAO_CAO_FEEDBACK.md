# Báo cáo brainstorm feedback – ME English

Ngày: 2026-12-02. Trạng thái: **chỉ phân tích, chưa sửa code**. Chưa chạy app, chưa kiểm tra backend Cổng đấu.

## Tóm tắt

| # | Feedback | Bản chất | Công sức | Ưu tiên |
|---|---|---|---|---|
| 4 | Tự nộp 10s + xếp hạng sau bài | **Lỗi** + thiếu UI | Nhỏ–vừa | 1 |
| 3 | Cổng đấu từ vựng không dùng được | Có sẵn nhưng khó tìm / thiếu hướng dẫn | Nhỏ | 2 |
| 5 | Bảng "Nhiệm vụ" đồ họa hơn | Giao diện | Vừa | 3 |
| 2 | Bảng vàng và Radar nhiều thông tin | Có sẵn dữ liệu, thiếu hiển thị | Vừa | 4 |
| 1 | Đòn đánh đa dạng + ulti riêng | Tính năng lớn (canvas) | Lớn | 5 |

---

## 1. Đòn đánh và ulti – Vocabulary Exercise

**File liên quan:** `src/components/exercises/vocabulary-blocks/combat-engine.ts`, `BattleVfxCanvas.tsx`

### Hiện trạng
- Đòn chọn xoay vòng `attackIndex % pool.length` (`selectHeroSkill`, ~dòng 333). Mỗi level chỉ 4–5 đòn → cứ 4–5 lần là lặp. Level 0 chỉ có đòn yếu.
- `computeCombatSnapshot` dùng **một kiểu chuyển động chung** cho mọi đòn: lao tới → chém → lùi. Các đòn chỉ khác lớp hiệu ứng phủ lên nên nhìn vẫn giống nhau.
- Đòn kết liễu chọn theo level (`HERO_STAGE_CLEAR_SKILLS`), **không theo nhân vật**. 7 nhân vật dùng chung 4 đòn kết liễu.
- Một số tên đòn lấy từ anime (Starburst, Getsuga, Gear Third…).

### Đề xuất
1. **Tách đòn khỏi level.** Level nào cũng có đủ kiểu đòn; level chỉ tăng số hit, độ to, độ sáng.
2. **5 kiểu chuyển động mới** (thêm vào snapshot, không chỉ là hiệu ứng):
   - **Hất tung (launcher):** boss bay lên, đánh thêm trên không, đập xuống.
   - **Chưởng cầu (projectile):** nhân vật đứng yên, quả cầu bay sang, boss bị đẩy lùi.
   - **Chém xa (wave slash):** vệt sóng chém bay ngang màn hình.
   - **Chém liên tục (rush):** lao xuyên qua boss nhiều lần.
   - **Đâm xuyên (thrust):** một nhát cực nhanh, khựng hình lâu.
3. **Chống lặp:** chọn ngẫu nhiên có trọng số, không lặp 2 đòn gần nhất.
4. **Ulti riêng cho từng nhân vật** (~2 giây, chạm để bỏ qua):
   1. Đóng băng hình, hiện ảnh + danh hiệu (`WarriorDef.title` đã có).
   2. Màn hình tối lại.
   3. 3–4 pha liên hoàn theo chủ đề nhân vật. Ví dụ Hỏa Quyền: đấm liên hoàn → cột lửa → nổ. Lam Ngọc: song kiếm chữ X → mưa kiếm.
   4. Quay chậm, rung màn hình, chữ "K.O.", nổ hạt, âm thanh chốt.
5. Tôn trọng `reducedMotion` (đã có trong engine). Đặt tên đòn/ulti mới theo nội dung riêng, không dùng tên anime.

### Rủi ro
- Nhiều hiệu ứng canvas, cần chỉnh tay từng nhân vật (7 ulti).
- Ulti dài làm chậm nhịp học → cho bỏ qua; có thể chỉ kích hoạt khi hạ boss hoặc streak cao.
- Cần cập nhật `src/tests/combat-engine.test.mjs`.

---

## 2. Bảng vàng và Radar

**File liên quan:** `src/lib/player-radar.ts`, `components/ui/PlayerScoreRadar.tsx`, `components/map/QuestLobby.tsx` (dòng ~489–563)

### Hiện trạng
Chỉ có radar 5 trục (Điểm Tuần, Điểm TB, Hoàn Thành, Tốc Độ, Chăm Chỉ) và danh sách hạng. `buildCompetitiveRadarSummary` đã tính sẵn mọi số liệu theo từng người, không cần API mới.

### Đề xuất
- **Dải tổng quan lớp:** số bạn đã làm tuần này, điểm TB lớp, tỉ lệ hoàn thành.
- **Bục vinh danh top 3** bằng nhân vật pixel; hạng 1 có hào quang vàng + vương miện.
- **Biểu đồ cột điểm tuần cả lớp:** cột King màu vàng, cột của mình có viền.
- **Radar chồng 3 lớp:** Bạn / Trung bình lớp / King.
- **Khoảng cách tới người trên:** "Còn 12 điểm để vượt X" (đã có `challenge`, đưa lên đầu).

### Lưu ý
Cần thêm hàm tính trung bình lớp trong `player-radar.ts` và test trong `player-radar.test.mjs`.

---

## 3. Cổng đấu từ vựng

**File liên quan:** `src/app/teacher/vocabulary/page.tsx`, `components/map/QuestLobby.tsx` (dòng ~565–594), `components/layout/Sidebar.tsx`

### Hiện trạng
Phần cài đặt **đã có nhưng khó tìm**:
- **Giáo viên:** sidebar **"Kho từ vựng"** → thẻ **"Đua Vocabulary"** → chọn bài từ vựng → **"Mở bộ đua chung"**.
- Học viên chỉ thấy cổng khi bộ đua đang mở; nếu không chỉ có dòng "Chưa có bộ đua chung được mở".

### Vì sao không dùng được
- Tên không thống nhất: giáo viên "Đua Vocabulary", học viên "Cổng đấu từ vựng".
- Thẻ nằm lẫn trong trang Spaced Repetition.
- Nút "Mở bộ đua chung" bị mờ **không báo lý do** khi: bài có < 8 từ hợp lệ, hoặc bài chưa mở cho học viên.

### Đề xuất
- Đổi tên thống nhất "Cổng đấu từ vựng", thêm mục riêng trên sidebar.
- Hiện lý do khi nút bị mờ.
- Thêm hướng dẫn 3 bước ngay trên thẻ.
- Bên học viên ghi "Đang chờ giáo viên mở cổng".

### Chưa kiểm tra
Backend (`/api/v1/vocab-progress/race-deck`, `race-preview`). Nếu làm đúng các bước mà vẫn không vào đấu được thì là lỗi khác, cần debug riêng.

---

## 4. Tự nộp sau 10s và xếp hạng sau bài học

**File liên quan:** `components/exercises/VocabularyExercise.tsx`, `app/student/assignments/[id]/page.tsx`, `components/ui/RaceTrackLeaderboard.tsx`

### Hiện trạng (lỗi)
- Đếm ngược 10s đã có (`autoSubmitCountdown`, dòng ~359–435, 600–604) nhưng **không bao giờ chạy với bài từ vựng được giao**: dòng 418 tắt tự nộp khi `isRequirementWorkflow`, mà trang bài tập luôn bật cờ này cho vocabulary/repetition (`page.tsx:597`). Flashcard và dictation cũng bị loại.
- Trắc nghiệm và vocab_context **chưa có** tự nộp.
- `RaceTrackLeaderboard` nằm cuối trang, một bạn làm nhiều lần hiện nhiều dòng trùng tên, không đánh dấu "bạn".

### Đề xuất
- Sửa điều kiện tự nộp, dùng chung cho mọi loại bài; có nút nộp thủ công và nút hủy đếm ngược.
- Màn hình kết quả nổi sau khi nộp:
  - Hạng lớn **"#3 / 12"**.
  - Bục top 3; hạng 1 màu vàng, vương miện.
  - Dòng của mình được tô màu, ghi "bạn".
  - Mỗi bạn chỉ tính lần tốt nhất (điểm cao, rồi thời gian ngắn).
  - Chỉ xếp hạng các bạn đã hoàn thành.

### Rủi ro
Tự nộp có thể chấm khi học viên chưa muốn → cần nút hủy rõ ràng, chỉ kích hoạt khi đã trả lời hết.

---

## 5. Bảng "Nhiệm vụ"

**File liên quan:** `components/map/QuestLobby.tsx` (dòng ~425–456), `lib/quest-map.ts`, `QuestLobby.module.css`

### Hiện trạng
Chỉ là danh sách tên bài dạng link.

### Đề xuất: thẻ nhiệm vụ
- Icon và tên theo loại bài (tên kiểu "Kệ Thẻ Từ", "Tủ Chìa Khóa" đã có trong `quest-map.ts`).
- Số từ/câu, thời gian ước tính, nhãn hạn nộp.
- Trạng thái mới / đang dở / xong.
- Tiến độ lớp "5/12 bạn đã xong" kèm avatar nhỏ.
- **Nhiệm vụ tiếp theo** là thẻ lớn nổi bật ở đầu.

### Lưu ý
Tiến độ lớp cần dữ liệu submissions của cả lớp; `allSubmissions` đã được tải trong lobby.

---

## Câu hỏi cần anh chốt
1. Thứ tự làm: theo bảng ưu tiên trên, hay làm ý 1 (đòn/ulti) trước?
2. Ulti ~2 giây và cho chạm bỏ qua có ổn không?
3. Ý 3: nếu làm đúng các bước vẫn không vào đấu được, anh gửi thêm lỗi/ảnh để em debug backend.

## Chưa làm / chưa kiểm tra
- Chưa sửa code, chưa chạy app.
- Chưa đọc backend Java của Cổng đấu.
- Chưa đọc `BattleVfxCanvas.tsx` chi tiết khi lên kế hoạch ulti.
