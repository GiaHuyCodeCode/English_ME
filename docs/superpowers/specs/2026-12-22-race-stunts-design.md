# Racing: xe chạy có lực, nhào lộn khi có chuỗi đúng

**Mục đích:** người chơi thấy trả lời đúng liên tiếp rất "đã" và cố giữ chuỗi.

**Đã chọn (hướng 3, kết hợp):** lúc nào cũng có chuyển động có lực ở mức vừa phải; đúng từ 3 câu liên tiếp thì có màn biểu diễn. Đã bỏ hướng chỉ có lực (ít bất ngờ) và hướng chỉ biểu diễn (chạy thường vẫn cứng).

**Chạy thường:** bánh quay theo quãng đường và bánh trước bẻ lái, thân nghiêng sâu hơn, chồm khi tăng tốc, nhún theo mặt đường hoặc sóng, khói lốp khi drift, bọt nước sau thuyền.

**Biểu diễn (chuỗi từ 3 trở lên, mỗi câu đúng một lần):** xe bay lên xoay 360°, thuyền phóng khỏi mặt nước, máy bay luân phiên xoay tròn và lộn vòng; chuỗi 6, 9, 12... xoay hai vòng. Đầu cánh máy bay để lại vệt khói.

**Quy tắc**
- Chuỗi là số câu đúng liên tiếp thật, một câu sai đưa về 0 (khác với dạng của hero, chỉ tụt một bậc).
- Màn diễn nằm gọn trong 2,4 giây drift sau câu đúng, không chạm vào lúc từ mới hiện. Camera không xoay theo.
- Không đổi vị trí trên đường, luật chơi hay server.
- Người bật "giảm chuyển động" không thấy phần mới nào.

**Tối ưu:** tính bằng hàm thuần trong vòng lặp khung hình có sẵn, không thêm state React; hạt gộp vào InstancedMesh (một lệnh vẽ mỗi nhóm); điện thoại dùng ít hạt hơn. Số lệnh vẽ lúc drift không được cao hơn bản cũ.
