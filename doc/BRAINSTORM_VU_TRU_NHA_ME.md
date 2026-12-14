# Brainstorm: "Vũ trụ nhà Mê" và Chú heo Chibi

Đây là tập ý tưởng để anh chọn, **chưa làm cái nào**. Phần "Có sẵn" là sự thật đã kiểm tra trong code; phần còn lại là đề xuất của em, kèm công sức và rủi ro để anh dễ bỏ.

## Phạm vi (anh đã chốt)

**Chỉ sửa UI bên ngoài** (đăng nhập, sảnh, trạng thái rỗng/lỗi/tải, cổng giáo viên). **Không đụng khung chiến đấu**: tên hero/boss, roster 100 chiến binh, `vocabulary-blocks/*`, Đấu trường. Mọi ý tưởng dưới đây đã/đang được lọc theo quy tắc này.

## Đã chốt: khung A (heo là phi hành gia dẫn đường)

Heo ít nói, chỉ xuất hiện ở đăng nhập, lúc trống/lỗi/tải và lúc xong bài; không xuất hiện trong lúc làm bài. Đã làm theo khung này: cổng giáo viên dùng cùng bầu trời sao, `BrandMark` (sidebar + cổng giáo viên) đổi sang mặt heo. Tên heo vẫn chưa chốt.

## 0. Có sẵn để dựa vào

