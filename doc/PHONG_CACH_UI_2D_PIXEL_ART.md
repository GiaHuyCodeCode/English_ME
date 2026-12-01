# Cẩm nang thiết kế UI 2D pixel art có nhân vật chibi

**Tên tiếng Việt** — Giao diện không gian làm việc 2D pixel art với nhân vật chibi.

**Tên tiếng Anh** — *Cozy 2D pixel-art workspace UI with chibi characters*.

**Mẫu tham chiếu** — Màn hình “Văn phòng sáng tạo” trong workspace `E:\AI`, gồm bản đồ văn phòng, các nhân vật theo vai trò và giao diện điều khiển dự án. Tài liệu dùng văn phòng này làm ví dụ xuyên suốt. Các phần ghi **Đề xuất** đưa ra giá trị khởi đầu cho sản phẩm khác. Agent có thể dùng riêng file này để dựng một màn hình mới.

## 1. Gọi tên đúng phong cách

| Khía cạnh | Thuật ngữ | Dấu hiệu nhận diện |
| --- | --- | --- |
| Kỹ thuật hình ảnh | **2D pixel art** | Cây, bàn, sàn, người và đồ vật được vẽ bằng các mảng màu vuông, cạnh bậc thang và số mức sáng tối ít. |
| Góc nhìn | **Top-down, góc nhìn từ trên xuống có độ nghiêng nhẹ** | Thấy mặt trên bàn và sàn, thấy cả cạnh trước bàn và mặt nhân vật. Tường, bàn và lối đi bám trục ngang dọc. Nếu brief dùng từ *isometric*, cần nói rõ góc nhìn mong muốn vì mẫu này dùng bố cục trực giao, còn isometric có các trục xiên đặc trưng. |
| Tạo hình nhân vật | **Chibi pixel sprites** | Đầu lớn, thân ngắn, tay chân gọn. Mỗi nhân vật có hình dáng, tóc, phụ kiện hoặc trang phục để nhận ra vai trò ở kích thước nhỏ. |
| Không khí | **Cozy pixel art** | Gỗ vàng nhạt, tường xanh sage, cây, cửa sổ và ánh sáng dịu. Bối cảnh giống một nơi làm việc nhỏ có người đang vận hành. |
| Thiết kế tương tác | **Giao diện dùng ẩn dụ không gian** (*spatial UI metaphor*) | Vai trò có vị trí, công việc có trạm, bàn giao có đường đi. Chọn một trạm để mở đúng công việc hoặc kết quả. |
| Dấu ấn game | **Game-inspired UI** | Mượn sprite, bản đồ phòng và diễn hoạt từ game 2D để kể chuyện về quy trình. Nếu sản phẩm còn dùng điểm, thưởng hoặc thử thách để thúc đẩy hành vi, có thể mô tả thêm là *gamification*. |

**Từ khóa cho brief hoặc prompt** — `cozy pixel art`, `top-down 2D workspace`, `chibi character sprites`, `four-direction sprite sheet`, `pixel-art office map`, `orthogonal floor plan`, `warm wood and muted sage palette`, `diegetic task visualization`, `accessible application controls`.

## 2. Nguyên tắc tạo ra đúng cảm giác

1. **Một không gian có chức năng.** Mỗi khu vực xuất hiện vì nó biểu diễn một người, một nhiệm vụ, một hàng đợi hoặc một địa điểm có ý nghĩa. Người dùng có thể trả lời “ai làm?”, “đang ở bước nào?” và “tôi bấm ở đâu?” ngay trên màn hình.
2. **Hai ngôn ngữ hình ảnh bổ trợ nhau.** Bản đồ, sprite và vật dụng có cạnh pixel. Vỏ ứng dụng, chữ, nhãn, form và nút dùng kiểu chữ giao diện rõ ràng, viền mảnh và bo nhẹ. Nhãn của trạm nằm ngay trên bản đồ nhưng vẫn thuộc lớp điều khiển.
3. **Màu nền êm, thông tin đậm.** Dùng gỗ, kem và sage cho diện tích lớn. Dành xanh rừng cho hành động chính và màu theo ngữ nghĩa cho trạng thái. Độ đậm, icon và chữ cũng giúp tạo thứ bậc.
4. **Chi tiết nhân vật phục vụ nhận diện.** Kính, tóc, tai nghe, dáng mũ và màu áo là những tín hiệu có thể đọc nhanh. Chọn vài khối rõ để mỗi dấu hiệu còn nhận ra khi thu nhỏ.
5. **Chuyển động kể một việc vừa xảy ra.** Gõ phím biểu diễn một tác vụ đang xử lý. Đi qua hành lang biểu diễn một lần bàn giao đã được ghi nhận. Nếu người dùng tắt chuyển động, nội dung tương đương hiện bằng chữ.
6. **Ưu tiên công việc trước phong cảnh.** Bản đồ hấp dẫn nhất khi nó giúp chọn đúng việc. Hành động chính, tên vai trò và trạng thái cần dễ đọc ở màn hình nhỏ, ngay cả khi người dùng chọn chế độ danh sách.

## 3. Phân lớp giao diện và bố cục màn hình

