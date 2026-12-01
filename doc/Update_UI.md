# BÁO CÁO THIẾT KẾ NÂNG CẤP: HỆ THỐNG 4 BOSS PHONG CÁCH MEGA MAN X CHO VOCABULARY EXERCISE

> **Cơ sở thiết kế:** Kế thừa trực tiếp kiến trúc hiện tại từ `VocabularyExercise.tsx`, `VocabularyScene.tsx`, `DictationBlock.tsx`, `TestBlock.tsx`, `GhostRunnerTrack.tsx`, `PixelCharacter.tsx` và `audio.ts`.
> **Nguyên tắc cốt lõi:** Nâng cấp trải nghiệm thị giác – chuyển động tương tác – tâm lý chiến đấu hardcore theo chất **Mega Man X (16-bit)** nhưng **không làm trễ đồng hồ Ghost Race**, **không phá vỡ 4 trạng thái ấn đá**, và **tương thích hoàn toàn với bàn phím điện thoại (`keyboardOpen`) & `prefers-reduced-motion`**.

## 1. Kiến Trúc Chuyển Đổi: Từ "1 Quái Rêu Tĩnh" Sang "Hành Trình 4 Boss"

Hiện tại, `VocabularyScene` là một component hiển thị thuần túy (nhận props `phase`, `completed`, `total`, `seals`, `combo`, `eventKey`...). Điểm mạnh của kiến trúc này là ta có thể nâng cấp toàn bộ phần đánh 4 Boss, cuộn cảnh và hiệu ứng chiến đấu ngay trong tầng hiển thị mà không làm hỏng logic chấm điểm hay API Backend của `VocabularySessionService`.

### 1.1. Công thức chia 4 Giai Đoạn & Thanh HP của 4 Boss

Giả sử bộ từ sau khi khử trùng có $N$ từ (`total = seals.length`). Hệ thống chia mảng `seals` thành **4 phân đoạn (Stages)** tương ứng với **4 Boss**:

* **Boss 1, 2, 3:** $\text{HP}_i = \lfloor N / 4 \rfloor$ (nếu $N < 4$, gộp lại thành số Boss tương ứng với $N$).
* **Boss 4 (Trùm cuối):** $\text{HP}_4 = N - 3 \times \lfloor N / 4 \rfloor$ (nhận phần dư để trận cuối kịch tính nhất).
* *Ví dụ bộ đua chuẩn* $N = 10$ *từ:* Boss 1 ($2\text{ HP}$), Boss 2 ($2\text{ HP}$), Boss 3 ($3\text{ HP}$), Boss 4 ($3\text{ HP}$).

### 1.2. Ánh xạ 4 trạng thái Ấn đá hiện có vào Thanh HP Dọc (Mega Man X HUD)

Biến dãy ấn đá (`seals`) của từng giai đoạn thành **Thanh HP Dọc kinh điển của Mega Man X** đặt ở góc phải màn hình (và thanh năng lượng/giáp của Hộ vệ ở góc trái):

| Trạng thái `seal` hiện tại | Biểu hiện trên Thanh HP Boss | Ý nghĩa chiến đấu (Nghe chép & Trắc nghiệm) |
| --- | --- | --- |
| `pending` | Vạch HP còn sáng đầy (màu theo hệ Boss) | Boss chưa trúng đòn ở từ này. |
| `broken` (Đúng ngay) | Vạch HP vỡ/rỗng, phát tia sáng chớp trắng | Trúng đòn chí mạng (Dash-Slash / Laser), trừ $1\text{ HP}$ sạch sẽ. |
| `restored` (Sửa đúng) | Vạch HP rỗng nhưng viền sáng màu hổ phách | Phá giáp thành công sau khi bị chặn (Nghe chép), trừ $1\text{ HP}$ nhưng để lại "vết xước". |
| `missed` (Chọn sai - Test) | Vạch HP khóa tối màu đỏ sẫm (không tụt) | Boss đỡ được đòn. Nếu hết lượt Boss mà còn vạch `missed`, Boss rút lui trong thế còn giáp (khớp logic `blocked`). |

