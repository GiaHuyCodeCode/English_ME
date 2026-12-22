# Phần 1: Chấm đúng và Sổ lỗi — Thiết kế

Ngày: 2026-12-22 · Trạng thái: tạm dừng, chưa duyệt. Anh chọn làm từng kỹ năng, Listening trước. Phần chấm Nghe chép chuyển sang `2026-12-22-listening-voice-player-dictation-design.md`; Sổ lỗi, ghi âm và phiên âm sẽ thiết kế lại theo từng kỹ năng.

## 1. Mục đích

Học viên đang ở khoảng band 4.0–5.0, mục tiêu 6.5. Muốn app dẫn được đường đó thì điểm phải đúng và lỗi phải được nhớ lại. Hiện cả hai chưa có: chấm Nghe chép/Nói so từ theo vị trí, bài nộp không lưu lỗi, và phiên âm có chỗ sai.

Phần này là nền cho 4 phần sau: (2) Phiên âm + Nói, (3) Viết câu và đoạn, (4) Nghe + Đọc dạng IELTS, (5) Thi thử và ước lượng band.

## 2. Hiện trạng đã xác minh trong code

| Chỗ | Hiện trạng |
|---|---|
| Nghe chép, Shadowing | So từ thứ i với từ thứ i. Câu 10 từ bỏ sót từ đầu: 0/10. |
| Nghe chép | Ngưỡng giống 85%/từ nên `student` được tính đúng cho `students`; từ gõ thừa ở cuối bị bỏ qua. Che mất đúng loại lỗi âm cuối cần sửa nhất. |
| Nghe chép | Điểm câu = 100 − 20 × số lần sai, không phụ thuộc sai nhiều hay ít. `studentText`, `errors`, `replayCount` luôn nộp rỗng. |
| Mọi bài | Server chỉ giữ lần có điểm tốt nhất, nên lỗi của các lần khác mất. |
| Shadowing | Bản ghi âm chỉ nằm trong trình duyệt, tải lại trang là mất. |
| Phiên âm | 224 từ; quy tắc đuôi sai: `used` → /ʌsd/, `booked` → /bʊkd/. |
| Viết lại câu | Điểm = % từ khóa xuất hiện. |
| Nhận xét AI | Gọi model đời 1.x, nhưng trang kết quả chứa nó không được liên kết từ đâu. Học viên hiện không tới được. |
| `/api/transcribe` | Hàm giả, trả điểm ngẫu nhiên, không nơi nào gọi. |

## 3. Mục tiêu, ngoài phạm vi, điều cần tránh

Mục tiêu:
- Bỏ sót, thừa hoặc sai một từ chỉ ảnh hưởng từ đó.
- Mỗi lỗi nghe/nói được lưu lại, học viên ôn được, giáo viên xem được từng bạn và cả lớp.
- Phiên âm hiển thị đúng; không chắc thì không hiện.
- Giáo viên nghe lại được bài nói.

Ngoài phạm vi: chấm từng âm; chấm ngữ pháp bài viết; dạng bài IELTS mới; ước lượng band; dịch vụ AI trả phí; đổi SRS từ vựng, PvP, trận đấu từ vựng, phần thưởng.

Cần tránh: báo "phát âm sai" khi thực ra trình duyệt nghe nhầm; điểm trông chính xác nhưng không có căn cứ; làm mất hoặc tính lại điểm cũ.

## 4. Các hướng đã cân nhắc

- **A. Nền chung rồi từng kỹ năng (anh đã chọn).** Có dữ liệu đáng tin trước, các phần sau dùng lại.
- B. Làm đề thi thử trước. Biết band sớm nhưng chưa giúp tiến bộ, tốn công soạn đề.
- C. Nối AI vào mọi bài cùng lúc. Nhanh có cái để xem nhưng điểm khó tin, dữ liệu lỗi rời rạc.

Cách lưu lỗi: chọn **bảng sự kiện riêng** thay vì đọc từ `submissions`, vì bài nộp chỉ giữ lần tốt nhất.

## 5. Cách chấm mới

Một hàm thuần dùng chung cho Nghe chép, Shadowing câu và Shadowing từ vựng, thay ba bản sao hiện tại. Hàm căn hai câu theo khoảng cách chỉnh sửa ở mức từ và trả về danh sách `đúng / thiếu / thừa / thay thế`.

**Điểm câu** = số từ đúng ÷ (số từ của câu gốc + số từ thừa), làm tròn %.

Chuẩn hóa trước khi so: chữ thường, bỏ dấu câu, thống nhất kiểu dấu nháy.

| | Nghe chép | Nói |
|---|---|---|
| Từ được tính đúng khi | Trùng hoàn toàn | Trùng, hoặc giống ≥ 80% (giữ ngưỡng cũ vì trình duyệt nghe không chắc) |
| Dạng tương đương | Rút gọn = đầy đủ (`I'm` = `I am`) | Như bên trái, thêm số = chữ (`20` = `twenty`) |
| Điểm lấy từ | Lần kiểm tra **đầu tiên** của câu | Lần nói cuối của câu, như hiện tại |
| Qua câu khi | Gõ đúng hết như hiện tại | Không đổi |

