# Đua xe: map dài chase-cam, slow-motion tại cua, nhạc xuyên suốt

Trạng thái: chờ duyệt. Mockup: `assets/racing-chase-cam-map.png`, `assets/racing-slowmo-corner.png`, `assets/racing-continuous-music.png`. Dựa trên nhánh `claude/sharp-faraday-03t0c4` (sân khấu liền khối, ô gõ nhỏ dưới hero).

## Ý định
Đua xe hiện lặp lại cùng một cảnh cua, xe dừng chờ người chơi gõ, nhạc dựng lại mỗi khúc cua. Mong muốn: một đường đua dài như Zing Speed, xe không dừng, và người gõ nhanh thực sự bỏ xa người khác.

## Mục tiêu
1. **Map dài, chase-cam 3D.** Một đường liên tục, camera cao khoảng 45° sau lưng hero. Nhìn thấy trước các khúc cua: góc vuông, chữ S, gắt (hairpin). Ba đoạn nối nhau: đường nhựa (kart), sông (thuyền), trời (máy bay). Mỗi từ vựng là một khúc cua. Hình dạng map sinh từ mã phòng, mọi người cùng một map.
2. **Slow-motion tại cua.**
   - Vào cua xe chậm lại (khoảng 0,3×), không dừng; ô gõ mở.
   - Gõ đúng: Enter lúc nào, xe thoát cua và drift ngay lúc đó. Drift chậm lại và có hiệu ứng theo hero người chơi chọn (màu và hiệu ứng đặc trưng của hero).
   - Hết giờ hoặc gõ sai (hết giờ thì không còn cơ hội): xe tự đâm tường, văng ra, tụt hạng.
   - **Khoảng cách theo thời điểm Enter:** Enter sớm hơn 1 giây thì bỏ xa thêm một đoạn cố định. Combo, vật phẩm, hộp bí ẩn và lá chắn giữ nguyên.
3. **Nhạc xuyên suốt.** Bài hát chạy một lần từ lúc bắt đầu race, không reload khi sang cua mới. Chỉ hạ nhỏ/im khi phát âm clip nghe (đã có sẵn).

## Không làm
- Đổi số cua, độ dài cửa sổ gõ (9 giây), thời gian chạy giữa các cua (4 giây).
- Màn Duel, Audition, làm lại nghệ thuật hero.
- Hộp bí ẩn trong cảnh cua (vẫn không vẽ), chỉ hiện ở HUD như hiện nay.

## Ràng buộc
- Backend đã có sẵn thời điểm nhập: `AuditionEngine.judgeBySpeed(elapsed)`, `race_judgment` phát ngay khi một người gõ đúng, cửa sổ kết thúc sớm khi mọi người đã có kết quả (`allJudged`). Chỉ cần đổi cách tính điểm, không đổi giao thức.
- Frontend đã có `three`, `@react-three/fiber`, `@react-three/drei` và hero 3D ngồi (`seatedJoints`); dùng lại. Hiệu ứng theo hero lấy từ `resolveHeroSignatureFx` (`lib/hero-3d/ulti-fx-3d.ts`: bảng màu và fx đặc trưng của 100 hero).
- Phải chạy được trên điện thoại (giữ khung `ScaledStage`); có chế độ giảm hiệu ứng khi máy yếu.
- Thời gian là của server; client chỉ làm mượt chuyển động.

## Các cách đã cân nhắc
1. **Chase-cam 3D (chọn):** cua thấy từ xa, phân biệt rõ 3 loại cua và 3 địa hình, đúng ý "như Zing Speed". Tốn công hơn, cần theo dõi hiệu năng điện thoại.
2. Cuộn 2.5D kiểu OutRun (không chọn): nhẹ nhưng cua trông giả, khó phân biệt loại cua.
3. Tính khoảng cách: (a) theo thời điểm Enter (chọn), (b) giữ điểm cố định PERFECT/GOOD/MISS (không chọn vì Enter sớm không tạo thêm khoảng cách).

## Thiết kế
**Đường đua.** Từ mã phòng (seed chung hai phía) sinh danh sách `corners` khúc cua, mỗi khúc có loại (góc vuông, chữ S, hairpin), hướng trái/phải và đoạn thẳng trước nó. Nối thành một đường cong duy nhất; đoạn đầu, giữa, cuối theo thứ tự cua (`terrainForCorner` hiện có). Cổng chuyển cảnh ở ranh giới đổi địa hình; xe đổi kiểu (kart, thuyền, máy bay) khi qua cổng.

**Camera và xe.** Camera đặt sau và trên xe của người xem, nhìn xuống 45°, đi theo xe. Các xe khác hiện theo vị trí của chúng dọc đường (khoảng cách server), nên người dẫn đầu hiện ở phía trước, người tụt ở phía sau. Hero ngồi trên xe như hiện nay.

**Vòng một cua** (giữ lịch server): chạy 4 giây (vận tốc thường) → cửa sổ 9 giây. Khi cửa sổ mở, vận tốc của xe giảm dần về 0,3×; khoảng cách tới đỉnh cua được tính để xe chạm tường đúng lúc cửa sổ hết. Gõ đúng: xe vào cua ngay (vận tốc về bình thường, drift có hiệu ứng theo hero). Hết giờ hoặc gõ sai không còn: xe đâm tường, flash đỏ, bị đẩy lùi theo vị trí server.

**Tính khoảng cách (backend).** Trong `RacingEngine.closeCorner`: bỏ nhánh PERFECT/GOOD, đổi thành
`gain = scaled(BASE_GAIN + SPEED_RATE × giây còn lại) + COMBO_STEP × min(combo−1, COMBO_CAP)`,
với `BASE_GAIN = 24`, `SPEED_RATE = 2` mét mỗi giây còn lại (gõ ngay lập tức được khoảng 42, gần với PERFECT +40 hiện tại nên cân bằng cũ không đổi nhiều). MISS vẫn −20, tối đa tụt 100 mét. Giá trị này chỉnh được bằng hằng số. `race_judgment` gửi thêm `elapsedMs` để client cho xe cua đúng lúc; `race_corner` vẫn là nguồn sự thật về vị trí.

**Nhạc.** `useAuditionMusic` nhận `race.startedAt` (mốc bắt đầu cả cuộc đua, đặt một lần khi `race_start`) thay vì `cruiseStartedAt`. Sửa ở `lib/pvp/reducer.ts` và `app/student/pvp/[code]/page.tsx`. Bài hát chỉ tạo một lần.

## Các lựa chọn em tự quyết (chờ duyệt)
- Hằng số: slow-mo 0,3×, `SPEED_RATE` = 2 mét/giây, `BASE_GAIN` = 24.
- Hiệu ứng drift: bảng màu và fx đặc trưng của hero (mốc tiến hóa mặc định), không viết fx riêng cho từng hero.
- Chế độ "từ trên xuống / từ cạnh" cũ (`race-angle`) bỏ đi, vì chase-cam thay thế cả hai.
- Cảnh cua cũ (`RaceCorner`, `RaceTopVehicles`) giữ làm phương án dự phòng khi máy không hỗ trợ WebGL.

## Để người làm quyết
- Cách sinh đường cong và độ dài từng loại cua; cách xử lý camera khi xe đổi địa hình.
- Chi tiết hiệu ứng drift và va chạm, miễn là đọc được trên điện thoại.
- Kiểm thử: engine (điểm theo thời điểm Enter), sinh map xác định theo seed, nhạc không đổi `startedAt` giữa các cua.
