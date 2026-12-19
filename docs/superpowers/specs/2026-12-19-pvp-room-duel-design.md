# Thiết kế: Đấu từ vựng online 1v1 (PvP) bằng mã phòng

Ngày: 2026-12-19 · Trạng thái: chờ anh duyệt

## 1. Vì sao làm

Học sinh luyện từ vựng một mình với hero đánh boss. Anh muốn thêm cảm giác **đối kháng thật giữa hai bạn**, để có thêm lý do luyện từ: ai nhận ra từ nhanh hơn thì tấn công người kia.

Thước đo thành công: học sinh luyện thêm từ vì muốn thắng bạn, không chỉ là số trận đã chơi.

## 2. Mục tiêu, không mục tiêu, điều không được xảy ra

**Mục tiêu (bản đầu)**
- Hai học sinh đấu trực tiếp trong một phòng, vào bằng **mã phòng** hoặc chọn từ **danh sách phòng** đang chờ.
- Góc nhìn **toàn cảnh** làm mặc định: thấy cả hai hero và hai thanh máu. Khi ra đòn mạnh hoặc ulti thì máy quay **phóng cận cảnh** (như màn cắt cảnh hiện có). Hero đối thủ chọn hiển thị cho bên kia thấy.
- Thắng thua bằng **thanh máu**. Câu đúng trước sẽ trừ máu đối thủ.
- Câu hỏi giống nhau cho cả hai, gợi ý **lộ dần theo tầng**.
- Thắng và thua đều nhận điểm kinh nghiệm và vật phẩm từ hệ thống hiện có (người thua nhận ít hơn).

**Không mục tiêu (để sau)**
- **Ghép ngẫu nhiên** (hàng chờ). Lõi trận đấu phải thiết kế để gắn thêm cổng này mà không viết lại.
- Bảng xếp hạng PvP riêng, đấu nhóm trên 2 người, khán giả.
- **Chat tự do:** không làm, kể cả về sau (chỉ dùng biểu cảm có sẵn nếu cần), để bảo vệ học sinh.
- Các chế độ nhiều người và sảnh đi lại, xem mục 8 (lộ trình). Mỗi cái có thiết kế riêng.

**Điều không được xảy ra**
- Client tự báo thắng hoặc sửa kết quả.
- Người có mạng tốt luôn thắng chỉ vì độ trễ.
- Trận treo vì không ai trả lời được.
- Phát câu hỏi trống vì thẻ từ thiếu dữ liệu.

## 3. Ràng buộc đã thấy trong repo

- Backend Spring Boot + Postgres, **chưa có WebSocket**. Cần thêm phụ thuộc.
- Frontend Next.js, triển khai riêng (Vercel). Kết nối realtime đi thẳng tới backend, nên cần `wss` và CORS cho kết nối đó.
- Hệ thống chiến đấu hiện có (`combat-engine.ts`, `DictationBlock.tsx`, `BattleVfxCanvas`, hero, ulti) có thể tái dùng phần hình ảnh. Đây là chế độ một người, nên cần tách phần "ai đánh ai" khỏi nguồn đòn đánh.
- Thẻ từ (`vocab_cards`) có `word`, `phonetic`, `synonyms`, `meaning`, `example`, `audioUrl`, nhưng không thẻ nào đảm bảo đủ cả. Mỗi thẻ có `sources` cho biết thuộc bài nào (`assignment:...`).
- Đã có XP, gacha, rank và `GamificationService`. Cách tính thưởng PvP phải đi qua các cơ chế này.

## 4. Các cách xây dựng đã cân nhắc

| Cách | Ưu | Nhược | Quyết định |
|---|---|---|---|
| **A. WebSocket (STOMP) trong Spring Boot hiện có**, trạng thái trận trong bộ nhớ, Postgres chỉ lưu kết quả | Không thêm hạ tầng, dùng chung JWT, độ trễ thấp nên công bằng | Một instance; server khởi động lại thì mất trận đang chạy | **Chọn** |
| B. REST + SSE (server đẩy, client gửi đáp án bằng POST) | Đơn giản, dễ qua proxy | Mỗi đáp án một request nên chậm và lệch hơn | Không chọn |
| C. Dịch vụ realtime bên ngoài | Làm nhanh | Thêm hạ tầng, tách xác thực, thêm chi phí | Không chọn |

Cách A được chọn là quyết định của người thiết kế (hội đồng), anh chưa phản đối. Lõi trận đấu phải nằm sau một giao diện lưu trạng thái, để có thể chuyển sang Redis nếu cần mở rộng.

## 5. Thiết kế