Dạng rút gọn mơ hồ (`he's` = `he is`/`he has`) chấp nhận mọi nghĩa.

Ví dụ: gốc `She wants two tickets`, gõ `She want two tickets` → trước đây 80 sau một lần sai; mới là 75, ghi lỗi "âm cuối: want → wants".

Gợi ý của Nghe chép dùng cùng kết quả căn chỉnh, để thiếu một từ không làm lệch gợi ý phía sau. Mức gợi ý theo số lần sai giữ nguyên.

**Điểm cũ** không tính lại. Bài mới có `details.scoringVersion = 2`. Quy tắc giữ điểm tốt nhất không đổi, nên làm lại một bài cũ có thể vẫn giữ điểm cũ nếu cao hơn; lỗi của lần mới vẫn được ghi.

Quy tắc fuzzy 80% của bài Từ vựng ngữ cảnh giữ nguyên. Vì `PRODUCT.md` và `domain-and-invariants.md` ghi fuzzy 80% là bất biến, hai tài liệu phải được cập nhật cùng thay đổi này.

## 6. Loại lỗi

Phân loại bằng quy tắc, không dùng AI, xét theo thứ tự:

| Mã | Tên hiển thị | Quy tắc |
|---|---|---|
| `ending` | Thiếu hoặc sai đuôi từ | Khác nhau chỉ ở -s, -es, -ed, -d, -ing |
| `function_word` | Bỏ sót từ nhỏ | Thiếu mạo từ, giới từ, trợ động từ, đại từ |
| `missing` | Bỏ sót từ | Thiếu từ khác |
| `spelling` | Sai chính tả | Thay thế, giống ≥ 75% và từ gõ không có trong từ điển phiên âm |
| `confusion` | Nghe nhầm từ | Thay thế còn lại |
| `extra` | Thừa từ | Từ không có trong câu gốc |

Với bài **nói**, mọi từ chưa khớp chỉ mang mã `unrecognized`, "Máy chưa nghe ra từ này". Không gán là lỗi phát âm cho tới khi phần 2 có công cụ chấm âm.

## 7. Sổ lỗi

### Ghi
- Nghe chép ghi lỗi của lần kiểm tra đầu tiên mỗi câu; Nói ghi lỗi của lần nói cuối.
- Lỗi gửi kèm bài nộp và được lưu cả khi server giữ điểm cũ tốt hơn. Nộp trùng (khóa idempotency, chặn 5 giây) không ghi hai lần.
- Bài làm dở không ghi. Bài giáo viên nộp thay hoặc đồng bộ không ghi.

### Dữ liệu
Migration mới, bảng `learning_error_events`, chỉ thêm dòng: `id`, `student_id`, `assignment_id`, `source` (`dictation`/`shadowing`/`review`), `kind`, `expected`, `actual`, `sentence_id`, `sentence_text`, `outcome` (`miss`/`correct`), `occurred_at`. Xóa theo học viên hoặc bài tập (cascade). Index `(student_id, occurred_at)`.

Một **mục lỗi** = cùng học viên, `expected`, `kind`. Số lần và trạng thái suy ra từ sự kiện. Mục được coi là **đã sửa** khi trả lời đúng ở 2 ngày khác nhau (giờ Việt Nam) kể từ lần sai cuối; sai lại thì mở lại. `extra` chỉ thống kê, không đưa vào ôn.

Server kiểm tra: `kind`/`source` hợp lệ, câu thuộc bài đó, tối đa 300 lỗi mỗi lần nộp, độ dài chữ có giới hạn. Học viên chỉ đọc/ghi sổ của mình; giáo viên đọc được tất cả.

### Màn học viên: "Sổ lỗi"
Mở từ thanh điều hướng học viên và từ màn kết quả bài Nghe chép/Nói.

```
Sổ lỗi                               7 ngày qua
  Thiếu hoặc sai đuôi từ   12 lần    [Ôn 5 phút]
     wants · tickets · asked · +4
  Bỏ sót từ nhỏ             7 lần    [Ôn 5 phút]
     the · a · to
  Máy chưa nghe ra từ       4 lần    [Nói lại]
Đã sửa được: 9 lỗi
```

Ôn: tối đa 10 câu, lỗi gặp nhiều và mới nhất trước. App đọc câu, học viên điền từ bị trống; đúng/sai hiện ngay. "Nói lại" mở câu đó để nói. Ôn cần mạng, không tính điểm, không cho xu.

Sau mỗi bài, màn kết quả hiện câu gốc và câu của học viên với từ sai được đánh dấu.

### Màn giáo viên
- Trang từng học viên: thêm khối "Lỗi hay gặp" (30 ngày, số lần theo loại, 10 mục nhiều nhất).
- Trang Phân tích: thêm khối "Lỗi chung của lớp": mỗi mục có số lần và số bạn mắc.

## 8. Bản ghi âm bài nói