| Lớp | Thành phần | Quy tắc thiết kế |
| --- | --- | --- |
| Vỏ ứng dụng | Thanh điều hướng, header, tab, tiêu đề, dự án hiện tại | Nền sáng hơi ngả xanh, ít bóng, khoảng cách đều. Nhóm các lệnh liên quan sát nhau. |
| Tóm tắt công việc | Bước hiện tại, tiến độ, hành động chính | Hiển thị trước hoặc ngay cạnh bản đồ khi người dùng cần xử lý. Dùng một nút chính ứng với bước hiện tại. |
| Bản đồ | Tường, sàn, trạm, đạo cụ, nhân vật | Một vùng lớn có viền nhẹ. Khung cảnh duy trì tỷ lệ, thu phóng theo cả hai trục. |
| Nhãn và điều khiển | Nhãn bàn, chọn trạm, zoom, tạm dừng chuyển động, mở rộng | Dùng điều khiển của nền tảng. Nhãn bám điểm neo trên bản đồ và giữ cỡ chữ phù hợp với màn hình. |
| Ngữ cảnh | Chú giải, mô tả sự kiện, tuyến tiến độ | Đặt dưới hoặc sát bản đồ. Tiến độ lấy từ các bước có thật. Chú giải chỉ chứa trạng thái cần thiết. |
| Chi tiết | Vai trò, nhiệm vụ, đầu ra, thao tác tiếp theo | Mở trong vùng chi tiết cạnh bản đồ, panel bên dưới hoặc màn hình riêng tùy độ rộng và độ dài nội dung. |

**Mẫu tham chiếu.** Ở một ảnh desktop rộng 1366 px, thanh bên khoảng 218 px. Khu chính bắt đầu bằng tiêu đề, tab, thanh công cụ gọn và trạng thái. Bản đồ nằm giữa trong một khung rộng có nền xám sage. Phiên bản có tác vụ cần duyệt cho thấy bước đang chờ và nút duyệt ngay phía trên bản đồ. Định hướng gốc dùng vùng chi tiết khoảng 316 px khi có chỗ.

**Đề xuất khi dựng giao diện mới.** Dùng lưới khoảng cách 4 px với các mức `4 / 8 / 12 / 16 / 24 / 32`. Bắt đầu từ mép ngoài 24–32 px trên desktop và 12–16 px ở màn hình hẹp. Giữa cụm thông tin và bảng/bản đồ dùng 12–16 px. Phần chi tiết dạng đọc dài ưu tiên một cột nội dung đủ rộng. Đặt hành động chính gần thông tin giúp người dùng quyết định.

```text
Desktop
┌──────────┬──────────────────────────────────────────────────────┐
│ Điều     │ Tên màn hình                       Hành động chính    │
│ hướng    ├──────────────────────────────────────────────────────┤
│          │ Bước hiện tại · Trạng thái · Tiến độ                   │
│          ├──────────────────────────────┬───────────────────────┤
│          │ Thanh công cụ bản đồ         │ Chi tiết trạm         │
│          │ Bản đồ và nút tên trạm        │ Khi có vùng chọn      │
│          │ Chú giải / sự kiện gần nhất   │ và đủ chiều rộng      │
│          ├──────────────────────────────┴───────────────────────┤
│          │ Tiến độ và danh sách công việc                        │
└──────────┴──────────────────────────────────────────────────────┘

Mobile
Tiêu đề → bước hiện tại → bản đồ thu gọn hoặc danh sách trạm
        → chi tiết của trạm → các bước và lịch sử
```

## 4. Dựng không gian 2D và đồ vật

### Góc nhìn và hình khối

- Dùng mặt bằng nhìn từ trên xuống. Tường sau là một dải ngang ở mép trên. Vẽ bàn từ mặt trên kèm một cạnh sẫm phía trước để người xem đọc được chiều dày. Giữ chân, mặt bàn và lối đi theo cùng một hệ trục.
- Vẽ theo cụm pixel. Một vật dụng thường có thân màu chủ đạo, một mảng sáng và một cạnh tối. Mép gỗ dùng nâu đất, mép cây dùng xanh tối, đường viền người dùng nâu than. Thể hiện độ sâu bằng lớp chồng và mảng màu phẳng.
- Lặp vân gỗ theo chu kỳ, so le mối nối giữa các hàng. Vân mảnh và ít tương phản hơn mép bàn. Vùng sàn rỗng giúp mắt tách các trạm và hiểu được đường đi.
- Gom cửa sổ, kệ sách, bảng và biển tên sát tường. Đặt cây ở góc hoặc mép lối đi và chừa khoảng trống quanh nhãn. Props dùng để xác định nơi chốn và vai trò, ví dụ micro cạnh bàn thu âm, bìa hồ sơ ở bàn duyệt, bảng lịch ở khu điều phối.

### Bản đồ văn phòng tham chiếu

| Thuộc tính | Giá trị trong mẫu |
| --- | --- |
| Hệ tọa độ bản đồ | `1152 × 736` đơn vị. Tỷ lệ rộng/cao khoảng `1,57:1`. `100%` trên thanh công cụ là tỷ lệ mặc định của chế độ vừa khung. |
| Dải tường | Phần tường xanh từ `y=18` đến khoảng `y=98`. Có hai cửa sổ, biển studio, bảng ghim và kệ sách. |
| Sàn | Sàn gỗ từ khoảng `y=98`. Mẫu lặp `96 × 48`, gồm hai hàng ván có mối nối so le. |
| Tâm 9 trạm | Ba cột `x=250, 576, 902` và ba hàng `y=224, 408, 592`. Các trạm theo một nhịp hình khối chung. |
| Vùng của một trạm | Thảm `244 × 170`, bàn `212 × 78`, màn hình `86 × 48` đơn vị bản đồ. Phần cạnh trước bàn có tông tối hơn mặt bàn. |
| Điểm neo | Vị trí chân nhân vật tại `(x, y+48)`. Nhãn tại `(x, y+78)` trong hệ tọa độ bản đồ. |
| Lối đi | Hai hành lang dọc giữa ba cột. Lối ngang dưới mỗi hàng nối các hành lang. |

