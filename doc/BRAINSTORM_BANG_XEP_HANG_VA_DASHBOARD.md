# Brainstorm: Bảng xếp hạng & Dashboard (Học viên + Giáo viên)

> Tài liệu ý tưởng, chưa code. Mọi đề xuất bám theo dữ liệu **đã có sẵn** trong hệ thống (`Submission`, `DailyTracking`, `GamificationProfile`, `ClassLeaderboardResponse`, `ClassRaid`, `VocabGamificationStats`, `VocabProgress`...) và đánh dấu rõ cái nào cần **thêm dữ liệu / API mới**.

---

## 0. Hiện trạng (để mọi người cùng nhìn một bức tranh)

| Khu vực | Hiện có | Vấn đề |
| --- | --- | --- |
| Học viên: bảng xếp hạng lớp | `StudentLeaderboardSection` (podium Top 3, tab *Số bài nộp / Điểm TB*, Tuần/Tháng/Tất cả, thử thách "cần thêm X điểm để vượt bạn Y") | Component này **chưa được gắn vào trang nào** (chỉ `QuestLobby` dùng `PlayerScoreRadar`). Học viên chưa thấy dashboard lớp. Chỉ có 2 tiêu chí xếp hạng. |
| Học viên: các bảng khác | Leaderboard theo từng bài (`/assignments/[id]/leaderboard`), Class Raid (boss tuần), Ghost Runner, `VocabLeaderboardModal` | Rải rác, không có "nơi tập trung vinh danh". |
| GV: Tổng quan | 4 KPI, "Bài tập đã làm trong ngày", biểu đồ điểm, biểu đồ **Thời lượng luyện tập**, xu hướng tuần, 8 hoạt động gần nhất | (1) Tooltip biểu đồ thời lượng ghi chung "Thời lượng" thay vì tên học viên. (2) "Bài tập đã làm trong ngày" chỉ xem **1 ngày theo bộ chọn chung** của header, chưa có nút lướt ngày ngay tại thẻ. (3) Ít góc nhìn: chỉ điểm, thời gian, số bài. |

### Bug nhỏ cần sửa ngay (không cần brainstorm)
`StudentTimeChart.tsx` có `formatter` luôn trả về nhãn cố định `'Thời lượng'` (dạng `[value + ' phút', 'Thời lượng']`).
**Sửa:** dùng tham số thứ hai của `formatter` (`name`) làm nhãn, hoặc tốt hơn là custom tooltip hiển thị *tên học viên + avatar + số phút + số bài trong ngày đó*. Kiểm tra `StudentPerformanceChart` có cùng lỗi không.

---

# PHẦN A — BẢNG XẾP HẠNG & VINH DANH BÊN HỌC VIÊN

## A1. Nguyên tắc thiết kế

1. **Nhiều bảng, mỗi bảng một "danh hiệu"** — để mỗi học viên đều có cơ hội thắng ở một hạng mục nào đó (người học chậm mà chắc vẫn có chỗ đứng, không chỉ người điểm cao).
2. **Đo điều học viên kiểm soát được** (chăm chỉ, tiến bộ, đều đặn), không chỉ năng lực nền.
3. **Không bêu xấu**: không có bảng "bét lớp". Người cuối chỉ thấy "bạn" + người ngay trên/ngay dưới (cửa sổ ±2 hạng) và mục tiêu nhỏ để vượt.
4. **Reset theo kỳ** (tuần/tháng) để luôn có cơ hội làm lại; có thêm bảng "Tất cả thời gian" cho huy chương lâu dài.
5. Giữ phong cách vũ trụ Mê English (hành tinh, chiến binh chibi, boss) — bảng xếp hạng là một **"hành tinh"/"đền vinh danh"** trong lobby, không phải bảng Excel.

## A2. Trang "Dashboard lớp" của học viên (đề xuất bố cục)

Vào từ lobby (một hành tinh mới, tên gợi ý: **Đền Vinh Danh / Hall of Fame**) hoặc tab trên trang học viên.