## 2. Tuyến Hành Trình 4 Boss & Nâng Cấp Giáp Hộ Vệ

Cả 4 Boss đều được vẽ bằng procedural pixel art trên Canvas `28 × 28` (phóng 3x thành `84 × 84 CSS px`) kết hợp đổi bảng màu nền phế tích theo từng giai đoạn:

| Giai đoạn | Tên Boss | Tạo hình & Bảng màu Canvas | Nâng cấp Giáp cho Hộ vệ sau khi hạ Boss |
| --- | --- | --- | --- |
| **Stage 1** ($0 \rightarrow 25\%$) | **Moss Guard** *(Kế thừa Quái rêu)* | Xanh rêu + khiên đá. Nền: **Cổng Phế Tích**. | **Foot Parts (Giáp Chân):** Mở khóa bóng mờ lướt sáng (Afterimage Dash) khi lao lên chém. |
| **Stage 2** ($25 \rightarrow 50\%$) | **Volt Sentinel** *(Hệ Điện)* | Vàng chanh + lõi điện tím. Nền: **Hành Lang Sấm**. | **Body Parts (Giáp Thân):** Đổi viền giáp Hộ vệ sang xanh lam–vàng; bật khiên năng lượng đỡ đòn khi sai. |
| **Stage 3** ($50 \rightarrow 75\%$) | **Frost Aegis** *(Hệ Băng)* | Xanh băng + tinh thể sắc. Nền: **Sân Trong Băng Giá**. | **Buster Parts (Giáp Tay):** Tia Laser mở rộng lõi plasma, tăng lực giật màn hình khi trúng đòn. |
| **Stage 4** ($75 \rightarrow 100\%$) | **Ruin Overlord** *(Trùm Cuối)* | Đỏ thẫm + vương miện hắc ám. Nền: **Lõi Tháp Phế Tích**. | **Golden Armor (Hoàn thiện):** Khi hạ sạch 4 Boss không lọt `missed`/`restored`, Hộ vệ hóa giáp Vàng & dịch chuyển cột sáng xanh. |

> **Quy tắc Ghost Race:** Nhận giáp diễn ra **tức thì (non-blocking)** bằng dòng chữ pixel nổi (`ARMOR UP: FOOT PARTS!`) trong `0.8s` ngay trên góc arena, không bật modal chặn thao tác.

## 3. Cảnh Vật Di Chuyển (Parallax) & Hệ Thống Ra Đòn Tương Tác

Khắc phục hoàn toàn cảm giác "hai nhân vật đứng yên nhìn nhau" của bản hiện tại bằng sàn đấu cuộn 3 lớp và chuỗi chiêu thức 3 nhịp.

### 3.1. Sàn đấu cuộn 3 lớp (Parallax Scrolling)

Tách nền canvas `240 × 78` thành 3 lớp chạy lệch tốc độ:

| Lớp cảnh vật | Tốc độ cuộn | Lúc đang gõ / chọn (`idle` / `typing`) | Lúc diệt xong 1 Boss (chuyển giai đoạn 1/4) |
| --- | --- | --- | --- |
| **Lớp xa:** Bầu trời, dãy núi, Tháp IELTS | `0.2x` | Trôi cực chậm tạo chiều sâu | Tăng tốc nhẹ khi sang khu vực mới |
| **Lớp giữa:** Hàng cây, cột đá, tàn tích | `0.5x` | Đứng yên / rung nhẹ theo nhịp bụi bay | Cuộn nhanh sang trái, chuyển bảng màu Boss mới |
| **Lớp gần:** Mặt đất, gạch lát, tia lửa | `1.0x` | Làm điểm tựa khi nhân vật lao lên | Cuộn tốc độ cao kèm nhân vật chạy nước rút (`step` đổi frame mỗi `90ms`) |