```text
┌── Cửa sổ ── Cửa sổ ─── Biển studio ─── Bảng ghim ─── Kệ ─┐
│                                                         │
│ [Nghiên cứu]     │ [Biên kịch]      │ [Đạo diễn hình]   │
│ ────────────────┼─────────────────┼────────────────── │
│ [Biên tập]       │ [Giọng đọc]      │ [Tư liệu]         │
│ ────────────────┼─────────────────┼────────────────── │
│ [Dựng phim]      │ [Kiểm định]      │ [Bàn duyệt]       │
│ ────────────────┴─────────────────┴────────────────── │
└─────────────────────────────────────────────────────────┘
```

**Đề xuất khi đổi bối cảnh.** Hai đến bốn trạm có thể dùng một hàng hoặc lưới `2 × 2`. Nhiều trạm có thể chia khu theo quy trình, kèm danh sách để tìm nhanh. Chừa lối đi rộng hơn thân sprite và khoảng trống cho hai người đứng cạnh nhau khi bàn giao. Giữ một hình mẫu chung cho mỗi loại trạm rồi biến tấu bằng một dải màu, nội dung màn hình hoặc một đạo cụ đặc trưng.

## 5. Hệ nhân vật chibi

### Kích thước và tỷ lệ

| Hạng mục | Tham chiếu và hướng dựng |
| --- | --- |
| Canvas gốc | `20 × 28` pixel cho toàn bộ nhân vật, kể cả lề trong và bóng chân. Đây là lưới vẽ sprite, độc lập với kích thước viewport. |
| Kích thước trong cảnh | Văn phòng hiển thị sprite ở `3×`, thành `60 × 84` **đơn vị bản đồ**. Số pixel CSS thực tế còn phụ thuộc vào fit và zoom của bản đồ. |
| Đầu | Rộng khoảng `12–14` pixel ở thân đầu, cao khoảng `12–13` pixel. Mở rộng từng bậc từ đỉnh xuống và thu lại dưới cằm. |
| Thân | Rộng khoảng `7–12` pixel tùy góc nhìn và tay. Dùng áo sáng để đọc cổ và tay, dùng mảng màu vai trò trên áo khoác. |
| Chân và bóng | Chân ngắn, đế có 1 hàng sáng để tách khỏi nền. Bóng ở đáy sprite, trải ngang bằng 1–2 hàng pixel tối mờ. Tâm chân là điểm neo ổn định qua mọi frame. |
| Chi tiết mặt | Mắt bằng 1–2 pixel mỗi bên, vài pixel sáng tối cho mũi, má hoặc cằm. Kính, tai nghe hoặc mũ cần đọc được từ silhouette hay mảng màu. |
| Viền và ánh sáng | Nâu than `#332E2B`, áo sáng `#F2EDE1`. Mỗi nhóm tóc, da và trang phục có màu chính và màu tối hoặc sáng hơn. Dùng các cụm màu liền nhau để bề mặt đọc rõ ở 1×. |

### Bốn hướng nhìn

| Hướng | Thể hiện |
| --- | --- |
| `down` — nhìn về phía người dùng | Thấy hai mắt, mặt trước áo, hai tay và hai chân. Phù hợp với trạng thái sẵn sàng trong mẫu. |
| `right` — nhìn sang phải | Một mắt, cạnh mũi, một tay chính và khối tóc lệch về trái. Bàn chân có thể lệch nhau theo bước đi. |
| `up` — quay về phía tường | Thấy gáy, mảng tóc sau đầu và lưng áo. Phù hợp khi nhân vật đứng trước màn hình làm việc. |
| `left` — nhìn sang trái | Có thể lật bản `right` nếu tóc và đạo cụ đối xứng. Với đạo cụ cầm một tay, kiểm tra frame lật để tay cầm phù hợp với thiết kế. |

### Bộ nhân vật mẫu

Màu bên dưới là màu áo mặc định khi dựng sprite theo vai trò. Ứng dụng có thể truyền một màu vai trò khác khi vẽ trên bản đồ.

| Vai trò | Dấu hiệu trên sprite | Màu áo mặc định | Gợi ý phân biệt trạm |
| --- | --- | --- | --- |
| Nghiên cứu | Tóc nâu sẫm, kính đậm | `#557E88` | Màn hình nhiều dòng ngắn, giấy ghi chú. |
| Biên kịch | Tóc nâu đỏ, áo nâu ấm | `#B38558` | Tài liệu nhiều dòng, bản nháp. |
| Đạo diễn hình ảnh | Mũ tím có vành, áo tím xám | `#89799C` | Màn hình có khung ảnh, dải mẫu màu. |
| Biên tập nội dung | Tóc xám xanh, kính đậm | `#738967` | Màn hình văn bản, dấu chờ phản hồi khi phù hợp. |
| Giọng đọc | Tai nghe hồng đất | `#AC7983` | Micro nhỏ, các cột waveform. |
| Tư liệu | Tóc nâu sẫm, da nâu ấm, áo vàng đất | `#B79A5F` | Màn hình khung ảnh và các dòng mô tả. |
| Dựng phim | Tóc sẫm, áo xanh lam xám | `#6C829E` | Hai ô preview và dòng timeline. |
| Kiểm định | Tóc xám olive, kính đậm, áo xanh bạc hà trầm | `#598A75` | Màn hình dạng checklist hoặc các dòng rà soát. |
| Bàn của người dùng | Tóc nâu, áo xanh rừng | `#3E7056` | Thẻ nhỏ màu vàng, nhãn có sắc xanh riêng. |

