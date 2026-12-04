# Brainstorm hiệu ứng tăng kịch tính cho Vocabulary Battle

Mục tiêu là khiến học viên cảm thấy mỗi câu trả lời đang tạo ra một diễn biến trong trận đấu: chuẩn bị đòn, va chạm, bị đẩy vào nguy hiểm, phản công và chiến thắng. Ưu tiên nâng chất lượng các khoảnh khắc đã có, giữ nhịp nghe và gõ từ vựng thông suốt.

Đã triển khai đủ 11 ý trong worktree `codex/battle-effects-brainstorm`. Các thông số dàn dựng ban đầu bên dưới là tham khảo; bản triển khai dùng lại timeline combo và thời gian chuyển câu hiện tại.

## Điều chỉnh đã triển khai theo yêu cầu mới

- Đưa phản hồi submit ra hàng riêng dưới arena: đúng và sửa đúng hiện PERFECT đỏ, sai hiện MISS trắng với độ đậm 65%; tự gỡ sau 460 ms. Boss tự ra đòn và replay không tạo nhãn submit.
- Bỏ lời boss, lời cổ vũ, tên chiêu, số damage, bộ đếm hit và banner chữ trang trí khỏi arena. Các trạng thái chiến đấu dùng VFX; thông tin chuyển phase, biến hình, parry và vượt ghost nằm ở hàng bên ngoài.
- Va chạm dùng ánh sáng tại điểm trúng, phản đòn có vỡ phép và luồng năng lượng bật ngược; đòn cuối tung mảnh giáp hoặc linh hồn theo boss rồi làm boss tan.
- Còn một tim đổi viền và mood nhạc; hồi sinh có cột sáng, chuỗi đúng có aura tăng dần và âm hit tăng sắc độ có giới hạn. Sửa đúng có dấu phá điểm yếu; biến hình giữ thứ tự ultimate rồi silhouette mới; phase hai có hành động và vòng năng lượng riêng.
- Vượt ghost chỉ kích hoạt khi thực sự đổi từ hòa hoặc bị dẫn sang dẫn trước, có cooldown 3 giây. Replay kết quả dùng mô tả theo sự kiện thật của combo đã lưu.
- Đo vị trí sprite một lần cho mỗi exchange, dùng lại canvas và vòng render cũ; giới hạn 96 hạt khi arena dưới 640 px, 180 hạt khi lớn hơn; DPR tối đa tương ứng 1.5 và 2. Reduced motion dùng dấu va chạm tĩnh thay cho lớp VFX động.
- Không thêm thư viện hay thời gian khóa nhập liệu. Điểm học, attempts, SRS và logic tiến độ ghost giữ nguyên.

## Kiểm tra bản triển khai

- Toàn bộ 71 test frontend qua, gồm phản hồi submit, thay nhãn khi submit liên tiếp, hủy timer, cooldown vượt ghost, âm thanh khi mute hoặc TTS đang đọc và vòng vẽ VFX của tám boss.
- Production build Next.js hoàn tất, gồm compile, kiểm tra kiểu, tạo trang và đóng gói standalone.
- Preview trình duyệt đã xác nhận màu PERFECT và MISS, vị trí ngoài arena, tự biến mất, nhập liệu khi đang đánh, viewport điện thoại, ultimate rồi mới biến hình và tín hiệu vượt ghost; không ghi nhận lỗi runtime trong các lượt thử này.
- Chưa đo FPS trên điện thoại thật hoặc chạy một phiên học có backend. Preview tạm đã được gỡ; chưa merge hoặc deploy.

## Nền tảng hiện có

Đối chiếu mã tại commit `12794ef`:

- `VocabularyScene.tsx` đã có rung và zoom arena, dừng hình ngắn ở đòn nặng, số sát thương, boss nứt giáp, thông báo phase hai, né hoàn hảo, đấu ghost và replay chậm.
- `combat-engine.ts` đã có timeline combo, đánh hất tung, đòn kết thúc, ultimate theo chiến binh và biến hình ở các mốc chuỗi 5, 10, 15, 20.
- `DictationBlock.tsx`, `battle-flavor.ts` và `battle-extras.ts` đã có phản đòn, điểm yếu, hồi sinh, nhịp gõ, boss ghi nhớ người chơi và thẻ boss.
- `audio.ts` đã có nhạc đổi mood, âm thanh từng hit, biến hình, cảnh báo boss và né đòn.

Các ý tưởng dưới đây phân biệt phần nâng cấp nền tảng có sẵn với phần bổ sung mới để tránh làm lại cùng một hiệu ứng.

## Các ý tưởng ưu tiên