### 5.1 Phòng và vòng đời
1. **Tạo phòng:** học sinh chọn nguồn từ (xem 5.2), server cấp mã ngắn, ví dụ `K7QX`, hết hạn nếu không ai vào (đề xuất 10 phút).
2. **Vào phòng:** bạn thứ hai nhập mã. Phòng chỉ nhận đúng 2 người.
3. **Chọn hero:** mỗi người chọn hero của mình, hero này hiển thị cho đối thủ.
4. **Sẵn sàng:** khi cả hai bấm sẵn sàng thì đếm ngược rồi bắt đầu.
5. **Trận:** lặp câu hỏi cho tới khi một bên hết máu.
6. **Kết thúc:** server công bố kết quả, tính thưởng, đóng phòng.

### 5.1a Danh sách phòng
- Khi tạo phòng, chủ phòng chọn **công khai** hoặc **riêng tư**. Phòng riêng chỉ vào được bằng mã. Phòng công khai hiện trong danh sách.
- Danh sách chỉ hiện phòng công khai **đang chờ người thứ hai**, kèm tên chủ phòng, hero, nguồn từ (các bài hoặc All). Làm mới theo thời gian thực hoặc theo chu kỳ vài giây.
- Phạm vi hiển thị: đề xuất chỉ thấy phòng **cùng lớp** (nếu hệ thống đã có khái niệm lớp), không phải toàn bộ người dùng. Đây là quyết định của người thiết kế, cần kiểm tra khi lập kế hoạch cách lớp được lưu.
- Người vào phòng qua danh sách hay qua mã đều đi chung một luồng ở mục 5.1.

### 5.2 Nguồn từ
- Chủ phòng chọn **một hoặc nhiều bài**. Từ được rút ngẫu nhiên từ phần gộp các bài đó.
- Chế độ **All**: rút ngẫu nhiên từ toàn bộ kho từ vựng.
- Server rút từ và phát cho cả hai cùng lúc, nên cả hai luôn thấy cùng một câu.
- Không lặp từ trong cùng một trận khi kho đủ lớn.

### 5.3 Câu hỏi và gợi ý lộ dần
Học sinh gõ **từ tiếng Anh** ứng với gợi ý. Thứ tự gợi ý (đề xuất, chỉnh được):

| Mốc | Gợi ý |
|---|---|
| 0 giây | Câu ví dụ có chừa chỗ trống |
| 5 giây | Từ đồng nghĩa |
| 10 giây | Nghĩa tiếng Việt |
| 15 giây | Phiên âm và âm thanh tự phát |

- Tầng nào thẻ từ không có dữ liệu thì bỏ qua. Nếu thẻ không có ví dụ, thì tầng đầu là tầng đầu tiên có dữ liệu.
- Chấp nhận đáp án đúng nếu khớp từ đúng; so khớp theo cách đã dùng ở `DictationBlock` hiện có (chữ hoa/thường, khoảng trắng).
- Nếu **không ai trả lời đúng trong 15 giây sau tầng cuối** (tổng đề xuất 30 giây), bỏ qua câu đó, không ai mất máu, sang câu mới.

### 5.4 Sát thương và trọng tài
- **Server là trọng tài.** Client chỉ gửi đáp án. Người đúng đầu tiên (theo thời gian server) thắng câu đó.
- Mốc thời gian lấy theo lúc server phát câu hỏi, có **bù độ trễ mạng** ước lượng của từng người.
- Câu càng trả lời sớm (tầng càng khó) thì sát thương càng lớn.
- Chuỗi thắng liên tiếp dồn thanh ulti. Khi đầy, đòn kế tiếp là ulti và trừ nhiều máu hơn (dùng nhịp ulti hiện có).
- Gõ sai khoá ô gõ của người đó khoảng 1 giây. Không trừ máu.
- Hết máu là thua. Các con số (máu, sát thương mỗi tầng, ngưỡng ulti) là đề xuất, cần cân bằng khi chơi thử.

### 5.5 Giao diện và hình ảnh
- **Toàn cảnh là mặc định** (anh đã chốt): pixel art 2D nhìn ngang, hai hero đứng đối diện trên một sàn, hai thanh máu, thanh ulti, ô gõ ở nửa dưới màn hình. Vì sao: bàn phím ảo trên điện thoại che nửa dưới nên vũ khí góc nhìn thứ nhất sẽ bị che, học sinh muốn thấy hero của mình, và toàn cảnh tái dùng gần hết engine và hình hiện có.
- **Ulti và đòn mạnh phóng cận cảnh** vài giây (tái dùng cơ chế `CinematicCutaway`). Cảm giác "đòn của mình trúng đối thủ" nằm ở đây. Cảnh này không được cản việc gõ câu kế tiếp, nên đồng hồ trận phải được xử lý (đề xuất: đồng hồ câu hỏi tiếp tục chạy ở cả hai bên, cảnh cận cảnh chỉ là lớp hiển thị).
- Bị đánh trúng thì màn hình rung nhẹ và nháy đỏ.
- **Đấu trường có chủ đề** (võ đài, mái nhà đêm, sân đền, nền tối kiểu sàn caro phát sáng): người tạo phòng chọn hoặc để ngẫu nhiên. Chỉ là lớp nền và ánh sáng.
- **Âm thanh:** cần một hệ thống tiếng động dùng chung, hiện chưa có. Mỗi đòn đánh, ulti, trúng, trượt, thắng, thua có tiếng riêng, dựng sẵn thành một tệp gộp (không tạo lúc chơi). Mẫu lấy từ nguồn bên ngoài phải kiểm tra giấy phép.
- Tôn trọng chế độ hiệu năng theo thiết bị (`battle-mode`, `device-tier`) để máy yếu chạy được.