**Đề xuất để tạo bộ mới.** Phác cả dàn ở 1×, sau đó kiểm tra ở 2× hoặc 3×. Mỗi cặp vai trò dễ nhầm cần ít nhất một khác biệt nhìn thấy khi hình chuyển sang thang xám, chẳng hạn vành mũ, tóc ngắn, tai nghe, kính hoặc dáng vai. Giữ tỷ lệ chung nhưng đa dạng hóa tông da, tóc và trang phục. Để mặt người nhận ra được, ưu tiên silhouette và mắt trước khi thêm hoa văn áo.

### Định dạng bàn giao asset

| Đầu ra | Đề xuất |
| --- | --- |
| Sprite nhân vật | PNG trong suốt với lưới `20 × 28` hoặc hình pixel dựng trực tiếp bằng các ô nguyên. Nếu dùng sprite sheet, cố định kích thước frame và thứ tự hướng. |
| Sheet gợi ý | Hàng `down / right / up / left`, cột `idle / walk-1 / walk-2 / walk-3 / walk-4`. Với 5 cột và 4 hàng, sheet sát ô có kích thước `100 × 112` pixel. Động tác chuyên biệt có thể dùng sheet riêng hoặc được khai báo bằng metadata. |
| Điểm neo | Tâm ngang ở đáy frame. Mọi frame có cùng canvas và điểm neo. Khi bob đầu hoặc đổi chân, tọa độ neo vẫn giữ nguyên. |
| Tên file | Tên theo vai trò hoặc loại đạo cụ, ví dụ `voice-operator.png`, `review-desk.png`, `wood-floor-tile.png`. Ghi hướng, frame và tọa độ neo trong metadata nếu dùng atlas. |
| Kiểm tra | Preview tất cả hướng trên cùng màu sàn. Soi 1× để kiểm tra dáng, 3× để kiểm tra cụm pixel và ảnh chụp màn hình thật để kiểm tra độ rõ trong bố cục. |

## 6. Màu, chữ, icon và chất liệu

### Màu của vỏ ứng dụng

Các giá trị dưới đây lấy từ định hướng thiết kế gốc. Có thể dùng làm preset cho sản phẩm mới.

| Vai trò | Giá trị | Dùng cho |
| --- | --- | --- |
| Nền trang | `#F6F8F5` | Nền sáng ngả xanh nhẹ để phân biệt vùng bản đồ ấm. |
| Bề mặt phụ | `#FFFFFF` | Vùng nhập liệu, panel hoặc lớp nổi có nội dung. |
| Mực chính | `#243C32` | Tiêu đề, chữ chính và icon cần nổi bật. |
| Mực phụ | `#586A60` | Mô tả, metadata và chữ hỗ trợ. |
| Đường chia | `#DDE5DE` | Viền và đường kẻ nền mức nhẹ. Dùng token riêng đậm hơn cho focus. |
| Xanh rừng | `#28604A` | Nút chính, điểm nhấn lựa chọn và vùng cần hành động. |

### Màu của không gian pixel

| Hạng mục | Giá trị trong mẫu | Cách dùng |
| --- | --- | --- |
| Tường sage | `#C4D2C5`, chân tường `#7B8875` | Mảng sáng lớn, kẻ chân tường để tách khỏi sàn. |
| Sàn gỗ | `#E0CBA9`, đường ván `#CDB593`, vân sáng `#E8D4B5` | Dùng tông liền nhau để bề mặt dễ nhìn khi có nhiều đồ vật. |
| Thảm | `#E7DAC0`, viền `#D5C3A5` | Ranh giới trạm đủ thấy và dịu hơn mép bàn. |
| Bàn | `#E4C79B`, gờ `#B89367`, cạnh trước `#8D7257` | Ba mảng màu đủ phân biệt mặt, gờ và cạnh. |
| Màn hình | Viền `#3D4E46`, nền `#526E5C`, nội dung `#A8C6AE` | Mảng tối nhỏ giúp tạo nhịp và nhận diện trạm. |
| Kính cửa sổ | `#A7C7CB`, phản sáng `#D6E5DA` | Xanh lam ít bão hòa, chừa khoảng thoáng trên dải tường. |
| Cây và chậu | Lá `#4F805B`, sáng `#7EAA70`, chậu `#BC9270` | Một cụm màu đậm nhỏ ở mép phòng. |

**Đề xuất phối màu.** Dành phần lớn diện tích cho nền giấy, tường, gỗ và thảm. Dùng tông đậm hơn cho màn hình, viền người và cạnh đồ. Giữ màu vai trò ở các mảng nhỏ như áo, dải dọc trên bàn và chấm ở nhãn. Nếu đổi chủ đề, thay chất liệu sàn và tông tường trước, sau đó kiểm tra lại độ tách giữa chữ, sprite, trạm đang chọn và trạng thái.

### Typography và icon

- Mẫu dùng **Be Vietnam Pro** cho chữ tiếng Việt, tiêu đề chính khoảng `24–28 px` và nội dung khoảng `13–14 px`. Đề xuất mở lên `14–16 px` cho nội dung chính ở giao diện mới nếu có chỗ. Đặt line-height khoảng `1.4–1.55` cho đoạn văn để dấu tiếng Việt thoáng và dễ đọc.
- Dùng một họ sans-serif có đủ dấu tiếng Việt cho nhãn, nút, bảng và số liệu. Chữ kiểu pixel có thể xuất hiện ở biển tên trong cảnh hoặc ở logo. Thông tin cần đọc giữ kiểu chữ giao diện dễ đọc.
- Icon chức năng dùng một họ nhất quán. Mẫu dùng Phosphor. Chọn cỡ `16–20 px` cho toolbar và `12–16 px` cho icon kèm nhãn. Dùng icon có hình khác nhau cho chờ, hoàn tất và lỗi, kèm từ mô tả ở nơi xem chi tiết.
- Các nút và input có bán kính góc khoảng `8 px`, panel khoảng `14 px` theo định hướng mẫu. Nhãn bản đồ là thẻ kem hình chữ nhật bo ít, viền olive sáng và bóng rất nhẹ. Đồ vật pixel dùng cạnh vuông. Màu nền/viền thay cho bóng lớn khi cần phân biệt hai bề mặt.

