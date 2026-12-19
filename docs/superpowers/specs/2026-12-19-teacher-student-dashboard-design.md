# Trang dashboard từng học viên (giáo viên) — Thiết kế

Ngày: 2026-12-19 · Trạng thái: chờ duyệt

## 1. Mục đích

Giáo viên bấm vào một học viên và thấy một trang số liệu riêng để đánh giá: bạn này có đều đặn không, kết quả ra sao, nhớ từ có chắc không, và với bạn học bù thì đã theo kịp lớp chưa. Dùng được cho cả học viên cũ và học viên bù.

Hiện chỉ có số liệu cả lớp (Tổng quan, Phân tích), bảng điểm dạng danh sách để sửa/xóa, và bảng "đã học / cần ôn" trong Kho từ vựng. Chưa có nơi nào xem trọn một học viên.

## 2. Mục tiêu / không phải mục tiêu

Mục tiêu:
- Một trang `/teacher/students/<studentId>` đọc nhanh trong vài giây, gồm 5 khối (mục 4).
- Mọi chỗ đang hiện tên học viên ở trang giáo viên đều bấm vào được.
- Khối "Bù bài" chỉ hiện với học viên đang/đã học bù; học viên cũ không thấy khối này.

Không làm:
- Không sửa/xóa điểm trên trang này (đã có ở `/teacher/scores`).
- Không đổi logic SRS, học bù, hay chấm điểm.
- Không thêm dashboard phía học sinh.

Điều cần tránh: số liệu sai nhưng trông đáng tin (ví dụ tính ngày làm bài theo ngày tạo bài thay vì ngày làm thật), và làm nặng trang giáo viên.

## 3. Các hướng đã cân nhắc

- A. Chỉ frontend, tính từ dữ liệu có sẵn. Nhanh, nhưng không có lịch sử bù và ngày làm thật.
- B. Một API tổng hợp toàn bộ ở backend. Chính xác nhất, nhiều việc nhất.
- **C. Lai (anh đã chọn).** Điểm, đều đặn, so với lớp tính ở frontend từ dữ liệu trang giáo viên đã tải. Thêm một endpoint nhỏ chỉ cho admin, trả phần cần dữ liệu máy chủ: bù bài và SRS.

## 4. Nội dung trang

Đầu trang: avatar, tên, ngày vào lớp, nhãn "Học viên bù · còn N bài" nếu có bài bù đang mở, nút quay lại.

1. **Đều đặn** (frontend tính từ `activeDays` do server trả): số ngày có học trong 14 ngày gần nhất, chuỗi ngày liên tiếp, lần học cuối, tỉ lệ hoàn thành bài được giao kể từ ngày vào lớp, lưới 30 ngày (ngày có học được tô màu).
2. **Kết quả** (frontend): đường điểm theo ngày, điểm trung bình theo kỹ năng, số phút học mỗi tuần; so với trung bình lớp (điểm chênh, thời gian chênh %).
3. **Ghi nhớ từ / SRS** (server): số từ đã học trên tổng kho, phân bố theo bậc 1–5, số thẻ quá hạn ôn, tỉ lệ nhớ đúng 30 ngày gần nhất.
4. **Bù bài** (server, chỉ khi có): số bài đang bù, số bài còn lại để theo kịp, số từ đang bù trên giới hạn, lịch sử bù (bài ngày nào, cấp ngày nào, làm xong ngày nào hoặc chưa).
5. **Cần chú ý**: vài dòng cảnh báo tự sinh, dùng lại ngưỡng của `buildAttentionList` (vắng ≥ 2 ngày, nợ bài ≥ 2) và thêm "thẻ quá hạn nhiều". Không cảnh báo "bài bù mở quá lâu": khi có nhiều bài bù, các bài bù mới nhất luôn phải chờ lâu nhất nên cảnh báo đó sẽ sai.

Phác bố cục:

```
[Avatar] Lan Anh  (Học viên bù · còn 2 bài)   Vào lớp 02/12
Đều đặn  | 9/14 ngày · chuỗi 3 · lần cuối hôm qua · hoàn thành 78%
Kết quả  | đường điểm · TB kỹ năng · phút/tuần · so với lớp
Ghi nhớ  | 86/240 từ · bậc 1..5 · quá hạn 7 · nhớ đúng 81%
Bù bài   | đang bù 2 · còn 3 · 18/24 từ · lịch sử bù
Chú ý    | • Quá hạn 7 thẻ ôn  • Vắng 3 ngày
```

## 5. Quy tắc dữ liệu

