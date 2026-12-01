# Brainstorm và kế hoạch UI 2D cho Vocabulary Shadowing

## Thứ tự đầu tư

| Ưu tiên | Bài tập | Trải nghiệm chính |
| --- | --- | --- |
| 1 | **Nghe–gõ từng từ vựng** | Nghe phát âm rồi gõ từ hoặc cụm từ. Dành phần lớn công sức thiết kế cho cảnh 2D, thao tác nghe lại và nhịp sửa lỗi. |
| 2 | **Multiple Choice** | Đọc gợi ý, chọn từ bằng bàn phím hoặc cảm ứng. Dùng lại cảnh và nhân vật, với phản hồi ngắn theo từng câu. |

Thứ tự trên là thứ tự đầu tư UI. Theo lựa chọn đã chốt, ôn tự chọn vẫn mở **Multiple Choice** trước, với nút **Nghe–gõ** dễ thấy để đổi ngay đầu lượt. Đường vào bài được giao có yêu cầu Nghe–gõ mở đúng chế độ được giao.

## Brainstorm cảnh 2D

| Ý tưởng | Một lượt trông như thế nào | Hợp nhất với |
| --- | --- | --- |
| **Hộ vệ phế tích rừng** | Nhân vật chibi đối mặt quái rêu. Khi nghe, nhân vật tập trung và quái chuẩn bị đòn. Đúng lần đầu thì phản công. Sai thì lùi né, xem lỗi và thử lại. Sửa đúng thì tiến tới, khép lại thử thách của từ. | Nghe–gõ. Có đủ nhịp cho cả lượt đúng ngay và lượt cần sửa. |
| **Băng qua cầu đá** | Mỗi từ hoàn thành mở một đoạn cầu. Nhân vật chạy qua đoạn vừa mở. Từ cần ôn lại xuất hiện ở chặng tiếp theo. | Ghost Race. Tiến độ dễ đọc, nhưng phản hồi khi gõ sai ít rõ nét hơn đấu trường. |
| **Giải mã phù văn** | Nhân vật nghe tiếng vọng để khôi phục phù văn. Khi sửa đúng, phù văn sáng lên và cổng tiếp theo mở. | Một cảnh ít chuyển động, hợp lượt ôn yên tĩnh. |

**Đề xuất cho bản đầu** là làm **Hộ vệ phế tích rừng** theo phong cách pixel art chibi. Lấy tiến độ nhìn thoáng của cầu đá cho làn Ghost Race. Dùng một cảnh, một nhân vật chính và một quái để đầu tư kỹ vào các tư thế nghe, né, phản công và hồi phục. Phần bài tập dùng chữ và điều khiển rõ ràng theo [cẩm nang UI 2D pixel art của dự án](PHONG_CACH_UI_2D_PIXEL_ART.md).

## Ưu tiên 1 — Nghe–gõ từng từ vựng

Cảnh phía trên có nhân vật ở trái, quái ở phải và số từ đã hoàn thành. Phía dưới là nút **Nghe lại**, ô nhập, nút **Kiểm tra** và vùng sửa chính tả. Trên điện thoại, cảnh thu thấp khi bàn phím mở để ô nhập và phản hồi còn trong tầm nhìn.

| Người học làm gì | Cảnh phản hồi thế nào | Phần bài tập hiển thị gì |
| --- | --- | --- |
| Nghe từ hoặc nghe lại | Nhân vật lắng nghe. Quái chuyển động nhẹ tại chỗ. | Trạng thái đang phát và ô nhập giữ nguyên. |
| Gõ đáp án | Nhân vật vào tư thế thủ. | Con trỏ ở ô nhập. Người học tự chọn lúc gửi. |
| Đúng lần đầu | Nhân vật né rồi phản công. | Xác nhận đúng, phát âm lại theo luồng hiện tại và chuyển từ. |
| Gõ sai | Nhân vật lùi né một nhịp. | Dùng phần so sánh ký tự và gợi ý hiện có. Cho phép bỏ qua hiệu ứng để gõ lại ngay. |
| Sửa đúng | Nhân vật trở lại vị trí và tiến lên. | Xác nhận đã sửa đúng. Giữ thông tin số lần thử để tính kết quả và lịch ôn. |
| Bắt đầu vòng ôn lại | Quái lùi về phía cổng. Nhân vật tiến đến vòng tiếp theo. | Hiện số từ cần ôn lại và nút bắt đầu vòng. |

Ví dụ với từ **accommodate**, khi gõ **acommodate**, nhân vật lùi né và khung sửa làm nổi bật chữ **c** bị thiếu. Khi anh gõ lại đúng, nhân vật tiến lên và bài chuyển từ theo luồng hiện tại. Cảnh kể lại thao tác vừa diễn ra. Người học có thể nghe lại hoặc suy nghĩ theo nhịp riêng.

- Nối chuyển động với kết quả từ `DictationBlock`. Dùng lại logic phát âm, số lần thử, sửa chính tả và vòng ôn từ sai. Sự kiện của cảnh cần gắn với đúng từ và lần gửi để hiệu ứng cũ kết thúc khi câu mới xuất hiện.
- Giữ âm thanh từ vựng rõ khi có hiệu ứng. Dùng trạng thái bằng chữ cho đúng, sai và đã sửa. Khi bật giảm chuyển động, đổi tư thế tĩnh và giữ đủ phản hồi.
- Cuối lượt, ưu tiên số từ đúng ngay và danh sách từ cần ôn lại. Kết quả Ghost Race nằm sau phần học tập.

