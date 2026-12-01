# Báo cáo nâng cấp Sảnh Nhiệm Vụ và Vocabulary

Sau khi chọn nhân vật, học viên vào **Sảnh Nhiệm Vụ** và bấm trực tiếp vào từng khu trên bản đồ pixel art. Hướng đầu tư chính là **VocabularyExercise** với trận đánh quái có diễn biến theo câu trả lời, đường đua có cả lượt đã chơi và mốc mô phỏng riêng cho học viên chưa hoàn thành bài. **Bảng Vàng** và **Ngôi Vua** lấy điểm từ thành tích đã xác nhận. Đợt đầu xử lý dữ liệu test còn sót để kho từ, lịch ôn và đường đua dùng đúng bộ từ. [Kế hoạch Vocabulary hiện tại](VOCABULARY_UI_PLAN.md) · [Cẩm nang UI 2D](PHONG_CACH_UI_2D_PIXEL_ART.md)

## 1. Xóa bài và dọn dữ liệu Spaced Repetition

### Phát hiện từ mã nguồn

| Hiện trạng | Hệ quả |
| --- | --- |
| Nút **Xóa bài** gọi API và đợi máy chủ trả kết quả. Backend xóa bản ghi bài. PostgreSQL xóa theo các bài nộp và phiên từ vựng gắn trực tiếp với mã bài. | Bản ghi bài gốc được xóa ở cơ sở dữ liệu. Vấn đề còn lại nằm ở những bản ghi có vòng đời riêng. [Lệnh xóa từ UI](../ENGLISHTRACKER_NEXTJS/src/lib/local-store.ts#L569) · [Dịch vụ bài tập](../ENGLISHTRACKER_BACKEND/src/main/java/com/englishtracker/service/AssignmentService.java#L179) · [Schema](../ENGLISHTRACKER_BACKEND/src/main/resources/db/migration/V1__init_schema.sql#L120) · [Schema phiên ôn](../ENGLISHTRACKER_BACKEND/src/main/resources/db/migration/V4__vocabulary_review_sessions.sql#L1) |
| Tạo hoặc sửa bài Vocabulary sẽ lưu thẻ vào `vocab_cards` theo từ đã chuẩn hóa. Kho này cũng nhận từ nhập độc lập. Phiên ôn cá nhân chọn thẻ đến hạn từ toàn bộ kho. | Thẻ chỉ sinh từ bài test vẫn có thể được chọn sau khi bài gốc bị xóa. Với từ trùng, dữ liệu test còn có thể ghi đè nghĩa hoặc ví dụ trong thẻ dùng chung. [Lưu thẻ từ bài](../ENGLISHTRACKER_BACKEND/src/main/java/com/englishtracker/service/AssignmentService.java#L168) · [Kho thẻ](../ENGLISHTRACKER_BACKEND/src/main/java/com/englishtracker/service/VocabularyService.java#L107) · [Chọn thẻ đến hạn](../ENGLISHTRACKER_BACKEND/src/main/java/com/englishtracker/service/VocabularySessionService.java#L58) |
| Bài ôn tự động đã phát hành (`daily-review-*`) giữ bản sao bộ từ. Xem trước lịch chỉ duyệt các ngày còn nguồn và hiện trả `deleteCount = 0`. | Khi xóa nguồn cuối cùng của một ngày, bản ôn đã phát hành có thể vẫn tồn tại. Đồng bộ Phase từ bản đó có thể tạo lại thẻ trong kho. [Xem trước và phát hành lịch ôn](../ENGLISHTRACKER_BACKEND/src/main/java/com/englishtracker/service/AssignmentService.java#L215) · [Đồng bộ Phase](../ENGLISHTRACKER_BACKEND/src/main/java/com/englishtracker/service/AssignmentService.java#L326) |

### Quy tắc xóa đề xuất

1. **Theo dõi nguồn của từng thẻ.** Ghi liên kết giữa thẻ và bài Vocabulary gốc hoặc lần nhập kho độc lập. Bài ôn tự động là dữ liệu sinh từ nguồn gốc. Nếu cùng từ có nhiều nguồn, lấy nghĩa và ví dụ từ nguồn còn hiệu lực khi nguồn cũ bị xóa.
2. **Xóa bài và dọn dữ liệu liên quan trong cùng giao dịch.** Rút liên kết nguồn của bài. Xóa vật lý thẻ chỉ còn nguồn từ bài vừa xóa, cùng tiến độ gắn với thẻ. Giữ thẻ có nguồn hợp lệ khác và tái tính phần tiến độ bị ảnh hưởng từ lịch sử còn lại. Áp dụng cùng quy tắc khi giáo viên sửa bài và bỏ một từ.
3. **Tính lại các bài ôn tự động bị ảnh hưởng.** Cập nhật bộ từ nếu còn nguồn hợp lệ. Xóa bài ôn chỉ chứa dữ liệu test đã xác nhận. Khi lịch ôn có cả dữ liệu thật, giữ lịch sử học hợp lệ và thay bộ từ cho lượt mở mới. Phiên đang mở chứa thẻ vừa bị xóa được yêu cầu tải lại trước khi lưu. Phiên cũ bị ảnh hưởng không được dùng làm Ghost hoặc tính điểm Bảng Vàng.
4. **Đồng bộ lại giao diện sau khi giao dịch thành công.** Tải lại danh sách bài, kho từ, tiến độ và ứng viên Ghost. Giáo viên thấy số thẻ xóa, số thẻ giữ vì dùng chung và số lịch ôn được cập nhật. Nếu giao dịch lỗi, UI báo lỗi và giữ trạng thái trước khi xóa.

**Dọn các bài test đã xóa trước đây.** Chạy kiểm kê trước với danh sách mã bài, thẻ hoặc đợt nhập test đã xác nhận. Bản xem trước liệt kê thẻ test còn trong kho, lịch ôn đã phát hành, tiến độ và phiên bị ảnh hưởng, đồng thời chỉ ra từ đang dùng chung. Dữ liệu cũ thiếu thông tin nguồn cần được đối chiếu trước khi xóa. Chạy dọn theo danh sách đã xác nhận rồi kiểm tra lại qua API kho từ, hàng ôn cá nhân, lịch ôn đã phát hành và Ghost Race. Các đợt QA sau dùng cơ sở dữ liệu local riêng. [Hướng dẫn chạy local](CHAY_LOCAL.md)

## 2. Sảnh Lobby là màn hình đầu tiên sau đăng nhập

Ảnh tham chiếu gợi ra một căn phòng nhìn từ trên xuống, có lối vào phía dưới, quầy trung tâm và các góc có công dụng riêng. Dùng bố cục đó để dựng sảnh của Tháp IELTS với vật liệu gỗ, thảm và biểu tượng của dự án. Chọn nhân vật xong, học viên xuất hiện ở lối vào và thấy bốn khu ngay trong khung. Luồng đăng nhập hiện đã đưa học viên về `/`, nơi đang hiển thị bản đồ Tháp. Đây là điểm đặt sảnh mới và giữ liên kết vào các tầng từ quầy nhiệm vụ. [Luồng đăng nhập](../ENGLISHTRACKER_NEXTJS/src/app/login/page.tsx#L26) · [Trang chủ](../ENGLISHTRACKER_NEXTJS/src/app/page.tsx#L3) · [Bản đồ hiện tại](../ENGLISHTRACKER_NEXTJS/src/components/map/QuestWorldMap.tsx#L68)

```text
┌─────────────────── SẢNH THÁP IELTS ───────────────────┐
│                                                      │
│  BẢNG THÔNG TIN         NHIỆM VỤ         BẢNG VÀNG    │
│  Ghim thông báo       Quầy nhận bài     Bục Ngôi Vua  │
│                                                      │
│                Nhân vật của học viên       VOCABULARY│
│                                          Cổng đấu    │
│                      Lối vào                         │
└──────────────────────────────────────────────────────┘
```

| Khu | Icon và vật thể | Thông tin thấy ngay | Bấm để mở |
| --- | --- | --- | --- |
| **Nhiệm vụ** | Cuộn giấy trên quầy tiếp nhận | Số bài chưa làm và bài gần nhất | Danh sách bài được giao, nút **Tiếp tục bài** và đường vào bản đồ Tháp |
| **Bảng thông tin** | Ghim hoặc chữ `i` trên bảng gỗ | Lịch hôm nay hoặc thông báo mới nhất | Thông báo lớp, lịch ôn và nút **Ôn từ đến hạn** |
| **Bảng Vàng** | Cúp cạnh bục, vương miện trên chân dung người dẫn đầu | Tên Vua, điểm tuần và hạng của bạn | Ranking, người ngay trên mình và thành tích có thể thách đấu |
| **Vocabulary** | Hai kiếm gỗ bắt chéo trên cổng đấu | Tên bộ đua chung và số đối thủ khả dụng | Chọn chế độ, xem mục tiêu và vào **VocabularyExercise** |

- Mỗi khu là một nút hoặc liên kết với vùng bấm bao quanh vật thể, có icon và nhãn chữ. Tab và Enter thao tác được. Bấm khu là mở thông tin ngay. Nhân vật quay về hướng vừa chọn để phản hồi.
- Màn hình rộng hiển thị trọn phòng. Điện thoại dùng bản đồ thu gọn và bốn nút bên dưới cùng tên với các khu. Nút **Vào đấu** vẫn dễ chạm khi người chơi chỉ muốn quay lại bộ vừa chơi.
- Ví dụ khi vừa đăng nhập, ở quầy thấy **2 nhiệm vụ**, bục Vua hiện **Minh · 460 điểm**, còn cổng đấu hiện **Thách đấu Linh · Phế Tích Mưa**. Chỉ hiển thị số hoặc mục tiêu khi đã có dữ liệu thích hợp.

### Bảng Vàng và Ngôi Vua

Máy chủ cộng điểm tốt nhất của học viên ở mỗi bộ đua xếp hạng trong tuần, tối đa 100 điểm mỗi bộ. Đua lại chỉ cộng phần cải thiện. **Vua** là người có tổng điểm tuần cao nhất. Nếu bằng điểm, người đạt tổng đó trước giữ vị trí. Tuần bắt đầu vào thứ Hai theo giờ Việt Nam. Lượt ôn SRS, bài test, lượt đồng bộ và mốc mô phỏng nằm ngoài Bảng Vàng. Có thể dùng lại cửa mở **Tháp Vinh Quang** cho bảng hiện tại, vốn đang dùng số bài nộp và điểm trung bình. [Bảng xếp hạng hiện tại](../ENGLISHTRACKER_NEXTJS/src/components/ui/StudentLeaderboardSection.tsx#L134) · [Tháp Vinh Quang](../ENGLISHTRACKER_NEXTJS/src/components/map/QuestWorldMap.tsx#L580)

Ví dụ Linh có 425 điểm tuần, bạn có 415. Nếu điểm tốt nhất của bạn ở bộ **Phế Tích Mưa** đang là 65, đạt 80 sẽ cộng 15 điểm và vượt Linh. Sảnh có thể hiện **Cần thêm 11 điểm để vượt Linh** kèm nút **Đua lại Phế Tích Mưa** khi bộ này còn đủ điểm để vượt. Nếu chưa có ai hoàn thành bộ, ưu tiên lời mời **Lập thành tích đầu tiên** hoặc **Vượt mốc mô phỏng**. Phòng chiến tích lưu các Vua tuần trước có thể làm sau khi sảnh và lượt đua đã vận hành ổn định.

## 3. VocabularyExercise theo nhịp một trận đấu

**Hướng đề xuất là Quái giữ cổng Phế Tích.** Cảnh hiện đã có động tác nghe, né và phản công. Nâng cấp thành diễn biến có trạng thái lưu suốt lượt. Lá chắn đá nứt dần, quái lùi qua từng mốc và hình dạng cổng ở cuối trận phản ánh số câu người chơi xử lý. Giữ một quái với ba tư thế rõ ràng để làm tốt phản ứng va chạm trước khi thêm quái mới. [Cảnh hiện tại](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/VocabularyScene.module.css#L88) · [VocabularyExercise](../ENGLISHTRACKER_NEXTJS/src/components/exercises/VocabularyExercise.tsx#L91)

### Vào trận, vượt mốc và kết thúc

| Nhịp | Người chơi nhìn thấy | Hành động hoặc kết quả |
| --- | --- | --- |
| **Trước trận** | Bộ **Phế Tích Mưa**, 10 từ, chế độ Nghe–gõ và một đối thủ chính. Ví dụ **Linh · Lượt đã chơi · 8/10 · 1:32** hoặc **Linh · Mốc mô phỏng · 1:32**. | Bấm **Bắt đầu đua** để chốt bộ, thứ tự câu, đối thủ và thời điểm bắt đầu. Phần xem trước đứng ngoài thời gian đua. |
| **Đầu trận** | Quái dựng khiên, trên cổng có các ấn đá. Mỗi lần đánh đúng, vết nứt lưu lại qua câu kế. | Học viên nhận ra câu trả lời của mình đang làm trạng thái trận thay đổi. |
| **Giữa trận** | Khi người học hoàn thành khoảng nửa bộ, cửa chuyển sang sân trong. Quái lùi, làn đua vẫn giữ khoảng cách và mốc đã qua. | Đợt đầu dùng hai mốc theo số từ hoàn thành, chẳng hạn `5/10` và `10/10`. Khi Ghost vượt mốc, hiện tên và khoảng cách cạnh làn một lần. |
| **Cuối trận** | Với Nghe–gõ, cổng mở khi đủ ấn đã phá hoặc khôi phục. Trong Trắc nghiệm, câu sai để lại ấn chưa phá và quái còn đứng giữ cổng cho đến lượt sau. | Hiện kết quả học, kết quả đua, mốc cần gỡ, **Đua lại cùng bộ** và **Ôn từ sai**. |

### Phản ứng theo câu trả lời

| Tình huống | Trận đấu phản ứng thế nào | Điều được ghi nhận |
| --- | --- | --- |
| **Nghe hoặc đọc gợi ý** | Quái nhấc khiên, nhân vật vào thế thủ. Khi đang phát âm, cảnh giữ nhịp nhẹ và các hiệu ứng âm thanh chờ giọng đọc kết thúc. | Phím nghe lại và ô gõ ở cùng vùng thao tác. |
| **Đúng ngay** | Nhân vật bước tới, đòn chạm vào khiên, quái giật lùi và ấn của từ đó vỡ. Ba lần đúng liên tiếp có thể dùng một đòn phản công mạnh hơn về hình ảnh. | Cộng một câu đúng ngay và một mốc tiến độ. Chuỗi đúng chỉ đổi phản hồi hình ảnh. |
| **Sai ở Nghe–gõ** | Quái chặn đòn, ấn còn nguyên. Giữ đúng vị trí từ đang đấu trên đường đua. | Hiện lỗi chính tả và cho gõ lại ngay. Thời gian tiếp tục chạy trong lượt đua. |
| **Sửa đúng ở Nghe–gõ** | Ấn sáng màu hổ phách, nhân vật đi qua chỗ bị chặn. | Tính từ đó hoàn thành một lần, vẫn giữ thông tin đã từng sai. Vòng ôn lại từ sai chạy sau khi chốt thời gian đua. |
| **Chọn sai ở Trắc nghiệm** | Quái đỡ đòn và ấn tối đi. Người chơi được xem đáp án đúng rồi chuyển câu. | Tính câu đã trả lời trên làn đua. Điểm đúng giữ nguyên. |

Thoát phản hồi để chuyển câu bằng Enter hoặc nút **Tiếp** ngay. Khi sang từ mới, dừng hiệu ứng của từ cũ và giữ nguyên tiến độ cổng. Cảnh thu gọn khi bàn phím điện thoại mở để ô nhập, nút nghe và lỗi chính tả còn trong tầm nhìn. Bật giảm chuyển động sẽ thấy tư thế tĩnh, mốc và thông báo bằng chữ.

### Màn kết quả giúp người chơi biết cách gỡ

- Với **lượt đã chơi**, so số từ đúng ngay trước. Ví dụ **Bạn 7/10 · Linh 8/10. Đúng thêm một từ để hòa điểm.** Chỉ sau khi hòa điểm mới dùng thời gian phân thắng thua, chẳng hạn **Cùng 8/10 · chậm hơn 4,2 giây**.
- Với **mốc mô phỏng**, hiện **Bạn 1:28 · vượt mốc của Linh 4 giây**, kèm độ chính xác của riêng người chơi. Nếu lượt của người chơi đủ điều kiện xếp hạng, Bảng Vàng dùng điểm đã chấm của lượt đó.
- Trên đường đua, thông báo **Sau 1 từ** hoặc **Đang dẫn 1 từ** theo các mốc đã hoàn thành, chỉ cập nhật khi khoảng cách hoặc thứ tự đổi. Kết quả lưu được phân biệt với vị trí tạm thời theo nhịp chạy. Nếu một đối thủ mới lưu lượt trong lúc trận đang diễn ra, trận kế tiếp mới lấy dữ liệu đó.

## 4. Ghost Race có mốc riêng cho từng học viên

### Những gì đã có trong mã

- Cấu hình giáo viên đã có `minSecPerWord`, `maxSecPerWord` và `seedModifier`. Luồng thống kê cũ lấy trung bình khoảng tốc độ rồi gán cùng thời gian cho mọi học viên chưa có lượt. Luồng Ghost Race đang hiển thị dùng phiên đã hoàn thành phù hợp, nên có thể không thấy làn khi cả lớp chưa nộp bài. [Hộp cấu hình](../ENGLISHTRACKER_NEXTJS/src/components/modals/GhostPaceModal.tsx#L24) · [Tốc độ mô phỏng cũ](../ENGLISHTRACKER_BACKEND/src/main/java/com/englishtracker/service/GamificationService.java#L242) · [Ghép Ghost hiện tại](../ENGLISHTRACKER_BACKEND/src/main/java/com/englishtracker/service/VocabularySessionService.java#L77)
- Ghost thật phải cùng bộ từ và chế độ. Bài được giao yêu cầu thêm cùng mã bài. Lượt đồng bộ và dữ liệu thiếu thời gian hợp lệ không đủ điều kiện. Vì hàng SRS cá nhân thường khác nhau, dùng **bộ đua chung** đã duyệt làm nơi thi điểm. Áp dụng mốc mô phỏng cho bộ chung và bài Vocabulary được giao có bật đua. Hàng ôn đến hạn tiếp tục theo tiến độ cá nhân. [Lọc và dựng làn đua](../ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/GhostRunnerTrack.tsx#L26)

### Tính thời gian từ mức chung giáo viên đặt

1. Máy chủ lấy dải tốc độ giáo viên đã đặt. Với 10 từ và dải **8–12 giây/từ**, thời gian mô phỏng của cả lớp nằm trong **1:20–2:00**. Một bài ngắn hơn tự có dải tổng thời gian ngắn hơn.
2. Khi mở bài đua, máy chủ dùng mã học viên, mã bài hoặc bộ từ, phiên bản, chế độ và `seedModifier` để xếp danh sách học viên của bài theo thứ tự ổn định. Phân mỗi học viên vào một mốc riêng trong dải. Với năm học viên, một cách chia đều là `1:20`, `1:30`, `1:40`, `1:50` và `2:00`. Nếu dải hẹp, dùng phần mười giây để hiển thị mốc khác nhau. Với một học viên, dùng mốc giữa dải.
3. Cùng một học viên, cùng bài và phiên bản sẽ có cùng mốc dù người xem khác nhau hoặc tải lại trang. Chốt mức chung và các mốc khi mở bộ đua. Học viên đến sau nhận một mốc còn trống. Khi giáo viên đổi mức chung hoặc đổi bộ từ, áp dụng cho phiên bản đua tiếp theo.
4. Từ tổng thời gian, tạo các mốc qua từng từ theo nhịp hơi khác nhau, chẳng hạn chậm ở giữa rồi tăng dần về cuối. Các mốc luôn tăng và mốc cuối bằng thời gian đã gán. Ghost có lượt đã chơi dùng mốc hoàn thành thật nếu đã lưu. Lượt cũ chỉ có tổng thời gian dùng nội suy và hiện **Nhịp ước tính**.

| Dữ liệu của học viên trong đúng bài, phiên bản và chế độ | Làn hiển thị | Bảng kết quả |
| --- | --- | --- |
| Có lượt hoàn thành hợp lệ | **Linh · Lượt đã chơi · 8/10 · 1:32** | So điểm, rồi so thời gian nếu hòa điểm |
| Chưa có lượt hoàn thành hợp lệ | **Minh · Mốc mô phỏng · 1:40** | So với mốc `1:40`. Điểm, hạng và lịch sử của Minh chờ lượt đã chơi |
| Đã có lượt hợp lệ sau khi một trận khác bắt đầu | Trận đang chạy giữ mốc đã chốt. Lượt kế tiếp dùng **Lượt đã chơi** | Cập nhật thành tích thật sau khi máy chủ xác nhận lưu |

Tối đa ba đối thủ, một làn mỗi học viên. Khi người chơi chọn một bạn cụ thể, giữ bạn đó làm đối thủ chính. Các làn còn lại ưu tiên lượt đã chơi hợp lệ rồi bổ sung mốc mô phỏng gần mục tiêu. Loại chính người đang chơi khỏi danh sách đối thủ. Lớp chỉ có một học viên hiển thị kỷ lục cá nhân hoặc nút **Lập mốc đầu tiên**.

### Nối vào luồng hiện tại

- Từ Lobby, người học chọn **Vocabulary**, xem trước bộ từ và đối thủ, rồi vào bài. Nút **Thách đấu** ở Bảng Vàng mở cùng màn xem trước với đối thủ đã chọn. Bộ chung thử trước một phiên bản 8–10 từ ở Nghe–gõ. Mở Trắc nghiệm bằng phiên bản hoặc chế độ xếp hạng riêng. Cùng bộ và chế độ dùng cùng thứ tự câu và quy tắc chấm.
- `VocabularySessionService` trả danh sách đối thủ đã chốt theo phiên. Mỗi đối thủ có loại `recorded` hoặc `simulated`, tổng thời gian và mốc từng từ nếu có. Điểm của đối thủ chỉ lấy từ lượt đã xác nhận. Backend xếp hạng và lưu kết quả khi nhận bài hợp lệ, dùng cùng mã phiên khi gửi lại. [Dữ liệu đối thủ hiện tại](../ENGLISHTRACKER_BACKEND/src/main/java/com/englishtracker/dto/TrackingAndVocabDtos.java#L48)
- `VocabularyExercise` giữ trạng thái trận và kết quả đua. `DictationBlock` và `TestBlock` tiếp tục nhận đáp án, phát tín hiệu hoàn thành từng từ. `VocabularyScene` dùng tín hiệu đó để đổi tư thế, ấn và cổng. `GhostRunnerTrack` hiển thị đúng loại làn. Chốt thời gian đua ở câu cuối của vòng chính và lưu mốc đó cùng phiên. Các thao tác xem tổng kết, ôn từ sai hoặc gửi lại khi mất mạng diễn ra sau mốc kết thúc. [Chốt phiên phía giao diện](../ENGLISHTRACKER_NEXTJS/src/components/exercises/VocabularyExercise.tsx#L142)

## 5. Thứ tự triển khai và nghiệm thu

| Đợt | Việc thực hiện | Khi nào đạt |
| --- | --- | --- |
| **1. Khôi phục dữ liệu sạch** | Bổ sung nguồn thẻ, sửa xóa bài và tính lại lịch ôn, kiểm kê dữ liệu test cũ. | Xóa từ riêng của bài test khỏi DB, kho từ, phiên ôn mới và lịch đã phát hành. Giữ từ dùng chung có nguồn hợp lệ. Đồng bộ Phase không tạo lại từ đã xóa. |
| **2. VocabularyExercise và Ghost Race** | Dựng một cổng, một quái, hai mốc tiến độ, ghép lượt đã chơi và mốc riêng cho học viên chưa hoàn thành. | Từ đúng ngay phá ấn, câu sai chặn đòn, sửa đúng mở đường. Kiểm tra cả lớp chưa chơi, có một lượt thật, có hơn ba đối thủ và đổi cấu hình giữa lượt. Mốc khác nhau, ổn định sau tải lại, đổi sang lượt thật ở trận sau và không sinh điểm cho làn mô phỏng. |
| **3. Sảnh Lobby và Bảng Vàng** | Đặt sảnh sau đăng nhập, nối bốn khu, hiện Bảng Vàng, Vua và nhiệm vụ vượt hạng. | Học viên vào sảnh, nhận đúng bài từ quầy, mở bảng thông tin, xem hạng và thách đấu trong hai thao tác. Kết quả thật có thể đổi ngôi. Kiểm tra điện thoại, bàn phím và giảm chuyển động. |

Trong tuần thử đầu, đo riêng tỉ lệ lượt có Ghost đã chơi và tỉ lệ lượt dùng mốc mô phỏng. Đọc kèm số lần đua lại sau khi bị vượt, số từ đúng ngay và tỉ lệ hoàn thành để chọn nhịp đua phù hợp với lớp.

Báo cáo ghi phương án thiết kế và các điểm nối trong mã nguồn. Danh sách dữ liệu test thực tế cần đối chiếu trước khi triển khai đợt dọn dữ liệu.

## Thao tác trong bản triển khai

- Học viên vào `/` để mở Sảnh Tháp IELTS. Quầy Nhiệm vụ dẫn đến bản đồ Tháp tại `/student`. Bảng thông tin hiển thị bài trong lịch hôm nay và số từ đến hạn.
- Giáo viên mở **Kho từ vựng & Spaced Repetition** để phát hành bộ đua chung từ một bài Vocabulary đang hiển thị. Bộ đua dùng tối đa 10 từ hợp lệ theo thứ tự của bài. Công tắc đua của bài được giao hoạt động độc lập với bộ chung.
- Đối chiếu các UUID thẻ test cũ rồi gửi `POST /api/v1/admin/legacy-vocabulary/preview` với `cardIds`. Kết quả liệt kê nguồn, bài ôn, tiến độ và phiên liên quan. Để dọn các thẻ đủ điều kiện, gửi `POST /api/v1/admin/legacy-vocabulary/cleanup` với `cardIds` đã xác nhận và `teacherPassword`. Máy chủ từ chối cả đợt nếu có thẻ dùng chung, thẻ không còn tồn tại hoặc thẻ có nguồn độc lập đang dùng.
- Các lần nhập kho mới trả `batchId` để đối chiếu nguồn gốc. API dọn lịch sử xác nhận theo UUID thẻ vì tiến độ của các đợt nhập cũ chưa có mã đợt.
