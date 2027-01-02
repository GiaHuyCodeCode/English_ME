# Thị trấn: bản thiết kế bản thử (Quán ăn và Văn phòng)

Bản 4, ngày 02/01/2027. Hình minh họa cảnh: [Thị trấn Mê English](https://claude.ai/artifact/EwwD1eTa4fzxsFVxpUAF3T).

**Đổi so với bản 1:** theo yêu cầu của thầy, tình huống là bài nghe chép và shadowing đang có, mở trong cảnh có hero. Bỏ: tự nói tự do với NPC rẽ nhánh, bậc thang gợi ý, sổ tiến độ nói riêng, xu riêng, công tắc bật từng học viên.

**Bản 3, thầy chốt:** không dùng dịch vụ ngoài; từ cần nhấn và phiên âm lấy từ JSON thầy soạn; từ cần nhấn hiện IN HOA cả từ.

**Bản 4, thầy chốt:** học viên nghĩ thẳng bằng tiếng Anh, không dịch từ tiếng Việt. Bỏ gợi ý tiếng Việt trong lúc nghe và nói.

Mục ghi **(đề xuất)** là em tự quyết, thầy sửa được.

## 1. Mục đích

Học viên thấy tình huống, nghe câu hỏi và **bật ra câu tiếng Anh ngay**, thay vì nghĩ tiếng Việt, dịch trong đầu rồi mới nói.

**Đạt khi:** ở vòng cuối, học viên chỉ nhìn cảnh và nghe NPC mà vẫn trả lời được bằng cụm đã học, trong khoảng 3 giây.

**Bốn nguyên tắc**
1. **Không có tiếng Việt khi đang nghe và nói.** Nghĩa nằm ở cảnh, hình gợi ý và cử chỉ hero. Nút, thông báo của app vẫn là tiếng Việt.
2. **Hình đi thẳng với câu tiếng Anh.** Học viên thấy 🥜🚫 cùng *I'm allergic to peanuts* ngay từ đầu.
3. **Bỏ dần chữ.** Cả câu → chỉ từ cần nhấn → không chữ.
4. **Trả lời nhanh, nói cả cụm.** Ít thời gian thì khó kịp dịch.

Nghĩa tiếng Việt chỉ có ở màn xem lại sau khi xong, phía sau nút "Xem nghĩa".

**Không làm trong bản thử:** 4 khu còn lại (bản đồ ghi "Sắp mở"), đi lại tự do, hội thoại rẽ nhánh, AI đóng NPC, đổi 24 từ thành 24 cụm (dự án riêng sau, cũng phải gợi ý bằng hình và tiếng Anh thay vì nghĩa tiếng Việt).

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
- Gõ đúng thì câu hiện thành bong bóng thoại của hero, kèm hình gợi ý. Không hiện nghĩa tiếng Việt như bài nghe chép thường.
- Nghe lại, tốc độ, gợi ý, tính điểm theo lần gõ đầu, tự nộp, bản nháp, bảng xếp hạng: giữ nguyên như bài nghe chép.

### Nói: NPC nói xong thì đến lượt học viên

```text
┌──────────────────────────────────────────┐
│   [cảnh quán ăn]                         │
│   hero của bạn       Đầu Bếp: "It's made │
│   (đến lượt bạn)     of chicken and      │
│                      peanuts."           │
├──────────────────────────────────────────┤
│ 🥜🚫  →  🥗❓                             │
│ I'm ALLERGIC to PEANUTS.                 │
│ /aɪm əˈlɜːrdʒɪk tə ˈpiːnʌts/             │
│ Can I have the SALAD INSTEAD?            │
│ ▓▓▓▓▓▓░░░░ 🎤 đang nghe bạn   [ Dừng ]   │
└──────────────────────────────────────────┘
```

**Từ cần nhấn** hiện IN HOA toàn từ và in đậm (để không lẫn với *I* vốn luôn viết hoa). Áp dụng cho mọi bài đã có từ cần nhấn, cả màn xem lại. Chỉ đổi cách hiện: câu lưu, câu chấm và giọng đọc vẫn là chữ thường. Ở chế độ Nghe, chữ hoa và phiên âm chỉ hiện sau khi gõ đúng, để không lộ đáp án.

1. Bấm "Bắt đầu" một lần để cho phép micro và âm thanh.
2. Màn mở đầu giới thiệu vai bằng một câu tiếng Anh dễ và hình, ví dụ: *You are at a restaurant. You can't eat peanuts.* Sau đó NPC nói. Micro đóng trong lúc này.
3. NPC nói xong, micro **tự mở**, thanh thời gian chạy. Thời gian = độ dài câu mẫu × 1,3 cộng 2 giây, ít nhất 4, nhiều nhất 12 giây **(đề xuất)**. Nói xong sớm thì bấm Dừng.
4. Hiện kết quả (mục 3). Học viên nghe mẫu, nghe lại mình, nói lại, hoặc đi tiếp.
5. NPC nói câu kế tiếp.

- Chỉ câu của "Bạn" được thu và chấm. Câu của NPC chỉ nghe.
- Điểm cao nhất của mỗi câu được giữ, như shadowing hiện nay.
- Trình duyệt không cho tự mở micro thì nút Nói sáng lên để bấm. Cần thử trên iPhone thật.
- Nhân vật đứng yên khi micro mở để không làm chậm việc thu âm.

### Ba vòng nói

Lần đầu làm bài, học viên đi qua cả ba vòng với cùng cuộc hội thoại. Mỗi vòng có 3 câu của "Bạn", cả ba vòng khoảng 5 phút.

| Vòng | Học viên thấy | Việc trong đầu |
|---|---|---|
| **1. Nói theo** | Hình + cả câu, từ nhấn IN HOA, phiên âm. Nghe mẫu trước rồi nói | Gắn hình với câu tiếng Anh |
| **2. Từ nhấn** | Hình + chỉ các từ IN HOA: `ALLERGIC … PEANUTS … SALAD INSTEAD` | Tự dựng câu từ từ khóa tiếng Anh |
| **3. Phản xạ** | Chỉ cảnh, hình và giọng NPC. Không có chữ | Nghe xong là nói |

- **Bí ở vòng 3:** im 4 giây thì hiện từ nhấn đầu tiên, thêm 3 giây thì hiện mọi từ nhấn, sau đó có nút nghe mẫu. Gợi ý luôn là tiếng Anh. Thời gian nói tính lại từ lúc học viên bắt đầu.
- **Lời NPC** hiện chữ ở vòng 1. Vòng 2 và 3 chỉ nghe, có nút "Nghe lại".
- **Tốc độ phản xạ:** app đo từ lúc NPC nói xong đến khi học viên cất tiếng, ví dụ "Bạn trả lời sau 2,1 giây, lần trước 4,8 giây". Chỉ so với chính mình, không tính vào điểm. Nói nhanh là dấu hiệu tốt, không phải bằng chứng chắc chắn là không dịch.
- **Nói khác câu mẫu mà vẫn đúng:** thầy có thể ghi thêm các câu chấp nhận (`accept`) cho mỗi câu. Máy chấm theo câu khớp nhất, để học viên không bị ép thuộc lòng đúng một câu.
- **Điểm** của mỗi câu là lần khớp cao nhất trong ba vòng. Kết quả ghi riêng số câu nói được ở vòng 3, thầy cũng thấy số này.
- Làm lại bài thì bắt đầu từ vòng 2; đã đạt vòng 3 thì vào thẳng vòng 3 **(đề xuất)**.

## 3. Chấm nói, miễn phí

| Yếu tố | Máy làm gì | Có điểm? |
|---|---|---|
| **Đúng câu mẫu** | So từng từ nghe được với câu mẫu, như hiện nay. Đạt từ 80% | Có, tính vào bài và xếp hạng |
| **Phát âm** | Từ nào máy nghe ra từ khác thì tô đỏ, hiện "Máy nghe thành: *…*", phiên âm thầy soạn và nút nghe riêng câu mẫu | Không có điểm riêng; đã nằm trong đúng câu |
| **Nhấn câu** | Vẽ độ to của câu mẫu và của học viên thành hai hàng cột, phát lần lượt để nghe so. Học viên bấm vào từng từ IN HOA mình đã nhấn được | Tự đánh giá, ghi "3/4 từ nhấn", không tính vào điểm |

```text
I'm ALLERGIC to PEANUTS.           Đúng câu 86
        └ máy nghe thành "a logic"  /əˈlɜːrdʒɪk/
Mẫu    ▂▃▇▅▂▂▇▆▃      [ ▶ Nghe mẫu rồi nghe bạn ]
Bạn    ▄▄▅▄▄▄▅▄▄
Bạn đã nhấn:  [✓ ALLERGIC]  [  PEANUTS ]
```

### Vì sao máy chưa chấm điểm nhấn câu

Em đã thử cho máy tự chấm ngay trên thiết bị, với 18 câu của "Bạn", giọng Kokoro đọc đúng, đọc đều đều và nhấn sai chỗ:

| Đo được | Kết quả |
|---|---|
| Tìm vị trí từng từ trong bản thu bằng cách so với câu mẫu | Lệch giữa chừng 0,02 giây, nhưng 1/10 trường hợp lệch trên 0,13 giây |
| Thời gian tính | Khoảng 0,05 giây mỗi câu trên máy thử, chưa đo trên điện thoại |
| Từ nhấn **đúng** mà máy báo "chưa nhấn" | 32/86 (37%), có thêm tiếng ồn |
| Từ nhấn **sai** mà máy bắt được | 51/86 (59%) |
| Nếu biết chính xác vị trí từng từ | Báo oan còn 10/86 (12%), bắt được 74/86 (86%) |

Chấm oan hơn một phần ba số từ thì học viên sẽ mất tin vào app, nên bản thử không hiện điểm nhấn do máy chấm. Đây là giọng máy, không phải giọng học viên Việt, nên số thật có thể khác. Chỗ vướng là tìm vị trí từ ngắn, có thể cải thiện sau.

**Khi nào bật máy chấm:** thầy nghe và chấm tay khoảng 40 câu của học viên (có xin phép); máy phải báo oan không quá 10% và bắt được ít nhất 70% số từ nhấn sai. Đây là việc riêng, sau bản thử.

### Giới hạn và quyền riêng tư

- Nhận giọng của trình duyệt đôi khi tự sửa chữ cho đúng. Vì vậy không có từ đỏ chưa chắc là phát âm chuẩn; màn hình ghi "máy nghe được" chứ không ghi "phát âm đúng".
- App không thêm dịch vụ, khóa hay chi phí nào. Bản thu để nghe lại và phần vẽ độ to nằm trên máy học viên.
- Nhận giọng là của trình duyệt như bài shadowing đang dùng. Chrome thường gửi tiếng tới máy chủ Google để đổi thành chữ. Muốn bỏ cả việc này phải tải một bộ nhận giọng nặng về máy học viên, không hợp với điện thoại.

## 4. Nội dung (thầy duyệt)

Cụm **đậm** có trong thẻ TOEIC của thầy, * là soạn thêm. Bản thử gồm 6 bài, 18 cụm. Từ cần nhấn (`stress`), phiên âm (`ipa`) và nghĩa (`vi`) nằm trong JSON của bài. Mẫu đủ 7 câu: [2027-01-02-thi-tran-mau-goi-mon.json](2027-01-02-thi-tran-mau-goi-mon.json). Các trường này form hiện tại đã đọc được. Mới có `scene` cho cả bài, `cue` (hình gợi ý bằng emoji) và `accept` (không bắt buộc) cho từng câu. `objective` viết bằng tiếng Anh dễ vì là lời mở đầu.

Cột Nghĩa dưới đây để thầy duyệt; học viên chỉ thấy ở màn xem lại.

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

### Hình gợi ý cho câu của "Bạn"

| Bài | Câu 2 | Câu 4 | Câu 6 |
|---|---|---|---|
| R1 | 🍲❓ | 🥜🚫 → 🥗❓ | 🥜🚫 👉🍽️❓ |
| R2 | 🍜❌ 🍗🍚✅ | 🍜 ➡️ 🍗🍚 | ⏰🏃 |
| R3 | 📅🌙❌ | 💼❗ | 💵❓ |
| O1 | 🐛❓🤯 | 🐛🔁 | 🔍🐛 1️⃣ |
| O2 | 👀💻🙏 | 💻🧱 2️⃣⏰ | 👥✅ ➡️ 💬 |
| O3 | 📈👍 | 📅👥🤝 | 🐢 ➡️ 🏃 |

Hình chỉ nhắc ý, không đủ để đoán ra câu. Vì vậy vòng 1 luôn dạy hình cùng với câu. Trong lúc thử, hình nào học viên hay hiểu sai thì đổi.

Các biến cố B của bản 1 (hết cơm gà, dời lịch, sếp hỏi…) để dành làm 6 bài tiếp theo.

## 5. Khớp với hệ thống hiện tại

**Bài Thị trấn là bài nghe chép bình thường, thêm một thông tin "cảnh".** Thầy giao, sửa, ẩn, xem điểm bằng đúng các màn hình đang có.

| Việc | Cách làm |
|---|---|
| Soạn bài | Dán JSON vào form bài nghe như hiện nay, thêm một dòng `"scene": "restaurant"` hoặc `"office"`. Khu quyết định NPC; câu có `"speaker": "Bạn"` là câu của học viên, mọi câu khác là của NPC. Bài có cảnh mà không có câu nào của "Bạn" thì form báo lỗi |
| Hình gợi ý, câu chấp nhận | `cue`, `accept` trong JSON, lưu cùng câu như `stress`. Thiếu `cue` thì vòng 3 chỉ dựa vào cảnh và lời NPC |
| Từ nhấn, phiên âm | Lấy từ JSON. Từ trong `stress` không có trong câu thì form báo để thầy sửa. Thiếu phiên âm thì dùng từ điển sẵn có; thiếu từ nhấn thì ẩn phần nhấn câu |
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
| C. Hội thoại tự do (bản 1) | Gần đời thật nhất | Không có câu mẫu để so phát âm và nhấn câu; thầy đã chọn hướng khác |

## 7. Thứ tự làm

1. **Cảnh và chế độ Nghe:** trường `scene`, hai khu, hero nói và lắng nghe.
2. **Chế độ Nói:** lượt thoại, tự mở micro, chấm đúng câu mẫu, ba vòng nói, đo phản xạ.
3. **Trạm và bản đồ Thị trấn.**
4. **Từ đọc sai kèm phiên âm, và so độ to để luyện nhấn câu.**

Chữ IN HOA làm cùng phần 1 vì dùng chung cho cả hai chế độ.

## 8. Chạy thử và kiểm thử

Giao 6 bài cho lớp trong một tuần. Làm tiếp 4 khu nếu **(đề xuất)**: mỗi bài dưới 6 phút mỗi chế độ; ít nhất 60% câu đạt 80% ở lần nói tốt nhất; học viên nói được ít nhất một nửa số câu ở vòng 3; thời gian phản xạ vòng 3 giảm qua các lần làm.

- **Không ảnh hưởng cũ:** chạy trọn bộ kiểm thử; bài nghe chép, shadowing không có cảnh giữ nguyên hành vi.
- **Không lộ tiếng Việt:** không có nghĩa, mẹo hay lời nhắc tiếng Việt nào của bài hiện ra trong hai chế độ; chỉ có ở màn xem lại.
- **Ba vòng:** đúng chữ ở từng vòng; gợi ý theo thời gian im lặng; câu chấp nhận; đo phản xạ khi có tiếng ồn.
- **Dữ liệu cảnh:** nhập, lưu, sửa, tạo bài shadowing vẫn giữ cảnh; khu hoặc hero không tồn tại thì báo thầy.
- **Lượt nói:** micro không mở khi NPC đang nói; chỉ chấm câu của "Bạn"; từ chối micro; trình duyệt không tự mở; im lặng.
- **Nhấn câu:** chữ hoa không làm đổi điểm hay câu nộp; không lộ đáp án ở chế độ Nghe; từ có dấu nháy, từ lặp lại; trình duyệt không thu được tiếng thì ẩn phần so độ to.
- **Màn hình thật:** 360, 390, 1440px; đo trên một iPhone và một Android thật.

## 9. Người làm tự quyết

Vị trí trạm mới ở sảnh, tên tệp, chia thành phần, chi tiết cử chỉ, cách vẽ hàng cột độ to.

## 10. Bổ sung sau khi chạy thử

- Chế độ Nghe ở bài có cảnh không tự nhảy câu: câu đúng ở lại (từ nhấn IN HOA, phiên âm) cho đến khi học viên bấm "Câu tiếp".
- Vòng 3 có thêm nút "Gợi ý", phòng khi máy không nhận ra học viên đang im lặng.
- Giọng học viên được nhận là mức âm vọt lên so với lúc lặng gần nhất, để tiếng ồn trong phòng không chặn gợi ý.
- Câu đạt nhưng dưới 100% vẫn hiện từ máy nghe khác câu mẫu.
- Bảng "Nhấn câu" mở sẵn ở vòng 1, gập ở vòng 2 và 3.

### Bài nghe trên điện thoại (bàn phím mở)

- Bài nghe có cảnh không dùng thẻ "Bàn giải mã âm thanh": loa, tốc độ, sơ đồ nằm trên một hàng; ô gõ và nút kiểm tra nằm cùng hàng.
- Trên điện thoại, cả màn ghim vào phần nhìn thấy phía trên bàn phím (như khung chiến đấu), trang không cuộn.
- Đáp án và gợi ý hiện trên tường của cảnh, phía trên đầu nhân vật, để cảnh không bị thu nhỏ.
- Ô gõ chỉ chuyển sang chỉ đọc khi xong câu (không khoá), để bàn phím không tự đóng; Enter lần nữa sang câu tiếp.
