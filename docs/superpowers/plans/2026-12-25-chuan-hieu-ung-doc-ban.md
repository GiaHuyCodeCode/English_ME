# Chuẩn hiệu ứng độc bản cho 150 hero

Yêu cầu của người dùng (25/12/2026): cải tiến tới khi mọi chiêu của mọi hero đạt chuẩn; **làm liên tục, không hỏi lại**; hết hạn mức thì chờ rồi làm tiếp tới khi xong. Nhánh: `claude/beautiful-gauss-gzxl3p`. Không push `main`, không tạo PR nếu chưa được yêu cầu.

## Chuẩn đạt (mỗi chiêu: đòn thường, đòn kết, ulti, ★1–★4)

1. **Che hero, tắt logo, chỉ nhìn hiệu ứng vẫn đoán ra hero**: có vật, hình khối hoặc bảng màu chỉ hero đó có (vũ khí, con vật, phép, đồ vật đặc trưng), thấy được cả trong lúc tung đòn chứ không chỉ ở khung chạm.
2. **Độc bản**: không dùng hiệu ứng chung hay hiệu ứng bản cũ; không mượn hình của hero khác; không đổi màu một khuôn có sẵn. Các đòn của cùng hero khác nhau về chuyển động, đúng tên chiêu.
3. **Đủ nhịp**: báo trước, tung, chạm, dư âm; có lớp trước và sau boss.
4. Chiêu xa: hero lùi ra, hình đi từ tay hoặc vũ khí hero tới boss.
5. Không che quá khoảng nửa boss ở khung chạm; chi phí trong `pixel-fx-cost.ts` (ulti dưới khoảng 10 ms).
6. Giữ sát thương, tên chiêu, điểm, thời lượng ulti. Thiết kế riêng, không chép khung hình hay trang phục gốc; trang phục kín đáo. Logo mặc định tắt.

## Các bước

- [x] B1. Gỡ hiệu ứng cũ và dùng chung. Còn payoff ulti chưa có hình mới (KEPT_PAYOFF trong signature-moves.test.mjs): vẽ nốt trong B3.
- [x] B2. Bảng nhận diện 150 hero: `specs/2026-12-25-nhan-dien-150-hero.md` (nhánh `wt/bible`).
- [ ] B3. Soi ảnh "che hero, tắt logo" theo đợt khoảng 15 hero, vẽ lại mọi chiêu chưa đạt. Mỗi đợt: 1 subagent, 1 worktree, commit theo cụm, gộp, push, đánh dấu ở bảng dưới. Tối đa 3 agent cùng lúc.
- [ ] B4. Soi chéo lại toàn bộ, chạy toàn bộ test, `scripts/score-fx.mjs`, đo lại chi phí.

## Tiến độ B3

Đợt = mục "Đợt N" trong bảng nhận diện. Đã gộp: đợt 1–10 (150/150 hero qua vòng 1), test 1148/1148. B4 đã soi chéo một vòng cả ba nhóm; điểm còn yếu xem đầu file bàn giao.

Làm lại ở B4 (đợt 1): đòn kết và ulti ★2–★4 mới soi một lượt; kỹ thuật ★2–★4 còn dùng hình đòn thường; Maka Chop, Fire Gun và Fireflies của Ace chưa rõ nhận diện.

Làm lại ở B4 (đợt 3): ulti ★2–★4 của Sanji còn sơ sài; Shino đòn thường chỉ 2 hình, ulti ★1 báo trước mờ; mũi khoan Simon vẫn đánh gần (test hero-range).

Làm lại ở B4 (đợt 6): Senku, Rimuru, Mustang nhiều đòn thường dùng chung hình; đòn thường ★2–★4 và đòn kết từng sao chưa soi riêng; ulti Khun ★1–★2, Subaru ★3 khó đoán. Cả đợt 4: đòn của dungeon_farmer còn na ná nhau.

Làm lại ở B4 (đợt 5): đòn kết và ulti ★2–★4 mới soi một lượt; đòn kết ★2–★4 còn là đòn kết ★1 chồng hình kỹ thuật cũ; đo lại chi phí Strike (3,8–5,9 ms).

Làm lại ở B4 (đợt 7): mở đầu ulti mờ/trống; nhiều đòn ★2–★4 dùng chung hình; finisher Murim Log, Desir còn một khuôn; Rukia ulti ★1 sơ sài; hình ném mới chưa làm hero lùi; Rukia, Yamato chưa vẽ đòn thường mới.

Làm lại ở B4 (đợt 8): đa số chiêu ★2–★4 còn dùng hình đòn thường; ulti ★3 còn đơn giản (promiseArrow, silverHand, iceRainSmash, purifyingSpring); đòn flick của Tsunade khó đoán.

Làm lại ở B4 (đợt 9): đòn thường cũ, ulti ★1, đòn kết ★1 mới soi một phần; phần dẫn ulti ★2–★4 còn dùng hình đòn thường; payoff có sẵn chưa soi.

Làm lại ở B4 (đợt 10): vài ulti còn khoảng trống trước payoff; payoff ★3–★4 khó đoán (Megumin, Ai, bamboo); đòn kết Raiden và một số đòn kết ★2–★4 là hình cũ chồng hình mới; payoff mới chưa có muzzle riêng.

## Kiểm tra

Trong `ENGLISHTRACKER_NEXTJS`: `npx tsc --noEmit`, `node --loader ./src/tests/ts-loader.mjs --test src/tests/*.test.mjs` (hơn 10 phút, chạy nền).
