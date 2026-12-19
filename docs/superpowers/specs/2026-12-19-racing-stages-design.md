# Đua xe: 3 ải, hero lái xe thật, chướng ngại và hiệu ứng

Trạng thái: chờ duyệt. Mockup: `assets/racing-stages.png`, `assets/racing-rider-effects.png`, `assets/racing-obstacles.png`. Nối tiếp `2026-12-19-racing-chase-cam-design.md` (đã làm: map dài, chase-cam, slow-motion, nhạc).

## Ý định
Đường sông và trời hiện chỉ là dải màu, hero chỉ ngồi yên trên xe, mỗi khúc cua chỉ có một bức tường. Mong muốn: người chơi có nhiều ải để chọn, mỗi ải có cảnh vật sinh động ở cả ba địa hình; hero lái xe thật (đánh vô lăng, chèo thuyền, ngồi trong buồng kính máy bay, nghiêng theo cua); mỗi khúc cua có một chướng ngại làm lý do để cua và né; thêm hiệu ứng gây thích thú. Chi phí vận hành thấp: không thêm gì ở server, GPU nhẹ.

## Mục tiêu
1. **Hero lái thật (Đợt 1).** Kart: vô lăng xoay theo hướng cua, hai tay bám vô lăng, người nghiêng vào trong. Thuyền: hai mái chèo hai bên mạn chèo luân phiên, rẽ phải thì mái chèo trái kéo mạnh hơn (ngược lại cho rẽ trái), bắn bọt nước. Máy bay: hero ngồi trong buồng kính trong suốt; bẻ lái thì máy bay bank khoảng 25° và hero nghiêng theo.
2. **3 ải (Đợt 2).** Chọn khi tạo phòng Đua xe; mỗi ải đủ đường nhựa → sông → trời:
   - `coast` Phố biển hoàng hôn: phố, cọ, đèn đường; cảng, thuyền buồm, phao, cá heo; khinh khí cầu, vòng bay, chim.
   - `forest` Rừng sương sớm: thông, cầu gỗ, sương; hồ sen, cổng đá, thác; đảo nổi, chim.
   - `snow` Núi tuyết đêm: thông phủ tuyết, lều, đèn ấm; tảng băng, hải cẩu, cực quang; sao, trăng, vòng bay sáng.
3. **Chướng ngại (Đợt 3), cách C.** Mỗi khúc cua có một chướng ngại chắn nửa ngoài của đường tại đỉnh cua; gõ đúng thì hero lượn vào nửa trong và né, hết giờ hoặc sai thì lao vào chướng ngại và bị hất ra theo kiểu riêng của nó. Thêm vật trang trí không phạt ở đoạn thẳng (chim bay ngang, cá nhảy, hươu chạy qua).
4. **Hiệu ứng (Đợt 3), theo thứ tự ưu tiên:** "Sát nút!" khi gõ rất nhanh (tia lửa, không đổi điểm); "Vượt!" khi vượt người khác; hộp bí ẩn vẽ thật ở cua có hộp; vòng bay và phao sáng để xuyên qua (ting tăng theo combo, không đổi điểm); vệt bánh xe và vệt nước; thời tiết nhẹ theo ải; khoảng cách mét tới đối thủ gần nhất; pháo giấy và bục khi về đích.

## Không làm
Đổi luật điểm, lịch cua, thời gian cửa sổ; thêm lựa chọn né trái/phải khi gõ; âm thanh mới ngoài tiếng ting/sát nút bằng Web Audio có sẵn; ải thứ tư; mở khóa ải theo cấp độ.

## Chướng ngại theo ải (ví dụ để làm, thợ có thể đổi tên vật miễn đúng loại)
- Đường: coast xe tải đỗ ngang, hàng rào cảnh báo; forest cây đổ, đá lăn, hươu; snow tuyết lở, xe trượt hỏng, người tuyết.
- Sông: coast cá mập vây lưng, thuyền hỏng, lưới phao; forest **cá sấu**, **khúc gỗ trôi**, xoáy nước; snow tảng băng, hải cẩu, băng vỡ.
- Trời: coast khinh khí cầu thả trôi, đàn chim; forest đảo nhỏ trôi, đá bay; snow thiên thạch, **mây bão có sét**.
- Phản ứng khi trúng: cá sấu táp và thuyền chao đảo; khúc gỗ làm thuyền nảy; cây đổ làm xe quay vòng; mây bão giật sét làm máy bay rơi rồi bay lại; đàn chim làm lông bay tán loạn.