```
┌─────────────────────────────────────────────────────────────┐
│ [Tuần này ◀ ▶]   Tuần | Tháng | Tất cả                      │
├─────────────────────────────────────────────────────────────┤
│  VUA CỦA TUẦN  (hero card: avatar lớn + 3 chỉ số nổi bật)   │
├──────────────┬──────────────┬──────────────┬────────────────┤
│ Chăm chỉ     │ Tiến bộ      │ Chính xác    │ Tốc độ         │  ← 6-8 "bục vinh danh" mini
│ 🥇🥈🥉        │ 🥇🥈🥉        │ 🥇🥈🥉        │ 🥇🥈🥉          │
├──────────────┴──────────────┴──────────────┴────────────────┤
│ VỊ TRÍ CỦA BẠN: hạng tổng + radar 5 trục vs trung bình lớp  │
│ Thử thách: "Còn 12 điểm là vượt Minh Anh"                   │
├─────────────────────────────────────────────────────────────┤
│ Cả lớp cùng làm: Boss tuần (Class Raid) · Mục tiêu lớp      │
├─────────────────────────────────────────────────────────────┤
│ Bảng đầy đủ (chọn tiêu chí) · Hoạt động nổi bật của lớp     │
└─────────────────────────────────────────────────────────────┘
```

Thành phần tái sử dụng được: podium, `weeklyDailyBars`, `challenge`, `classAverageAxes`, `ClassRaid` — **đã có API**, chỉ cần gom lại và bổ sung các hạng mục dưới đây.

## A3. Các hạng mục vinh danh (danh sách ý tưởng)

Cột "Dữ liệu" cho biết có làm ngay được không.

### Nhóm 1 — Nỗ lực (ai cũng cố gắng được)

| # | Hạng mục | Cách tính | Dữ liệu |
| --- | --- | --- | --- |
| 1 | 🔥 **Chiến thần chuyên cần** | Số ngày hoạt động liên tiếp (streak) | Có: `streakCount` |
| 2 | 📚 **Cày cuốc** | Số bài hoàn thành trong kỳ | Có: `completedAssignments`, `submissionCount` |
| 3 | ⏱️ **Thời lượng vàng** | Tổng phút luyện tập thực (đã lọc `durationMs > 0`) | Có: `durationMs` |
| 4 | 🌅 **Cú đêm / Chim sớm** | Số bài nộp trước 7h sáng / sau 22h (vui, có thể tắt) | Có: `submittedAt` |
| 5 | ✅ **Hoàn thành 100%** | Làm đủ mọi bài giao trong tuần | Có: tính từ `ClassAssignmentProgress` |
| 6 | 🔁 **Kiên trì** | Số lần làm lại bài để cải thiện điểm | Có: `attemptCount`, `attemptOutcome = IMPROVED` |

### Nhóm 2 — Tiến bộ (công bằng cho người mới/yếu)

| # | Hạng mục | Cách tính | Dữ liệu |
| --- | --- | --- | --- |
| 7 | 🚀 **Tên lửa tiến bộ** | `latestScore - initialScore` trong kỳ (đã có `improvement`) | Có |
| 8 | 📈 **Vượt chính mình** | Điểm TB tuần này so với tuần trước (% tăng) | Có: tính từ 2 lần gọi `range=week` |
| 9 | 🎯 **Diệt từ khó** | Số từ từng sai nhiều lần nay đã đúng liên tiếp | Có: `wordMistakesMap` + `VocabProgress` |
| 10 | 🧠 **Bậc thầy ghi nhớ** | Số từ lên stage cao của SR (spaced repetition) | Có: `VocabProgress.stage` |

### Nhóm 3 — Chất lượng

| # | Hạng mục | Cách tính | Dữ liệu |
| --- | --- | --- | --- |
| 11 | 🏹 **Xạ thủ chính xác** | Điểm TB (có trọng số theo số bài để tránh "làm 1 bài 100đ") | Có: `avgScore` |
| 12 | ⚡ **Tốc độ ánh sáng** | Giây/từ thấp nhất *với điều kiện điểm ≥ 80* (chống làm ẩu) | Có: `durationMs` + `score` |
| 13 | 💎 **Hoàn hảo** | Số bài đạt 100 điểm | Có |
| 14 | 🎧 **Tai thính** (Nghe chép) / 🗣️ **Giọng vàng** (Shadowing) / ✍️ **Cây bút** (Rewrite) / 📖 **Đọc hiểu** | Top theo từng kỹ năng (`skill`) | Có: `Assignment.skill` |