- Sảnh học tập (`QuestLobby`) đã là một **bản đồ có 6 trạm**: Luyện tập, Bảng nhiệm vụ, Tiến độ & xếp hạng, Thư viện bài học, Học nhanh, Đấu trường. Đây là bộ khung tự nhiên cho "các hành tinh".
- 100 chiến binh chibi (`doc/chibi_roster_ranking_and_streaks.md`), chuỗi đúng, streak, xếp hạng tuần.
- Heo "mặt C" và các tư thế đứng, nghiêng, nhảy (PR #52, `public/brand/`).
- Dự án chỉ có 4 học viên + 1 giáo viên, dùng trên điện thoại ngang máy tính.

## 1. Khung ý tưởng: một câu chuyện, một cách gọi

**Ý A – Heo là phi hành gia dẫn đường (khuyến nghị).** Heo Chibi là hoa tiêu của "phi thuyền nhà Mê". Học viên là thành viên phi hành đoàn. Heo không nói nhiều: chỉ xuất hiện ở đăng nhập, lúc trống, lúc xong bài.
- Hợp vì: ít chữ, ít phá luồng học.
- Rủi ro: dễ biến thành "mascot nói liên tục" gây phiền; cần giới hạn.

**Ý B – Heo là chủ nhà, vũ trụ là ngôi nhà lớn.** "Nhà Mê" nghĩa đen: mỗi trạm là một phòng (phòng luyện, phòng đấu...) trong ngôi nhà nằm giữa vũ trụ. Ấm hơn, hợp lớp nhỏ.
- Hợp vì: khớp tên "nhà Mê" và lớp 4 người.
- Rủi ro: hai ẩn dụ (nhà + vũ trụ) dễ rối nếu pha tùy tiện.

**Ý C – Heo là thú cưng nuôi lớn theo streak.** Heo lớn dần/đổi phụ kiện theo chuỗi ngày học.
- Hợp vì: tạo thói quen học hằng ngày.
- Rủi ro: PRODUCT.md nói gamification phải "tiết chế"; nuôi thú dễ thành áp lực khi mất chuỗi. Cần cơ chế không phạt.

## 2. Đặt tên 6 trạm (ví dụ cho Ý A/B, anh chọn hoặc đổi)

| Trạm hiện tại | Gợi ý theo vũ trụ | Giữ tên rõ nghĩa nếu cần |
|---|---|---|
| Luyện tập | Trạm Tập Bay | Luyện tập |
| Bảng nhiệm vụ | Đài Chỉ Huy | Nhiệm vụ |
| Tiến độ & xếp hạng | Bản Đồ Sao | Xếp hạng |
| Thư viện bài học | Kho Thiên Thạch | Thư viện |
| Học nhanh | Cổng Dịch Chuyển | Học nhanh |
| Đấu trường | (giữ nguyên, ngoài phạm vi) | Đấu trường |

Nguyên tắc: tên đẹp chỉ là **phụ đề**; nhãn chính giữ tiếng Việt rõ việc để học viên không phải đoán (PRODUCT.md: "rõ việc trước, trang trí sau"). Đây cũng giải quyết chuyện "Sảnh/Tháp/Cổng đấu" đang lẫn nhau.

## 3. Ý tưởng theo từng màn

**Đăng nhập học viên (đã làm bản đầu).** Thêm: heo nhìn theo con trỏ, hoặc chớp mắt; khi chọn nhân vật, heo gật đầu. Công sức nhỏ; chỉ làm nếu giữ nhẹ và tắt khi reduced-motion.

**Đăng nhập giáo viên.** Cùng bầu trời sao, heo đeo kính, nhãn "Cổng Giáo viên". Giữ form tối giản. Công sức nhỏ.

**Sảnh bản đồ.** Mỗi trạm thành một hành tinh vẽ phẳng, cùng nét với heo; bài chưa làm hiện như vệ tinh nhỏ quanh hành tinh. Công sức vừa; cần kiểm tra mobile vì bản đồ đang là layout riêng.

**Trạng thái rỗng, lỗi, tải.** Heo ngủ khi chưa có bài, heo gõ máy khi máy chủ khởi động (hiện chữ "Máy chủ đang khởi động, 30–90 giây" khá khô). Công sức nhỏ, giá trị cao vì đây là lúc người dùng đang chờ.

**Hoàn thành bài.** Heo nhảy (tư thế có sẵn). Giữ ngắn, không chặn nút tiếp tục.

**Ôn tập Spaced Repetition 1–3–7–14–30.** Ẩn dụ "quỹ đạo": mỗi mốc là một vòng quay quanh hành tinh. Công sức vừa; chỉ hợp nếu giáo viên thấy dễ hiểu hơn bảng ngày hiện tại.

**Đấu trường và khung chiến đấu.** Nằm ngoài phạm vi, giữ nguyên hoàn toàn (kể cả tên).

## 4. Chuyện nhân vật học viên (ngoài khung chiến đấu)

- Hiện học viên là pixel-art, heo là vector mềm. Ba hướng: (a) vẽ lại 4 học viên theo nét heo, (b) vẽ heo theo pixel, (c) chấp nhận hai phong cách: heo = thương hiệu, nhân vật = người chơi. Em nghiêng về (c) cho đợt đầu, vì rẻ nhất, rồi xem ảnh thật mới quyết.
- Đặt tên heo: PR #52 gợi ý Bánh Bao, Mê Mê, Sao Nhí. Tên heo chỉ dùng ở UI bên ngoài, không liên quan tới tên chiến binh trong khung chiến đấu, nên trùng chữ cũng không sao.

## 5. Điều nên tránh (để khỏi "AI slop")

- Hành tinh/sao bay lung tung, hiệu ứng lấp lánh khắp nơi: vi phạm tinh thần "bình tĩnh, không nhấp nháy".
- Heo chen vào mọi màn làm bài (nghe chép, shadowing): người học cần tập trung.
- Chữ ngộ nghĩnh dài dòng thay cho nhãn rõ việc.
- Emoji thay icon (PRODUCT.md đã cấm).
- Đổi tên hàng loạt trước khi anh chốt bộ từ.

## 6. Đề xuất thứ tự nếu anh đồng ý

1. Chốt khung (A, B hay C) và tên heo.
2. Cổng giáo viên + thay `BrandMark` bằng heo thu nhỏ (nhỏ, ít rủi ro).
3. Trạng thái rỗng/lỗi/tải có heo.
4. Đặt lại tên 6 trạm.
5. Bản đồ hành tinh (lớn nhất, làm sau cùng và thử trên điện thoại).

## 7. Câu hỏi cần anh trả lời

1. Khung nào: A (phi hành gia), B (chủ nhà), hay C (thú cưng)? Em đề xuất A, có thể pha ít B ở lời chào.
2. Tên heo?
3. Bộ tên trạm: dùng tên vũ trụ làm phụ đề, hay đổi hẳn?
4. Có muốn heo xuất hiện trong lúc làm bài không (em đề xuất: không)?
