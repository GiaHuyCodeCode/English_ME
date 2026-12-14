# Thiết kế: Avatar heo Mê cho học viên (mỗi bạn một màu + một phụ kiện)

> Ngày: 14-12-2026 · Nhánh: `claude/cool-noether-qxjnie` · Trạng thái: đã làm xong (chờ anh xem thử)
>
> Điều chỉnh khi làm: cột `avatar` là `VARCHAR(16)` nên id phụ kiện ≤ 10 ký tự; `CreateStudentRequest` thêm trường `avatar`; thêm `displayInitials` để chuỗi `pig:` không lộ ra chữ; `PixelCharacter` có prop `identity` vì trước khi đăng nhập kho học viên còn trống.

## 1. Ý định

Anh cần **nhìn avatar là biết ngay đó là bạn nào**, đồng thời avatar phải **thuộc về vũ trụ nhà Mê** (heo Mê, bảng màu Pink Guava). Hiện nay các bạn bị trùng: người chibi pixel chỉ có vài kiểu làm sẵn (`PROFILES`, gán theo băm tên) và ô chữ cái ở bảng xếp hạng chỉ có 6 màu cứng (`getStudentColors`). Lớp hiện ~10 bạn, sau này có thể lớn hơn.

## 2. Mục tiêu / Không làm / Thất bại nếu

**Mục tiêu**
1. Mỗi học viên có **một bản sắc heo Mê**: một màu da trong bảng ~10 màu cách xa nhau + một phụ kiện trong bộ ~12. Tổ hợp (màu, phụ kiện) **không trùng nhau** trong cùng lớp, tới ≥ 100 bạn.
2. Bản sắc hiện đúng ở 3 nơi bên học viên: **màn chọn học viên**, **sảnh khi nhân vật chạy tới từng trạm**, **bảng xếp hạng** (cỡ nhỏ).
3. Nhận ra bạn ở cỡ nhỏ chỉ bằng **màu + hình phụ kiện** (không phải chỉ màu): người khó phân biệt màu vẫn nhận ra.
4. Heo có 4 hướng + bước chân trong sảnh (pixel), cùng nét với phần pixel còn lại.

**Không làm**
- **Giữ nguyên hero chibi người cho trận đấu** (`drawHeroCombatSprite`, 100 hero, trường phái): không đổi.
- Không đổi trang giáo viên (`StudentAvatar` ở `TeacherShell`) trong đợt này; chỉ ghi nhận là làm sau.
- Không đổi điểm, xếp hạng, đăng nhập, PIN.
- Không cho học viên tự chọn phụ kiện (làm sau nếu muốn).

**Thất bại dù chạy được nếu**
- Hai bạn trong lớp nhìn giống nhau ở cỡ bảng xếp hạng.
- Đổi cấu trúc khiến học viên cũ mất avatar hoặc app lỗi khi dữ liệu cũ vẫn là chữ cái đầu.
- Sảnh bước giật hoặc heo lệch hướng so với logic đi bộ hiện có.
- Màu mới phá bảng màu Pink Guava (nền, tương phản chữ).

## 3. Hiện trạng liên quan

- Màn chọn (`StudentCharacterPicker`), sảnh (`QuestLobby`, nhân vật đi 4 hướng, `walkerDir`/`walkerStep`) và `StudentLeaderboardSection` dùng `PixelCharacter` (canvas 20×28, `drawChibiSprite` + `getChibiProfile`).
- `RaceTrackLeaderboard`/các bảng nhỏ dùng ô tròn chữ cái + `getStudentColors` (6 mã cứng, ngoài ra rơi về chàm).
- Trận đấu dùng `drawHeroCombatSprite` + `HERO_LOOKS`: **không động tới**.
- Heo Mê hiện chỉ là SVG thương hiệu (`public/brand/me-pig-c-*.svg`: mặt, nghiêng, đứng, nhảy múa, giơ tay), chưa có bản pixel đi 4 hướng.
- Backend đã lưu `color` (hex) và `avatar` (chuỗi) cho mỗi học viên, `StudentPublicDto` trả cả hai, `UpdateStudentRequest` sửa được cả hai. Backend dùng Flyway (`V1`…`V9`).

## 4. Các hướng đã cân nhắc

| Hướng | Đánh đổi |
|---|---|
| A. Heo vector đổi màu, dùng mọi nơi | Nhanh, đẹp ở màn chọn/bảng xếp hạng; sảnh chỉ trượt + lật, lệch nét với phần pixel. |
| **B. Heo vẽ lại bằng pixel, thay chibi người ở ngoài trận (chọn)** | Đồng nhất với sảnh, giữ logic 4 hướng/bước chân; phải vẽ bộ sprite heo mới. |
| C. Lai: heo vector chỗ đứng yên, chibi đội tai heo chỗ chạy | Ít sửa, nhưng một bạn có hai dạng thể hiện, dễ lệch. |