### 3.2. Hai kiểu tấn công: Lướt Chém (Dash-Slash) & Bắn Tia Laser (X-Buster)

Tận dụng trực tiếp `phase` và `combo` hiện có để tạo nhịp chiến đấu sống động, gói gọn trong **`540 – 580ms`** (khớp trọn cửa sổ `850ms` của `DictationBlock`):

1. **Kiểu A — Chạy lại tấn công rồi lùi ra (Dash-Slash):** Dùng cho **đúng lần đầu (`first-correct`, combo 1–2)** hoặc **sửa đúng (`corrected`)**.
   * *Lao tới (`0 – 180ms`):* Kích hoạt vòng lặp `step` của `PixelCharacter`, nhân vật chạy/lướt từ `left: 16%` áp sát Boss (`left: 56%`), kéo theo 2–3 bóng mờ xanh dương (Afterimage).
   * *Vung đòn & Hitstop (`180 – 320ms`):* Tia chém quét trúng Boss (màu vàng cho đúng ngay, hổ phách cho sửa đúng), khựng hình `45ms` để tạo lực, Boss chớp trắng 2 frame + bật lùi + văng hạt pixel tia lửa + rung khung `.arena` (`±3px` trong `120ms`).
   * *Bật lùi (`320 – 540ms`):* Nhân vật nhảy lùi nhẹ (Back-dash) về vị trí gốc đón câu tiếp theo.

2. **Kiểu B — Tụ năng lượng & Bắn Tia Laser (X-Buster Charge Shot):** Kích hoạt khi đạt **chuỗi `combo >= 3` ở `first-correct`**.
   * *Tụ lực lúc đang gõ (`typing` khi `combo >= 2`):* Hạt sáng hút vào quanh Hộ vệ (hào quang xanh lam ở combo 2, vàng rực ở combo 3+).
   * *Khai hỏa & Laser (`0 – 420ms`):* Nhân vật ghì chân giật lùi `4px`, nòng lóe sáng (`muzzle flash`), bắn chùm Laser 3 lớp (lõi trắng + viền cyan/vàng + vòng nổ va chạm) xuyên thẳng sang Boss.
   * *Dư chấn (`420 – 560ms`):* Tia thu hẹp rồi tắt, Boss lùi sâu và rung mạnh hơn đòn chém thường.

3. **Phản đòn từ Boss khi sai (`phase="wrong"`):**
   * Thay vì đứng yên nhấc khiên, **Boss bắn 1 cầu năng lượng/tia đạn đỏ bay ngược sang trái**.
   * Hộ vệ nhảy né (`dodge`) hoặc bật khiên năng lượng vỡ tóe lửa (nếu đã mở khóa **Body Parts** từ Boss 2).

### 3.3. Quy tắc hủy gọn cho Ghost Race

Toàn bộ hiệu ứng đạn, tia Laser, bóng mờ Dash và hạt nổ được vẽ trên một lớp `BattleVfxCanvas` phủ lên sàn đấu chạy theo timestamp. Nếu người học bấm `Enter` / `Tiếp` sớm, hiệu ứng tự hủy sạch ngay lập tức, chốt HP mới và **không làm trễ thời điểm gọi `onWordComplete`**.

## 4. Kỹ Thuật Tâm Lý Học: Vắt Kiệt Tập Trung & Vòng Lặp Bắt Buộc Phục Thù

Để người học **ức chế tích cực nhưng bắt buộc phải bấm Chơi lại thay vì đóng tab**, thiết kế tuân theo phương trình hành vi:

$$\text{Ám ảnh chơi lại} = \text{Mất mát sát nút} + \text{Lỗi rõ ràng do bản thân} + \text{Khởi động lại trong } < 0,3\text{ giây}$$

### 4.1. Nhóm nguyên lý "Vắt kiệt sự tập trung" (Cognitive Tunneling)

Khóa chặt vùng nhận thức của não bộ, không cho phép người chơi vừa làm bài vừa lơ đễnh:

1. **Áp lực đòn đánh có báo trước (Boss Attack Telegraphing):**
   * Dựa vào ngưỡng `minSecPerWord` / `maxSecPerWord` giáo viên đã cấu hình, ngay khi phát âm xong từ, Boss bắt đầu tụ cầu năng lượng với **Thanh gồng chiêu (Boss Charge Bar)** chạy dần.
   * *Ngắt chiêu (Counter-Interrupt):* Gõ/chọn đúng trước khi thanh đầy → Đòn đánh biến thành **Counter-Crit** (khựng hình `50ms`, tia Laser sắc hơn, đẩy Boss lùi sâu).
   * *Trễ nhịp:* Nếu để thanh gồng đầy, Boss bắn đạn làm **tắt lửa chuỗi Charge Shot** và rung màn hình cảnh báo (không chấm sai từ để tránh cảm giác bất công, nhưng cướp mất nhịp hưng phấn).

2. **Cửa sổ Bạo kích theo nhịp (Rhythm / Overclock Window):**
   * Mỗi câu có một **vạch vàng "Perfect Window"** kéo dài `3–4 giây` đầu tiên ngay dưới ô nhập liệu.
   * Trả lời đúng trong vùng vàng → kích hoạt **Overclock** (tích năng lượng nhanh gấp đôi). Người chơi bị cuốn vào việc "bắt dính vạch vàng" ở từng từ một (tương tự game nhịp điệu).

3. **Hiệu ứng Đường hầm Thị giác (Vignette & Focus Lock):**
   * Khi đạt `combo >= 4` hoặc bước vào **Boss 4**, viền màn hình `.arena` tối nhẹ vào trong (vignette), các chi tiết phụ bên ngoài mờ đi, chỉ giữ sáng rực Hộ vệ, Boss và ô nhập — ra tín hiệu *"đang ở pha quyết định, cấm chớp mắt"*.

4. **Chia nhỏ mục tiêu liên tục (Micro-Milestones):**
   * Người học luôn chỉ cách việc **hạ 1 Boss và nhận 1 mảnh giáp** đúng `2–3` từ nữa. Cảm giác "sắp thắng rồi" diễn ra liên tục 4 lần trong 1 bài ngắn.

### 4.2. Nhóm nguyên lý "Tạo khó chịu tích cực" buộc phải phục thù (Compulsive Retry)

Đánh thẳng vào bản năng cầu toàn, sợ mất mát và sĩ diện của người chơi:

| Nguyên lý tâm lý | Cơ chế triển khai trên màn hình | Tác động hành vi mong muốn |
| --- | --- | --- |
| **1. Sở hữu & Ác cảm Mất mát** *(Endowment Effect + Loss Aversion)* | **Phát sẵn Huy hiệu S-Rank vàng rực ngay giây thứ 0** (thay vì cày từ 0 lên). Chỉ cần gõ sai 1 ký tự hoặc chọn nhầm 1 câu, một vết nứt xé toạc S-Rank thành **A-Rank** kèm tiếng kính vỡ giòn tan. | Nỗi đau mất thứ đang cầm trên tay mạnh gấp đôi niềm vui giành được. Người chơi lập tức muốn chơi lại để đòi lại thứ *"vốn là của mình"*. |
| **2. Vỡ chuỗi Charge Shot** *(Cảm giác mất siêu năng lực)* | Đang ở trạng thái **Max Charge** bắn Laser cực sướng, sai 1 từ là hào quang vỡ tan thành mảnh pixel kèm tiếng tắt nguồn và tụt tông âm thanh. | Khiến não bộ tập trung cao độ hơn ở các câu sau và thôi thúc chơi lại để có một lượt **Full Laser Run**. |
| **3. Hiệu ứng Zeigarnik** *(Sự dang dở gây ngứa mắt)* | **Nghe chép:** Màn tổng kết hiện 9 viên ngọc xanh + **1 viên nứt màu hổ phách (`restored`)** đứng trơ trọi (*"Phá cổng — Nhưng dính 1 vết xước"*). **Trắc nghiệm:** Nếu sai 1 câu (`missed`), Boss đứng khoanh tay với đúng **1 vạch HP đỏ nhấp nháy** và câu thoại khiêu khích ngắn. | Cảm giác "thiếu đúng 1 chút nữa là hoàn hảo" gây ám ảnh, kích thích bấm chơi lại để xóa sạch vết xước. |
| **4. Bóc tách "Điểm gãy"** *(Choke-Point Attribution)* | Khai thác mảng mốc thời gian từng từ trong `VocabularyExercise` để chỉ đích danh thủ phạm ở màn kết quả: *"Bạn dẫn trước **Linh** suốt 7 từ đầu. Chỉ thua **1,4 giây** vì gõ vấp từ **`exacerbate`** ở Boss 3. Xử gọn từ này = Cướp Ngôi Vua!"* | Người chơi thấy mình thua vì **1 lỗi cực nhỏ hoàn toàn kiểm soát được** → tin chắc *"ván sau mình thắng"*. |
| **5. Đua với "Cái bóng vừa thua"** *(Personal Choke Ghost)* | Khi bấm Đua lại, đưa chính lượt vừa thất bại (lưu tạm trong bộ nhớ trình duyệt) thành một làn mờ **"Bóng của bạn (lượt trước)"** trên `GhostRunnerTrack`. | Vượt qua đúng vị trí câu mình vừa vấp 30 giây trước tạo cú hích dopamine cực mạnh, tự cuốn vào vòng lặp ôn tập. |

### 4.3. Van an toàn "Chống Thoát Ra" (Biến ức chế thành năng lượng chơi lại)

Tránh tuyệt đối trạng thái Rage Quit bằng 4 van xả bắt buộc:

| Nguy cơ gây thoát tab | Cơ chế khóa giữ chân | Cách nối vào mã nguồn hiện tại |
| --- | --- | --- |
| **Chờ lâu giữa 2 lượt** (Cơn giận nguội thành chán) | **Instant Rematch (`< 300ms` — chuẩn *Hotline Miami*):** Bấm phím tắt `R` hoặc nút **Phục thù ngay** lập tức reset Boss 1, giữ nguyên bộ từ & đối thủ, bỏ qua màn xem trước. | Thêm `quickRestartSession()` trong `VocabularyExercise.tsx` tái sử dụng `deckVersion` và danh sách Ghost đã chốt. |
| **Kẹt mãi 1 từ khó** (Cảm giác bất lực) | **Van trợ lực Dr. Light (Adaptive Mercy):** Sai cùng 1 từ **3 lần liên tiếp** → lần thứ 4 tự động giảm tốc `speechSynthesis` từ `1.0` xuống `0.85` và chớp sáng chữ cái bị gõ sai `1s` (*"Dr. Light đã phân tích điểm yếu của Boss!"*). | Đếm lỗi theo `cardId` trong `attemptHistory` của `DictationBlock.tsx`; vẫn giữ nguyên quy tắc chấm điểm Bảng Vàng. |
| **Mất sạch công sức khi sai ở Boss 4** | **Tách Sàn an toàn vs. Trần hoàn hảo:** Sai 1 câu vẫn qua bài, vẫn cộng phần điểm cải thiện vào Bảng Vàng (**không bao giờ phạt về 0**). Thứ bị mất chỉ là *S-Rank / No-Damage / Vị trí Vua*. | Giữ nguyên logic xếp hạng Bảng Vàng; dùng *S-Rank* và *No-Damage* làm lớp mục tiêu danh dự. |
| **Phản hồi lỗi chậm làm cụt hứng** | **Rút ngắn độ trễ hiển thị diff chính tả:** Giảm thời gian chuyển sang ký tự cần sửa từ `550ms` xuống `250ms` và cho phép gõ đè lên ngay lập tức mà không bị khóa tay. | Điều chỉnh timer phản hồi trong `DictationBlock.tsx`. |