### Nhóm 4 — Tinh thần đồng đội & xã hội

| # | Hạng mục | Cách tính | Dữ liệu |
| --- | --- | --- | --- |
| 15 | 👏 **Người truyền lửa** | Số lượt 👏/🔥 đã gửi cho bạn bè | Có: `PeerEncouragement` |
| 16 | ❤️ **Được yêu mến** | Số lượt cổ vũ nhận được | Có |
| 17 | 🐉 **Sát thủ Boss tuần** | Top sát thương Class Raid | Có: `ClassRaid.top` |
| 18 | 🤝 **Người dẫn đường** | Là người đầu tiên hoàn thành bài mới của lớp | Cần thêm: thứ tự nộp đầu tiên theo bài (có thể suy ra từ `submittedAt`) |

### Nhóm 5 — Hạng mục "vui", danh hiệu luân phiên (giữ lớp không nhàm chán)

- **"Ngôi sao một ngày"** (đã có `starOfTheDay` bên GV → đưa sang học viên, không hiện tên người yếu).
- **"Người săn từ"**: học nhiều từ mới nhất.
- **"Cơn lốc cuối tuần"**: làm nhiều nhất T7–CN.
- **"Comeback"**: quay lại sau ≥ 3 ngày vắng và hoàn thành ngay.
- Danh hiệu **hiếm theo chiến binh S** (huyền thoại) gắn với thành tích: ví dụ #1 tuần nhận khung avatar riêng.

## A4. Bảng tổng hợp & "Vua của tuần"

- Hiện `compositeScore` đã có sẵn. Đề xuất **công khai công thức** (học viên hiểu vì sao mình hạng đó), ví dụ:
  `Tổng hợp = 30% chăm chỉ + 25% chính xác + 20% tiến bộ + 15% đều đặn + 10% tốc độ` (mỗi thành phần chuẩn hóa 0–100 theo lớp).
- **Vua của tuần** (đã có `king`): hero card + quyền lợi nhỏ (viền avatar, hiện ở lobby 7 ngày, được chọn skin boss tuần sau).
- **Chủ đề tuần luân phiên**: tuần này "Vua Từ Vựng", tuần sau "Vua Tiến Bộ" → điểm số của mỗi tuần đo một thứ khác, ai cũng có tuần của mình.

## A5. Cơ chế giữ động lực (đừng chỉ liệt kê)

1. **Cửa sổ quanh bạn**: luôn hiện "bạn + 2 người trên + 2 người dưới", kèm nút thử thách ("còn 12 điểm") — đã có `ClassRankChallenge`, mở rộng cho mọi hạng mục.
2. **Mũi tên biến động**: ▲3 / ▼1 / mới so với kỳ trước (cần lưu snapshot cuối kỳ).
3. **Huy chương lưu vĩnh viễn**: cuối tuần/tháng chốt Top 3 từng hạng mục → ghi vào hồ sơ (`badges`) → tủ huy chương trong profile. *Cần thêm:* bảng lưu snapshot hạng cuối kỳ.
4. **Mục tiêu cả lớp** (hợp tác, không chỉ cạnh tranh): "Cả lớp đạt 500 bài tuần này → mở khóa chiến binh/boss mới". Tận dụng Class Raid.
5. **Đua với "ma" chính mình**: Ghost của *bản thân tuần trước* (đã có Ghost Runner với bạn khác).
6. **Chế độ riêng tư**: học viên có thể chọn ẩn tên khỏi bảng công khai (hiện "Chiến binh ẩn danh") — GV vẫn thấy.
7. **Hạng theo "league"** (nếu lớp đông): Đồng/Bạc/Vàng/Kim cương, lên/xuống hạng mỗi tuần — chỉ nên bật khi lớp > ~12 người.

## A6. Gợi ý lộ trình làm (từ dễ đến khó)

