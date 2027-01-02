# Thị trấn: bản thiết kế bản thử (Quán ăn và Văn phòng)

Bản 2, ngày 02/01/2027. Hình minh họa cảnh: [Thị trấn Mê English](https://claude.ai/artifact/EwwD1eTa4fzxsFVxpUAF3T).

**Đổi so với bản 1:** theo yêu cầu của thầy, tình huống là bài nghe chép và shadowing đang có, mở trong cảnh có hero. Bỏ: tự nói tự do với NPC rẽ nhánh, bậc thang gợi ý, sổ tiến độ nói riêng, xu riêng, công tắc bật từng học viên.

Mục ghi **(đề xuất)** là em tự quyết, thầy sửa được.

## 1. Mục đích

Học viên nghe và nói những câu dùng cụm đã học, trong một tình huống thật, với hero làm người đối thoại. Nghe để câu vào tai, nói để câu ra miệng, rồi bỏ dần câu mẫu để tự nhớ.

**Đạt khi:** học viên nói được câu của mình ngay sau khi NPC hỏi, đúng cụm, đúng nhấn, và sau đó nói được mà không nhìn câu mẫu.

**Không làm trong bản thử:** 4 khu còn lại (bản đồ ghi "Sắp mở"), đi lại tự do, hội thoại rẽ nhánh, AI đóng NPC, đổi 24 từ thành 24 cụm (dự án riêng sau).

**Coi là hỏng nếu:** bài nghe chép và shadowing cũ thay đổi cách chạy hoặc cách tính điểm; cảnh làm điện thoại chậm khiến tiếng hay micro bị giật.

## 2. Hai chế độ

Mỗi tình huống là một cuộc hội thoại 7 câu giữa NPC và "Bạn". Cùng một nội dung, hai chế độ.

### Nghe: hero nói, học viên gõ lại

```text
┌──────────────────────────────────────────┐
│   [cảnh quán ăn]                         │
│   hero của bạn       Đầu Bếp (đang nói)  │
│                      ( 🔊 … )            │
├──────────────────────────────────────────┤
│ Câu 2/7                  Tốc độ 1.0x     │
│ Gõ lại câu bạn nghe được                 │
│ [ It's made of chicken and ___        ]  │
│ [ Nghe lại ]              [ Kiểm tra ]   │
└──────────────────────────────────────────┘
```

- Hero nào có câu thì hero đó mấp máy miệng và cử động; hero kia lắng nghe.
- Học viên gõ lại **mọi câu**, cả của NPC lẫn câu của mình. Nhờ vậy khi sang chế độ nói, họ đã quen câu mình sẽ nói.
- Gõ đúng thì câu hiện thành bong bóng thoại của hero.
- Nghe lại, tốc độ, gợi ý, tính điểm theo lần gõ đầu, tự nộp, bản nháp, bảng xếp hạng: giữ nguyên như bài nghe chép.

### Nói: NPC nói xong thì đến lượt học viên

```text
┌──────────────────────────────────────────┐
│   [cảnh quán ăn]                         │
│   hero của bạn       Đầu Bếp: "It's made │
│   (đến lượt bạn)     of chicken and      │
│                      peanuts."           │
├──────────────────────────────────────────┤
│ Bạn bị dị ứng đậu phộng, xin đổi salad   │
│ I'm al·LER·gic to PEAnuts. | Can I have  │
│ the SALad inSTEAD?                       │
│ ▓▓▓▓▓▓░░░░ 🎤 đang nghe bạn   [ Dừng ]   │
└──────────────────────────────────────────┘
```

(Trên màn hình thật, từ cần nhấn được in đậm, không viết hoa.)

1. Bấm "Bắt đầu" một lần để cho phép micro và âm thanh.
2. NPC nói. Micro đóng trong lúc này.
3. NPC nói xong, micro **tự mở**, thanh thời gian chạy. Thời gian = độ dài câu mẫu × 1,3 cộng 2 giây, ít nhất 4, nhiều nhất 12 giây **(đề xuất)**. Nói xong sớm thì bấm Dừng.
4. Hiện kết quả ba phần (mục 3). Học viên nghe mẫu, nghe lại mình, nói lại, hoặc đi tiếp.
5. NPC nói câu kế tiếp.

- Chỉ câu của "Bạn" được thu và chấm. Câu của NPC chỉ nghe.
- Điểm cao nhất của mỗi câu được giữ, như shadowing hiện nay.
- Trình duyệt không cho tự mở micro thì nút Nói sáng lên để bấm. Cần thử trên iPhone thật.
- Nhân vật đứng yên khi micro mở để không làm chậm việc thu âm.

**Ẩn câu mẫu.** Lần đầu hiện câu mẫu. Câu nào đã đạt 80% thì lần sau mặc định chỉ hiện ý tiếng Việt, có nút "Hiện câu mẫu". Đây là bước giữ mục tiêu "tự nói được bằng cụm đã học"; không đổi cách tính điểm **(đề xuất)**. Kết quả ghi câu nào đã nói mà không nhìn mẫu.

## 3. Chấm nói

| Yếu tố | Hiện có? | Cách chấm |
|---|---|---|
| **Đúng câu mẫu** | Có | So từng từ máy nghe được với câu mẫu, đạt từ 80% |
| **Phát âm** | Chưa | Cần dịch vụ chấm phát âm: điểm từng từ, chỉ ra từ đọc sai |
| **Nhấn câu** | Chưa. Bài học đã có chỗ ghi từ cần nhấn, nhưng chỉ để xem | Cùng dịch vụ đó: điểm ngữ điệu cho cả câu, gồm nhấn, lên xuống giọng, tốc độ và nhịp; báo giọng đều đều, ngắt sai chỗ |

Nhận giọng của trình duyệt chỉ trả về chữ, lại hay tự sửa chữ cho đúng, nên không thể dùng để chấm phát âm.

### Chọn dịch vụ (thầy quyết)

| Cách | Được | Mất |
|---|---|---|
| **A. Azure Speech (đề xuất)** | Làm riêng cho việc này: chấm theo câu mẫu, từng từ, cả nhấn và ngữ điệu | Cần tài khoản và khóa Azure; giọng nói gửi tới Microsoft để chấm; có thể tốn phí |
| B. Gemini đang dùng | Không thêm tài khoản | Lời nhận xét chung, điểm không ổn định giữa các lần; 10 lượt/ngày, không đủ cho từng câu |
| C. Tự ước lượng trên máy | Miễn phí, giọng không rời máy | Chỉ đoán được to nhỏ, dài ngắn. Không chấm được phát âm, dễ báo sai |

- Azure ghi rằng phần ngữ điệu chỉ có cho giọng Mỹ (en-US). Vì vậy câu của "Bạn" dùng giọng mẫu Mỹ.
- Ngữ điệu là điểm **cả câu**. Azure không trả về "từ này nhấn sai". App hiện điểm ngữ điệu cạnh các từ cần nhấn đã ghi sẵn để học viên tự đối chiếu.
- Gói miễn phí có 5 giờ âm thanh mỗi tháng. Ước tính 10 học viên × 6 bài × 3 câu × 3 lần × 6 giây là khoảng 55 phút. Chưa xác nhận được gói này có gồm phần ngữ điệu hay không và giá nếu vượt; phải kiểm tra trong tài khoản Azure trước khi làm phần này.
- Máy chủ giới hạn số lần chấm mỗi học viên mỗi ngày và tổng mỗi tháng.

### Điểm

- Điểm bài, xếp hạng và mốc 80% vẫn tính theo **đúng câu mẫu**, để công bằng với shadowing cũ và khi dịch vụ chấm bị lỗi.
- Phát âm và nhấn câu là hai điểm riêng cạnh đó, kèm một lời khuyên ngắn **(đề xuất)**. Ví dụ: `Đúng câu 92 · Phát âm 78 · Nhấn câu 64. Đọc lại: peanuts`.
- Hết lượt, lỗi dịch vụ hoặc chưa có khóa: vẫn có điểm đúng câu, hai điểm kia ghi "Chưa chấm được". Không bao giờ hiện số đoán.
- Bài shadowing cũ cũng dùng được hai điểm này, nhưng chỉ bật cho bài Thị trấn trong bản thử.

**Quyền riêng tư.** Hiện bản thu không rời máy. Nếu dùng Azure, mỗi câu được gửi qua máy chủ của app tới Azure để chấm; app không lưu bản thu. Học viên được báo trước và đồng ý một lần; từ chối thì vẫn học, chỉ không có hai điểm mới.

## 4. Nội dung (thầy duyệt)

Cụm **đậm** có trong thẻ TOEIC của thầy, * là soạn thêm. Bản thử gồm 6 bài, 18 cụm. Từ cần nhấn, IPA và cụm hơi được soạn cùng bài, thầy xem trước khi giao.

### Quán ăn, NPC Đầu Bếp Chân Đen

**R1. Gọi món và hỏi món.** Cụm: **be made of** (V7-8), be allergic to *, what do you recommend *

| | Ai | Câu | Nghĩa |
|---|---|---|---|
| 1 | NPC | Hi! Are you ready to order? | Chào bạn! Bạn gọi món chưa? |
| 2 | Bạn | What is this soup made of? | Súp này làm từ gì vậy? |
| 3 | NPC | It's made of chicken and peanuts. | Làm từ gà và đậu phộng. |
| 4 | Bạn | I'm allergic to peanuts. Can I have the salad instead? | Tôi dị ứng đậu phộng. Cho tôi salad thay được không? |
| 5 | NPC | I'm so sorry. We're out of salad today. | Rất xin lỗi. Hôm nay hết salad rồi. |
| 6 | Bạn | What do you recommend without peanuts? | Bạn gợi ý món nào không có đậu phộng? |
| 7 | NPC | The grilled fish is great. Coming right up! | Cá nướng ngon lắm. Có ngay! |

**R2. Món bị mang nhầm.** Cụm: **by mistake** (V19-20), instead of *, in a hurry *

| | Ai | Câu | Nghĩa |
|---|---|---|---|
| 1 | NPC | Here is your noodle soup! | Mì nước của bạn đây! |
| 2 | Bạn | I think you brought this by mistake. I ordered chicken rice. | Hình như bạn mang nhầm. Tôi gọi cơm gà. |
| 3 | NPC | Oh no, I'm sorry! Would you like to keep the noodles? | Ôi, xin lỗi! Bạn có muốn giữ món mì không? |
| 4 | Bạn | No, thank you. I'd like chicken rice instead of noodles. | Không, cảm ơn. Tôi muốn cơm gà thay vì mì. |
| 5 | NPC | Of course. It will take twenty minutes. | Được ạ. Sẽ mất hai mươi phút. |
| 6 | Bạn | I'm in a hurry. Could you make it faster? | Tôi đang vội. Bạn làm nhanh hơn được không? |
| 7 | NPC | I'll ask the kitchen right now. | Tôi hỏi bếp ngay. |

**R3. Hủy đặt bàn.** Cụm: cancel my booking *, come up *, **cancellation fee** (V1-2)

| | Ai | Câu | Nghĩa |
|---|---|---|---|
| 1 | NPC | Good evening! How can I help you? | Chào buổi tối! Tôi giúp gì được? |
| 2 | Bạn | I'd like to cancel my booking for tonight. | Tôi muốn hủy bàn đã đặt tối nay. |
| 3 | NPC | May I ask why? | Cho tôi hỏi lý do được không? |
| 4 | Bạn | Something came up at work. | Chỗ làm có việc đột xuất. |
| 5 | NPC | I see. It's quite late to cancel, you know. | Tôi hiểu. Nhưng hủy giờ này hơi trễ. |
| 6 | Bạn | Do I have to pay a cancellation fee? | Tôi có phải trả phí hủy không? |
| 7 | NPC | Not this time. See you soon! | Lần này thì không. Hẹn gặp lại! |

### Văn phòng, NPC Kỹ Sư Lãnh Địa

**O1. Gặp bug siu khó.** Cụm: **figure out** (V5-6), **recurring problem** (V7-8), **determine the cause** (V1-2)

| | Ai | Câu | Nghĩa |
|---|---|---|---|
| 1 | NPC | You look stressed. What's going on? | Trông bạn căng thẳng. Có chuyện gì vậy? |
| 2 | Bạn | I can't figure out this bug. | Tôi chưa tìm ra bug này là gì. |
| 3 | NPC | Did it happen before? | Trước đây có bị chưa? |
| 4 | Bạn | Yes, it's a recurring problem. | Có, lỗi này cứ lặp đi lặp lại. |
| 5 | NPC | Should we just restart the server? | Hay cứ khởi động lại máy chủ? |
| 6 | Bạn | Let's determine the cause first. | Xác định nguyên nhân trước đã. |
| 7 | NPC | Good idea. Let's check the log. | Ý hay. Xem nhật ký lỗi đi. |

**O2. Nhờ đồng nghiệp giúp.** Cụm: take a look *, be stuck *, **follow up** (V11-12)

| | Ai | Câu | Nghĩa |
|---|---|---|---|
| 1 | NPC | Hey! What's up? | Ê! Có gì không? |
| 2 | Bạn | Could you take a look at my code? | Bạn xem giúp đoạn code của tôi được không? |
| 3 | NPC | Sure. What's the problem? | Được. Bị gì vậy? |
| 4 | Bạn | I've been stuck here for two hours. | Tôi kẹt ở đây hai tiếng rồi. |
| 5 | NPC | Oh, sorry. I have a meeting in five minutes. | Ôi, xin lỗi. Năm phút nữa tôi họp. |
| 6 | Bạn | No problem. I'll follow up with you after the meeting. | Không sao. Họp xong tôi hỏi lại bạn nhé. |
| 7 | NPC | Sounds good. Send me the error log first. | Được đó. Gửi tôi nhật ký lỗi trước nhé. |

**O3. Báo tiến độ buổi sáng.** Cụm: **on track** (V13-14), **set up a meeting** (V13-14), catch up *

| | Ai | Câu | Nghĩa |
|---|---|---|---|
| 1 | NPC | Good morning! How is your task going? | Chào buổi sáng! Việc của bạn tới đâu rồi? |
| 2 | Bạn | Good morning! I'm on track. | Chào buổi sáng! Tôi vẫn đúng tiến độ. |
| 3 | NPC | Great. What will you do today? | Tốt. Hôm nay bạn làm gì? |
| 4 | Bạn | I'll set up a meeting with the client. | Tôi sẽ sắp xếp một buổi họp với khách. |
| 5 | NPC | Wait. One test failed last night. | Khoan. Tối qua có một bài kiểm thử bị lỗi. |
| 6 | Bạn | I'm a bit behind, but I'll catch up. | Tôi hơi trễ một chút, nhưng sẽ theo kịp. |
| 7 | NPC | Thanks for telling me. | Cảm ơn đã báo tôi. |

Các biến cố B của bản 1 (hết cơm gà, dời lịch, sếp hỏi…) để dành làm 6 bài tiếp theo.

## 5. Khớp với hệ thống hiện tại

**Bài Thị trấn là bài nghe chép bình thường, thêm một thông tin "cảnh".** Thầy giao, sửa, ẩn, xem điểm bằng đúng các màn hình đang có.

| Việc | Cách làm |
|---|---|
| Soạn bài | Dán JSON vào form bài nghe như hiện nay, thêm `"scene": { "area": "restaurant", "npc": "dumpling_chef", "you": "Bạn" }`. Form có ô chọn khu để không phải gõ tay |
| Giọng | Nút "Tạo giọng đọc" đang có, mỗi người nói một giọng |
| Bài nói | Ô "Tạo bài Shadowing" đang có sẽ sinh bài nói và mang theo cảnh |
| Lưu cảnh | Nằm trong phần thông tin bài (`LessonInfo` trong `passage`). **Không thêm bảng, không migration.** Sửa bài không được làm mất cảnh |
| Giao nội dung bản thử | 6 tệp JSON trong kho mã để thầy dán, tạo giọng, rồi tự giao. Không tự đưa vào dữ liệu thật |
| Vào bài | Bảng nhiệm vụ như mọi bài; hoặc trạm mới "Thị trấn" ở sảnh → bản đồ → khu → chọn bài → Nghe hoặc Nói. Khu có bài chưa làm hiện số vàng |
| Nộp bài, xếp hạng | Dùng y nguyên. Bài nói chỉ gửi kết quả các câu của "Bạn", nên điểm trung bình đúng |
| Xu, MP | Không có, giống bài nghe và nói hiện nay |
| Hero học viên | Hero và dạng đang đại diện (`usePlayerHero`), cất vũ khí |
| Hero NPC | `dumpling_chef`, `estate_engineer`, dạng 1, cất vũ khí |
| Vẽ hero | `drawHero3DToCanvas` sẵn có; tối đa 30 hình/giây, dừng khi tab ẩn hoặc micro mở; "giảm chuyển động" thì đứng yên |
| Mất mạng | Như bài nghe, nói hiện nay |
| Ngôn ngữ | Trạm chỉ hiện trên máy chủ tiếng Anh |

Bài không có `scene` chạy đúng như cũ. Cảnh bị lỗi tải thì bài vẫn làm được, chỉ thiếu hình.

**Cảnh.** Mỗi khu có ảnh WebP lớp sau và lớp trước (quầy, bàn), hai hero vẽ ở giữa; dưới 250 KB mỗi khu. Trên điện thoại cảnh cao tối đa một phần ba màn hình để ô gõ và bàn phím không bị che. Năm cử chỉ: lắng nghe, nói, gật đầu, gãi đầu (khi chưa đúng), vẫy chào. Màu, chữ, nút theo cổng học viên; chạy từ bề ngang 360px, nút cao ít nhất 44px, dùng được bằng bàn phím.

## 6. Cách làm đã cân nhắc

| Cách | Được | Mất |
|---|---|---|
| **A. Thêm "cảnh" vào bài nghe chép và shadowing (chọn)** | Thầy không phải học công cụ mới; thầy tự thêm tình huống; ít mã mới | Hội thoại đi một đường, không rẽ nhánh |
| B. Trang Thị trấn riêng có hai chế độ giống vậy | Tự do về giao diện | Chép lại chấm điểm, nộp bài, xếp hạng; hai nơi dễ lệch nhau |
| C. Hội thoại tự do (bản 1) | Gần đời thật nhất | Không có câu mẫu nên khó chấm phát âm và nhấn câu; thầy đã chọn hướng khác |

## 7. Thứ tự làm

1. **Cảnh và chế độ Nghe:** trường `scene`, hai khu, hero nói và lắng nghe.
2. **Chế độ Nói:** lượt thoại, tự mở micro, chấm đúng câu mẫu, ẩn câu mẫu.
3. **Trạm và bản đồ Thị trấn.**
4. **Chấm phát âm và nhấn câu**, sau khi có khóa và thầy đồng ý việc gửi giọng. Phần 1–3 không phải chờ phần này.

## 8. Chạy thử và kiểm thử

Giao 6 bài cho lớp trong một tuần. Làm tiếp 4 khu nếu **(đề xuất)**: mỗi bài dưới 6 phút mỗi chế độ; ít nhất 60% câu đạt 80% ở lần nói tốt nhất; học viên nói lại được ít nhất một nửa số câu khi ẩn mẫu. Với phần 4, thầy chấm tay 20 câu rồi so với máy trước khi cho lớp xem điểm.

- **Không ảnh hưởng cũ:** chạy trọn bộ kiểm thử; bài nghe chép, shadowing không có cảnh giữ nguyên hành vi.
- **Dữ liệu cảnh:** nhập, lưu, sửa, tạo bài shadowing vẫn giữ cảnh; khu hoặc hero không tồn tại thì báo thầy.
- **Lượt nói:** micro không mở khi NPC đang nói; chỉ chấm câu của "Bạn"; từ chối micro; trình duyệt không tự mở; im lặng.
- **Chấm phát âm:** lỗi, hết lượt, chưa có khóa, học viên từ chối gửi giọng.
- **Màn hình thật:** 360, 390, 1440px; đo trên một iPhone và một Android thật.

## 9. Người làm tự quyết

Vị trí trạm mới ở sảnh, tên tệp, chia thành phần, chi tiết cử chỉ, cách chuyển bản thu sang định dạng dịch vụ chấm cần.