### 5.6 Mất kết nối
- Rớt mạng dưới ~10 giây: giữ chỗ, nối lại là chơi tiếp.
- Rớt quá lâu hoặc rời phòng: tính là thua, đối thủ nhận kết quả thắng (đề xuất thưởng thấp hơn một trận đánh hết).
- Server khởi động lại giữa trận: trận bị hủy, không ai thắng hay thua, không tính thưởng.

### 5.7 Thưởng
- Thắng và thua đều nhận điểm kinh nghiệm và vật phẩm thông qua cơ chế hiện có. Người thua nhận ít hơn người thắng.
- Cần chống lạm dụng để hai tài khoản không cày thưởng bằng cách đấu đi đấu lại (đề xuất: giới hạn thưởng mỗi ngày).

### 5.8 Gắn thêm ghép ngẫu nhiên sau này
Lõi trận (phòng, câu hỏi, trọng tài, thưởng) không biết người chơi đến từ đâu. Hàng chờ sau này chỉ là một cổng khác dựng phòng và đưa hai người vào, vì vậy không đổi phần lõi.

## 6. Kiểm thử trọng tâm
- Trọng tài: đúng cùng lúc, đúng sau, độ trễ khác nhau, đáp án sai.
- Lộ gợi ý theo tầng và bỏ qua tầng thiếu dữ liệu.
- Mất kết nối và nối lại, server khởi động lại.
- Phòng đầy, mã sai, mã hết hạn.
- Danh sách phòng: phòng riêng không lộ, phòng đầy hoặc đã bắt đầu biến mất khỏi danh sách, đúng phạm vi lớp.
- Thưởng: thắng, thua, bỏ trận, giới hạn mỗi ngày.

## 7. Phần để người xây quyết định
- Cách cụ thể cấu hình STOMP, xác thực JWT trên WebSocket, và CORS/`wss`.
- Công thức bù độ trễ, các con số cân bằng.
- Cách tách `combat-engine` để dùng cho PvP mà không đụng chế độ một người.
- Bảng dữ liệu lưu kết quả trận.

## 8. Lộ trình các giai đoạn sau (không thuộc bản đầu)

Anh đã chốt thứ tự: **danh sách phòng + mã phòng trước, các phần khác sau.** Mỗi giai đoạn dưới đây cần thiết kế và kế hoạch riêng. Hội đồng ghi lại để lõi bản đầu không chặn đường.

1. **Duel 1v1 (tài liệu này):** phòng, mã phòng, danh sách phòng, thanh máu, gợi ý lộ dần, thưởng, đấu trường có chủ đề.
2. **Ghép ngẫu nhiên:** thêm hàng chờ làm cổng vào phòng.
3. **Nhiều người, luật chơi khác nhau** dùng chung lõi câu hỏi (phát từ, gợi ý lộ dần, nhận đáp án):
   - **Đua xe và biến hình:** khúc cua đồng bộ là lúc gõ từ, đúng sai tạo khoảng cách, hộp bí ẩn chọn thẻ hỗ trợ, mỗi phương tiện một kiểu gợi ý và địa hình.
   - **Audition (nhạc, nhảy):** nhạc chạy liên tục, mỗi ô nhịp là cửa sổ gõ từ, chấm Perfect/Good/Miss, ai cũng có điểm. Cần nguồn nhạc hợp lệ và điệu nhảy mới.
4. **Sảnh đi lại kiểu Roblox:** hero đi lại, cổng vào các chế độ, đứng xem. Làm sau cùng vì tốn hiệu năng nhất.

**Nguyên tắc để lõi không bị chặn:** server giữ trạng thái trận qua một giao diện "luật chơi" (Duel, Đua, Audition), phần hiển thị tách khỏi luật, và hiệu năng theo hạng thiết bị. Hiệu năng cần đo trên máy thật, chưa có số liệu.