- "Ngày học" của một bài nộp lấy từ `completed_at` nếu có (thời điểm làm thật), nếu không thì `submitted_at`. Lý do: hệ thống ghi `submitted_at` vào ngày tạo bài, nên dùng nó sẽ làm lưới đều đặn sai với học viên làm bù.
- Tỉ lệ hoàn thành chỉ tính các bài được giao từ ngày vào lớp trở đi, cộng các bài bù đã được cấp cho học viên đó. Không tính các bài cũ chưa từng được cấp cho học viên bù, nếu không học viên bù luôn trông như bỏ bài.
- Học viên cũ và học viên bù dùng cùng công thức; khác nhau duy nhất là khối "Bù bài".
- Ở chế độ SRS "theo lớp", khối bù bài không hiện và "quá hạn" tính theo lịch lớp hiện có; ở chế độ cá nhân dùng cùng quy tắc chọn thẻ quá hạn như màn ôn của học sinh.
- Xếp hạng/leaderboard không thay đổi.

## 6. Backend

Endpoint mới: `GET /api/v1/students/{id}/insights`, chỉ admin (`@PreAuthorize("hasRole('ADMIN')")`), học sinh gọi nhận 401/403.

Trả về (dự kiến, builder được chỉnh tên trường):
- `joinedAt`, `srsMode`
- `activeDays[]`: các ngày (giờ Việt Nam, 30 ngày gần nhất) học viên có làm bài thật hoặc ôn từ; server tính theo `completed_at` nếu có, nếu không thì `submitted_at`. Lý do: trình duyệt không nhận được `completed_at`.
- `srs`: `learned`, `stageCounts[1..5]`, `overdue`, `reviewAccuracy30d` (null nếu chưa có lượt ôn)
- `catchup` (null nếu chưa từng có): `open[]`, `remaining`, `openWords`, `maxWords`, `history[]` gồm `assignmentId`, `title`, `originalDate`, `grantedOn`, `completedAt`

Tái dùng: `VocabProgressRepository`, `VocabularySessionService.selectPersonalDue`, `StudentCatchupRepository`, `CatchupService`. Chỉ đọc, không ghi, không khóa học viên, và không tạo bài bù mới khi xem (khác `stateFor`).

## 7. Frontend

- Trang `app/teacher/students/[id]/page.tsx`, khóa bằng `TeacherLockScreen` như các trang giáo viên khác.
- BFF `app/api/students/[id]/insights/route.ts`, theo mẫu `catchup-summary`.
- Hàm thuần `lib/student-insights.ts` tính khối 1, 2, 5 từ `submissions`, `trackings`, `assignments` để có test node `--test`.
- Liên kết vào trang từ: "Cần quan tâm" và "Bài tập đã làm trong ngày" (trang Tổng quan), ô học viên ở `/teacher/scores`, bảng trong `/teacher/vocabulary`, bảng tóm tắt bù bài ở `/teacher/settings`.
- Biểu đồ dùng `recharts` như các trang hiện có; văn bản tiếng Việt.

## 8. Quyết định của em (anh sửa nếu không hợp)

- Định danh trong URL là `studentId`, không dùng tên (tên có thể trùng hoặc đổi). Các màn hiện có chủ yếu dùng tên, nên builder cần map tên → id qua `getStudents()`.
- Khoảng thời gian cố định (14 ngày cho đều đặn, 30 ngày cho lưới và tỉ lệ nhớ đúng); chưa có bộ chọn khoảng.
- Không có nút xuất báo cáo.
- Tỉ lệ nhớ đúng gộp hai nguồn: các dòng `vocab_review_events` có rating (khác "again" là đúng) và các câu trả lời trong phiên ôn (`isCorrect`), trong 30 ngày.
- "Quá hạn ôn" dùng cùng quy tắc ở cả hai chế độ SRS (thẻ đã học, đến hạn theo ngày Việt Nam); ngưỡng cảnh báo "thẻ quá hạn nhiều" là 10 thẻ.

## 9. Kiểm thử

- Backend: unit test cho tổng hợp (phân bố bậc, quá hạn, độ chính xác, lịch sử bù; học viên chưa có dữ liệu; chế độ lớp), kiểm tra quyền admin, kiểm tra không ghi DB khi gọi.
- Frontend: test node cho `lib/student-insights.ts` (ngày học theo `completed_at`, chuỗi ngày, tỉ lệ hoàn thành loại bài chưa cấp, so với lớp), `tsc --noEmit`, `npm run build`.
- Chạy thử thật: mở trang với một học viên cũ và một học viên bù trên dữ liệu mẫu.

## 10. Việc để builder quyết

Cách đặt tên trường JSON, chi tiết bố cục, màu và kiểu biểu đồ (theo thiết kế hiện có), cách phân trang lịch sử bù nếu dài.
