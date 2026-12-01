# Báo cáo hiện trạng trận boss trong VocabularyExercise

> Khảo sát mã nguồn tại workspace ngày 01/12/2026. Đây là mô tả **những gì đang được triển khai**, không phải đặc tả tính năng dự kiến. Workspace đang có thay đổi chưa commit; báo cáo bám theo nội dung file tại thời điểm khảo sát.

## 1. Tóm tắt để thiết kế bản nâng cấp

Trận đấu hiện là một cảnh 2D pixel art tên **Cổng Phế Tích**: nhân vật **Hộ vệ** ở trái, quái rêu cầm khiên ở phải, cổng ở giữa và một ô **ấn đá** cho mỗi từ khác nhau. Người học không điều khiển nhân vật bằng phím di chuyển. Hành động nghe, gõ, chọn đáp án và chuyển câu làm cảnh đổi tư thế; kết quả từng từ quyết định ấn đá, vết nứt khiên và độ mở cổng. Không có thanh HP, sát thương số, đòn tấn công có hitbox, AI của quái, vật phẩm hay phần thưởng chiến đấu riêng. [Cảnh và dữ liệu đầu vào](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.tsx#L91) · [Quy tắc cảnh](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.tsx#L114)

| Chế độ của VocabularyExercise | Cảnh boss hiện tại | Cách hoàn thành một ô ấn |
| --- | --- | --- |
| **Nghe chép (`dictation`)** | Có trong lúc làm và màn hoàn thành nội bộ; sau khi nộp bài có thêm cảnh kết quả nếu là phiên đua có thứ tự. | Gõ đúng ngay: `broken`. Gõ sai rồi sửa đúng: `restored`. Chưa sửa đúng: `pending`. |
| **Trắc nghiệm (`test`)** | Có trong lúc làm; sau khi nộp, câu hỏi được đặt trong Card thường, còn phiên đua có thêm cảnh kết quả riêng. | Chọn đúng: `broken`. Chọn sai: `missed`. Chưa chọn: `pending`. |
| Flashcard, Đồng nghĩa, Nối từ, Shadowing | Không dùng `VocabularyScene` trong luồng làm bài. | Không áp dụng. |

`VocabularyExercise` chọn và cấp dữ liệu cho hai block chiến đấu; logic phản hồi nằm chủ yếu trong `DictationBlock`, `TestBlock` và `VocabularyScene`. [Điều kiện chế độ](../ENGLISHTRACKER_NEXTJS/src/components/exercises/VocabularyExercise.tsx#L158) · [Điểm gắn block](../ENGLISHTRACKER_NEXTJS/src/components/exercises/VocabularyExercise.tsx#L984)

## 2. Sơ đồ thành phần và dữ liệu

```mermaid
flowchart TD
  VE[VocabularyExercise] --> DB[DictationBlock]
  VE --> TB[TestBlock]
  DB --> VS[VocabularyScene]
  TB --> VS
  VE -->|kết quả phiên đua đã nộp| VS
  VS --> PC[PixelCharacter: Hộ vệ]
  VS --> CSS[VocabularyScene.module.css]
  DB -->|phát âm và âm báo| AM[audioManager]
  VE -->|phiên có deckVersion| GR[GhostRunnerTrack]
  DB -->|số từ đã xong| GR
  TB -->|số câu đã trả lời| GR
  DB -->|onWordComplete| VE
  TB -->|onWordComplete| VE
```

- `VocabularyExercise` quản lý chế độ, đáp án, phiên ôn/đua, thời gian và mốc hoàn thành; `DictationBlock` và `TestBlock` tự tính pha cảnh và trạng thái ấn. [Trạng thái cha](../ENGLISHTRACKER_NEXTJS/src/components/exercises/VocabularyExercise.tsx#L119) · [Mốc thời gian](../ENGLISHTRACKER_NEXTJS/src/components/exercises/VocabularyExercise.tsx#L164)
- `VocabularyScene` chỉ nhận `phase`, `eventKey`, `completed`, `total`, `seals`, `combo`, `keyboardOpen`, `track` và vùng thao tác `children`. Cảnh **không tự chấm đáp án hoặc lưu trạng thái trận**. [Props](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.tsx#L91)
- `GhostRunnerTrack` được chèn vào chân cảnh khi phiên có `deckVersion`; nó là lớp đua theo thời gian, độc lập với hoạt ảnh đánh quái. [Điều kiện làn đua](../ENGLISHTRACKER_NEXTJS/src/components/exercises/VocabularyExercise.tsx#L603) · [Vị trí trong cảnh](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.tsx#L143)

### Hình ảnh được dựng thế nào

| Lớp | Cách dựng hiện tại | Chi tiết để dựng lại UI |
| --- | --- | --- |
| Nền phế tích | Canvas 240 × 78, vẽ **một lần** sau mount bằng các đa giác và hình chữ nhật màu phẳng: dãy núi/rừng, cây, nền đất, khung đá có rêu và dấu sáng hình chữ thập. | Canvas kéo phủ toàn khung và `image-rendering: pixelated`; không có video, ảnh nền tải ngoài hay parallax. [Hàm vẽ nền](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.tsx#L15) |
| Hộ vệ | `PixelCharacter` canvas 20 × 28, phóng 3 lần thành 60 × 84 CSS pixel, hướng `right`, tên cố định `Hộ vệ`. | Dùng bộ vẽ chibi chung; `typing` chỉ bật ở pha gõ, `holdingItem` chỉ bật khi đúng ngay. `step` không truyền nên là 0; chuyển động chính do CSS di chuyển cả canvas. [Gắn nhân vật](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.tsx#L128) · [Canvas nhân vật](../ENGLISHTRACKER_NEXTJS/src/components/pixel/PixelCharacter.tsx#L18) |
| Quái rêu | Canvas 24 × 22 được tô theo các khối màu xanh rêu, hiển thị 72 × 66 CSS pixel; không có sprite sheet hoặc frame animation riêng. | Thân quái là hình tĩnh; CSS dịch chuyển/phóng tỉ lệ toàn canvas theo pha. [Hàm vẽ quái](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.tsx#L74) · [Kích thước](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.module.css#L71) |
| Khiên, cổng, tia chém, ấn đá | DOM/CSS: khiên gắn với quái; cổng dùng `repeating-linear-gradient`; tia chém là một `span` và `box-shadow`; mỗi ấn đá là một `li` 8 × 8 px. | Không có hệ particle hay canvas VFX; hình dạng phụ thuộc CSS và `data-*`. [Cổng/khiên/ấn](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.module.css#L144) |

## 3. Luật trạng thái trận kéo dài qua các câu

### 3.1. Một ấn đá cho một từ

Danh sách ấn được khử trùng theo `word.trim().toLowerCase()` trước khi dựng. `completed` cũng đếm các từ khác nhau, không phải số lần gõ. Trạng thái có bốn giá trị: `pending` (xanh tối, còn nguyên), `broken` (xanh sáng có đường nứt, đúng ngay), `restored` (hổ phách, đã sửa đúng) và `missed` (rất tối, viền cam đỏ, chọn sai trong trắc nghiệm). Tooltip và nhãn tiếp cận của mỗi ô ghi số ấn và trạng thái. [Kiểu và nhãn](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.tsx#L5) · [CSS ấn](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.module.css#L187) · [Khử trùng ở Nghe chép](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/DictationBlock.tsx#L739) · [Khử trùng ở Trắc nghiệm](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/TestBlock.tsx#L183)

### 3.2. Khiên và cổng

Gọi `damaged` là số ấn `broken` **hoặc** `restored`; `midpoint = ceil(total / 2)`. Khi `damaged > 0`, khiên xuất hiện một vết nứt tối bằng `clip-path`; từ nửa bộ trở lên, vết nứt mở rộng. Đây là mức hình ảnh `light`/`heavy`, không phải HP. [Tính mức hư hại](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.tsx#L114) · [Vết nứt](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.module.css#L177)

| `data-stage` | Điều kiện | Hình ảnh và nhãn |
| --- | --- | --- |
| `gate` | Chưa hoàn thành nửa bộ, chưa đạt điều kiện khác. | Cổng nguyên; nhãn **Cổng Phế Tích**. |
| `inner` | `completed >= ceil(total/2)` và `completed < total`. | Cổng co dọc còn 45%; quái dịch sang phải (`right: 15%`); nhãn **Sân trong**. |
| `blocked` | Đã xử lý hết câu nhưng vẫn có ấn chưa phá/khôi phục. | Cổng co còn 80%; nhãn **Cổng còn bị chặn**. Đây là kết cục có thể xảy ra ở Trắc nghiệm khi chọn sai. |
| `open` | `total > 0` và mọi ấn đều `broken` hoặc `restored`. | Cổng co về 0; quái ở `right: 10%`, opacity 0,48; nhãn **Cổng đã mở**. |

Điều kiện `open` được xét trước `blocked` và `inner`. Cổng đổi chiều cao bằng transition `0,35s steps(5)`. Nhãn luôn kèm `completed/total`. [Thứ tự điều kiện](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.tsx#L114) · [Biến dạng cổng](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.module.css#L144)

**Ý nghĩa tiến độ khác nhau theo chế độ:** Nghe chép chỉ tăng `completed` khi từ được gõ đúng, kể cả đúng sau nhiều lần. Trắc nghiệm tăng khi câu đã được chọn, kể cả chọn sai. Do đó ở Trắc nghiệm có thể đạt mốc sân trong dù số ấn thực sự bị phá dưới một nửa; vết nứt khiên vẫn phản ánh số ấn đúng. [Nghe chép hoàn thành](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/DictationBlock.tsx#L571) · [Trắc nghiệm hoàn thành](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/TestBlock.tsx#L183)

## 4. Pha chuyển động và hiệu ứng thị giác

`VocabularyScene` đặt `data-phase` lên nhóm diễn viên. `eventKey` làm React dựng lại nhóm này khi đổi từ/đáp án/lần kiểm tra, để hoạt ảnh một lần có thể phát lại. [Nhóm diễn viên](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.tsx#L128) · [Khóa ở Nghe chép](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/DictationBlock.tsx#L887) · [Khóa ở Trắc nghiệm](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/TestBlock.tsx#L261)

| Pha | Kích hoạt thực tế | Tư thế/hiệu ứng hiện tại |
| --- | --- | --- |
| `idle` | Vừa vào câu, không còn sự kiện phát âm/gõ/phản hồi. | Hai nhân vật đứng tại vị trí cơ sở; tia chém ẩn. |
| `listening` | Nghe chép đang phát giọng đọc cho từ hiện tại. | Hộ vệ nghiêng 8°; quái thở/phồng dọc tới 1,07 lần, `0,7s steps(3)` lặp đảo chiều. |
| `typing` | Người học thay đổi nội dung ô nhập Nghe chép. | Hộ vệ hạ xuống 4 px và co dọc còn 0,92; canvas chibi nhận cờ `typing`. Không có nhịp gõ theo từng ký tự vì `step` cố định. |
| `wrong` | Gõ sai hoặc chọn sai. | Hộ vệ né/lùi, keyframe `dodge` 0,34s `steps(5)`; khiên nhấc lên và đổi cam. Quái không có keyframe tấn công riêng ở pha này. |
| `first-correct` | Gõ đúng ngay lần đầu hoặc chọn đúng. | Hộ vệ phản công `counter` 0,58s `steps(7)`; quái giật lùi `recoil` 0,38s, trễ 0,2s, `steps(4)`; khiên lệch; tia chém vàng nhấp hiện trong 0,58s `steps(4)`. Canvas chibi cầm vật phẩm tĩnh ở pha này. |
| `corrected` | Nghe chép gõ đúng sau khi đã sai. | Hộ vệ tiến `advance` 0,42s `steps(5)`; không có tia chém hay recoil của quái. Ấn chuyển hổ phách. |
| `review` | Bắt đầu vòng gõ lại các từ sai của Nghe chép. | Hộ vệ tiến `advance` 0,42s; quái lùi/chếch lên và thu nhỏ còn 0,8 trong `retreat` 0,52s `steps(6)`. |

Thông số trên nằm trong [các selector pha và keyframe](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.module.css#L88). Các transform cuối pha có thể được giữ khi `data-phase` chưa đổi; chúng không phải chuỗi frame sprite liên tục. `combo` **chỉ phóng lớn tia chém** (rộng 2,25rem, cao 0,55rem, thêm bóng sáng) khi chuỗi Nghe chép từ ba câu đúng liên tiếp và pha là `first-correct`; không tăng sát thương hay thay đổi luật mở cổng. [Điều kiện combo](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/DictationBlock.tsx#L887) · [CSS combo](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.module.css#L185)

## 5. Luồng Nghe chép: nhịp đánh boss chi tiết

1. **Vào câu.** Block chọn từ theo thứ tự phiên khi `ordered`, còn bài thường xáo thứ tự. `wordEvent` gồm số vòng, ID thẻ và chỉ số câu. Nếu chọn **Nghe trước khi gõ**, từ được phát tự động sau 300 ms; câu đầu của vòng ôn sau đợi 550 ms. Nút **Nghe lại** và phím `Control` cũng phát âm. [Chọn thứ tự](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/DictationBlock.tsx#L220) · [Lịch phát](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/DictationBlock.tsx#L386)
2. **Nghe/gõ.** Khi audio đang chạy, cảnh ưu tiên `listening`; trừ lúc đã có kết quả `first-correct`, `corrected` hoặc `wrong`. Người học gõ làm cảnh chuyển `typing`. Cảnh bao nút nghe, nghĩa, ô nhập, nút kiểm tra và phản hồi. [Chọn pha](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/DictationBlock.tsx#L831) · [Vùng nhập](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/DictationBlock.tsx#L927)
3. **Kiểm tra.** Bỏ khoảng trắng hai đầu và so sánh không phân biệt chữ hoa/thường. Đáp án rỗng không được kiểm tra. Mỗi lần kiểm tra được thêm vào lịch sử; đang xử lý thì chặn kiểm tra trùng. [Hàm chấm tại câu](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/DictationBlock.tsx#L560)
4. **Đúng ngay.** Tăng chuỗi đúng, ghi hoàn thành từ đúng một lần, đánh dấu ấn `broken`, phát pha phản công. Sau đó phát lại từ; khi âm đọc kết thúc thì phát âm báo thành công hoặc combo và chờ tối thiểu để tổng nhịp kể từ lúc bắt đầu phát đạt khoảng 850 ms (timer chờ ít nhất 300 ms), rồi chuyển câu. Phiên đua có thứ tự kết thúc ngay khi đủ từ; điểm của nhánh này là tỉ lệ từ đúng lần đầu. [Xử lý đúng và nhịp chuyển](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/DictationBlock.tsx#L571)
5. **Sai.** Chuỗi đúng về 0; cảnh `wrong`; âm báo lỗi phát nếu không đang đọc từ; bản so chính tả bắt đầu với ký tự sai màu đỏ/gạch ngang, sau 550 ms đổi sang ký tự cần sửa màu vàng/gạch chân. Phản hồi tự đóng sau 2,5 giây ở tối đa hai lần thử đầu, 3,5 giây ở các lần sau; nút **Gõ lại ngay**, phím Enter hoặc gõ tiếp có thể bỏ qua. Ấn chưa tăng tiến độ ở bước này. [Xử lý sai](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/DictationBlock.tsx#L611) · [Hiển thị diff](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/DictationBlock.tsx#L992)
6. **Sửa đúng.** `attemptHistory` quyết định pha `corrected` nếu từ đã có hơn một lần thử; ấn thành `restored`, vẫn được tính hoàn thành một lần. Dữ liệu đã từng sai được giữ để chấm/ôn, dù nhìn thấy cổng có thể mở khi đủ từ. [Pha và mốc](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/DictationBlock.tsx#L571) · [Ấn](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/DictationBlock.tsx#L739)
7. **Ôn lại và kết thúc.** Bài thường có màn cuối vòng liệt kê từ cần gõ lại; bấm bắt đầu vòng mới đưa cảnh sang `review`. Màn cuối vòng này là Card riêng, không hiển thị cảnh boss. Khi xong toàn bộ, màn hoàn thành nội bộ dùng cảnh mở cổng, điểm, tổng số lần gõ và từ cần ôn. Ở phiên đua có thứ tự, nhánh hoàn thành cuối gửi kết quả ngay; nhánh thường cần bấm lưu điểm. [Vòng mới](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/DictationBlock.tsx#L446) · [Màn cuối vòng](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/DictationBlock.tsx#L797) · [Màn hoàn thành](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/DictationBlock.tsx#L745)

**Âm thanh:** phát âm dùng Web Speech `speechSynthesis` (`en-US`, tốc độ 1); tham số `audioUrl` hiện được nhận nhưng không dùng. Có timeout dự phòng `max(6000 ms, độ dài từ × 170 ms)` nếu trình duyệt không báo kết thúc phát âm. Các âm success/error/combo được tổng hợp bằng Web Audio oscillator, không có tệp SFX boss. `playSuccess`: sóng sine tăng 523 → 659 → 784 Hz trong 0,25s; `playError`: sawtooth hạ 220 → 147 Hz trong 0,2s; `playCombo`: bốn nốt triangle 523, 659, 784, 1047 Hz lệch nhau 70 ms. Các âm này được gọi từ **Nghe chép**; Trắc nghiệm hiện không gọi chúng khi chọn đáp án. [AudioManager](../ENGLISHTRACKER_NEXTJS/src/lib/audio.ts#L4) · [Timeout phát âm](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/DictationBlock.tsx#L275) · [Âm báo từ Nghe chép](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/DictationBlock.tsx#L604)

## 6. Luồng Trắc nghiệm

- Câu hỏi đưa nghĩa hoặc câu ví dụ khuyết từ và tối đa bốn đáp án. Khi chọn một đáp án, câu bị khóa, hiện đúng/sai và đáp án đúng; phím `1–4`/`A–D` chọn, Enter chuyển câu. [Sinh lựa chọn](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/TestBlock.tsx#L30) · [Chọn và phím tắt](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/TestBlock.tsx#L99)
- Chọn đúng → `first-correct`, ấn `broken`; chọn sai → `wrong`, ấn `missed`. Không có sửa đáp án trong cùng câu. Khi `isSubmitted`, phần xem lại câu dùng Card thường và không dựng `VocabularyScene` ở vùng câu hỏi. [Kết quả câu](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/TestBlock.tsx#L233) · [Điều kiện cảnh](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/TestBlock.tsx#L257)
- Mỗi lựa chọn gọi `onWordComplete` một lần cho đồng hồ đua. Khi mọi câu đã chọn trong phiên có thứ tự, block gọi `onFinish` để nộp; điểm Trắc nghiệm ở cha là tỉ lệ số câu chọn đúng. [Mốc hoàn thành](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/TestBlock.tsx#L99) · [Nộp tự động phiên đua](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/TestBlock.tsx#L110) · [Cách chấm](../ENGLISHTRACKER_NEXTJS/src/components/exercises/VocabularyExercise.tsx#L356)
- Trong bài thường, sau câu cuối có thẻ tổng kết ngay bên dưới cảnh; điều kiện nộp toàn bài của cha cũng có đếm ngược 10 giây cho Trắc nghiệm nếu không thuộc luồng review/requirement/repetition. [Tổng kết](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/TestBlock.tsx#L272) · [Đếm ngược](../ENGLISHTRACKER_NEXTJS/src/components/exercises/VocabularyExercise.tsx#L300)

## 7. Ghost Race đặt cạnh boss

Phiên chỉ được xem là đua có thứ tự khi có `session.deckVersion`. Khi đó `VocabularyExercise` nhận đối thủ từ phiên, chạy đồng hồ theo `performance.now()` và cập nhật mỗi 250 ms. Mỗi câu/từ hoàn thành thêm một mốc thời gian tăng dần; danh sách mốc được gửi cùng bài nộp nếu đủ số thẻ. Nghe chép ghi mốc lúc gõ đúng lần đầu cho **từ đã hoàn thành** (sai rồi sửa mới ghi); Trắc nghiệm ghi khi chọn đáp án, đúng hay sai. [Điều kiện phiên](../ENGLISHTRACKER_NEXTJS/src/components/exercises/VocabularyExercise.tsx#L149) · [Đồng hồ và mốc](../ENGLISHTRACKER_NEXTJS/src/components/exercises/VocabularyExercise.tsx#L164) · [Gửi mốc](../ENGLISHTRACKER_NEXTJS/src/components/exercises/VocabularyExercise.tsx#L454)

Thanh dưới cảnh hiện tên người chơi, số từ hoàn thành, thời gian, tối đa ba đối thủ. Mỗi đối thủ có avatar, loại **Lượt đã chơi** hoặc **Mốc mô phỏng**, thời gian mục tiêu và progressbar. Tiến độ đối thủ được tính từ các mốc có thời gian `<= elapsedTimeMs`; mốc thông báo là nửa bộ hoặc cuối bộ. Thanh dùng transition chiều rộng trong môi trường cho phép chuyển động, xanh lá cho lượt đã chơi và vàng cho mô phỏng. Dòng **Đang dẫn/Sau/Đang ngang nhau** so số từ đã xử lý với đối thủ đầu tiên, không dựa vào HP boss. [Thanh đua](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/GhostRunnerTrack.tsx#L24) · [Cách tính mốc](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/race-progress.ts#L8)

Sau khi có kết quả đã lưu, phiên đua còn dựng **một `VocabularyScene` riêng** với `eventKey="result"`, tất cả câu tính là đã xử lý và ấn lấy từ kết quả: đúng `broken`, sai Trắc nghiệm `missed`, sai Nghe chép `restored`. Bên dưới là bảng so đúng ngay và thời gian với đối thủ; đối thủ mô phỏng chỉ so mốc thời gian. Cảnh kết quả dùng pha mặc định `idle`, nên đây là hình tổng kết tĩnh, không phải cảnh kết liễu có animation riêng. [Cảnh kết quả](../ENGLISHTRACKER_NEXTJS/src/components/exercises/VocabularyExercise.tsx#L612) · [So kết quả](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/GhostRunnerTrack.tsx#L69)

## 8. Kích thước, responsive và tiếp cận

- Khung cảnh có viền xanh rêu, bo góc `0,75rem`, `overflow: hidden`. Bố cục dọc ở màn hẹp: arena trên, controls dưới, track sau cùng. Từ `900px` trở lên, arena và controls chia hai cột tỉ lệ 2:3, tối thiểu 14rem/18rem; arena cao tối thiểu 10rem. [Khung và layout](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.module.css#L1) · [Hai cột](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.module.css#L204)
- CSS khai báo chiều cao `.arena` hai lần; quy tắc sau cho màn hẹp là `clamp(6.65rem, 22vw, 10rem)`. Ở màn `<=640px`, Hộ vệ ở `left:16%`, quái ở `right:16%`. Khi bàn phím ảo được phát hiện qua `visualViewport` và ô nhập đang focus, arena còn `4,5rem`, hai nhân vật scale `0,6`, ẩn phần thông tin phụ `.vocab-context`, chỉ giữ làn đầu trên track và giảm padding. [Quy tắc arena](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.module.css#L7) · [Quy tắc mobile](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.module.css#L111) · [Phát hiện bàn phím](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/DictationBlock.tsx#L89)
- `prefers-reduced-motion: reduce` tắt animation của Hộ vệ, quái và tia chém, đồng thời tắt transition cổng. Pha vẫn thay đổi transform/tư thế tĩnh; nhãn tiến độ, ấn, văn bản đúng/sai và kết quả vẫn còn. [Giảm chuyển động](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.module.css#L120) · [Transition cổng](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.module.css#L219)
- Cảnh có `aria-label="Trận đấu từ vựng"`; canvas nền và nhóm diễn viên được ẩn khỏi trình đọc màn hình. Ấn có `aria-label` mô tả trạng thái. Track có progressbar và một số thông báo trạng thái; phản hồi nhập sai dùng `aria-live="polite"` và ô nhập có `aria-invalid`/`aria-describedby`. [Nhãn cảnh](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.tsx#L120) · [Phản hồi nhập](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/DictationBlock.tsx#L958)

## 9. Dữ kiện cần giữ khi nâng cấp UI và chuyển động

1. **Phân biệt hai loại tiến độ:** số câu đã xử lý (`completed`) điều khiển mốc sân trong; số ấn `broken/restored` điều khiển nứt khiên và mở cổng. Nếu thêm thanh HP, cần quyết định rõ HP theo đáp án đúng hay theo số câu đã xử lý; mã hiện tại không có giá trị HP để dùng lại.
2. **Giữ ý nghĩa bốn trạng thái ấn:** `broken` là đúng ngay; `restored` là đã sửa đúng; `missed` chỉ xuất hiện ở trắc nghiệm sai; `pending` là chưa hoàn thành. Thay hình ảnh được, nhưng không nên gộp các trạng thái này nếu UI kết quả còn cần phân biệt đúng ngay với sửa đúng.
3. **Nhịp đúng/sai hiện có điểm đồng bộ âm thanh:** Nghe chép phát lại từ sau khi đúng, chờ TTS kết thúc mới phát success/combo rồi chuyển câu. Nếu làm animation dài hơn, cần đối chiếu thời lượng này; sự kiện TTS có timeout dự phòng và thời lượng giọng đọc thay đổi theo máy.
4. **Sự kiện cảnh là trạng thái của câu, không phải một timeline tập trung:** `eventKey` dựng lại nhóm diễn viên, nhưng `phase` có thể ở nguyên trạng thái cho đến lúc người học chuyển câu hoặc gõ tiếp. Nâng cấp nhiều nhịp liên tiếp sẽ cần đặc tả rõ điểm bắt đầu/kết thúc từng nhịp và cách hủy khi người học bấm **Tiếp**.
5. **Hai chế độ có nhánh kết thúc khác nhau:** Nghe chép phải sửa đúng để mở mọi ấn; Trắc nghiệm có thể hết câu nhưng cổng bị chặn. Màn xem lại sau nộp và màn tổng kết phiên đua không dùng cùng một cây UI như màn đang đánh.
6. **Phối hợp với Ghost Race:** làn đua nằm dưới cảnh, tối đa ba đối thủ, đồng hồ cập nhật 250 ms và không phụ thuộc animation boss. Trên điện thoại có bàn phím, chỉ làn đầu còn hiển thị. Không nên để animation boss làm trễ việc ghi mốc hoàn thành từ/câu.
7. **Kiểm tra dữ liệu đầu vào:** cảnh và mốc tiến độ đếm từ đã khử trùng, trong khi phiên đua và một số điểm nộp dùng số thẻ. Bộ từ có mục trùng nhau cần được xét rõ trong thiết kế/kiểm thử để ấn, đích đua và trạng thái mở cổng không lệch nhau. [Khử trùng từ](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/DictationBlock.tsx#L273) · [Độ dài phiên](../ENGLISHTRACKER_NEXTJS/src/components/exercises/VocabularyExercise.tsx#L164)

### Những thứ chưa có trong bản hiện tại

Không thấy logic boss gây sát thương cho người chơi, thanh máu, nhiều quái/pha boss, camera shake, hạt bụi, va chạm vật lý, đòn kết liễu, chuyển cảnh theo màn chơi, sprite sheet của quái, hoặc âm thanh đòn đánh riêng trong `VocabularyScene`. File [kế hoạch UI Vocabulary](VOCABULARY_UI_PLAN.md) và [báo cáo Sảnh Nhiệm Vụ Vocabulary](BAO_CAO_SANH_NHIEM_VU_VOCABULARY.md) có một số ý tưởng mở rộng; các ý tưởng đó không được tính là tính năng đã triển khai trong báo cáo này.

## 10. Tệp nguồn cần mở khi thiết kế/triển khai

| Tệp | Vai trò |
| --- | --- |
| [`VocabularyExercise.tsx`](../ENGLISHTRACKER_NEXTJS/src/components/exercises/VocabularyExercise.tsx) | Chọn chế độ, phiên đua, nộp bài, cảnh kết quả và đồng hồ/mốc đua. |
| [`VocabularyScene.tsx`](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.tsx) | API cảnh, canvas nền/quái, quy tắc cổng và ấn. |
| [`VocabularyScene.module.css`](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.module.css) | Bố cục, hình khiên/cổng/ấn, keyframe và responsive. |
| [`DictationBlock.tsx`](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/DictationBlock.tsx) | Pha nghe/gõ/đúng/sai/sửa đúng, vòng ôn, âm thanh và thời gian phản hồi. |
| [`TestBlock.tsx`](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/TestBlock.tsx) | Trắc nghiệm, khóa đáp án, pha cảnh và ấn sai/đúng. |
| [`PixelCharacter.tsx`](../ENGLISHTRACKER_NEXTJS/src/components/pixel/PixelCharacter.tsx) và [`pixel-sprites.ts`](../ENGLISHTRACKER_NEXTJS/src/lib/pixel-sprites.ts) | Tạo hình Hộ vệ pixel art. |
| [`audio.ts`](../ENGLISHTRACKER_NEXTJS/src/lib/audio.ts) | Giọng đọc và âm báo success/error/combo. |
| [`GhostRunnerTrack.tsx`](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/GhostRunnerTrack.tsx) và [`race-progress.ts`](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/race-progress.ts) | Làn đối thủ, mốc tiến độ và kết quả đua. |

**Giới hạn khảo sát:** báo cáo dựa trên đọc mã tĩnh trong workspace; chưa chạy giao diện để đo cảm giác chuyển động, âm lượng thực tế hoặc hành vi của từng trình duyệt/thiết bị.