## 7. Thành phần và hành vi

| Thành phần | Cấu trúc và hành vi |
| --- | --- |
| Nút tên trạm | Icon hoặc chấm vai trò + tên trạm + trạng thái ngắn khi cần. Neo dưới nhân vật. Click, chạm hoặc dùng bàn phím để mở chi tiết. Nhãn có tên đầy đủ trong DOM. |
| Trạm được chọn | Nền thảm xanh nhạt, đường viền rõ hơn và nhãn đổi sắc. Panel chi tiết nói rõ đối tượng đang chọn. Focus bàn phím có dấu hiệu riêng để phân biệt với lựa chọn. |
| Thanh công cụ bản đồ | Hiển thị mức thu phóng và nút tăng/giảm. Mẫu hỗ trợ `75–200%`, tạm dừng chuyển động và mở rộng. Giữ hành động này theo nhu cầu của màn hình và gắn nhãn cho nút chỉ có icon. |
| Vùng chi tiết trạm | Tên vai trò, tác vụ hiện tại, trạng thái, đầu ra gần nhất và bước tiếp theo. Khi chưa có đầu ra, mô tả khi nào nó xuất hiện và thao tác nào khả dụng. |
| Chú giải | Dùng đúng icon và từ đang xuất hiện trên trạm. Chú giải hỗ trợ đọc hệ màu, còn nút và panel cung cấp trạng thái của từng trạm. |
| Tóm tắt bước hiện tại | Cho biết tiến độ và việc cần làm, đặt một hành động chính cạnh nội dung. Ví dụ “Chờ duyệt bản nháp” và “Mở bản nháp”. |
| Tiến độ | Dùng bước theo thứ tự nếu quy trình tuyến tính. Với quy trình phân nhánh, hiển thị nhóm bước hoặc quan hệ phụ thuộc thay cho một đường tuyến tính gượng ép. |
| Thông báo bàn giao | Trong cảnh có thể dùng bong bóng nhỏ như “Đã nhận hồ sơ”. Cạnh bản đồ có dòng tên bên gửi, bên nhận và sự kiện. Nhật ký giữ nội dung để xem lại. |

### Trạng thái dữ liệu

| Trạng thái | Trong cảnh | Trên giao diện thao tác |
| --- | --- | --- |
| Sẵn sàng | Nhân vật đứng yên. Chấm màu vai trò. | Nhãn vai trò và trạng thái “Sẵn sàng” ở chi tiết. |
| Đang làm | Hướng về màn hình, có thể đổi nhẹ vị trí tay. Dùng màu xanh và biểu tượng hoạt động. | Hiện “Đang làm” kèm tên tác vụ. Chỉ hiện phần trăm khi có dữ liệu tiến độ. |
| Đang chờ | Hổ phách nhạt, icon đồng hồ hoặc dấu chờ. | Nêu chờ ai hoặc việc gì. Đưa nút xử lý lên tóm tắt nếu người xem có quyền thực hiện. |
| Đã xong | Dấu tích rõ. Giữ trạm ở vị trí cũ. | Hiện đầu ra hoặc thời điểm hoàn tất nếu có. |
| Cần xử lý | Màu đỏ đất có tiết chế, icon cảnh báo. | Nêu lỗi cụ thể và hành động khắc phục phù hợp, ví dụ thử lại hoặc mở chi tiết. |
| Đang tải | Giữ khung bản đồ và kích thước lớp vỏ. | Ghi “Đang tải trạng thái”. Ưu tiên sự ổn định của bố cục khi dữ liệu về. |
| Mất kết nối | Giữ khung cảnh tĩnh và trạng thái gần nhất nếu còn hữu ích. | Ghi “Mất kết nối” hoặc “Đang chờ đồng bộ”. Nếu đang xem dữ liệu cũ, hiển thị thời điểm cập nhật gần nhất khi có. |
| Chưa có dữ liệu | Phòng tĩnh hoặc minh họa tối giản. | Cho biết điều kiện để có dữ liệu và hành động tạo/nhập khi khả dụng. Với demo, ghi rõ “Dữ liệu minh họa”. |

**Nguyên tắc dữ liệu.** Tình trạng của sprite, icon và chữ xuất phát từ cùng một trạng thái ứng dụng. Màu áo biểu thị vai trò. Màu và icon trạng thái xuất phát từ sự kiện hoặc dữ liệu công việc. Các sự kiện được minh họa qua cảnh vẫn có thể đọc bằng chữ.

## 8. Chuyển động và bàn giao công việc

### Nhịp chuyển động