| Giai đoạn | Việc | Công sức |
| --- | --- | --- |
| **1 — Gắn bảng vào đúng chỗ** | Đưa `StudentLeaderboardSection` vào trang/hành tinh dashboard lớp; thêm tab: Chăm chỉ · Điểm TB · Tiến bộ · Thời lượng · Streak | Nhỏ (API đã có, mở rộng `sort` ở backend) |
| **2 — Các "bục vinh danh" mini** | 6–8 hạng mục nhóm 1–3 dưới dạng thẻ Top 3, thêm vào `class-leaderboard` response (`categories: {...}`) | Vừa |
| **3 — Huy chương & snapshot kỳ** | Job chốt cuối tuần/tháng, tủ huy chương, mũi tên biến động | Vừa–lớn (cần bảng mới) |
| **4 — Xã hội & mục tiêu lớp** | Nhóm 4–5, mục tiêu cả lớp, league | Lớn |

---

# PHẦN B — DASHBOARD GIÁO VIÊN

## B1. Sửa theo yêu cầu

### B1.1. Nhấn vào ô tròn (điểm dữ liệu) phải biết **tên học viên**
- Nguyên nhân: formatter tooltip cố định nhãn "Thời lượng" (xem mục "Bug nhỏ" ở trên).
- Đề xuất tooltip mới (áp dụng cho cả 3 biểu đồ):
  ```
  ┌──────────────────────────┐
  │ (avatar) Nguyễn Văn A    │
  │ Thứ Ba 09/12             │
  │ ⏱  42 phút · 3 bài      │
  │ Điểm TB: 86              │
  │ [Xem chi tiết học viên →]│
  └──────────────────────────┘
  ```
- **Click vào chấm** → mở panel/drawer chi tiết học viên đó trong ngày (danh sách bài đã làm, điểm, thời gian từng bài). Hover hoặc click cả hai đều hiện tên (mobile chỉ có tap).
- Chấm đang chọn: phóng to + làm mờ các đường còn lại (highlight series) để dễ theo dõi khi 10+ học viên trộn màu.
- Legend bấm được: bật/tắt từng học viên, bấm đúp = chỉ xem một người.

### B1.2. "Bài tập đã làm trong ngày" — nút chuyển ngày ngay tại thẻ
- Thêm `◀  Hôm nay (14/12)  ▶` + nút "Hôm nay" + date picker nhỏ **ngay trong header của thẻ**, độc lập (hoặc đồng bộ có chủ đích) với bộ chọn ngày toàn trang.
- Phím tắt ← → khi thẻ đang focus.
- Hiển thị kèm: tên bài được giao ngày đó (chip), ai đã xong / chưa xong, ai làm trễ (nộp sau ngày giao).
- Bấm vào tên học viên trong thẻ → drawer chi tiết (dùng chung với B1.1).
- Tùy chọn chế độ xem: **Theo học viên** (hiện tại) ↔ **Theo bài tập** (mỗi bài: x/y đã xong, điểm TB bài) ↔ **Ma trận** (hàng = học viên, cột = bài, ô = ✅/điểm/—).
- Lưu ý logic hiện tại: bài nộp tính vào **ngày bài được tạo**; cần ghi chú rõ trên UI (đã có), và cân nhắc thêm tùy chọn "tính theo ngày nộp".

## B2. Thêm nhiều góc nhìn (thông số từ dữ liệu học viên)

Chia theo **câu hỏi mà giáo viên thực sự muốn trả lời**, mỗi câu hỏi một khối trên dashboard.

### Khối 1 — "Ai cần tôi quan tâm hôm nay?" (cảnh báo sớm)
| Chỉ số | Cách tính | Dữ liệu |
| --- | --- | --- |
| 🚨 **Nguy cơ bỏ học** | Không hoạt động ≥ N ngày (N chỉnh được), hoặc số bài/tuần giảm > 50% | Có: `lastActiveDate`, `submittedAt` |
| 📉 **Điểm đang tụt** | Điểm TB 7 ngày < TB 30 ngày trừ ngưỡng | Có |
| 🐢 **Làm bài rất nhanh + điểm thấp** | Nghi ngờ làm ẩu / bấm bừa: `durationMs` thấp hơn xa trung vị lớp & điểm thấp | Có |
| 🔄 **Làm đi làm lại không tiến bộ** | `attemptCount` cao nhưng điểm không tăng → đang kẹt, cần can thiệp | Có |
| 🕳️ **Nợ bài** | Số bài quá hạn (`dueDate`) chưa nộp | Có |

→ Hiển thị dạng danh sách ưu tiên, mỗi dòng có lý do + nút "Nhắn/Ghi chú".