- Sau khi nộp xong Shadowing câu, app tải bản ghi cuối của từng câu lên ở nền. Tải lỗi không ảnh hưởng bài nộp; màn hình báo "Chưa lưu được bản ghi" và có nút thử lại.
- Dùng kho file hiện có, loại `shadowing_audio` (database đã cho phép). Thêm liên kết tới bài và câu. Tối đa 2 MB/file, chỉ nhận WebM, MP4, Ogg, kiểm tra nội dung thật của file.
- **Chỉ chủ bản ghi và giáo viên được nghe.** Kiểm tra chủ sở hữu hiện chỉ áp cho ảnh minh chứng, phải mở rộng sang bản ghi.
- Tự xóa cả file lẫn dòng dữ liệu sau 30 ngày. Dọn khi backend khởi động, mỗi ngày một lần, và khi có bản ghi mới (backend có thể ngủ nên không chỉ dựa vào lịch).
- Trước khi ghi, học viên thấy: "Bản ghi được lưu 30 ngày để giáo viên nghe lại."
- Giáo viên nghe ở trang từng học viên, theo bài, bản mới nhất của mỗi câu.

## 9. Phiên âm

- Thống nhất **giọng Mỹ**: nhận giọng nói và giọng đọc ưu tiên của app đều là giọng Mỹ, và dữ liệu có giấy phép MIT. Bộ giọng Anh cùng nguồn dùng GPL 3.0 nên không chọn.
- Nguồn: `en_US` của `open-dict-data/ipa-dict`, khoảng 126.000 từ. Chia file nhỏ theo chữ cái đầu, tải khi cần, lưu để dùng offline. Có file ghi nguồn và giấy phép.
- Đổi ký hiệu sang kiểu học viên quen (`ɹ` → `r`, `ɫ` → `l`).
- Từ thiếu nhưng có từ gốc thì ghép đuôi đúng quy tắc: -s là /s/, /z/ hoặc /ɪz/; -ed là /t/, /d/ hoặc /ɪd/. Còn lại không hiện phiên âm. Bỏ việc gọi từ điển trên mạng.
- Từ chức năng (`the`, `to`, `can`...) hiện dạng yếu trong câu, dạng đầy đủ khi đứng một mình.
- Phiên âm giáo viên tự nhập ở thẻ từ vựng không đổi.

## 10. Dọn phần gây hiểu nhầm

- Viết lại câu: đổi nhãn điểm thành **"Đã dùng từ khóa"**, kèm "Chưa chấm ngữ pháp". Con số và dữ liệu không đổi. Áp dụng ở màn kết quả, xem lại bài và biểu đồ kỹ năng.
- Xóa `/api/transcribe`.
- Xóa trang kết quả Nghe chép không được liên kết và `/api/ai-feedback`. Màn kết quả ở mục 7 thay thế bằng lỗi thật. AI quay lại ở phần 3 với model đang được hỗ trợ và cách chấm có kiểm chứng.

## 11. Thứ tự giao

Mỗi bước chạy được độc lập:
1. Hàm chấm mới, Nghe chép và Nói dùng nó, màn kết quả đánh dấu từ sai, mục 10.
2. Lưu sự kiện lỗi, màn Sổ lỗi, khối của giáo viên.
3. Bản ghi âm.
4. Phiên âm.

## 12. Kiểm thử và tiêu chí xong

- Hàm chấm: thiếu từ đầu/giữa/cuối, thừa từ, câu rỗng, từ lặp, rút gọn, số, đuôi từ. Câu 10 từ thiếu từ đầu phải được 90; `student` cho `students` phải bị ghi là lỗi `ending` ở bài nghe.
- Backend: lỗi vẫn lưu khi giữ điểm cũ; nộp trùng không ghi đôi; học viên không đọc được sổ hoặc bản ghi của bạn khác; bản ghi quá 30 ngày bị xóa; "Xóa toàn bộ dữ liệu" xóa cả sổ lỗi và bản ghi.
- Trạng thái mục lỗi: đúng hai lần trong một ngày chưa tính là đã sửa; sai lại thì mở lại.
- Phiên âm: `used`, `booked`, `wanted`, `books`, `places` đúng; từ không có thì để trống.
- Test hiện có vẫn qua. Test sao chép cách chấm cũ (`shadowing-logic.test.mjs`) chuyển sang gọi hàm thật.
- Chạy thử thật trên máy tính và khung điện thoại; ghi âm cần thử thêm trên iPhone thật.

## 13. Em tự quyết, anh sửa nếu không hợp

- Điểm Nghe chép tính theo lần gõ đầu, thay cho trừ 20 điểm mỗi lần sai.
- Nghe chép yêu cầu đúng chính tả từng từ, giống bài thi IELTS.
- Lỗi được coi là đã sửa sau 2 ngày làm đúng.
- Bản ghi giữ 30 ngày. Phiên âm giọng Mỹ.
- Bỏ nhận xét AI trong phần này.

## 14. Để người làm quyết

Tên API và trường JSON, cách chia file từ điển, bố cục chi tiết theo bộ giao diện hiện có, cách truy vấn gộp lỗi.