| Loại chuyển động | Mẫu hoặc đề xuất |
| --- | --- |
| Idle | Mẫu dùng hình tĩnh cho nhân vật sẵn sàng. Với sản phẩm mới, giữ trạng thái tĩnh làm mặc định để các tín hiệu đang làm nổi rõ. |
| Gõ phím | Mẫu dùng chu kỳ 4 frame, cập nhật mỗi `320 ms` khi nhân vật có chuyển động không đi bộ. Tay dịch khoảng 1 pixel theo nhịp. |
| Đi bộ | Mẫu cập nhật sprite mỗi `140 ms` theo chu kỳ 4 frame. Chân đổi nhịp, thân có thể nhún 1 pixel trên lưới sprite. Cả sprite di chuyển theo toạ độ bản đồ. |
| Đổi hướng | Chọn sprite theo hướng của đoạn đường kế tiếp. Qua góc rẽ, điểm neo của chân giữ liên tục. |
| Trao vật | Mẫu dừng khoảng `700 ms` ở bên cạnh người nhận. Một thẻ nhỏ ghi nhận kết quả. Nhân vật quay về bằng hướng đối diện, tay đã trống. |
| Điều khiển ứng dụng | Mẫu đặt `150–220 ms` cho các chuyển tiếp nhẹ như hover hoặc mở panel. Giữ focus và thứ tự nội dung ổn định. |

### Kịch bản bàn giao

1. Nhận sự kiện thực có định danh, bên gửi và bên nhận. Cập nhật trạng thái và nhật ký theo dữ liệu.
2. Bên gửi rời trạm qua lối bên dưới bàn. Sprite cầm hồ sơ, kiện hàng hoặc vật đại diện cho đầu ra.
3. Chọn các điểm trung gian trên hành lang ngang/dọc. Đổi hướng ở điểm rẽ và cho tốc độ nhất quán theo độ dài đoạn đường.
4. Dừng lệch cạnh trạm đích, để hai nhân vật cùng thấy được. Báo đã nhận khi đến pha tương ứng với diễn hoạt và dữ liệu.
5. Người gửi quay về trạm cũ với tay trống. Hiển thị nhóm sự kiện nhanh theo hàng đợi phù hợp hoặc tóm tắt bằng chữ khi lượng sự kiện lớn.
6. Dùng định danh sự kiện để tránh phát lặp khi chuyển tab hoặc nạp lại. Khi bật giảm chuyển động, tạm dừng cảnh hoặc mất kết nối, ưu tiên trạng thái tĩnh cùng thông tin cập nhật có thể đọc.

**Đề xuất về độ phức tạp.** Với bản đồ ít trạm cố định, một mạng điểm trên hành lang là đủ để triển khai bàn giao. Với cảnh trưng bày, có thể dùng một vài khung tĩnh theo trạng thái. Khi dự án cần kéo thả đồ vật và thay đổi đường đi tùy ý, thiết kế lưới va chạm theo yêu cầu của tính năng đó.

## 9. Responsive và khả năng truy cập

| Điều kiện | Đề xuất triển khai |
| --- | --- |
| Desktop | Bản đồ vừa khung, nhãn rõ, có chỗ để chi tiết mở cạnh bản đồ. Kiểm tra tại `1366 × 768` và `1920 × 1080`. |
| Tablet | Thu hẹp thanh điều hướng và chuyển chi tiết xuống dưới hoặc vào panel có nút đóng rõ. Kiểm tra cả khi xoay màn hình. |
| Mobile | Thử ở độ rộng `360–430 px`. Đặt bước hiện tại lên đầu. Khi các nhãn bắt đầu đè nhau hoặc quá nhỏ để chạm, cung cấp danh sách trạm cùng chức năng chọn và trạng thái. Giữ bản đồ thu gọn nếu nó vẫn giúp hiểu quy trình. |
| Zoom bản đồ | Dùng vùng cuộn bên trong khi bản đồ lớn hơn khung. Cho phép về mức vừa khung. Tính toạ độ của lớp hình và lớp nhãn từ cùng một `worldWidth` và `worldHeight`. |
| Zoom trình duyệt | Kiểm tra ở `125%`, `150%` và `200%`. Nội dung và nút bên ngoài bản đồ ngắt dòng theo chỗ còn lại. Chừa vùng cho nhãn tiếng Việt dài và trạng thái đi kèm. |
| Bàn phím | Tab tới nút tên trạm, zoom, điều hướng và hành động chính. Enter/Space kích hoạt nút. Esc đóng chế độ mở rộng hoặc panel dạng modal. Trả focus về nút đã mở khi đóng modal. |
| Cảm ứng | Đề xuất vùng chạm khoảng `44 × 44 CSS px` cho thao tác chính. Nếu nhãn bản đồ không đủ chỗ, dùng danh sách với các hàng chạm lớn và cách nhau. |
| Phân biệt trạng thái | Dùng chữ và hình dạng kèm màu. Đề xuất tỷ lệ tương phản chữ thường từ `4.5:1`, chữ lớn từ `3:1` và dấu focus/biên điều khiển cần thấy từ `3:1` với nền liền kề. Đo trên nền thực tế của từng trạng thái. |
| Trình đọc màn hình | Đặt tên cho cảnh. Dùng nút thật cho trạm. Ẩn sprite và props trang trí khỏi cây trợ năng nếu đã có nhãn. Thông báo sự kiện quan trọng bằng live region nhẹ khi phù hợp, theo nhịp sự kiện thay vì theo từng frame. |
| Giảm chuyển động | Tôn trọng `prefers-reduced-motion` trên web và tùy chọn tương ứng trên nền tảng khác. Cho phép tạm dừng chuyển động của cảnh. Văn bản, lịch sử và nút vẫn dùng được ở chế độ tĩnh. |

## 10. Cách triển khai ở mức giao diện