### 4.4. Đường cong cảm xúc của Vòng Lặp Giữ Chân (Core Retention Loop)

Một lượt chơi 10 từ (~90 giây) được thiết kế theo 5 nhịp cảm xúc:

1. **Giây 0–15 (Mồi nhử & Sở hữu):** Vào trận với **Huy hiệu S-Rank vàng rực** cầm sẵn, nhạc 100 BPM, hạ Boss 1 bằng Dash-Slash ngọt lịm → *Tự tin dâng cao.*
2. **Giây 15–55 (Vào Flow sâu):** Nhịp BPM tăng lên 120, `combo` đẩy cao độ âm thanh lên dần, viền màn hình tối lại, bắn Laser liên hoàn qua Boss 2–3, dẫn trước Ghost → *Não khóa chặt vào màn hình.*
3. **Giây 55–75 (Cú sẩy chân chí mạng — The Hook):** Bước vào Boss 4 (138 BPM), Boss gồng chiêu nhanh → Gõ nhầm 1 ký tự. Tiếng kính vỡ vang lên, **S-Rank nứt thành A-Rank**, nhạc tụt tông, Ghost lướt qua mặt → *Tim hẫng 1 nhịp, cực kỳ cay cú.*
4. **Giây 75–90 (Chốt hạ & Phục thù tức thì):** Màn kết quả hiện 9 viên ngọc xanh + **1 viên nứt hổ phách**, kèm dòng bóc tách Choke-Point: *"Thua Linh đúng 1,1 giây vì vấp từ `ubiquitous` — Bấm [R] phục thù ngay!"*
5. **Giây 91:** Tay bấm `R` lao lại vào Boss 1 để xóa vết nứt đó — vô tình **ôn lặp lại trọn bộ từ vựng 3–4 lần** với sự tập trung cao nhất.

## 5. Nâng Cấp Âm Thanh 16-bit & Thích Ứng trên `audio.ts` (Zero Asset)

Kế thừa Web Audio API oscillator trong `ENGLISHTRACKER_NEXTJS/src/lib/audio.ts` (không tải file MP3 gây trễ), luôn giữ ưu tiên tuyệt đối cho giọng đọc `speechSynthesis`:

1. **Đồng bộ nhịp tim (Adaptive BPM):** Nhịp bass/synth nền tối giản tăng tốc theo 4 Boss: Boss 1 (`100 BPM`) → Boss 2 (`112 BPM`) → Boss 3 (`124 BPM`) → Boss 4 (`138 BPM`).
2. **Tăng cao độ theo chuỗi (Pitch Escalation):** Mỗi câu đúng liên tiếp, `playSuccess` dịch lên nửa cung nhạc (semitone). Khi sai, toàn bộ cao độ rơi đột ngột xuống tiếng trầm rè (`playError`) tạo hiệu ứng "đứt dây đàn".
3. **Bộ SFX chiến đấu 16-bit:**
   * `playDashSlash()`: Tiếng gió rít + chém gọn (white-noise `1200Hz → 400Hz` trong `90ms`).
   * `playBusterLaser(chargeLevel)`: Tiếng *piu* + trầm lực (square wave `880Hz → 220Hz` + bass `150Hz` khi `chargeLevel >= 2`).
   * `playRankCrack()`: Tiếng kính vỡ giòn tan khi Huy hiệu S-Rank bị nứt thành A-Rank.
   * `playBossWarning()`: 2 nhịp còi báo động ngắn (`440Hz → 660Hz`) khi chuyển sang Boss mới.
   * `playArmorUp()`: Chuỗi arpeggio 8-bit 4 nốt tăng dần khi hạ gục một Boss.
4. **Đồng bộ `TestBlock`:** Gọi `playDashSlash` / `playBusterLaser` khi chọn đúng và `playError` + `playRankCrack` khi chọn sai.

## 6. Đảm Bảo Responsive, Mobile & Tiếp Cận (A11y)