| Ưu tiên | Khoảnh khắc | Hiệu ứng đề xuất | Cảm giác muốn tạo | Phạm vi |
|---|---|---|---|---|
| P0 | Trả lời đúng và tung đòn nặng | Đồng bộ tia va chạm tại điểm trúng, giáp văng theo hướng đòn, âm thanh nặng và nhịp khựng hiện có. Đòn thường gọn; chỉ đòn cuối mới đạt cường độ lớn. | Mỗi cú đánh có trọng lượng. | Nâng cấp hit feedback đã có. |
| P0 | Boss nạp chiêu rồi bị phản đòn | Năng lượng co về vũ khí; khi phản thành công, vũ khí lóe một điểm, vòng phép vỡ và dòng năng lượng bật ngược về boss. Hiện một nhãn PHẢN ĐÒN. | Vừa thoát hiểm vừa giành lại thế trận. | Nâng cấp parry đã có. |
| P0 | Đòn phá lớp giáp cuối | Boss chựng lại một nhịp, vết nứt lan theo hướng đánh, giáp vỡ thành mảnh, bóng boss tan rồi mở màn chiến thắng hoặc chuyển boss. | Đòn cuối đáng chờ đợi. | Nâng cấp finisher đã có. |
| P1 | Chỉ còn một tim | Viền arena tối nhẹ và nhịp sáng chậm quanh tim cuối; nhạc căng hơn khi không có tiếng đọc từ. Cường độ hạ ngay khi thoát nguy hiểm. | Tình thế nguy cấp nhưng vẫn đọc và gõ rõ. | Bổ sung cách thể hiện nguy hiểm. |
| P1 | Gõ đúng để hồi sinh sau khi gục | Luồng sáng dựng nhân vật đứng dậy, bụi bật khỏi mặt đất, âm thanh chuyển từ trầm sang sáng, nhãn TRỞ LẠI. Không tự cộng thêm damage hay điểm. | Một lần trở lại đáng nhớ. | Nâng cấp tín hiệu revive đã có. |
| P1 | Lên mốc biến hình | Ultimate tiễn chiến binh cũ xong mới lóe silhouette nhân vật mới và hiện tên ngắn; màu arena đổi theo chiến binh. | Thành quả chuỗi đúng có giá trị. | Nâng cấp reveal và trình tự đã có. |
| P1 | Boss bước vào phase hai | Giữ nhịp báo phase hiện tại, thêm hành động riêng: đập vũ khí, bật giáp hoặc hút năng lượng. Để mắt và điểm yếu boss còn đọc được qua aura. | Đối thủ đang nghiêm túc hơn. | Nâng cấp phase hai đã có. |
| P1 | Sửa đúng một từ từng sai | Điểm yếu trên giáp lóe đúng màu kỹ năng rồi vỡ; nhãn ngắn ĐÃ CHINH PHỤC. Chỉ kích hoạt theo kết quả sửa đúng đã được xác nhận. | Học được từ khó cũng là một chiến công. | Thêm cách thể hiện việc sửa lỗi. |
| P2 | Vượt đối thủ ghost | Một vệt sáng chạy qua vạch tiến độ cùng tên người vừa vượt; âm báo ngắn, có khoảng nghỉ để tránh lặp khi hai bên đổi vị trí liên tục. | Cuộc đua có khoảnh khắc bứt lên. | Bổ sung tín hiệu vượt người thật trong dữ liệu ghost. |
| P2 | Đánh đủ chuỗi dài | Aura từ mỏng thành rõ; tiếng combo tăng sắc độ có giới hạn, đòn thường vẫn nhẹ hơn biến hình và kết liễu. | Nhân vật đang vào guồng. | Nâng cấp streak và music mood đã có. |
| P2 | Kết thúc trận | Replay khoảnh khắc tốt nhất hiện có kèm một câu nêu thành tích thật, như phản đòn hoặc chinh phục từ khó; hiện kết quả ngay để học viên tiếp tục. | Có câu chuyện ngắn để nhớ về trận vừa chơi. | Nâng cấp replay và kết quả đã có. |

## Mỗi boss có một ngôn ngữ hiệu ứng

Ưu tiên thử ba mẫu trước, rồi áp dụng cùng nguyên tắc cho các boss còn lại. Mỗi mẫu dùng lại màu và kỹ năng của boss hiện có.

| Boss | Báo đòn | Khi trúng đòn | Khi bị kết liễu |
|---|---|---|---|
| Spectral Lich | Linh hồn cyan xoáy vào đầu trượng; vòng phép khép dần. | Vòng phép sứt, ánh sáng rò qua vết nứt. | Trượng vỡ, các đốm linh hồn thoát lên rồi tắt. |
| Magma Demon | Lửa co vào bờm, khe dung nham sáng dần. | Tia than văng và nham thạch rơi xuống nền. | Lửa rút vào lõi, lõi nứt và thân hóa tro. |
| Crimson Juggernaut | Rune chạy từ khiên lên găng, tiếng kim loại nạp lực. | Khiên móp, mảnh giáp và tia lửa bật theo hướng đánh. | Rune tắt lần lượt, khiên rơi rồi thân giáp khuỵu xuống. |

## Nhịp dàn dựng đề xuất

Một lần phản đòn nên có bốn nhịp rõ: boss gom năng lượng theo cửa sổ parry hiện tại → học viên trả lời đúng → điểm va chạm sáng và vỡ chiêu trong khoảng 120–180 ms → combo phản công hiện có tiếp nối với năng lượng đổi hướng. Phần vỡ chiêu nằm trong timeline của đòn, không kéo dài thời gian chờ câu tiếp theo.