## Ưu tiên 2 — Multiple Choice

- Dùng cùng nền, nhân vật và trạng thái phản công. Bên dưới chỉ hiện một gợi ý và các phương án của câu đang làm. Hỗ trợ chạm hoặc phím `1–4` và `A–D` tương ứng với số lựa chọn thực tế.
- Chọn đúng thì nhân vật phản công. Chọn sai thì nhân vật né và bài hiển thị đáp án đúng. `Enter` hoặc **Tiếp** chuyển câu ngay cả khi hoạt ảnh còn chạy.
- Gắn vào `TestBlock` của bài từ vựng. Giữ cách tính điểm và dữ liệu thẻ đang dùng. Tổng kết hiển thị số câu đúng và danh sách từ chọn sai.

## Ghost Race — Đua với lượt đã chơi của học viên thật

- Ra mắt cùng Nghe–gõ, sau đó mở sang Multiple Choice. Đặt tối đa ba đối thủ trên các làn nhỏ sát mép dưới cảnh. Mỗi làn có avatar, tên hiển thị và nhãn **Lượt đã chơi**. Trên điện thoại có thể thu gọn về một hàng phía dưới cảnh.
- Ghép theo **cùng chế độ và cùng bộ từ**, kể cả khi thứ tự từ khác nhau. Với bài được giao, yêu cầu thêm cùng mã bài. Chọn một thành tích của mỗi học viên theo điểm cao nhất rồi đến thời gian ngắn nhất. Chỉ dùng lượt hợp lệ có thời gian thực và đủ dữ liệu đối chiếu. Bỏ qua lượt của người đang học và lượt đồng bộ bởi giáo viên.
- Người học tiến theo số từ riêng biệt đã hoàn thành. Một từ thử nhiều lần hoặc lặp lại trong vòng sửa vẫn tính một lần trên làn. Đối thủ di chuyển theo nhịp ước tính từ tổng thời gian đã lưu. Bảng kết quả xét độ chính xác trước và thời gian sau.
- Chốt đối thủ khi bắt đầu để làn đua ổn định suốt lượt. Nếu thiếu dữ liệu phù hợp hoặc tải chậm, vào bài ngay và dùng phần tiến độ cá nhân. Ghép đúng bộ từ có thể cho ít đối thủ trong hàng ôn cá nhân.
- Một ý tưởng cho đợt sau là **bộ từ đua chung** có sẵn mỗi ngày để dễ gặp lượt thật hơn. Đưa lựa chọn này ra ngoài hàng từ đến hạn cá nhân.

## SRS và lưu lượt

1. Phiên ôn tự chọn lấy danh sách thẻ đến hạn do máy chủ chốt. Cho đổi chế độ trước khi bắt đầu để mỗi lượt lưu được chế độ, bộ thẻ và cách chấm tương ứng.
2. Khi nộp, máy chủ đối chiếu đáp án với danh sách đã chốt, lưu một kết quả cho mỗi thẻ cùng dữ liệu cần thiết để tính chính xác và cập nhật SRS bằng quy tắc hiện có. Với Nghe–gõ, giữ thông tin đúng ngay và sửa đúng để tính đúng độ chính xác.
3. Lưu bằng mã phiên duy nhất. Khi nộp lỗi, giữ câu trả lời và gửi lại với cùng mã. Lịch sử phiên ôn phải tham gia tái tính SRS theo thứ tự thời gian để tiến độ đúng sau khi đồng bộ.
4. Lượt được giao đi theo luồng nộp của bài và lưu thông tin chế độ, bộ từ đã xác nhận để dùng cho Ghost Race. Dữ liệu cũ chỉ tham gia khi có đủ thông tin đối chiếu.

## Trình tự triển khai và nghiệm thu

| Đợt | Việc thực hiện | Tiêu chí nghiệm thu |
| --- | --- | --- |
| 1. Nghe–gõ | Làm cảnh, nối `DictationBlock` và thử cả vòng sửa từ. | Nghe lại, gõ sai, sửa đúng, chuyển từ và ôn lại đều giữ nhịp. Bàn phím điện thoại vẫn chừa chỗ cho ô nhập và nút nghe. Bật giảm chuyển động vẫn hiểu toàn bộ phản hồi. |
| 2. SRS và Ghost Race | Nối lưu phiên và chọn lượt đã chơi cho Nghe–gõ. | Ôn từ nhiều bài cập nhật đúng từng từ. Gửi lại chỉ lưu một lượt. Tái tính SRS cho cùng tiến độ. Kiểm tra khi có 0, 1 hoặc hơn 3 đối thủ, khi khác bộ từ hoặc chế độ, và khi bằng điểm. |
| 3. Multiple Choice | Dùng lại cảnh và làn đua cho `TestBlock`. | Chọn được bằng cảm ứng và bàn phím ngay cả khi có ít hơn bốn phương án. Chuyển câu nhanh vẫn phản hồi đúng. Bài giao bắt buộc Nghe–gõ đi đúng luồng. |

Bản vẽ nhân vật, chiều cao cảnh khi bàn phím điện thoại mở và độ rõ của âm thanh cần được xác nhận trên bản chạy thử.