1. **Khi bàn phím điện thoại mở (`keyboardOpen = true`):**
   * Giữ nguyên chiều cao `.arena` thu gọn `4.5rem` và scale nhân vật `0.6`.
   * Tự động ưu tiên **bắn tia Laser tầm xa** (hoặc rút ngắn quãng đường Dash) để Hộ vệ không bị đè lên Boss trên khung hẹp.
   * Ẩn dải băng `WARNING!`, chuyển Thanh HP dọc thành **mini-bar nằm ngang** gọn phía trên đầu Boss.
2. **Khi bật `prefers-reduced-motion: reduce`:**
   * Tắt cuộn nền Parallax, tắt rung khung hình, hiệu ứng vignette nhấp nháy, bóng mờ Dash và hạt nổ.
   * Giữ nguyên việc đổi sprite 4 Boss, đổi màu giáp Hộ vệ, trạng thái Huy hiệu S/A-Rank, tia Laser tĩnh thoáng qua và cập nhật vạch HP.
3. **Màn hình kết quả (`eventKey="result"`):**
   * Hiển thị **4 huy hiệu Boss** + **Hàng ngọc năng lượng (lộ rõ vết xước hổ phách/đỏ)** + **Bóc tách Choke-Point** + nút **Phục thù ngay (`[R]`)** ngay cạnh bảng so kết quả Ghost Race.

## 7. Lộ Trình Triển Khai Theo Tệp Nguồn (3 Đợt)

| Đợt | Tệp nguồn cần sửa | Nội dung công việc cụ thể | Tiêu chí nghiệm thu |
| --- | --- | --- | --- |
| **Đợt 1: 4 Boss & Thanh HP Dọc** | `VocabularyScene.tsx`, `VocabularyScene.module.css` | Chia `seals` thành 4 giai đoạn; vẽ procedural pixel art 4 Boss; ánh xạ 4 trạng thái ấn thành Thanh HP dọc Mega Man X; hiển thị nhận giáp non-blocking. | Đủ 4 Boss theo tỉ lệ $1/4$ tổng từ; 4 trạng thái ấn (`pending`, `broken`, `restored`, `missed`) hiển thị chính xác; không làm lệch đồng hồ `GhostRunnerTrack`. |
| **Đợt 2: Parallax, Dash-Slash, Laser & Áp lực tập trung** | `PixelCharacter.tsx`, `VocabularyScene.tsx`, `VocabularyScene.module.css`, `DictationBlock.tsx`, `TestBlock.tsx` | Bật vòng lặp `step` cho Hộ vệ; nâng cấp nền 3 lớp Parallax; thêm `BattleVfxCanvas` vẽ Dash-Slash, Laser, đạn Boss và Micro Camera Shake; thêm Thanh gồng chiêu Boss, vạch vàng Overclock và hiệu ứng Vignette. | Chuỗi đòn kết thúc trong `540–580ms`; bấm `Enter`/`Tiếp` sớm hủy hiệu ứng sạch sẽ; chế độ `keyboardOpen` và `prefers-reduced-motion` chạy mượt không vỡ layout. |
| **Đợt 3: Tâm lý phục thù, Van an toàn & Audio 16-bit** | `audio.ts`, `VocabularyExercise.tsx`, `DictationBlock.tsx`, `GhostRunnerTrack.tsx`, `TestBlock.tsx` | Bổ sung Adaptive BPM, Pitch Escalation và 5 hàm SFX 16-bit; thêm Huy hiệu S-Rank phát sẵn (vỡ khi sai), Boss sống sót 1 HP, bóc tách Choke-Point, Personal Choke Ghost, Instant Rematch (`[R]`), Van trợ lực Dr. Light và rút ngắn timer diff chính tả xuống `250ms`. | Âm thanh không đè giọng đọc TTS; bấm `[R]` vào lại Boss 1 dưới `300ms`; sai 3 lần 1 từ kích hoạt trợ lực mượt mà; màn kết quả chỉ đúng từ gây thua Ghost. |