### Khối 2 — "Lớp đang học thế nào?" (tổng quan chất lượng)
- **Tỷ lệ hoàn thành** theo bài, theo ngày, theo kỹ năng.
- **Phân bố điểm** (histogram: <50, 50–69, 70–89, 90+) — thấy ngay lớp lệch ở đâu.
- **Trung vị và độ lệch chuẩn** (TB đánh lừa khi có người 100 và người 20).
- **So sánh tuần này / tuần trước**: Δ điểm, Δ thời lượng, Δ số bài, Δ người active.
- **Heatmap giờ học**: ô (thứ × giờ) → học viên hay học lúc nào → chọn giờ giao bài/nhắc bài tốt nhất. *(từ `submittedAt`)*
- **Lịch hoạt động kiểu GitHub** (365 ô, theo lớp hoặc theo từng học viên).

### Khối 3 — "Kỹ năng/nội dung nào yếu?" (theo nội dung, không theo người)
- **Radar kỹ năng lớp**: Vocab · Grammar · Reading · Listening · Writing · Speaking (đã có `skill`, `knowledgeArea`).
- **Top từ vựng cả lớp hay sai** (đã có `wordMistakesMap`) + **ai sai từ nào** → gợi ý đưa vào bài ôn.
- **Top câu hỏi trắc nghiệm sai nhiều** theo `knowledgeArea` (ngữ pháp nào yếu: thì, giới từ, câu điều kiện…).
- **Câu quá dễ / quá khó** (tỷ lệ đúng > 95% hoặc < 30%) → chất lượng đề.
- **Dictation**: những câu/từ nghe sai nhiều nhất, số lần replay trung bình (`replayCount`) = độ khó nghe.
- **Shadowing**: từ phát âm sai nhiều, số lần thử (`attempts`) trung bình.

### Khối 4 — "Từng học viên là ai?" (hồ sơ học viên 360°)
Trang riêng `/teacher/students/[id]`, mở từ mọi chỗ có tên học viên:
- Radar 5 trục (`ClassRadarAxes`) **so với trung bình lớp**.
- Đường điểm theo thời gian + chấm sự kiện (đạt 100, tụt mạnh, vắng mặt).
- Điểm mạnh / yếu theo kỹ năng và theo chủ đề ngữ pháp.
- Tốc độ: giây/từ (xu hướng nhanh lên hay chậm đi).
- Độ đều đặn: streak hiện tại / dài nhất, số ngày hoạt động / 30 ngày.
- Tiến độ SR: số từ ở từng stage, số từ đến hạn ôn.
- Hành vi nộp bài: giờ hay học, nộp sát hạn hay sớm, số lần làm lại.
- Hoạt động xã hội: số lượt cổ vũ gửi/nhận (gắn kết với lớp).
- **Ghi chú của giáo viên** + lịch sử can thiệp *(cần thêm bảng `TeacherNote`)*.

### Khối 5 — "Bài tập có tốt không?" (chất lượng bài giao)
- Mỗi bài: số người làm / tổng, điểm TB, thời gian TB, tỷ lệ làm lại, độ phân biệt (người giỏi vs yếu).
- Xếp hạng bài **khó nhất / dễ nhất / lâu nhất / bị bỏ nhiều nhất**.
- **Đường cong bỏ cuộc**: bao nhiêu % thoát giữa chừng ở câu mấy (nếu ghi nhận tiến độ từng câu — *cần thêm tracking*).
- Hiệu quả theo loại bài (`AssignmentType`): loại nào tốn thời gian nhưng ít tiến bộ.

### Khối 6 — "Cạnh tranh & game có tác dụng không?" (đo gamification)
- Học viên có học nhiều hơn khi có boss tuần / ghost / cổ vũ không? So sánh hoạt động tuần có Class Raid và tuần không.
- Số lượt cổ vũ ↔ tỷ lệ quay lại sau ngày vắng.
- Top người dùng các chế độ battle (`battle-mode`) — ai thích chế độ nào.
- Phân bố streak của lớp (bao nhiêu người ≥ 3, ≥ 7, ≥ 30 ngày).

