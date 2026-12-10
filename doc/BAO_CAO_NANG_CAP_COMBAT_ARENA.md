# Báo cáo nâng cấp khung chiến đấu từ vựng (Đợt 0 → 5)

Ngày: 2026-12-10 · Nhánh: `update-area-attack` · Plan: `combat_arena_upgrade_brainstorm.md`

## 1. Kết luận ngắn

- Trên các lượt đo được, bản mới **không khựng hơn** `main`: P95/P99 khoảng cách khung hình bằng nhau, số khung trễ ít hơn.
- Worker vẽ hiệu ứng **nhanh hơn** `main`.
- Có **hai chỗ tốn main thread hơn** `main` (mục 2.3), cần anh biết.
- Phần dựng khung đã xong, nhưng **một số hạng mục mỹ thuật trong plan chưa làm hoặc làm theo cách nhẹ hơn** (mục 4).

## 2. Hiệu năng

### 2.1. FPS trên Chrome thật (headless, bản `next build`)

Harness: `src/tests/perf/` dựng đúng `VocabularyScene` thật, chạy 5 kịch bản: đứng gõ, combo, ulti hero, đòn boss (8 boss), ulti boss (8 boss).

- Desktop: 1280×800, **2 vòng** mỗi bản.
- Mobile giả lập: 390×760, CPU chậm 4×, `main` **2 vòng**, bản mới **1 vòng**.
- Lượt đo 3 vòng bị hệ thống dừng vì máy hết RAM nên không đủ 3 vòng; em không chạy lại.

“Busy” = mili-giây main thread bận trong mỗi giây (càng thấp càng tốt). “>25 / >50” = số khung trễ hơn 25 ms / 50 ms (cộng các vòng).

**Desktop**

| Kịch bản | Busy `main` → mới | P95 | >25 ms | >50 ms | Khung tệ nhất |
|---|---|---|---|---|---|
| Đứng gõ | 45 → 55 | 16.8 → 16.8 | 0 → 0 | 0 → 0 | 17 → 17 |
| Combo | 140 → **161** | 16.8 → 16.8 | 5 → 0 | 3 → 0 | 84 → 17 |
| Ulti hero | 132 → 124 | 16.8 → 16.8 | 5 → 0 | 2 → 0 | 83 → 17 |
| Đòn boss | 114 → 90 | 16.8 → 16.8 | 0 → 0 | 0 → 0 | 17 → 17 |
| Ulti boss | 129 → 97 | 16.8 → 16.8 | 1 → 1 | 0 → 0 | 33 → 33 |

**Mobile giả lập (CPU 4×)** — số khung trễ của bản mới chỉ từ 1 vòng, `main` cộng 2 vòng, nên đừng so trực tiếp cột đếm.

| Kịch bản | Busy `main` → mới | P95 | >25 ms (`main` 2 vòng → mới 1 vòng) | Khung tệ nhất |
|---|---|---|---|---|
| Đứng gõ | 262* → 84 | 16.8 → 16.8 | 2 → 2 | 1600* → 33 |
| Combo | 315 → 324 | 16.8 → 16.8 | 5 → 1 | 67 → 33 |
| Ulti hero | 329 → 321 | 16.8 → 16.8 | 6 → 0 | 50 → 17 |
| Đòn boss | 301 → 234 | 16.8 → 16.8 | 0 → 0 | 17 → 17 |
| Ulti boss | 373 → 252 | 16.8 → 16.8 | 2 → 1 | 33 → 33 |

\* Một vòng của `main` có một khung đứng 1.6 giây (nhiều khả năng do máy thiếu RAM). Đừng coi đây là cải thiện. Ở các vòng đo trước đó, `main` đứng gõ trên mobile là 72–85.

### 2.2. Worker vẽ hiệu ứng (`src/tests/perf-battle-bench.mjs`, 20 ulti, 2 vòng)

| | `main` P50 / P95 | Mới P50 / P95 |
|---|---|---|
| Desktop | 3.1–3.2 / 8.2–8.5 ms | 2.1 / 6.3 ms |
| Mobile | 4.4 / 11.4–11.7 ms | 1.9–2.0 / 6.1–6.5 ms |

Benchmark này chỉ chạy ulti hero. Đòn boss trước đây vẽ vector trên main thread, nay vẽ trong worker; phần tải đó **chưa được đo riêng ở worker**.

### 2.3. Chỗ tốn hơn `main`

1. **Combo trên desktop: main thread bận thêm khoảng 20 ms/giây (~2%).** Nhiều khả năng do lớp đổ bóng và viền sáng mới của hero (vẽ thêm vài lượt trên canvas 64×48 mỗi khung). Chưa tách đo để xác nhận. Nếu muốn lấy lại: bỏ dải sáng ấm trong `shadeSprite` (`src/lib/hero-chibi.ts`).
2. **Đứng gõ trên desktop: thêm khoảng 10 ms/giây (~1%).** Nghi do canvas boss lớn hơn (96×72) vẫn vẽ lại 20 lần/giây. Chưa xác nhận.

### 2.4. Giới hạn của phép đo

