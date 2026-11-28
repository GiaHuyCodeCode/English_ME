# Bắt Buộc Kiểm Định & Phê Duyệt `risk-management` Trước Khi Sinh Code

Quy tắc này áp dụng cho **MỌI** phiên làm việc và **MỌI** công cụ sinh/sửa code trong workspace **EnglishTracker (`ENGLISHTRACKER_NEXTJS`)**:

1. **Không có ngoại lệ cho code mới hay code sửa**: Trước khi tạo hoặc chỉnh sửa bất kỳ file code nào (Frontend App Router/Components, Next.js API Routes, Data/Sync/SRS `src/lib/*`, Unit Test, Script), AI **BẮT BUỘC** phải kích hoạt skill `.agent/skills/risk-management/SKILL.md`.
2. **Đủ 4 Tầng + 7 Trục mới được Approve**: Phải hoàn tất phân tích 4 Tầng (FMEA, Pre-Mortem & Parity, Bất biến EnglishTracker: Cloud/Local Sync & Tombstone, SRS 5-stage, Validation 8 loại bài tập, Timezone-safe Date, Auth/SSRF/Privacy, Counter-Examples) cùng Ma trận 7 Trục Web App, không còn lỗi Critical nào chưa giải quyết.
3. **Cổng công cụ ép buộc (`PreToolUse` hook)**: Hook tại `.agent/hooks.json` sẽ **chặn cứng (`deny`)** mọi thao tác ghi/sửa file code nếu chưa chạy:
   `python .agent/skills/risk-management/scripts/risk_gate.py approve --entity "<Assignment|Submission|SRS|Audio|Sync|Auth|UI>" --mode "<mode1|mode2|mode3>" --scope "<paths/globs>" --fmea --premortem --invariants --seven-axis --summary "<tóm tắt>"`
4. **Hậu kiểm & Khóa lại sau khi xong slice**: Chạy `verify-code` và `revoke` sau khi hoàn thành task để phiên/entity kế tiếp bắt buộc phải verify lại từ đầu.