Anh chốt: dùng heo Mê cho avatar, **giữ hero chibi người cho trận đấu** → chọn **B**.

## 5. Thiết kế

### 5.1 Bản sắc (`mascot-identity.ts`)

```ts
interface MascotIdentity { skin: SkinId; accessory: AccessoryId }
```
- **Bảng da** ~10 màu (hồng ổi, Cerise, Citron, xanh đêm, mận, bạc hà, cam đào, lavender…) chọn để **cách xa nhau trên vòng màu** và đủ tương phản trên nền sao xanh đen; mỗi màu có 3 sắc độ (da, bóng, sáng) cho pixel.
- **Bộ phụ kiện** ~12 (mũ phi hành gia, nơ, kính, tai nghe, mũ lưỡi trai, vương miện nhỏ, râu…), mỗi cái có hình dễ nhận ở cỡ 16–20 px.
- **Cấp phát khi tạo học viên:** lấy tổ hợp chưa dùng đầu tiên, duyệt theo thứ tự cho cả hai trục thay đổi (bạn 1 → da 1/phụ kiện 1, bạn 2 → da 2/phụ kiện 2 …), nên **10 bạn đầu đủ 10 màu khác nhau và 10 phụ kiện khác nhau**.
- **Lưu không cần cột mới (lựa chọn của em):** `color` = hex của da (dùng lại cột sẵn có), `avatar` = chuỗi `pig:<accessoryId>`. Giá trị cũ (chữ cái đầu) vẫn đọc được: không có tiền tố `pig:` thì coi là chưa gán và rơi về **tổ hợp tạm theo thứ hạng trong danh sách** (xếp theo `createdAt`, `id`) để vẫn không trùng. Có thể bổ sung gán hàng loạt cho học viên cũ sau.

### 5.2 Vẽ heo

- **Pixel (sảnh, màn chọn):** `drawPigSprite(ctx, x, y, {identity, direction, step})` cùng kích cỡ ô 20×28 và cùng điểm neo chân như `drawChibiSprite`, nên `PixelCharacter` đổi bộ vẽ mà **không đổi chữ ký** (`direction`, `step`, `scale` giữ nguyên). 4 hướng, 4 nhịp bước, phụ kiện vẽ lớp trên.
- **Cỡ nhỏ (bảng xếp hạng):** ô tròn tô màu da + hình phụ kiện nhỏ (đầu heo cắt tròn); thay ô chữ cái. Chữ cái đầu chỉ còn là dự phòng.
- `PixelCharacter` có nhận `variant="pig" | "chibi"`: mặc định `pig` cho 3 nơi trên; `VocabularyScene`/trận đấu truyền `chibi` hoặc tiếp tục dùng `drawHeroCombatSprite` như cũ.

### 5.3 Các điểm đổi

1. `pixel-sprites.ts` (hoặc file mới `pig-sprites.ts`): sprite heo + phụ kiện.
2. `getStudentColors`: bỏ so khớp 6 mã cứng, tính lớp màu từ hex của da (giữ chữ ký trả về `{bg,text,border,hex}` để không vỡ chỗ gọi).
3. `StudentCharacterPicker`, `QuestLobby`, `StudentLeaderboardSection`, các bảng nhỏ (`RaceTrackLeaderboard`, `PostSubmitLeaderboardPanel`, `VocabLeaderboardModal`…): dùng bản sắc mới.
4. Backend: tạo học viên gán bản sắc chưa dùng; không cần migration cột. Kiểm tra `CreateStudentRequest` hiện có `color` do giáo viên nhập, định xử lý ở §6.

## 6. Việc để người làm quyết

- Bảng màu da cụ thể và hình từng phụ kiện: người làm chọn theo bảng màu Pink Guava, em sẽ xem bản chụp để anh duyệt.
- Cách thể hiện khi học viên cũ chưa có `pig:` (tổ hợp tạm theo thứ hạng) và có nên gán hàng loạt hay không.
- Khi giáo viên tạo học viên mà vẫn nhập `color` tay: em đề xuất **bỏ qua ô chọn màu** và để hệ thống gán, giáo viên chỉ đổi được sau; cần anh xác nhận.
- Trang giáo viên dùng avatar mới ở đợt sau hay không.
- Kiểm tra thị giác ở 1440 và 390, kể cả mô phỏng mù màu.

## 7. Kích cỡ công việc

Một **dự án vừa**: bộ sprite heo mới + sửa 3 nơi hiển thị + cấp phát bản sắc. Không đụng trận đấu. Đề xuất làm theo thứ tự: bản sắc + bảng xếp hạng cỡ nhỏ → màn chọn → sprite đi 4 hướng ở sảnh.
