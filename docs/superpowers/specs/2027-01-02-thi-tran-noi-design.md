# Thị trấn nói: bản thiết kế bản thử (Quán ăn và Văn phòng)

Ngày 02/01/2027. Hình minh họa: [Thị trấn Mê English](https://claude.ai/artifact/EwwD1eTa4fzxsFVxpUAF3T).

Mục ghi **(đề xuất)** là hội đồng tự quyết, thầy sửa được. Những mục còn lại thầy đã chốt khi trao đổi.

## 1. Mục đích

Học viên thuộc từ nhưng lúc nói không bật ra được. Thị trấn đặt họ vào một tình huống, một hero hỏi, và họ phải tự nói ý mình bằng cụm đã học.

**Đạt khi:** học viên tự nói được bằng cụm đã học để diễn tả ý muốn của mình, không nhìn chữ tiếng Anh, và làm lại được vào ngày khác.

**Mục tiêu bản thử**
- Hai khu Quán ăn và Văn phòng, 6 tình huống, 24 cụm, chạy tốt trên điện thoại.
- Dùng lại hero 3D, micro, xu, MP, mục tiêu ngày, sảnh và quyền đăng nhập đang có.
- Cho thầy thấy từng học viên nói được cụm nào và kẹt ở đâu.

**Không làm trong bản thử**
- 4 khu còn lại: bản đồ có vẽ nhưng ghi "Sắp mở".
- Đi lại tự do, hai học viên đóng vai với nhau, AI đóng NPC, AI góp ý cuối lượt.
- Màn hình cho thầy tự soạn tình huống. Lời thoại nằm trong một tệp nội dung.
- Đổi bài 24 từ thành 24 cụm. Đó là dự án thứ hai, có bản thiết kế riêng sau bản này.

**Coi là hỏng nếu**
- Lịch ôn từ, điểm bài hay xếp hạng hiện tại bị thay đổi.
- Học viên phải chờ lâu giữa hai câu, hoặc bị kẹt vì máy nghe sai.
- Học viên vào chỉ để ngắm hero hoặc cày xu.

## 2. Học viên thấy gì

```text
SẢNH                THỊ TRẤN               KHU QUÁN ĂN               KẾT QUẢ
trạm "Thị trấn  →   6 khu, số vàng là  →   phòng + 2 hero       →    cụm đã nói, xu,
nói" (trạm thứ 6)   cụm cần nói hôm nay    3 lượt thoại, ~3 phút     1 câu nên nói lại
```

1. **Sảnh.** Thêm trạm thứ 6 "Thị trấn nói", cùng kiểu vẽ với 5 trạm cũ. Nhân vật đi tới rồi mở trang, giống Thư viện bài học. Học viên chưa mở đủ 4 rương khởi đầu vẫn bị chuyển tới Túi Mê như các trạm bài tập.
2. **Thị trấn.** Nền tối của app, bản đồ khối 3D, hero của học viên đứng giữa ngã tư.
3. **Chọn tình huống.** Mỗi khu có 3 tình huống. Tình huống có cụm đến hạn nằm trên cùng. Cái nào cũng chơi được bất cứ lúc nào.
4. **Nói chuyện.** Ba lượt, lượt thứ ba là biến cố.
5. **Kết quả.** Các cụm đã dùng, câu tự nói bên cạnh câu mẫu, nghe lại giọng mình, và một nút nói lại câu yếu nhất.

### Một lượt thoại

```text
┌──────────────────────────────────────────┐
│   [phòng quán ăn]                        │
│   hero học viên        Đầu Bếp Chân Đen  │
├──────────────────────────────────────────┤
│ Hi! Are you ready to order?              │
│ Bạn muốn nói: hỏi súp này làm từ gì      │
│ [ 🎤 Nói ]   [ Gợi ý ]   [ Nghe lại ]    │
└──────────────────────────────────────────┘
```

- NPC nói xong thì nút Nói mới sáng. Bấm để mở micro, bấm lần nữa để dừng; tự dừng sau 12 giây **(đề xuất)**. Micro hiện có không tự dừng khi im lặng, nên bản thử giữ nguyên cách đó.
- Khi micro mở: tiếng nền tắt, cảnh đứng yên, NPC nhìn học viên.
- Gợi ý mở từng nấc: **ý tiếng Việt** (luôn hiện) → **cụm** → **đầu câu** → **nghe câu mẫu**. Sau khi nghe mẫu, chữ ẩn đi rồi mới được nói.

### NPC phản ứng

| Máy nghe được | NPC và app | Sổ tiến độ |
|---|---|---|
| Có cụm (mọi dạng chia trong mục 3) | NPC đáp, sang lượt sau | Tính, xem mục 5 |
| Đúng ý, không có cụm | NPC vẫn đáp và sang lượt sau. Màn kết quả mời thử lại với cụm | Không tính |
| Không rõ, lần 1 | "Sorry, could you say that again?" | Không đổi |
| Không rõ, lần 2 | Mở nấc gợi ý kế tiếp và hiện nút "Đi tiếp" | Không đổi |
| Im lặng 8 giây sau khi NPC hỏi xong | "Take your time." (một lần mỗi lượt), nút Gợi ý sáng lên | Không đổi |
| Bấm "Đi tiếp" | Nghe câu mẫu, sang lượt sau | Cần ôn lại |

Máy chỉ so cụm và từ khóa, không hiểu mọi cách nói, nên luôn có đường đi tiếp. Không có tiếng báo sai, không hiện điểm giữa cuộc nói chuyện.

**Trình duyệt không đổi được lời nói thành chữ:** vẫn vào được, tự nghe lại và tự chọn "Tôi đã dùng cụm này" hoặc "Chưa". Lượt đó được lưu là tự đánh giá, không tính tiến độ và không có xu.

## 3. Nội dung 6 tình huống (thầy duyệt)

Cụm **đậm** có trong thẻ TOEIC của thầy (ghi bài). Cụm có dấu * là soạn thêm. Biến cố A và B luân phiên: lần sau gặp cái chưa gặp.

### Quán ăn, NPC Đầu Bếp Chân Đen

**R1. Gọi món và hỏi món**

| Lượt | NPC nói | Ý muốn nói | Cụm | Câu mẫu |
|---|---|---|---|---|
| 1 | Hi! Are you ready to order? | Hỏi món súp này làm từ gì | **be made of** (V7-8) | What is this soup made of? |
| 2 | It's made of chicken and peanuts. | Dị ứng đậu phộng, xin đổi sang salad | be allergic to * | I'm allergic to peanuts. Can I have the salad instead? |
| 3A | I'm so sorry. We're out of salad today. | Nhờ gợi ý món không có đậu phộng | what do you recommend * | What do you recommend without peanuts? |
| 3B | Sure. But we only have tables outside right now. | Không sao, ngồi ngoài cũng được | don't mind * | That's fine. I don't mind sitting outside. |

Kết A: "The grilled fish is great. Coming right up!" Kết B: "Great. Follow me, please."

**R2. Món bị mang nhầm**

| Lượt | NPC nói | Ý muốn nói | Cụm | Câu mẫu |
|---|---|---|---|---|
| 1 | Here is your noodle soup! | Báo họ mang nhầm, bạn gọi cơm gà | **by mistake** (V19-20) | I think you brought this by mistake. I ordered chicken rice. |
| 2 | Oh no, I'm sorry! Would you like to keep the noodles? | Không, muốn cơm gà thay vì mì | instead of * | No, thank you. I'd like chicken rice instead of noodles. |
| 3A | Of course. It will take twenty minutes. | Bạn đang vội, nhờ làm nhanh hơn | in a hurry * | I'm in a hurry. Could you make it faster? |
| 3B | I'm afraid the chicken rice is all gone. | Xin hoàn lại đủ tiền | **full refund** (V23-24) | Then can I get a full refund? |

Kết A: "I'll ask the kitchen right now." Kết B: "Of course. I'm very sorry about that."

**R3. Đổi hoặc hủy đặt bàn**

| Lượt | NPC nói | Ý muốn nói | Cụm | Câu mẫu |
|---|---|---|---|---|
| 1 | Good evening! How can I help you? | Hủy bàn đã đặt tối nay | cancel my booking * | I'd like to cancel my booking for tonight. |
| 2 | May I ask why? | Ở chỗ làm có việc đột xuất | come up * | Something came up at work. |
| 3A | I see. It's quite late to cancel, you know. | Hỏi có phải trả phí hủy không | **cancellation fee** (V1-2) | Do I have to pay a cancellation fee? |
| 3B | I see. Would you like another day? | Nhờ dời sang thứ Sáu | move it to * | Yes. Can we move it to Friday? |

Kết A: "Not this time. See you soon!" Kết B: "Friday at seven. See you then!"

### Văn phòng, NPC Kỹ Sư Lãnh Địa

**O1. Gặp bug siu khó**

| Lượt | NPC nói | Ý muốn nói | Cụm | Câu mẫu |
|---|---|---|---|---|
| 1 | You look stressed. What's going on? | Chưa tìm ra bug này là gì | **figure out** (V5-6) | I can't figure out this bug. |
| 2 | Did it happen before? | Có, lỗi này cứ lặp đi lặp lại | **recurring problem** (V7-8) | Yes, it's a recurring problem. |
| 3A | Should we just restart the server? | Cần xác định nguyên nhân trước | **determine the cause** (V1-2) | Let's determine the cause first. |
| 3B | The boss is asking about it. | Đang cố giải quyết, cần thêm một tiếng | **resolve** (V1-2) | I'm trying to resolve it. I need one more hour. |

Kết A: "Good idea. Let's check the log." Kết B: "OK. I'll tell the boss."

**O2. Nhờ đồng nghiệp giúp**

| Lượt | NPC nói | Ý muốn nói | Cụm | Câu mẫu |
|---|---|---|---|---|
| 1 | Hey! What's up? | Nhờ xem giúp đoạn code | take a look * | Could you take a look at my code? |
| 2 | Sure. What's the problem? | Bạn kẹt ở đây hai tiếng rồi | be stuck * | I've been stuck here for two hours. |
| 3A | Oh, sorry. I have a meeting in five minutes. | Không sao, sẽ hỏi lại sau buổi họp | **follow up** (V11-12) | No problem. I'll follow up with you after the meeting. |
| 3B | Hmm. I've never seen this error before. | Rủ cùng nghĩ ra cách khác | **come up with** (V11-12) | Maybe we can come up with another way. |

Kết A: "Sounds good. Send me the error log first." Kết B: "Yes. Let's try it together."

**O3. Báo tiến độ buổi sáng**

| Lượt | NPC nói | Ý muốn nói | Cụm | Câu mẫu |
|---|---|---|---|---|
| 1 | Good morning! How is your task going? | Vẫn đúng tiến độ | **on track** (V13-14) | Good morning! I'm on track. |
| 2 | Great. What will you do today? | Sẽ sắp xếp một buổi họp với khách | **set up a meeting** (V13-14) | I'll set up a meeting with the client. |
| 3A | Wait. One test failed last night. | Bạn trễ một chút nhưng sẽ theo kịp | catch up * | I'm a bit behind, but I'll catch up. |
| 3B | We also have an urgent task. Can you help? | Được, bạn sẽ phụ trách việc đó | **in charge of** (V7-8) | Sure. I can be in charge of it. |

Kết A: "Thanks for telling me." Kết B: "Great. Thank you!"

**Tổng:** 24 cụm, 13 từ thẻ TOEIC và 11 soạn thêm.

**Dạng chấp nhận.** Mỗi cụm có một danh sách viết sẵn, gồm dạng chia và cách chèn tân ngữ, ví dụ *figure out / figured out / figuring out / figure it out / figure this out*. Mỗi lượt có thêm nhóm từ khóa để nhận ra "đúng ý", ví dụ R1 lượt 1: (*what* và *in*) hoặc *ingredients*. Danh sách này do người làm soạn, mỗi lượt có ít nhất 3 câu thử đúng và 3 câu thử sai.

## 4. Cách làm đã cân nhắc

| Cách | Được | Mất |
|---|---|---|
| **A. Mục riêng, sổ tiến độ riêng, dùng chung hero, micro, xu (chọn)** | Không đụng lịch ôn từ, học viên vào lúc nào cũng được | Thêm 2 bảng dữ liệu |
| B. Thêm một loại bài tập mới | Có sẵn giao bài, nộp bài, chấm điểm | Phải giao mới vào được, kéo theo điểm và xếp hạng. Thị trấn mất tính tự quay lại |
| C. Ghi thẳng vào lịch ôn từ hiện tại | Chỉ một lịch | Lịch đó được tính lại từ các bài đã nộp, nên kết quả nói sẽ bị xóa hoặc làm lệch. "Nhớ từ" và "nói được" cũng là hai việc khác nhau |

Cách A được chọn vì thầy yêu cầu đồng bộ với hệ thống hiện tại.

## 5. Sổ tiến độ nói

Mỗi học viên có một dòng cho mỗi cụm.

- **Tự nói được:** máy nghe thấy cụm khi học viên mới chỉ xem ý tiếng Việt. Lên một nấc; nấc dùng chung khoảng cách **1, 3, 7, 14, 30 ngày** với lịch ôn từ.
- **Nói được khi đã xem cụm hoặc đầu câu:** giữ nấc, hẹn lại ngày mai.
- **Phải nghe mẫu, bấm Đi tiếp:** lùi một nấc (thấp nhất là 0), hẹn lại ngày mai.
- **Đúng ý nhưng không dùng cụm:** giữ nấc, hẹn lại ngày mai.
- Một lượt thoại có một kết quả: lần nói cuối cùng trước khi sang lượt sau, tính theo nấc gợi ý cao nhất đã mở. Nói lại ở màn kết quả chỉ để luyện, không đổi sổ.
- Mỗi cụm chỉ đổi nấc **một lần mỗi ngày**, theo lần nói đầu tiên trong ngày. Nói trước hạn không lên nấc.
- **"Đã nói được"** hiện khi cụm đã được tự nói ở ít nhất 2 ngày khác nhau.
- Ngày tính theo giờ Việt Nam, như phần còn lại của app.

**Số vàng trên khu** là số cụm cần nói hôm nay: cụm đến hạn, cộng cụm chưa nói lần nào mà học viên đã học từ gốc (từ đó đã có trong lịch ôn của họ). Cụm soạn thêm (*) không có từ gốc nên được tính ngay. Cả thị trấn hiện tối đa 12 cụm mỗi ngày, cụm quá hạn lâu nhất trước **(đề xuất)**.

Số này dựa trên mọi lượt của cụm. Với cụm nằm ở biến cố, hệ thống ưu tiên cho gặp biến cố có cụm đến hạn; không có thì luân phiên A và B.

## 6. Khớp với hệ thống hiện tại

| Phần | Cách nối |
|---|---|
| Hero học viên | Hero và dạng đang đại diện cho học viên (`usePlayerHero`), cất vũ khí. Chưa có hero thì dùng hero mẫu như hiện nay |
| Hero NPC | `dumpling_chef` và `estate_engineer`, dạng 1, cất vũ khí |
| Vẽ hero | Bộ vẽ sẵn có (`drawHero3DToCanvas`) với tư thế truyền vào; không tạo thêm bộ vẽ WebGL thứ hai |
| Micro | `useTalkRecorder`: thu âm, chuyển thành chữ, dừng khi bấm hoặc hết giờ. Bản thu không rời máy học viên, giống bài nói hiện nay |
| So chữ | Cùng mức dung sai 80% chữ cái với phần shadowing; số phải đúng |
| Giọng NPC | Giọng Kokoro đang dùng khi soạn bài, tạo sẵn thành tệp mp3: `bm_george` cho đầu bếp, `am_michael` cho kỹ sư, `af_heart` đọc câu mẫu **(đề xuất)**. Tệp lỗi thì dùng giọng của trình duyệt |
| Tắt tiếng | Theo nút tắt âm chung. Lời NPC vẫn phát vì là nội dung bài |
| Xu | 20 xu cho lần đầu hoàn thành mỗi tình huống trong ngày, nếu máy nghe được ít nhất 1 cụm; tối đa 60 xu mỗi ngày **(đề xuất)**. Một trận 24 từ luyện lại lần đầu được khoảng 144 xu, nên thị trấn không lấn át bài chính |
| Mục tiêu 50 từ | Mỗi cụm tự nói được lần đầu trong ngày tính 1 từ đúng |
| MP hero | Mỗi cụm như vậy cộng cho hero đang đại diện, theo luật MP hiện có. Hero mẫu không được cộng |
| Lịch ôn từ, điểm, xếp hạng, đấu đội | Không đụng tới |
| Mất mạng | Trang báo cần mạng, như các bài nghe và nói khác |
| Ngôn ngữ | Chỉ hiện trên máy chủ tiếng Anh; máy chủ Trung, Nhật không thấy trạm này |
| Trợ giúp | Thêm một mục "Thị trấn nói" và cập nhật mục xu |

### Giao diện

- Trang dùng màu, chữ, nút và trạng thái sẵn có của cổng học viên. Khung cảnh là phần duy nhất có màu riêng.
- Phòng và bản đồ là ảnh WebP dựng sẵn, gồm lớp sau và lớp trước (quầy, bàn). Hai hero vẽ ở giữa. Ảnh mỗi khu dưới 250 KB, chỉ tải khi vào khu **(đề xuất)**.
- Mã dựng cảnh nằm trong `ENGLISHTRACKER_NEXTJS/scripts/` để sau này dựng thêm khu, và dùng góc máy khớp với bộ vẽ hero.
- Năm cử chỉ mới: lắng nghe, nói, gật đầu, gãi đầu, vẫy chào. Miệng mấp máy bằng cách đổi qua lại hai khuôn miệng hero đã có.
- Hai hero vẽ tối đa 30 hình mỗi giây, dừng hẳn khi tab bị ẩn. Máy bật "giảm chuyển động" thì hiện dáng đứng yên.
- Dùng được ở bề ngang 360px, nút cao ít nhất 44px, đủ bằng bàn phím, lời NPC có chữ cho trình đọc màn hình.

## 7. Dữ liệu và đường gọi

**Nội dung:** một tệp `town/situations.json` ở máy chủ. Giao diện lấy từ máy chủ, không giữ bản sao. Máy chủ kiểm tra tệp khi khởi động: mã không trùng, mỗi lượt có cụm, mỗi tình huống có đúng hai biến cố, từ gốc viết đúng.

**Cơ sở dữ liệu:** một migration mới, số kế tiếp sau V25, trong thư mục chung.
- `town_visits`: mã lượt ghé, học viên, tình huống, biến cố, các lượt (chữ máy nghe, nấc gợi ý, kết quả), thời gian, xu, lúc xong.
- `town_phrase_progress`: học viên, cụm, nấc, ngày ôn kế tiếp, số ngày tự nói được, lần nói gần nhất.
- `students.town_enabled`: mặc định tắt.
- Xóa học viên thì các dòng này xóa theo. Chức năng xóa toàn bộ dữ liệu của thầy cũng phải xóa chúng.

**Đường gọi**
- `GET /api/v1/town`: nội dung, tiến độ, số cụm cần nói, biến cố kế tiếp của từng tình huống.
- `POST /api/v1/town/visits`: gửi một lượt ghé đã xong. Mã lượt do máy học viên tạo, gửi lại nhiều lần vẫn chỉ tính một lần.
- `GET /api/v1/town/students/{id}` và `PUT /api/v1/town/access`: chỉ dành cho thầy.
- Giao diện gọi qua lớp trung gian `/api/town/*` như các phần khác.

**Ai chấm:** máy học viên chấm ngay để NPC đáp liền. Khi nhận lượt ghé, máy chủ chấm lại từ chữ đã nghe rồi mới ghi tiến độ và trả xu. Hai bên dùng chung một bộ câu thử để luôn ra cùng kết quả.

**Gửi lỗi:** giữ lượt ghé trên máy và gửi lại khi mở lại Thị trấn. Học viên vẫn xem được kết quả, phần xu ghi "Đang lưu". Thoát giữa chừng thì lượt đó không lưu.

**Quyền riêng tư:** chỉ lưu chữ máy nghe được, không lưu giọng. Trang nói rõ điều này.

## 8. Phía thầy

- **Bật cho từng học viên:** công tắc "Thị trấn nói" ở trang học viên, và nút "Mở cho cả lớp" trong Cài đặt. Học viên chưa được bật thì không thấy trạm và không gọi được máy chủ.
- **Xem kết quả** ở trang từng học viên:

```text
Thị trấn nói        9 lượt ghé · 2 phút 50 mỗi lượt
Đã nói được   11/24    figure out, by mistake, take a look …
Đang luyện     7/24    determine the cause (kẹt 3 lần) …
Chưa nói       6/24
Lượt gần nhất: 05/01, Gặp bug siu khó, xem lại lời đã nói
```

## 9. Chạy thử và quyết định

Cho 2–3 học viên dùng một tuần. Mở cho cả lớp và làm tiếp 4 khu nếu đạt cả ba **(đề xuất)**:
- Một lượt ghé trung bình dưới 4 phút.
- Ít nhất 60% lượt thoại nói được mà không phải nghe câu mẫu.
- Ít nhất một nửa số bạn thử tự quay lại từ 2 ngày trở lên.

Thầy nghe thử vài lượt cùng học viên để biết máy nghe sai nhiều không. Nếu máy thường nghe sai một cụm, sửa danh sách chấp nhận trước khi kết luận về học viên.

## 10. Kiểm thử

- **Chấm cụm:** bộ câu thử dùng chung, chạy ở cả giao diện và máy chủ.
- **Sổ tiến độ:** lên, giữ, lùi nấc; một lần mỗi ngày; qua nửa đêm giờ Việt Nam; nói trước hạn.
- **Xu, MP, mục tiêu:** gửi lại không trả hai lần; mức trần ngày; tự đánh giá không có xu.
- **Không ảnh hưởng cũ:** sau một lượt ghé, lịch ôn từ, điểm và xếp hạng không đổi. Chạy trọn bộ kiểm thử hiện có.
- **Quyền:** học viên chưa bật, học viên xem bạn khác, máy chủ không phải tiếng Anh.
- **Luồng thoại:** đúng cụm, đúng ý, không rõ hai lần, im lặng, từ chối micro, không có nhận giọng, mất mạng lúc gửi.
- **Màn hình thật:** 360px, 390px, 1440px; đo tốc độ trên một điện thoại thật trước khi mở cho lớp.

## 11. Người làm tự quyết

Vị trí chính xác của trạm thứ 6 (không che nhân vật và 5 trạm cũ), tên tệp, chia thành phần, từ khóa "đúng ý", âm thanh nền (tự tổng hợp trong trình duyệt để không vướng bản quyền), chi tiết chuyển động của 5 cử chỉ.
