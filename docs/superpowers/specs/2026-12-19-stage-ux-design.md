# Audition và Đua xe: sân khấu liền khối, đội hình chữ V, thanh nhịp

Trạng thái: chờ duyệt. Các mockup nằm trong cuộc trò chuyện (hình v1–v5, u1–u4, e, f).

## Ý định
Người chơi gõ từ trên máy tính và điện thoại. Hiện ô gõ, sân khấu và bảng điểm tách rời, hero nhỏ, trông chưa chuyên nghiệp. Mong muốn: một khối sân khấu liền mạch như game nhảy, hero lớn, ô gõ ngay dưới chân hero, thấy ngay ai đang dẫn đầu, và thanh nhịp thưởng cho người gõ đúng lúc.

## Mục tiêu
- Sân khấu Audition và đường đua Đua xe dùng chung một bộ khung, màu và ô gõ.
- Hero cùng một cỡ, xếp chữ V theo hạng. Hạng lẻ cánh trái, hạng chẵn cánh phải; số lẻ thì hạng 1 đứng giữa, số chẵn thì hạng 1 và 2 đứng cạnh nhau ở đỉnh. Điểm càng thấp càng lùi về phía sau. Hạng 1 có vương miện, bệ sáng và pháo giấy khi ghi PERFECT.
- Đổi hạng thì hero trượt sang chỗ mới (khoảng 0,6 giây).
- Bảng xếp hạng góc trái trên: hạng, tên, điểm. Vượt lên thì dòng phóng to và hoán đổi, nhãn số lật. Phòng đông chỉ hiện 3 hạng đầu và dòng của bạn.
- Ô gõ nhỏ vừa đủ ngay dưới hero của bạn, thanh nhịp phía trên ô gõ: ô vuông chạy trái sang phải, một vùng sáng duy nhất.
- Chấm điểm: Enter trong vùng sáng là PERFECT; ngoài vùng sáng hoặc gõ sai là MISS (hero lắc đầu, ô gõ lắc, combo về 0, khoá 1 giây, rồi tự focus lại).
- Âm thanh và điểm nhấn khi gõ đúng (Web Audio, không dùng file): "tách" khi Enter, "ting" cao dần theo combo, "bụp" khi sai; có nút tắt riêng.
- Ô đề bài nhỏ, nhãn nằm trong ô. Phía trên sân khấu trang trí riêng cho từng sàn đấu (Võ đường, Sân thượng, Đền cổ).
- Phòng đông được thêm không gian; hero không che nhau.

## Không làm trong đợt này
- Cấu trúc bài hát có 2 đoạn nghỉ nhảy và kết bài, và dừng nhạc đúng cụm 8 ô nhịp. Làm ở đợt sau, cần khai báo thêm mốc ô nhịp trong `manifest.json` và đổi lịch vòng phía backend.
- Vùng sáng đổi chỗ theo từng từ.
- Màn Duel 1v1.

## Ràng buộc
- Backend: đổi luật chấm của Audition (vùng sáng nằm giữa cửa sổ, thay cho "40% đầu là PERFECT"). Phần đã có: MISS khi sai, combo. Cần cập nhật test.
- Frontend: màn hình rộng từ 1024 px dùng khung phóng to đã có; điện thoại giữ bố cục cũ nhưng dùng cùng nguyên tắc.
- Không dùng chữ gradient, vòng sáng mờ, emoji làm icon; viền một phía.

## Các cách đã cân nhắc
1. Vùng sáng đổi chỗ theo từng từ: khó đoán hơn nhưng khó học nhịp. Không chọn.
2. Vùng sáng cố định, thay đổi chỗ đứng của hero theo điểm: chọn, theo yêu cầu của chủ dự án.
3. Ba bố cục ô gõ: bục hát, thanh karaoke, khung hai tầng. Chọn cách ô nhỏ dưới hero (gần với bục hát), áp dụng luôn cho Đua xe.

## Điều em tự quyết (chờ duyệt)
- "Vùng sáng cố định" hiểu là vùng sáng trên thanh nhịp không dịch chuyển giữa các từ; chỗ đứng hero thay đổi theo hạng.
- Cửa sổ nhịp giữ nguyên độ dài hiện tại; vùng sáng chiếm khoảng 12% cửa sổ, nằm khoảng 62%–74%.
- Rơi vào vùng sáng tính theo thời gian server, không tin đồng hồ máy khách.
- Số điểm PERFECT giữ nguyên; bỏ điểm GOOD.

## Phần để người làm quyết
- Thuật toán sắp xếp vị trí chữ V và hoạt ảnh trượt.
- Chi tiết trang trí từng sàn, giữ trong các màu và quy tắc đã nêu.
- Âm sắc cụ thể của các tiếng "tách/ting/bụp".