1. **Dựng lớp điều khiển và dữ liệu trước.** Tạo dữ liệu trạm có định danh, vai trò, tọa độ, trạng thái và đích mở chi tiết. Dựng header, trạng thái hiện tại và danh sách để kiểm tra quy trình.
2. **Vẽ không gian thô.** Dùng một hệ tọa độ bản đồ. Vẽ tường, sàn, thảm, bàn và hành lang. Kiểm tra cấu trúc ở ảnh thu nhỏ để bảo đảm còn thấy được từng khu.
3. **Vẽ sprite và đặt điểm neo.** Dùng tọa độ nguyên trong asset. Với PNG hoặc Canvas, dùng nearest-neighbor khi phóng. Với SVG dựng từ các ô vuông, đặt `shape-rendering="crispEdges"` cho phần hình pixel. Cho phép trình duyệt vẽ chữ và biên điều khiển theo cách thông thường. Soi ở tỷ lệ không nguyên để phát hiện nét răng cưa khó đọc hoặc nhãn lệch neo.
4. **Gắn nhãn ở lớp tương tác.** Bản đồ nằm trong một wrapper theo tỷ lệ. Đặt nút ở vị trí tương đối, ví dụ `left = labelX / mapWidth × 100%`. Lớp nhãn và hình cùng co giãn theo wrapper. Cỡ chữ lấy từ giao diện, diễn hoạt nhân vật lấy từ bản đồ. Timer diễn hoạt chỉ hoạt động khi có chuyển động cần hiển thị.
5. **Nối các trạng thái thực.** Cùng một nguồn trạng thái điều khiển nút, panel, icon và sprite. Điều hướng, chọn trạm, zoom và chế độ thu gọn đều dùng được với dữ liệu demo có nhãn hoặc dữ liệu thực.
6. **Kiểm tra các màn hình chính.** Xem chế độ thường và thu gọn, trạm được chọn, đang bàn giao, đang chờ, lỗi và chuyển động bị tắt. Bấm thử nhiệm vụ chính và tìm sự kiện gần nhất bằng chuột, bàn phím và cảm ứng.

**Đề xuất công nghệ.** Web có thể dùng PNG sprite, SVG pixel, CSS grid cho lớp ứng dụng và các nút HTML cho tương tác. Canvas phù hợp khi ứng dụng thực sự cần nhiều đối tượng động, đồng thời giữ một lớp DOM hoặc danh sách có thể tương tác. Ứng dụng native dùng cơ chế render pixel tương đương và control bản địa. Ưu tiên cách có thể chỉnh màu, thay nhân vật và đọc trạng thái từ mã hiện có.

## 11. Biến thể dùng cho sản phẩm khác

| Sản phẩm | Không gian và nhân vật | Sự kiện có thể minh họa | Thao tác chính |
| --- | --- | --- | --- |
| Điều phối hỗ trợ | Một phòng trực có trạm tiếp nhận, chuyên viên và trưởng ca. Dùng tai nghe, khay phiếu hỗ trợ và bàn chuyển tuyến. | Yêu cầu chuyển từ tiếp nhận sang người xử lý hoặc chuyển cấp. | Mở yêu cầu đang chờ, nhận xử lý hoặc đổi người phụ trách. |
| Theo dõi đơn hàng | Kho nhỏ có bàn nhận hàng, kệ kiểm đếm, bàn đóng gói và cửa xuất. Sprite mang thùng giấy. | Đơn đổi bước từ soạn hàng sang kiểm đếm hoặc bàn giao vận chuyển. | Mở đơn cần xử lý hoặc xác nhận bước phù hợp. |
| Quản lý học tập | Phòng học có bàn giáo viên, bảng bài tập, góc tài liệu và trạm nộp bài. Học viên mang tập hồ sơ. | Bài nộp chuyển sang người chấm hoặc bài được trả lại. | Mở bài cần chấm hoặc xem nhận xét. |

Các biến thể giữ mặt bằng trực giao, nhân vật trên lưới pixel, vai trò gắn với trạm và điều khiển dễ đọc. Số trạm, chủ đề màu, đạo cụ, tên gọi và tuyến bàn giao đi theo mô hình công việc của từng sản phẩm.

## 12. Prompt giao việc có thể sao chép

Thay nội dung trong ngoặc vuông trước khi gửi. Có thể đính kèm riêng file Markdown này.

```text
Hãy thiết kế và triển khai [tên giao diện] cho [nhóm người dùng].
Nhiệm vụ chính cần hoàn thành từ màn hình này là [nhiệm vụ].
Các vai trò hoặc trạm gồm [danh sách vai trò/trạm]. Bối cảnh là [văn phòng, kho, lớp học hoặc bối cảnh riêng].

Dùng cẩm nang UI 2D pixel art đính kèm làm chuẩn hình ảnh và tương tác.
Dựng một bản đồ 2D nhìn từ trên xuống có độ nghiêng nhẹ, bám trục ngang dọc.
Vẽ tường, sàn, trạm và đạo cụ bằng các cụm pixel cạnh vuông. Bắt đầu từ palette gỗ ấm, kem và sage.
Tạo sprite chibi đầu lớn, thân gọn, mỗi vai trò có một dấu hiệu dễ nhận ra ở kích thước hiển thị.
Dùng lưới sprite 20 × 28 và bốn hướng nếu có đi bộ. Neo mọi frame vào cùng một vị trí chân.
Đặt nhãn nút tại từng trạm bằng control thật của nền tảng, dùng chữ sans-serif đọc rõ [ngôn ngữ giao diện].
Cho phép chọn trạm để xem nhiệm vụ, trạng thái, đầu ra và hành động tiếp theo.
Lấy trạng thái từ [nguồn dữ liệu hoặc dữ liệu minh họa có nhãn]. Trên bản đồ dùng icon, chữ và màu nhất quán.
Nếu có sự kiện [tên sự kiện], minh họa bằng chuyển động qua hành lang và ghi cùng thông tin ở nhật ký.
Thiết kế cả chế độ giảm chuyển động và cách xem danh sách khi bản đồ quá chật.

Bàn giao giao diện chạy được, asset đã sử dụng và ảnh chụp desktop/mobile.
Kiểm tra trạng thái sẵn sàng, đang làm, đang chờ, hoàn tất, lỗi và mất kết nối khi có áp dụng.
Nêu các mặc định bạn đã chọn cho palette, tỷ lệ cảnh, điểm neo và trạng thái dữ liệu.
```