Một lần kết liễu nên dành khoảng 80–120 ms cho cảm giác khựng ở đòn quyết định, sau đó khoảng 300–450 ms cho giáp vỡ và bóng boss tan. Tận dụng khoảng dừng và nhịp chuyển boss hiện có; nếu phải thêm thời gian thì cần kiểm tra lại Ghost Race trước khi chốt.

Đòn thường là nhịp nền, parry và biến hình là điểm nhấn, kết liễu là cao trào. Khi nhiều sự kiện trùng nhau, ưu tiên kết liễu → biến hình → phản đòn → đòn nặng → đòn thường. Chỉ hiện một banner chính tại một thời điểm; giữ lại các trạng thái cần thiết trên HUD.

## Gói triển khai đầu tiên

Chọn ba mục P0: lực va chạm, phá chiêu phản đòn và kết liễu boss. Ba mục này phủ cả nhịp đánh thường, thoát hiểm và chiến thắng, đồng thời dùng lại hệ combo và VFX hiện tại.

Giữ nguyên công thức điểm, attempts, lịch sử học, SRS, số tim, cửa sổ parry và tốc độ ghost. Không thêm thư viện, tài nguyên hình ảnh mới hay cơ chế may rủi trong gói đầu.

| Vị trí liên quan | Vai trò khi triển khai |
|---|---|
| `ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.tsx` | Chọn cao trào, đồng bộ camera và âm thanh theo va chạm, tránh phát banner chồng nhau. |
| `ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/BattleVfxCanvas.tsx` | Vẽ điểm va chạm, vỡ vòng phép, luồng phản chiêu và mảnh giáp. |
| `ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.module.css` | Nhãn trạng thái, màu nền arena và phương án giảm chuyển động. |
| `ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/combat-engine.ts` | Tái sử dụng timeline và thời điểm hit; chỉ sửa nếu thiếu dữ liệu diễn hoạt cần thiết. |
| `ENGLISHTRACKER_NEXTJS/src/lib/audio.ts` | Tái sử dụng âm hit và cảnh báo; bổ sung tiếng vỡ chiêu nếu âm hiện có chưa đủ phân biệt. |
| `ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/DictationBlock.tsx` | Caller cung cấp kết quả và sự kiện; tái sử dụng tags, không đổi logic chấm bài. |
| `ENGLISHTRACKER_NEXTJS/src/tests/combat-engine.test.mjs`, `battle-audio.test.mjs`, `battle-flavor.test.mjs`, `battle-extras.test.mjs` | Chạy các kiểm tra liên quan; thêm kiểm tra nhỏ nếu phát sinh logic ưu tiên sự kiện hoặc đồng bộ thời gian. |

## Điều kiện để hiệu ứng phục vụ việc học

- Giữ ô nhập, bàn phím mobile, chữ gợi ý và tiến độ luôn rõ, nhận nhập liệu theo luồng hiện tại. Hiệu ứng nằm trong arena và không bắt pointer hay focus.
- Tiếng đọc từ vựng luôn rõ hơn nhạc và tiếng đánh. Tránh nhịp tim hoặc âm báo lặp che phụ âm cuối.
- Với reduced motion, bỏ rung, zoom, nháy và chuyển động mạnh của hiệu ứng mới; thay bằng viền màu tĩnh, nhãn ngắn và âm thanh nếu người dùng bật tiếng.
- Dùng lại canvas và vòng render hiện có, giới hạn mảnh vỡ; giảm mật độ hạt trên mobile. Chốt mật độ bằng quan sát trên thiết bị thật.
- Mỗi sự kiện chỉ chạy một lần; hủy timer và hiệu ứng cũ khi đổi từ, đổi boss, đổi round hoặc thoát màn hình. Không để VFX cũ xuất hiện trên boss mới.
- Chỉ gọi là phản đòn, vượt đối thủ hoặc chinh phục từ khó khi dữ liệu xác nhận. Số damage trang trí phải phân biệt được với điểm học tập.

## Cách đánh giá bản thử

So sánh trước và sau bằng các tình huống: đòn thường, parry thành công, parry hết giờ, vừa biến hình vừa phá giáp cuối, hồi sinh, đổi boss, round luyện lại và đấu ghost. Kiểm tra riêng điện thoại đang mở bàn phím, tắt tiếng và reduced motion.

Bản thử đạt khi học viên nhận ra ngay đòn thường, phản đòn và kết liễu; vẫn nghe rõ từ và gõ liên tục; kết quả học và tiến độ ghost không đổi. Theo dõi lỗi nhập bị bỏ sót, hiệu ứng lặp, âm thanh chồng và độ mượt trên điện thoại trước khi tăng thêm hạt hoặc độ dài diễn hoạt.

## Các ý tưởng để sau

Chưa đưa vào gói đầu: QTE bấm phím phụ, camera xoay, rung thiết bị, cutscene dài, thêm trạng thái chiến đấu, combo làm tăng điểm học, loot ngẫu nhiên và nâng cấp backend. Chúng làm phạm vi lớn hơn nhu cầu tăng chất lượng cảm giác chiến đấu hiện tại.
