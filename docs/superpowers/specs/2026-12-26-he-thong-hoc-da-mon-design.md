# Brainstorm: một hệ thống học cho nhiều môn và nhiều ngôn ngữ

Trạng thái: **đề xuất, chờ anh chọn hướng**. Chưa xây phần nào của tài liệu này.

## Mục tiêu
Thêm một môn hay một ngôn ngữ mới chỉ cần **nhập nội dung và chọn cấu hình**, không phải viết code. Phương pháp học nào đã có thì dùng lại được ngay.

## Phương pháp và chỗ đứng hiện tại
| Phương pháp | Vì sao hiệu quả | Trong app hiện nay |
|---|---|---|
| Nhớ chủ động (tự gõ, tự nói ra) | Nhớ lại khó hơn nhận ra, nên nhớ lâu hơn | Có: gõ từ, điền từ |
| Lặp lại ngắt quãng | Ôn đúng lúc sắp quên | Có: 5 bậc 1/3/7/14/30, chỉ cho từ vựng |
| Dictation | Luyện tai và chính tả cùng lúc | Có |
| Shadowing | Phát âm, nhịp | Có |
| Feynman (giảng lại) | Lộ ra chỗ tưởng hiểu mà chưa hiểu | Mới thêm, bản đầu |
| Sổ lỗi, làm lại đến khi đúng | Dồn sức vào chỗ yếu | Có |
| Xen kẽ dạng bài | Phải tự nhận ra nên dùng cách nào | Chưa |
| Tự hỏi "vì sao", cho ví dụ của mình | Gắn kiến thức mới vào cái đã biết | Chưa |

## Chỗ đang gắn cứng với tiếng Anh
- Giọng đọc và nhận dạng giọng nói: `en-US`/`en-GB` ở 3 file.
- Chấm chữ: nhiều bộ lọc chỉ giữ `a-z0-9`. Tiếng Trung, Nhật, Hàn sẽ bị xoá sạch; tiếng Pháp, Đức mất dấu ở một số chỗ.
- Luật rút gọn, số, chính tả Anh/Mỹ trong bộ chấm dictation.
- Phiên âm IPA tiếng Anh, giọng TTS tiếng Anh.
- Dữ liệu không có trường "môn" hay "ngôn ngữ".

## Ba hướng
| Hướng | Được | Mất |
|---|---|---|
| A. Thêm "ngôn ngữ" vào từng tính năng hiện có | Nhanh cho ngôn ngữ thứ hai | Mỗi môn mới lại sửa khắp nơi |
| **B. Lõi chung "thẻ học", tính năng cũ chuyển dần sang (khuyên dùng)** | Thêm môn chỉ cần dữ liệu; làm từng bước, app vẫn chạy | Phải thiết kế kỹ lõi trước |
| C. Viết app mới | Sạch | Mất nhiều tháng, bỏ phần đã ổn |

## Lõi đề xuất (hướng B)
1. **Bộ thẻ** (`deck`): tên, môn, ngôn ngữ, người được học.
2. **Thẻ** (`item`): mặt hỏi, các đáp án chấp nhận, giải thích, âm thanh hoặc ảnh, loại đáp án (một từ, câu, đoạn, chọn).
3. **Nhật ký ôn** chung: thẻ, phương pháp, kết quả, có dùng gợi ý không, thời điểm. Một bộ lịch ôn duy nhất đọc nhật ký này.
4. **Phương pháp là mô-đun**: gõ đáp án, điền chỗ trống, nghe chép, nói theo, giảng lại. Mỗi mô-đun khai báo nó dùng được với loại thẻ nào và trả về cùng một kiểu kết quả.
5. **Hồ sơ ngôn ngữ**: giọng đọc, mã nhận dạng giọng nói, cách tách từ, cách chuẩn hoá để so đáp án. Môn không phải ngôn ngữ thì bỏ trống.
6. **AI** dùng chung cổng đã có: chấm, giải thích, soạn nháp thẻ từ tài liệu (người dạy duyệt trước khi dùng).

Định dạng nhập chung: CSV/JSON gồm `deck, subject, language, prompt, answers, explanation, media`.

## Lịch ôn
Hiện là 5 bậc cố định. [FSRS](https://github.com/open-spaced-repetition/free-spaced-repetition-scheduler) (giấy phép MIT) tính khoảng cách theo từng thẻ và từng người. Đề xuất: ghi nhật ký ôn đủ chi tiết trước, chạy FSRS song song vài tuần để so, rồi mới quyết định đổi.

## Lộ trình
| Bước | Làm gì | Kết quả thấy được |
|---|---|---|
| 1 | Hồ sơ ngôn ngữ, sửa bộ lọc chỉ nhận `a-z` | Học được bộ từ vựng ngôn ngữ thứ hai |
| 2 | Bộ thẻ chung + nhập CSV | Học môn bất kỳ bằng thẻ hỏi đáp |
| 3 | Nhật ký ôn và lịch ôn chung | Một hàng "đến hạn" cho mọi thứ |
| 4 | Giảng lại lưu trên máy chủ, gắn với thẻ; xen kẽ dạng bài | Feynman thành một phần của lịch ôn |
| 5 | Chạy thử FSRS | Số liệu để chọn lịch ôn |

## Câu cần anh trả lời trước khi làm bước 1
- Ngôn ngữ hoặc môn nào đầu tiên?
- Vẫn chỉ lớp của anh (khoảng 10 người), hay sau này mở cho nhiều lớp, nhiều giáo viên? Câu này quyết định cách phân quyền và chi phí.