**Prompt riêng khi chỉ cần tạo asset.**

```text
Create an original cozy 2D pixel-art sprite for [role], for a top-down orthogonal workspace scene.
Use a 20 × 28 pixel transparent frame, a large stepped head, compact torso and tiny feet.
Use warm charcoal outlines, flat color clusters, clear eye pixels and a short horizontal foot shadow.
Give the character one recognizable feature [accessory or silhouette] and a muted [accent] jacket.
Draw down, right, up and left facings on the same grid with a consistent center-bottom foot anchor.
For a walking set, use four discrete frames per direction and align all frames to the same cell size.
Output a transparent sprite sheet with separate aligned cells and describe the row/column order.
The pixels should still read clearly at native size and at a 3× nearest-neighbor preview.
```

## 13. Nghiệm thu và chỉnh nhanh

- [ ] Nhìn ảnh thu nhỏ vẫn nhận ra đây là một không gian có các trạm, nhân vật và lối đi.
- [ ] Sàn, tường, bàn, đạo cụ và nhân vật cùng một góc nhìn và mật độ hình ảnh tương thích.
- [ ] Sprite có cụm pixel rõ, phân biệt được vai trò qua hình dáng hoặc phụ kiện, và giữ đúng điểm neo khi đổi hướng.
- [ ] Trạng thái, hành động chính và trạm được chọn đọc nhanh bằng chữ và biểu tượng.
- [ ] Nhãn theo đúng vị trí bản đồ sau resize hoặc zoom. Nhãn dài có chỗ ngắt dòng hoặc có hàng danh sách tương ứng.
- [ ] Bản đồ và danh sách mở cùng một chi tiết. Chi tiết hiển thị đúng vai trò, tác vụ và đầu ra.
- [ ] Lộ trình bàn giao đi qua hành lang. Hai người vẫn thấy được lúc trao hồ sơ và thông tin bàn giao vẫn đọc được khi tắt animation.
- [ ] Các nút cần thiết dùng được bằng bàn phím và cảm ứng. Text, focus và vùng chạm đã được kiểm tra ở kích thước hiển thị thật.
- [ ] Đã xem ảnh desktop, mobile, zoom, có trạm được chọn, đang chờ hoặc có lỗi. Khi có dữ liệu minh họa, nhãn của nó hiển thị rõ.

| Dấu hiệu khi xem bản dựng | Chỉnh tại đâu |
| --- | --- |
| Sprite bị mờ hoặc đường viền nhòe | Dùng lưới nguyên tại kích thước gốc. Chuyển lấy mẫu PNG sang nearest-neighbor hoặc dùng `crispEdges` cho hình SVG pixel. |
| Người trông giống icon rời trên dashboard | Đặt chân và bóng sát sàn, thêm tương tác với bàn, hướng nhìn và dấu hiệu nghề nghiệp. |
| Nhiều trạm nhìn giống nhau | Đổi silhouette hoặc phụ kiện nhân vật. Chọn một đạo cụ và một kiểu nội dung màn hình cho từng vai trò. |
| Phòng khó quét mắt | Giảm tương phản vân sàn, gom props ra mép, nới hành lang và dành màu đậm cho thông tin tương tác. |
| Bản đồ đẹp nhưng khó tìm việc cần làm | Đưa bước hiện tại và nút chính lên phía trên. Làm rõ nhãn trạm và giữ danh sách có thể truy cập. |
| Giao diện giống menu game hơn công cụ làm việc | Dùng lại font sans-serif, control chuẩn và phân cấp thao tác rõ ở lớp ứng dụng. Giữ thẩm mỹ pixel bên trong cảnh. |
| Zoom làm nhãn lệch hoặc rối | Dùng cùng hệ tọa độ cho hai lớp. Kiểm tra điểm neo trong chế độ vừa khung, mở rộng và cuộn. Ở màn hình hẹp, cho phép xem danh sách. |
| Nhân vật đi qua bàn hoặc hoạt động khi dữ liệu đứng yên | Dùng các điểm hành lang, đồng bộ với sự kiện thực, và giữ cảnh tĩnh khi giảm chuyển động hoặc mất kết nối. |

## 14. Ảnh và nguồn tham chiếu trong workspace

- Toàn cảnh desktop và chi tiết bố cục. [Ảnh bản đồ mặc định](../workspace/pixel_office_normal.png), [ảnh desktop có bước cần duyệt](../workspace/office_ui_1366.png)
- Cảnh mở rộng và bố cục ở màn hình rộng 430 px. [Ảnh mở rộng](../workspace/pixel_office_expanded.png), [ảnh màn hình hẹp](../workspace/office_ui_430.png)
- Bốn hướng nhìn cho 9 nhân vật và khoảnh khắc trao hồ sơ. [Bảng sprite](../workspace/pixel_cast_preview.png), [ảnh bàn giao](../workspace/pixel_office_delivery.png)
- Định hướng hình ảnh và nguồn của kích thước, palette phòng, bố cục và hoạt ảnh. [Design gốc](../DESIGN.md), [bản đồ](../frontend/src/officeMap.ts), [lớp cảnh](../frontend/src/Office.tsx), [bộ sprite](../frontend/src/pixelSprites.ts), [trình vẽ nhân vật](../frontend/src/Character.tsx)
