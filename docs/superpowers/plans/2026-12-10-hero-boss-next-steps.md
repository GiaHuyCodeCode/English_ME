# Hero & Boss: việc tiếp theo sau đợt 6

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Các bước dùng checkbox (`- [ ]`).

**Goal:** Lượt đánh của hero mượt như trước nâng cấp, anh duyệt xong hình và tiếng, đợt 6 vào `main`.

**Architecture:** Đo trước, tìm nguyên nhân bằng profile, rồi mới sửa. Không đổi code theo phỏng đoán. Mỗi lần sửa đo lại bằng cùng một kịch bản trên hai bản dựng.

**Tech Stack:** Next.js 14, canvas 2D, pixelfx trong Web Worker, `node --test`, Edge headless qua CDP.

**Spec:** `docs/superpowers/specs/2026-12-10-hero-boss-upgrade-design.md` (mục tiêu FPS là yếu tố then chốt)

## Hiện trạng (10-12-2026)

- Đợt 0–5 đã vào `main` (PR #29). Nếu `main` tự deploy thì bản đang chạy đã gồm các đợt này.
- Đợt 6 (lớp áp lực) ở nhánh `worktree-hero-boss-phase-6`, commit `6997b00`, chưa merge. `main` chỉ khác thêm `DESIGN.md`.
- 144/144 test, tsc, lint, build đều qua.

### Số đo A/B

Bản trước nâng cấp (`e9789b0`) so với đợt 6. Edge headless, CPU chậm 4×, PC của anh, 3 lần mỗi bản. 6 hero đánh (tất cả là đòn **ultimate**) và 4 boss ra đòn.

| Chỉ số | Trước nâng cấp | Đợt 6 |
|---|---|---|
| Khoảng cách khung p50 / p95 | 8.3 / 16.7 ms | 8.3 / 16.7 ms |
| Khung chậm hơn 20 ms, lượt hero | 2.8 · 2.9 · 1.6 % | **4.8 · 3.8 · 4.5 %** |
| Khung chậm hơn 20 ms, lượt boss | 0.7 · 1.8 · 0.5 % | 0.5 · 1.0 · 0.5 % |
| Tổng thời gian long task mỗi lần đo | 174 · 74 · 0 ms | **511 · 347 · 174 ms** |
| Worker vẽ hiệu ứng, p95 | 36 · 42 · 37 ms | 64 · 39 · 36 ms |
| Worker vẽ hiệu ứng, tệ nhất | 5975 · 3551 · 2917 ms | 972 · 257 · 194 ms |

Kết luận: lượt boss không tệ hơn. **Lượt hero rớt khung nhiều hơn**, nên yêu cầu "mượt như hiện tại" chưa đạt. Nguyên nhân chưa xác định. Chưa đo trên điện thoại thật.

## Global Constraints

- Chỉ hình và tiếng: không đổi điểm, SRS, tim, nộ, thời gian khóa nhập, thời lượng đòn.
- Không thêm `filter`, `box-shadow` hay animation DOM mỗi khung ngoài `opacity`/`transform`.
- Hiệu ứng pixel chạy trong worker; ultimate ≤ 16 ms, đòn boss ≤ 10 ms theo bảng chi phí.
- `?classic=1` trả lại hình và đòn boss cũ (không đổi phần hero).
- Không dùng sprite, logo hay khung hình từ tác phẩm gốc.
- Không commit trang thử `src/app/perf-harness` và đoạn bỏ qua đăng nhập trong `AuthGuard.tsx`.

## Ngưỡng đạt về hiệu năng (đề xuất, anh có thể đổi)

Trung vị của 3 lần đo, so với `e9789b0`:

- Khung chậm hơn 20 ms ở lượt hero: không quá bản cũ + 0.5 điểm %.
- Tổng long task mỗi lần đo: không quá 150 ms.
- Lượt boss: không tệ hơn số đợt 6 ở bảng trên.

## Review Focus

1. Đòn thường (không phải ultimate): chiếm phần lớn thời gian chơi mà chưa đo lần nào. Phải mượt như bản cũ.
2. Điện thoại yếu hoặc trình duyệt không có `OffscreenCanvas`: đòn vẫn đánh được, không đứng hình.
3. Còn 1 tim, nhịp tim và nhạc đang chạy khi đọc từ: phải nghe rõ phát âm.
4. Tên ultimate dài của boss ở màn 412 px: không che mặt boss.
5. Ghost race: giống hệt trước nâng cấp. Bản sửa cuối cho phần này chưa được chụp lại.

## Tasks

### 1. Đo tách đòn thường và ultimate

**Files:** `docs/superpowers/perf/battle-ab.mjs`, `docs/superpowers/perf/harness-page.tsx.txt`

**Produces:** `window.attack(hero, plain?: boolean)` trong trang thử; mỗi dòng kết quả có `by.plain`, `by.hero`, `by.boss`.

- [ ] Dựng hai bản: bản mới tại worktree, bản cũ bằng `git archive e9789b0` giải nén vào `ENGLISHTRACKER_NEXTJS/.ab-main` (đặt trong thư mục app để dùng chung `node_modules`). Chép `harness-page.tsx.txt` thành `src/app/perf-harness/page.tsx` ở cả hai, thêm tạm điều kiện `pathname === '/perf-harness'` để `AuthGuard` cho qua. Chạy cổng 3123 (mới) và 3124 (cũ).
- [ ] Thêm tham số `plain` cho `window.attack` (không đặt `isStageClear`) và một vòng đo `plain` trong `battle-ab.mjs`.
- [ ] Chạy xen kẽ 3 lần mỗi bản: `node --experimental-websocket docs/superpowers/perf/battle-ab.mjs <url> <nhãn> 4`. Ghi 6 dòng vào bảng trên.

### 2. Tìm nguyên nhân rớt khung ở lượt hero

**Consumes:** hai bản dựng và script của task 1.

- [ ] Ghi CPU profile (CDP `Profiler`) cho cùng một hero đánh ultimate trên hai bản; liệt kê 10 hàm tốn self time nhất của mỗi bản.
- [ ] Nếu CPU profile không giải thích được long task, ghi thêm trace `devtools.timeline` để xem paint và raster.
- [ ] Kiểm lần lượt ba giả thuyết, ghi đúng hay sai kèm số: (a) canvas dàn cảnh ultimate `ulti-stage.ts` vẽ trên luồng chính; (b) warm-up hiệu ứng còn chạy khi đòn bắt đầu (`fx-warmup.ts`); (c) hero identity mới vẽ nhiều hơn mỗi khung (`BattleVfxCanvas.tsx`).

### 3. Sửa và đo lại

- [ ] Sửa nguyên nhân lớn nhất trước, đo lại 3 lần, rồi mới sang nguyên nhân kế.
- [ ] Nếu sửa được chỉ bằng cách giảm bớt hình (ít khung dàn cảnh, canvas nhỏ hơn), hỏi anh trước kèm ảnh so sánh.
- [ ] Dừng khi đạt ngưỡng. `npm test`, `npx tsc --noEmit -p .`, `npm run lint`, `npm run build` đều qua.
- [ ] Commit trên nhánh `worktree-hero-boss-perf` tách từ `main`, đẩy lên.

### 4. Anh duyệt trên điện thoại (cần anh)

- [ ] Mở `?perf=1`, đánh vài đòn hero và để boss đánh vài đòn, gửi lại bảng số của probe.
- [ ] Nghe: nhịp tim khi còn 1 tim, tiếng gầm phase 2, tiếng tụ nộ. Em chưa nghe được phần nào.
- [ ] Nhìn: boss có đủ to và đáng sợ, tên ultimate dưới thanh nộ, vết nứt sàn, tim vỡ, tên boss bị cắt trên màn hẹp.
- [ ] Thử ghost race, bật giảm chuyển động của máy, và `?classic=1`.

### 5. Merge đợt 6

- [ ] Sửa theo góp ý ở task 4 trên nhánh `worktree-hero-boss-phase-6`.
- [ ] Gộp `main` vào nhánh, chạy `/code-review` trên diff so với `main`, sửa lỗi tìm được.
- [ ] Mở PR vào `main`; anh merge.