### Khối 7 — "Báo cáo & xuất" (đời thường nhưng rất hữu ích)
- **Xuất CSV/PDF** theo học viên / theo tuần để gửi phụ huynh.
- **Báo cáo tuần tự động**: tóm tắt 5 dòng ("3 học viên tụt điểm, 2 bỏ bài, từ 'reluctant' sai nhiều nhất").
- **Chế độ in/trình chiếu** cho buổi họp lớp (bảng vinh danh phóng to).

## B3. Bố cục dashboard GV đề xuất

```
Tổng quan lớp  [📅 ◀ 14/12 ▶]  [Tuần|Tháng]
┌──────────┬──────────┬──────────┬──────────┬──────────┐
│ Active   │ Hoàn     │ Điểm     │ Thời     │ Cần quan │   ← KPI mở rộng (+ Δ so kỳ trước)
│ hôm nay  │ thành %  │ TB/Trung │ lượng TB │ tâm (n)  │
│ 12/15    │ 78%      │ vị 84/86 │ 31 phút  │ 🔴 3     │
├──────────┴──────────┴──────────┴──────────┴──────────┤
│ 🚨 CẦN QUAN TÂM HÔM NAY (danh sách ưu tiên, có lý do) │
├────────────────────────────┬───────────────────────────┤
│ Bài tập đã làm trong ngày  │ Phân bố điểm + trung vị   │
│ [◀ ngày ▶] [Học viên|Bài|  │ Radar kỹ năng lớp         │
│  Ma trận]                  │                           │
├────────────────────────────┴───────────────────────────┤
│ Điểm theo học viên · Thời lượng (tooltip có TÊN)       │
├────────────────────────────┬───────────────────────────┤
│ Heatmap giờ học            │ Từ/ngữ pháp sai nhiều     │
├────────────────────────────┴───────────────────────────┤
│ Hoạt động gần đây                                       │
└─────────────────────────────────────────────────────────┘
```

Tab `/teacher/analytics` giữ vai trò phân tích sâu (Khối 3–6); trang tổng quan chỉ giữ thứ giáo viên cần nhìn **mỗi ngày**.

## B4. Ưu tiên triển khai (GV)

| Ưu tiên | Việc | Lý do |
| --- | --- | --- |
| **P0** | Sửa tooltip có tên học viên (3 biểu đồ) + click mở chi tiết | Đúng yêu cầu, sửa nhỏ |
| **P0** | Nút chuyển ngày trong thẻ "Bài tập đã làm" | Đúng yêu cầu |
| **P1** | Khối "Cần quan tâm hôm nay" + KPI có Δ so kỳ trước | Giá trị lớn nhất, toàn bộ dữ liệu đã có |
| **P1** | Phân bố điểm, trung vị, heatmap giờ học | Dễ, client-side từ `submissions` |
| **P2** | Hồ sơ học viên 360° (`/teacher/students/[id]`) | Cần trang mới nhưng tái dùng component |
| **P2** | Từ/ngữ pháp sai nhiều, chất lượng bài giao | Cần gom `quizAnswers`/`vocabAnswers` |
| **P3** | Ghi chú GV, báo cáo tuần tự động, xuất PDF | Cần bảng/job mới |

---

# PHẦN C — CHÚNG TA CẦN THÊM GÌ VỀ DỮ LIỆU / BACKEND?

| Nhu cầu | Có sẵn? | Cần làm |
| --- | --- | --- |
| Thêm tiêu chí xếp hạng (thời lượng, streak, tiến bộ, kỹ năng...) | Phần lớn tính được từ `Submission` | Mở rộng `GET /api/v1/gamification/class-leaderboard` trả `categories` hoặc thêm param `metric=` |
| So sánh kỳ trước (mũi tên ▲▼) | Không | Lưu snapshot hạng cuối tuần/tháng (bảng `LeaderboardSnapshot`) |
| Huy chương lâu dài | `badges: string[]` có sẵn | Job chốt kỳ + định nghĩa `BadgeDef` mới |
| Cảnh báo bỏ học / tụt điểm | Tính được từ `submittedAt`, `score` | Có thể làm client-side trước, về sau chuyển server |
| Ghi chú giáo viên | Không | Bảng `TeacherNote(studentId, note, createdAt)` |
| Tiến độ từng câu / điểm thoát bài | Không | Ghi nhận event tiến độ (tùy chọn, tốn dung lượng) |
| Riêng tư (ẩn danh bảng xếp hạng) | Không | Cờ `hideFromLeaderboard` trong profile |