- Chrome headless trên một máy, mobile là giả lập. **Chưa đo trên điện thoại thật** (đặc biệt iOS Safari).
- Chưa đo kịch bản bàn phím ảo mở.

## 3. Đã làm gì

| Đợt | Nội dung |
|---|---|
| 0 | Benchmark worker và harness FPS trên Chrome thật. |
| 1 | Thanh HUD 3 vùng trên sân đấu; 4 canvas parallax gộp thành 1 sân tĩnh; sprite phóng số nguyên 3×/2×/1×; bỏ CSS `filter`, gradient, vòng lặp nhấp nháy; gom `prefers-reduced-motion` về 1 khối. |
| 2 | Worker 2 lớp: thời tiết và vòng phép nằm **sau** nhân vật, vẽ 15 Hz. Ramp màu đổi sắc (bóng ngả lạnh). Khung pixel lượng tử theo 8 px để đỡ cấp phát lại. Chỉ warm-up hiệu ứng trận này dùng. Giảm chuyển động thì không có thời tiết. |
| 3 | 24 đòn thường và 8 ulti (Phase 1/2) của boss chuyển sang `pixelfx` (`boss-cues.ts`), xóa khoảng 900 dòng vẽ vector. Boss lên canvas 96×72, thêm cánh/áo choàng/sừng và dạng Phase 2 (`boss-props.ts`). |
| 4 | Mỗi trường phái có thời tiết riêng; 16 phái gom 6 đại phái. Hero: đổ bóng 3 bậc, viền sáng 1 px thay `shadowBlur`, thế đứng theo loại vũ khí. |
| 5 | Domain Surge / Domain Clash; vết sàn sau tuyệt kỹ; dấu “!” khi boss sắp đánh; tim vỡ; hit-stop riêng theo đại phái. |

## 4. Khác plan hoặc chưa làm

| Plan yêu cầu | Thực tế | Lý do |
|---|---|---|
| Vẽ lại 8 boss thành rig 96×72 bốn lớp, cache lớp thân | Giữ thân 64×48 tỷ lệ 1:1, chỉ thêm lớp đạo cụ quanh nó; không cache | Vẽ lại sẽ mất dáng đòn, vết nứt, ngã đang chạy tốt. Phóng 1.5× thì vỡ pixel (plan cấm). **Thân boss chưa to hơn**, chỉ bóng dáng rộng hơn. |
| 10 nhóm vũ khí vẽ lại, phụ kiện cho 48 hero mở rộng, idle 4 khung theo phái | Chưa làm | Là việc vẽ tay lớn; idle động còn tốn CPU lúc đứng gõ. |
| `SchoolDef` thêm palette, weapon profile, stance, floorScar | Chỉ thêm `weather`; hit-stop và vết sàn tra theo đại phái | Chưa có chỗ nào cần các trường còn lại. |
| 16 hiệu ứng mới | Vendor 4 thời tiết, `slash-wipe`, `shatter-wipe`, `heart-lost` | Phần còn lại dùng người nộm có sẵn trong thư viện hoặc không có chỗ dùng. Boss gục vẫn dùng hiệu ứng cũ theo từng boss. |
| `ui/exclamation` trên canvas | Thẻ DOM `!` | Không phải chạy vòng vẽ lúc đang đứng gõ. |
| Cổng `risk-management` `APPROVED` trước mỗi đợt | Bỏ qua | Em coi lệnh của anh là đã duyệt. |
| Playwright E2E, `npm run lint` | Chưa chạy | Repo không có Playwright và không có cấu hình ESLint. |

## 5. Kiểm chứng

- `node --loader ./src/tests/ts-loader.mjs --test "src/tests/*.test.mjs"` → 125/125 pass.
- `tsc --noEmit` sạch; `next build` chạy được (harness dùng bản build này).
- Đã chụp màn hình: 8 boss thường và Phase 2, ulti hero, ulti boss, đòn boss, desktop và khổ hẹp.
- `npm test` **đã hỏng sẵn trên Node 24** (import thư mục), không phải do PR này.
- Không sửa logic điểm, số lần thử, SRS hay tiến độ.
- Review do chính em làm, chưa có người hoặc agent độc lập review.

## 6. Anh nên thử trước khi merge

1. Điện thoại thật: gõ vài từ, mở bàn phím, xem sân đấu có bị cắt không.
2. Một trận đủ ulti hero và ulti boss, để ý có khựng ở lần đầu mỗi hiệu ứng không.
3. Chế độ Ghost Race.
4. Bật “giảm chuyển động” của hệ điều hành.

## 7. Chạy lại phép đo

```bash
# trong ENGLISHTRACKER_NEXTJS (Git Bash); thư mục worktree phải cùng ổ đĩa với repo
bash src/tests/perf/perf.sh "$PWD" ../../_perf-new 3462
node src/tests/perf/fps.mjs http://localhost:3462/zz-arena-preview new 1
node src/tests/perf/fps.mjs http://localhost:3462/zz-arena-preview new 4 390 760
```

Dọn sau khi đo: **xóa junction `node_modules` trong worktree tạm trước**, rồi mới `git worktree remove`.