## Ràng buộc
- Server vẫn là đồng hồ và nguồn sự thật; chướng ngại và cảnh vật sinh từ seed phòng (`seedFor`), không gửi qua mạng. Backend chỉ đổi: danh sách `themeId` hợp lệ cho Đua xe.
- `themeId` hiện do `PvpThemes.IDS` kiểm tra (`dojo`, `rooftop`, `temple`) và chọn ngẫu nhiên khi bỏ trống. Thêm `RACING_IDS = coast, forest, snow`: phòng RACING chỉ nhận và chỉ random trong danh sách này; các chế độ khác giữ nguyên. Phòng Đua xe cũ mang mã cũ thì client quy về một ải theo seed.
- Ngân sách GPU: không bóng đổ; độ phân giải tối đa 1,5 (1 trên máy yếu); cây, nhà, phao dùng instancing (một lần vẽ cho nhiều vật giống nhau), chỉ dựng trong khoảng ±120 đơn vị quanh camera; số vật và thời tiết giảm theo `tuneForDevice` (`device-tier.ts`) trên máy yếu; giải phóng hình khi đổi ải hoặc thoát phòng.
- Không phá vỡ: chế độ phẳng khi không có WebGL, `ScaledStage` 640×320, điện thoại, `prefers-reduced-motion` (không rung, không tia lửa nhấp nháy).
- UI theo taste-skill: màu lấy từ ánh sáng thật của từng ải (không tím neon, không viền sáng, không chữ gradient), không emoji làm icon, chữ ngắn tiếng Việt thường, nút tối thiểu 44 px. Ô chọn ải dùng ảnh xem trước chụp từ chính cảnh 3D (ba ảnh WebP trong `public/`), không dùng ô gradient chung chung. Kiểm bằng ảnh chụp màn tạo phòng và cảnh đua ở 1280 px và 390 px.

## Các cách đã cân nhắc
1. Đợt: (1) hero lái, (2) ải, (3) chướng ngại và hiệu ứng (chọn: mỗi đợt dùng được ngay, rủi ro tách riêng). Làm một lần cả ba thì khó kiểm và dễ vỡ.
2. Chướng ngại: A thay tường mỗi cua; B thêm né trái/phải khi gõ (đổi luật, bỏ); **C = A + vật trang trí không phạt (chọn)**.
3. Cảnh vật: dựng mô hình 3D riêng cho từng vật (nặng, công việc nhiều) so với **dựng từ hình khối đơn giản có instancing (chọn)**, đủ nhìn từ chase-cam và rẻ.

## Thiết kế
**Tín hiệu lái.** Hàm thuần `steerAt(map, s): number` trong khoảng −1..1 (dấu = hướng cua, độ lớn = độ gắt) lấy từ đạo hàm hướng của đường; làm mượt theo thời gian. Mọi phụ kiện (vô lăng, mái chèo, độ nghiêng, bank) đọc từ đây, nên không cần dữ liệu mới từ server.
**Hero.** Vẫn là sprite vẽ bằng `paintSeatedHero` (nhìn từ sau lưng); thêm vật 3D: vô lăng, hai mái chèo (xoay quanh trục ở mạn), buồng kính trong suốt. Nghiêng người = xoay cả nhóm xe quanh trục dọc và nghiêng sprite theo `steer`. `seatedJoints` thêm tay cầm vô lăng/chèo theo `steer` ở view `rear`.
**Ải.** `race-stage.ts`: bảng dữ liệu mỗi ải (màu trời, sương, ánh sáng, màu đường và nền cho ba địa hình, danh sách vật cảnh và mật độ). `race-scenery.ts`: hàm thuần sinh danh sách vị trí vật cảnh dọc hai bên đường (không đè lên lòng đường, xác định theo seed, số lượng có trần). `RaceScene3D` chỉ vẽ: mỗi loại vật là một `InstancedMesh`, cập nhật khi camera đi quá 10 đơn vị. `CreateRoomSheet` hiện ba thẻ ải khi chọn Đua xe; `themeId` đi theo `createRoom` có sẵn; sảnh và cảnh đua đọc `room.themeId`.
**Chướng ngại.** `race-obstacles.ts`: hàm thuần `obstacleFor(stageId, terrain, corner, seed)` chọn loại và phản ứng; vị trí tại `apexS` lệch về phía ngoài. Thay vị trí "né" của `racerS`: khi gõ đúng, xe lệch ngang vào phía trong rồi trở lại tâm; khi trượt, lệch về phía ngoài rồi va. Tường sọc đỏ trắng hiện tại bị thay bằng chướng ngại; chế độ phẳng giữ tường.
**Hiệu ứng.** Mỗi hiệu ứng là một thành phần nhỏ trong `components/pvp/race-fx/`, bật theo ngân sách thiết bị; "Sát nút", "Vượt" và khoảng cách đọc từ `positions` và `badges.elapsedMs` (không đòi thêm tin nhắn).

## Điều em tự quyết (chờ duyệt)
- Bỏ "+0,4 giây" cho đối thủ, thay bằng khoảng cách mét (vì client chỉ có vị trí).
- "Sát nút" khi `elapsedMs` ≤ 25% cửa sổ (gần với ngưỡng PERFECT 40% nhưng chặt hơn).
- Ba ảnh xem trước chụp một lần từ cảnh thật và commit, không dựng khi chạy.
- Hộp bí ẩn chỉ để nhìn và nhận thưởng như hiện nay, không đổi cách trao thưởng.

## Để người làm quyết
Hình khối cụ thể từng vật; thông số nghiêng và mái chèo; mật độ cảnh vật cụ thể sau khi đo khung hình; bố cục thẻ chọn ải trong sheet.

## Kiểm thử
Hàm thuần có test node: `steerAt` (dấu, giới hạn, liên tục), `race-scenery` (xác định theo seed, không đè lòng đường, số lượng ≤ trần, đủ cho ba ải), `obstacleFor` (đúng loại theo ải và địa hình, mỗi cua có một), `racerS` với nhánh né/va. Backend: `RoomServiceTest` cho `RACING_IDS` (chấp nhận ải, từ chối `dojo` cho phòng RACING, random trong danh sách). Mỗi đợt kết thúc bằng ảnh chụp trình duyệt thật.