> Lưu ý hiện tại phía GV đang lọc `durationMs > 0` và `isTeacherSynced` để loại bài nộp "ảo"/đồng bộ — mọi chỉ số mới cần giữ **cùng quy tắc lọc** để các con số khớp nhau giữa các màn hình.

---

# PHẦN D — CÂU HỎI VÀ QUYẾT ĐỊNH

1. **Mức độ cạnh tranh**: hiện tên thật toàn lớp, hay cho học viên tự bật ẩn danh? Có hiện "người cuối bảng" không (em đề xuất **không**)?
2. **Bảng nào làm trước?** Em đề xuất bộ 6 đầu: *Chuyên cần (streak) · Cày cuốc (số bài) · Thời lượng vàng · Xạ thủ chính xác · Tên lửa tiến bộ · Sát thủ Boss tuần*.
3. **Reset**: theo tuần (T2–CN, đúng cách `ClassRaid` đang làm) cho mọi bảng, được không?
4. **Ngày tính bài làm**: tiếp tục tính theo *ngày bài được giao* hay thêm lựa chọn theo *ngày nộp*?
5. **Cảnh báo "cần quan tâm"**: ngưỡng mặc định anh muốn? (đề xuất: vắng ≥ 3 ngày, điểm TB tụt ≥ 15 điểm so với 30 ngày, nợ ≥ 2 bài)
6. **Quyền lợi cho Vua tuần**: chỉ vinh danh (khung avatar, hiện ở lobby) hay có quyền lợi chơi (chọn skin boss, chọn chiến binh mở màn)?
7. **Phụ huynh**: có cần báo cáo xuất PDF/gửi link xem không?

---

## Quyết định đã chốt (14/12/2026)

| # | Quyết định | Trạng thái |
| --- | --- | --- |
| 1 | Bảng xếp hạng học viên **chỉ hiện Top 3** | Đã làm (`HonorBoards`) |
| 2 | 4 bảng đầu: **Điểm số, Thời gian làm bài, Tốc độ, Tiến bộ theo từng ngày** | Đã làm (backend `honors` + lobby) |
| 3 | Reset theo tuần (T2–CN) | Đã làm (dùng `range=week`) |
| 4 | Bài làm tính theo **ngày bài được giao** | Đã làm (thẻ "Bài tập đã làm") |
| 5 | Cảnh báo: **vắng ≥ 2 ngày**, **nợ ≥ 2 bài** | Đã làm (thẻ "Cần quan tâm") |
| 6 | Thêm quyền lợi vinh danh ở sảnh Lobby | Đã làm: dải quán quân đầu sảnh, vương miện + danh hiệu dưới tên nhân vật, hào quang vàng/bạc/đồng theo hạng cao nhất, quán quân tự chọn màu hào quang (Vàng/Hồng/Xanh, lưu trên thiết bị), huy chương 🥇🥈🥉 cạnh tên trong bảng xếp hạng tuần. Chưa làm: skin boss, hiển thị hào quang cho người khác thấy. |
| 7 | Báo cáo phụ huynh | Chưa cần |

Quy tắc chi tiết đã áp dụng:
- **Tốc độ**: thời gian trung bình mỗi bài thấp nhất, chỉ tính người có điểm TB ≥ 70 (chống bấm bừa).
- **Tiến bộ**: điểm TB của ngày hoạt động gần nhất trừ ngày đầu tiên trong tuần (cần ≥ 2 ngày, chỉ vinh danh khi tăng).
- **Nợ bài**: bài giao trong 14 ngày gần đây, đã quá hạn (hoặc đã qua ngày giao nếu không có hạn), chưa có bài nộp thật.

## Tóm tắt một dòng

> **Học viên**: biến bảng xếp hạng thành "Đền Vinh Danh" nhiều hạng mục (chăm chỉ, tiến bộ, chính xác, tốc độ, đồng đội) ai cũng có cơ hội thắng. **Giáo viên**: tooltip có tên + click xem chi tiết, nút chuyển ngày cho "Bài tập đã làm", và thêm khối *cảnh báo sớm · phân bố · kỹ năng/từ yếu · hồ sơ học viên 360°* để có nhiều góc nhìn đánh giá.
