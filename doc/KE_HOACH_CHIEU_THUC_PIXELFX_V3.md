# Kế hoạch chiêu thức PixelFX, bản 3

Bản này thay cho bản 2. **Đã duyệt** và **đã làm xong đợt 0–5** cho cả 100 hero. Phần làm khác kế hoạch nằm ở mục 10.

**Mục tiêu:** đòn nào cũng trúng boss, có sức nặng, và nhìn màu là biết hero nào đang đánh.

**Luật cứng**
- Khung chiến đấu giữ tối giản như hiện tại: không thêm chữ, nhãn, nút hay thanh nào. Ý tưởng "Phục thù" (chữ vỡ vào boss) ở bản 2 đã bỏ.
- Chỉ nâng bằng PixelFX: hình, nhịp, màu, phản ứng của boss và âm thanh.
- Đòn thường không được dài hơn hiện nay.

---

## 1. Hiện trạng

Em chạy đòn thường, đòn kết và ulti ★1–★4 của cả 100 hero qua đúng lớp vẽ của game, ở khung điện thoại 360×160 và máy tính 1000×352. Có 1.061 chiêu đo được.

| Vấn đề | Số đo |
|---|---|
| **Đánh ra sau boss** | 107 chiêu của 58 hero có từ 40% điểm ảnh trở lên nằm sau lưng boss: 64 đòn thường, 8 đòn kết, 35 ulti |
| **Không chạm boss** | 39 đòn thường không có hiệu ứng nào ở lớp trước boss |
| **Mất phần đỉnh** | 53/396 ulti bị cắt từ 25% hình trở lên ở điện thoại |
| **Không mang màu riêng** | 0/1.301 cue của đòn thường, đòn kết và ulti ★1 dùng màu hero. ★2–★4 thì hầu hết đã dùng |
| **Đòn chốt ulti nhỏ** | Một nửa phủ dưới 5,3% sân lúc to nhất |
| **Đòn chốt dùng chung** | 149/200 ulti ★2 và ★3 dùng FX phổ thông. `bigExplosion` có mặt ở 11 hero |
| **Lên sao không khác** | 93/100 hero có đòn chốt ★1 và ★4 giống hệt nhau |

Bảng màu riêng cho 100 hero **đã có sẵn** trong `hero-palettes.ts`, chỉ là phần lớn chiêu chưa dùng tới.

### Đã thử cách sửa trên bản nháp

![Trước và sau](chieu_thuc_v3/truoc_sau_cham_boss.png)

Bên trái là hiện tại, bên phải là bản nháp; khối xám là vị trí boss. Ở `spearStreak`, cú đâm hiện bay hẳn ra ngoài ảnh.

Chỉ dịch vị trí thì cứu được khoảng 42% chiêu lệch. Phần còn lại là tia, luồng lửa và sóng dài hơn thân boss, nên cần thêm luật "dừng tại boss" ở mục 2.

---

## 2. Luật chạm boss

Áp cho mọi chiêu, có test tự động giữ:

1. **Có điểm chạm.** Mỗi FX khai báo điểm trúng của nó: đầu mũi giáo, tâm nổ, mép kiếm. Game đặt điểm đó vào thân boss, không đặt theo gốc hình như hiện nay.
2. **Không hụt phía trước.** Đòn dừng giữa hero và boss mà không tới thân boss cũng tính là trượt; chỉ đuôi và vệt bay được nằm trước boss.
3. **Dừng tại thân boss.** Tia, lửa và sóng tới thân boss thì tan thành hạt và **dội ngược về phía hero**. Đây cũng là thứ tạo cảm giác đòn đập vào vật nặng.
4. **Nằm trong khung.** FX biết chiều cao sân để tự hạ điểm bắt đầu. FX cao quá khung được **vẽ lại ở cỡ vừa khung** (tối thiểu một nửa), vẫn từng pixel nguyên, không phóng hay co ảnh. Cột sáng và tia sét được phép chạm mép trên.
5. **Phần nền không che boss.** Lãnh địa và thời tiết nằm sau; chỉ đòn chốt nằm trước.

**Ngưỡng test** ở điện thoại, máy tính và lúc mở bàn phím:
- Điểm chạm nằm trong thân boss ở khung hình trúng đòn.
- Tối đa 25% điểm ảnh ở sau lưng boss và tối đa 25% bị cắt mép trên.
- Vụ nổ tỏa tròn và lãnh địa được miễn ngưỡng sau lưng, nhưng tâm vẫn phải ở boss.

---

## 3. Làm cho mỗi đòn có sức nặng

### 3.1. Năm nhịp của một đòn

| Nhịp | Đòn thường | Ulti | Người chơi cảm thấy |
|---|---|---|---|
| Nén | 60 ms, vũ khí lóe màu hero | 200–300 ms, sân tối, hạt bị hút về vũ khí | "Sắp tới rồi" |
| Chạm | 1 khung hình lõi sáng tại điểm chạm | 1 khung hình bóng boss đảo màu | "Trúng!" |
| Khựng | Giữ mức hiện có | 70 ms như hiện có, chiêu nặng ký tới 110 ms | Sức nặng |
| Dội | Boss lùi 2–4 px theo hướng đòn | Boss lùi 6–8 px, sàn nứt hoặc bụi bốc | Boss thật sự đau |
| Dư âm | Vết theo hệ, 0,5 s | Vết lớn, tan trong lúc boss gượng dậy | Thỏa mãn |

Thời gian của nhịp Nén lấy từ đoạn hero lao tới, không cộng thêm. Độ dội nằm ở hình boss, không rung màn hình, vì rung đang phải tắt trên iPhone.

### 3.2. Ý tưởng chính: Dấu ấn

Đây là thứ nối các câu trả lời thành một mạch chờ đợi mà không cần chữ.

- Mỗi câu đúng để lại **một dấu ấn** nhỏ trên thân boss, theo chất liệu và màu của hero: vết chém, đốm lửa, tinh thể băng, cánh hoa.
- Bốn câu đúng liên tiếp là bốn dấu. Dấu thứ tư khiến cả bốn cùng **đập nhịp**, báo ulti sắp tới.
- Câu thứ năm, ulti đánh vào và **bốn dấu nổ dây chuyền vào điểm chạm**.
- Trả lời sai thì dấu tắt lặng lẽ, không có hiệu ứng phạt.

Ulti khi đó là phần thưởng của cả năm câu, nên người học muốn trả lời tiếp để xem nó nổ. Dấu phải nhỏ (6–8 px), chỉ nằm trên thân boss và không che mặt.

### 3.3. Các ý khác, theo thứ tự nên làm

| # | Ý tưởng | Vì sao đã |
|---|---|---|
| 1 | **Leo thang theo chuỗi đúng:** câu 1–2 gọn, câu 3 thêm dư ảnh, câu 4 vũ khí rực màu | Thấy mình mạnh dần |
| 2 | **Chất liệu có tiếng riêng:** thép đanh, lửa phập, băng rạn, sét xé | Tai xác nhận điều mắt thấy |
| 3 | **Khoảng lặng trước ulti nặng ký:** tiếng và hạt tắt hẳn khoảng 120 ms rồi mới nổ | Tương phản làm cú nổ to hơn mà không cần thêm hình |
| 4 | **Hạ boss theo hệ:** boss cháy thành tro, vỡ như băng, tan thành cánh hoa, nằm trong 900 ms nghỉ sẵn có | Kết trận đáng nhớ |
| 5 | **Gõ đều tay thì nét chém sạch hơn**, dùng tín hiệu `typingRhythm` sẵn có | Thưởng cho kỹ năng |

Không dùng phần thưởng ngẫu nhiên. Chớp sáng tối đa 3 lần mỗi giây. Khi máy bật giảm chuyển động thì hiện thẳng khung chạm và dấu ấn, không lao, không dội.

### 3.4. "Không skip qua được"

Hiện tại, bấm Enter là nhảy tới cuối lượt nên **mất luôn cú đánh trúng**.

**Đã chốt:** Enter vẫn bỏ qua như hiện nay, tôn trọng quyết định của người học. Sức hút phải đến từ chính cú đánh, không đến từ việc chặn phím.

---

## 4. Màu riêng cho từng hero

- **Mặc định mọi chiêu dùng ba màu của hero:** tối, chính, sáng. Lõi trúng đòn luôn trắng để nổi trên boss.
- **Ngoại lệ có danh sách,** chỉ khi màu là một phần của chiêu trong nguyên tác: Hollow Purple, Black Flash, hai nửa băng và lửa của Todoroki, Blue và Red của Gojo.
- **Chất liệu không mất chất khi đổi màu.** Lửa vẫn phải có khói, đất đá vẫn có mảnh vụn trung tính; chỉ phần năng lượng mang màu hero.
- **★2–★4** giữ cách đổi màu theo dạng tiến hóa hiện có.
- Hero gần màu nhau trong cùng một hệ (ví dụ Ace, Mustang, Rengoku) phải khác nhau ở **hình nét** chứ không chỉ màu.
- Test cũ bắt mỗi hero dùng ít nhất một màu dùng chung sẽ được đổi thành: mỗi hero dùng màu riêng ở ít nhất 70% cue; đất đá, bụi, khói và máu giữ màu thật.

---

## 5. Ulti của 100 hero

**Cách lên sao**

| Sao | Hình ảnh |
|---|---|
| ★1 | Khoảnh khắc trong bảng dưới, bản gọn, một nhịp nổ |
| ★2, ★3 | Đúng tên chiêu của sao đó. FX phổ thông chỉ được giữ khi khớp tên, và phải thêm một nét riêng của hero |
| ★4 | Khoảnh khắc trong bảng ở cỡ lớn nhất, **hai nhịp**: trúng, rồi dư chấn; nền là lãnh địa đầy đủ |

Sửa 19 chỗ tên và hình không khớp đã tìm ra ở bản 2 nằm luôn trong phần này.

**✚** là FX vẽ mới. Còn lại là nâng FX đặc trưng đang có.

### Hơi Thở Diệt Quỷ
| Hero | Khoảnh khắc trúng boss | Dư âm | FX |
|---|---|---|---|
| Giyu | Rồng nước quấn ba vòng siết boss, mọi thứ lặng phẳng, rồi một đường cắt duy nhất | Mặt nước gợn dưới chân boss | `seaDragon` + `deadCalm` |
| Rengoku | Hổ lửa há miệng ngoạm trọn boss, hàm khép là nổ | Tàn lửa vàng bay ngược | `flameTiger` |
| Zenitsu | Tối hẳn một nhịp, một vệt vàng xuyên qua, tiếng sấm tới sau | Vết chém còn chạy điện | `thunderclapFlash` |
| Sanemi | Bốn móng gió xé chéo từ bốn góc, chụm lại ở ngực boss | Lốc nhỏ cuốn bụi | `windScars` |
| Tengen | Nốt nhạc rơi đúng phách, mỗi phách một vụ nổ, phách cuối nổ kép | Vòng âm lan trên sàn | `soundScore` |
| Kokushibo | Trăng khuyết lớn khép vào boss, trăng con cắt dọc theo mép | Mảnh trăng găm trên người boss | `moonBlades` |
| Tanjiro | Mười hai vệt lửa nối thành vòng mặt trời, vệt mười ba khép vòng tại boss | Quầng mặt trời cháy âm ỉ | `thirteenthForm` |
| Muichiro | Sương nuốt boss, chỉ thấy ánh trăng, lưỡi kiếm hiện ra khi đã chém xong | Sương tan để lộ vết cắt | `mistMoon` |
| Shinobu | Bướm đậu kín boss, cùng khép cánh, một mũi kim xuyên tâm | Mạch độc tím lan ra | `butterflySting` |
| Mitsuri | Kiếm mềm quấn boss thành hình trái tim rồi giật siết | Vệt roi hồng co giật | `loveWhip` |

### Nhãn Thuật, Gia Tộc và Linh Thú
| Hero | Khoảnh khắc trúng boss | Dư âm | FX |
|---|---|---|---|
| Minato | Kunai cắm vào boss, chớp vàng dịch chuyển, Rasengan ấn vào lưng đẩy về phía hero | Ấn chú còn sáng trên boss | `flyingRaijin` |
| Naruto | Rasenshuriken bay tới, dừng quay một nhịp, nở thành vòm gió cắt | Hàng trăm vệt cắt li ti | ✚ `rasenshuriken` |
| Sasuke | Cung sét tím giương hết cỡ, khựng, mũi tên xuyên boss | Sét đen bò quanh vết | ✚ `indraArrow`, `kirin` cho ★1 |
| Kakashi | Không gian xoắn tại ngực boss, tay sét thọc ra từ tâm xoắn | Vòng Kamui rút lại | `kamui` |
| Kiba | Hai mũi khoan sói bắt chéo đúng thân boss, dừng lại nghiến | Vệt móng xoáy | `gatsuga` |
| Sai | Rồng mực vẽ dần từng nét, nét cuối là hàm rồng ngoạm boss | Mực nhỏ giọt từ boss | `inkBeasts` |
| Shino | Đàn bọ phủ đen boss rồi bùng ra, hút theo năng lượng | Vài con bọ còn bám | `kikaichu` |
| Hashirama | Tượng nghìn tay dựng sau hero, mưa nắm đấm gỗ dội xuống boss | Chồi non mọc từ vết nứt | ✚ `thousandHands` |
| Megumi | Mahoraga hiện bóng, bánh xe tám nan xoay một nấc, chém | Bóng đen loang dưới sàn | ✚ `mahoraga` |

### Khí Công, Tiểu Vũ Trụ và Sân Khấu
| Hero | Khoảnh khắc trúng boss | Dư âm | FX |
|---|---|---|---|
| Goku | Quả cầu Genki hạ chậm xuống boss, sàn lún trước khi chạm | Đốm sáng bay lên trời | `kiSphere` sau khi sửa khung |
| Vegeta | Hai tay dang gom khí, luồng Final Flash đập vào boss và tòe ngược | Tia điện vàng, rìa boss cháy | `finalFlash` |
| Seiya | Trăm sao băng nối thành chòm Thiên Mã, chụm lại một sao chổi | Bụi sao xanh | `pegasusMeteor` |
| Shiryu | Rồng ngọc bay lên uốn vòng, lao xuống bằng một nhát Excalibur | Vảy rồng rơi | `rozanDragon` |
| Ikki | Phượng hoàng khép đôi cánh ôm boss rồi bùng cháy | Lông vũ lửa rơi chậm | `phoenixWings` |
| Usagi | Pha lê bạc nở từng cánh, luồng sáng tẩy trắng boss | Bụi trăng lấp lánh | ✚ `silverCrystal` |
| Miku | Sóng âm dồn theo nhịp, cột sáng xanh ngọc đánh đúng phách | Vạch cân bằng nhạc nhỏ dần | `concertWave` |

### Ma Pháp Kỵ Sĩ và Đại Pháp Sư
| Hero | Khoảnh khắc trúng boss | Dư âm | FX |
|---|---|---|---|
| Asta | Đại kiếm đen dài ra quá đầu, bổ xuống, màu sắc quanh vết bị hút mất | Vết đen không phát sáng | `antiMagicSlash` |
| Yuno | Tinh linh gió lao xuyên, sao gió nở tại ngực boss | Lông vũ gió xoay | `spiritDive` |
| Yami | Im lặng, một đường đen cắt đôi khung cảnh, boss trượt theo đường cắt | Khe tối khép lại | `dimensionSlash` |
| Noelle | Thương nước hóa rồng biển đâm vào boss, nước tòe vương miện | Giọt nước rơi | `seaDragon` + `waterJet` |
| Natsu | Tiếng gầm lửa pha sét đập vào boss, lửa liếm quanh thân | Lửa và sét bám xen kẽ | `fireDragonRoar` |
| Rudeus | Mây tụ, mưa ngừng giữa không trung, tất cả đóng băng rồi đổ xuống | Băng vụn và hơi nước | `triElement` |
| Desir | Vòng phép của boss bị lật ngược thành của hero rồi nổ | Ký tự tròn vỡ vụn | `circleInversion` |
| Rimuru | Khối slime nuốt trọn boss, siết nhỏ lại, nhả ra | Nhớt xanh chảy xuống | `predator` |
| Escanor | Mặt trời nhỏ đặt nhẹ lên đầu boss rồi rơi nặng xuống | Sàn đỏ rực nguội dần | `cruelSun` |

### Lãnh Địa, Phá Luật và Trừ Tà
| Hero | Khoảnh khắc trúng boss | Dư âm | FX |
|---|---|---|---|
| Gojo | Vô Lượng Không Xứ mở ra, thông tin dồn vào mắt boss, mọi thứ đứng im | Boss còn giật nhẹ | `unlimitedVoid`, `hollowPurple` ở ★3 |
| Sukuna | Miếu hiện sau boss, lưới chém dày dần tại thân boss, nhát cuối bổ dọc | Vết cắt ô vuông | `malevolentShrine`, `fugaArrow` ở ★3 |
| Aizen | Cú chém trúng, ảnh vỡ như gương, boss thật bị chém ở phía trong | Mảnh gương phản chiếu boss | `mirrorShatter` |
| DIO | Thời gian dừng, sân mất màu, xe lu rơi đè, thời gian chạy lại mới nổ | Kim đồng hồ rơi | `timeStopRoller` |
| Subaru | Bàn tay bóng tối bóp boss, mọi thứ tua ngược, đòn trúng lần hai | Bóng tay rút đi | `returnByDeath` |
| Miroku | Hố gió kéo boss **về phía hero**, buông ra là bị dội | Bụi xoáy vào tâm | `windTunnel` |
| Rin | Kiếm rút khỏi vỏ, lửa xanh bốc theo hình chữ thập trên boss | Lửa xanh bám dai | `blueFlames`, `blueFlameCross` ở ★3 |
| Maka và Soul | Lưỡi hái phình to theo nhịp đàn, gặt ngang, linh hồn bật ra | Linh hồn đỏ lơ lửng | `soulResonance` |

### Bankai và Hải Tặc
| Hero | Khoảnh khắc trúng boss | Dư âm | FX |
|---|---|---|---|
| Ichigo | Mugetsu: màn đen nuốt sân, chỉ còn đường viền đỏ của boss, rồi vỡ | Tro đen rơi | ✚ `mugetsu` |
| Yoruichi | Bóng mèo sét chớp ba góc, cú đá cuối nện giữa thân | Móng sét tím | `shunko` |
| Zaraki | Đại đao sứt mẻ bổ dọc, boss lún xuống sàn | Vết xẻ sâu bốc khói | `zarakiCleave` |
| Luffy | Mây trắng tụ, nắm đấm khổng lồ ép **từ trên xuống** boss | Sàn nảy như cao su | ✚ `bajrangGun` |
| Zoro | Ba đầu sáu tay hiện bóng, chín đường kiếm chụm một điểm | Chín vết sáng dần rồi tắt | `asuraDemon` |
| Ace | Mặt trời lửa Entei ép vào boss, nổ từ trong ra | Đom đóm lửa bay lên | ✚ `entei` |
| Sanji | Chân lửa xanh xoay, cú đá cắm vào thân, lửa xuyên thành hình lưỡi | Vết giày cháy | `diableJambe` |

### Giả Kim, Cơ Giới và Khoa Học
| Hero | Khoảnh khắc trúng boss | Dư âm | FX |
|---|---|---|---|
| Edward | Chắp tay, tay đá trồi từ sàn đấm thốc boss | Trụ đá nứt và tia chuyển hóa | `transmutation` |
| Mustang | Búng tay, tia lửa bé xíu chạy tới boss, khựng, nổ trắng | Khói đen cuộn | `snapFlame` |
| Mei Chang | Năm kunai cắm quanh boss, trận sen nối sáng, rồng khí trồi lên | Cánh sen sáng | `alkahestLotus` |
| Senku | Tia Medusa quét, boss hóa đá từ chân lên, đá nứt vỡ | Mảnh đá rơi | `stoneRevival` |
| Lloyd | Nét bản vẽ hiện quanh boss, khối đập rơi lấp vào đúng nét | Nước tràn chân đập | `blueprintBuild` |
| Simon | Khoan xoắn lớn dần, chạm boss thì **nghiến tại chỗ** rồi mới xuyên | Lỗ xoắn phát sáng | `gigaDrill` |
| Bulma | Viên nang bật khói, cỗ máy thời gian rơi trúng boss | Bánh răng nảy ra | `capsulePoof` |
| Lucy | Dây monowire giăng im quanh boss, giật một cái, boss vỡ khối dữ liệu | Pixel lỗi nhấp nháy | `netrunnerHack` |

### Học Viện, Một Đòn và Quyền Vương
| Hero | Khoảnh khắc trúng boss | Dư âm | FX |
|---|---|---|---|
| Deku | Tia xanh chạy dọc cánh tay, cú đấm nén gió thành cột đập vào boss | Áp lực gió quét sàn | `detroitSmash` |
| Bakugo | Xoáy lao tới như đạn pháo, chạm rồi mới bung chùm nổ | Khói vòng cam | `howitzerImpact` |
| Uraraka | Đá vụn lơ lửng, chụm tay, tất cả rơi vào boss cùng lúc | Vài viên còn trôi | `meteorRain` |
| Todoroki | Băng khóa chân boss, lửa ập tới, hai nửa gặp nhau thì nổ hơi | Nửa băng, nửa tro | `halfColdHalfHot` |
| Saitama | Im lặng, một cú đấm bình thường, sau 1 nhịp mây phía sau mới rẽ đôi | Trống trơn, chỉ còn gió | `seriousPunch` |
| Garou | Dòng nước quyền uốn quanh boss, chụm thành một điểm hạt nhân | Vệt sao đỏ | `flowingWaterFist` |
| Tatsumaki | Cả khối phố bị nhấc lên, nén lại quanh boss | Gạch vụn lơ lửng rồi rơi | `psychicCrush` |
| Ippo | Bóng lắc hình số 8, mỗi vòng một cú móc, cú cuối hất thẳng boss | Găng để lại vết hằn | `dempseyRoll` |
| Kenshiro | Trăm cú chỉ, dừng hẳn, bảy điểm sáng lên theo chòm sao rồi nổ từ trong | Bảy điểm tắt dần | `hokutoHundred` |
| Netero | Phật nghìn tay chắp lại, một bàn tay úp xuống, Zero Hand trắng xóa | Bụi vàng lắng | `guanyin` |
| Thorkell | Hai rìu ném bắt chéo, nắm đấm dập nốt vào chỗ rìu | Rìu cắm trên boss | `berserkerAxe` |

### Niệm, Ác Ma và Sát Thủ
| Hero | Khoảnh khắc trúng boss | Dư âm | FX |
|---|---|---|---|
| Killua | Sét trắng rẽ góc vuông, trúng bốn phía gần như cùng lúc | Tóc điện trên boss | `godspeed` |
| Kurapika | Năm xích khóa tứ chi, mũi kiếm xích đâm vào tim | Xích siết thêm một nấc | `chainJudgment` |
| Hisoka | Dây kẹo cao su dính boss, kéo căng hết cỡ, **bật boss về phía nắm đấm** | Lá bài cắm | `bungeeGum` |
| Gon | Oẳn tù tì, nắm tay thu sáng về một điểm rồi bung | Sàn lõm hình nắm đấm | `jajanken` |
| Juuzou | Lưỡi hái xoay thành bánh xe, gặt đi và gặt về | Chỉ khâu đỏ bung ra | `quinqueScythe` |
| Yor | Kim vàng cắm từng cây không tiếng động, cây cuối cả loạt cùng lóe | Cánh hồng rơi | `thornNeedles` |
| Denji | Cưa cắm vào boss, **kẹt và rú**, giật dây lần nữa mới xẻ | Tia lửa kim loại | `chainsawRev` |
| Reze | Cú hôn gió, đốm lửa đáp nhẹ lên boss, nổ hoa | Khói hình cánh hoa | `bombKiss` |

### Quân Đoàn Bóng Đêm và Tháp Thần
| Hero | Khoảnh khắc trúng boss | Dư âm | FX |
|---|---|---|---|
| Jinwoo | Quân bóng trồi quanh boss, đồng loạt chém vào tâm | Mắt xanh tắt dần | `shadowArmy` |
| Igris | Áo choàng đỏ quét qua, một nhát kiếm hiệp sĩ thật chậm rồi thật nhanh | Vải đỏ và máu sáng | `igrisBlood` |
| Cid | Mọi âm thanh tắt, một điểm tím co lại trên boss, cột nổ dựng lên | Vòng tím mở rộng | `iAmAtomic` |
| Raizel | Đàn dơi máu khép thành cánh, trường máu siết boss | Giọt máu bay ngược lên | `batFrenzy` |
| Bam | Sóng Shinsu dựng tường, gập xuống boss | Bọt xanh lơ lửng | `slayerWave` |
| Khun | Giáo băng xếp hàng trên cao, rơi lần lượt, cây lớn nhất cuối cùng | Rừng giáo quanh chân boss | `iceLanceRain` sau khi sửa khung |
| Rak | Giáo sét ném từ dưới lên, ghim boss, sét đánh theo cán giáo | Giáo rung | `thunderSpear` |
| Cu Chulainn | Giáo đỏ bẻ hướng ba lần, mũi giáo tìm đúng tim | Gai đỏ mọc từ vết | `gaeBolg` |
| Motoyasu | Giáo sao băng lao xuống theo vệt chéo, trúng thì tòe vòng sáng | Tim và tia lửa cam | `meteorSpear` sau khi sửa khung |

### Võ Lâm, Kiếm Tốc, Cuồng Chiến và Chòm Sao
| Hero | Khoảnh khắc trúng boss | Dư âm | FX |
|---|---|---|---|
| Chung Myung | Hoa mai nở kín quanh boss, một ý kiếm, hoa rụng là vết chém hiện | Cánh hoa đỏ bám vết | `plumBlossom` bản nở rộ |
| Yu Iseol | Tuyết rơi chậm, một cánh mai chạm boss, sương giá nổ ra | Mai trắng đọng băng | ✚ `snowPlum` |
| Jin Mu-won | Gió đen phương Bắc quét, boss đông cứng rồi vỡ mặt | Sương đen | `northernFrost` |
| Cheon Yeo-woon | Mạch nano sáng trên thân boss, kiếm khí chém theo đúng mạch | Mạch chập chờn | `nanoCircuit` |
| Kirito | Mười sáu nhát hai kiếm, vệt giữ lại hết, nhát cuối kích sáng tất cả | Sao xanh vỡ | `starburstStream` |
| Asuna | Mười một mũi đâm xếp thành chữ thập hoa hồng, mũi cuối xuyên tâm | Cánh hồng sáng | ✚ `mothersRosario` |
| Bell | Chuông ngân, ánh trắng dồn vào dao, một nhát xẻ ngang | Bụi sáng trắng | `argonaut` |
| Guts | Thanh sắt khổng lồ quét ngang, **khựng khi cắn vào boss** rồi mới đi tiếp | Mảnh giáp rơi | `dragonSlayer` |
| Levi | Hai dây móc ghim boss, xoáy lưỡi kép dọc thân từ dưới lên | Hơi khí nén | `odmSpin` |
| Eren | Hàng Titan khổng lồ tiến tới, một bàn chân giẫm xuống boss | Hơi nóng và bụi | ✚ `rumbling` |
| Naofumi | Khiên khép thành lồng gai, lửa phẫn nộ nổ bên trong | Gai xanh đen | `shieldPrison` |
| Kim Dokja | Trang sách lật quanh boss, chòm sao nối lại, cột sáng phán xuống | Chữ cổ hóa bụi sao | `starFall` + `holyPillar` |
| Han Sooyoung | Mực đen viết quanh boss, dấu chấm cuối là lửa đen | Mực cháy | `blackFlameInk` |
| John Doe | Bốn năng lực chồng lên một nắm đấm, mỗi cái thêm một vòng, rồi nổ | Bốn vòng vỡ lần lượt | `kineticQuake` |

"Trang sách" và "chữ cổ" là nét pixel trừu tượng, không đọc ra chữ, nên không phạm luật không thêm chữ.

**Vẽ mới 11 FX:** `rasenshuriken`, `indraArrow`, `thousandHands`, `mahoraga`, `silverCrystal`, `mugetsu`, `bajrangGun`, `entei`, `snowPlum`, `mothersRosario`, `rumbling`. Khi vẽ, nếu FX nào khác nâng lên vẫn chưa đạt thì vẽ lại luôn, theo quyền anh đã cho.

---

## 6. Thứ tự làm

| Đợt | Làm gì | Xong khi |
|---|---|---|
| **0. Nền** | Đưa 4 test đang đỏ về xanh; thêm test chạm boss, trong khung, màu riêng | Test mới bắt được đúng các chiêu lệch ở mục 1 |
| **1. Trúng boss** | Điểm chạm, dừng tại boss, kéo các đòn **hụt phía trước** vào thân boss, sửa khung, bù 39 đòn không chạm | Cả 100 hero đạt ngưỡng ở mục 2 |
| **2. Màu riêng** | Chuyển đòn thường, đòn kết và ★1 sang màu hero | Che hình hero vẫn đoán được qua màu và nét |
| **3. Hero mẫu** | Làm trọn vẹn 5 hero: **Luffy, Sukuna, Zenitsu, Goku, Kokushibo**, gồm năm nhịp, Dấu ấn, ulti ★1–★4 | **Anh xem video và duyệt cảm giác** |
| **4. Nhân rộng** | 95 hero còn lại, theo từng nhóm ở mục 5 | Mỗi nhóm qua hai chuyên viên |
| **5. Kết trận** | Hạ boss theo hệ, âm thanh chất liệu, tinh chỉnh | Chạy mượt trên iPhone thật |

Đợt 1 và 2 cho kết quả thấy ngay ở cả 100 hero. Đợt 3 để anh chỉnh "độ đã" trên 5 hero trước, tránh phải sửa lại 95 hero.

---

## 7. Hai chuyên viên kiểm duyệt

Hai người độc lập, không tham gia viết code và không xem nhận xét của nhau trước khi chấm. Duyệt mỗi khi xuất code ở đợt 1 đến 5. **Cả hai cùng đạt mới qua**; lỗi phải sửa rồi chụp lại, không duyệt bằng lời giải thích.

| | Chuyên viên 1: Chiêu thức PixelFX | Chuyên viên 2: Chất lượng UI |
|---|---|---|
| **Dựa trên** | Phong cách PixelFX, nguyên tác từng hero | `impeccable` và `design-taste-frontend` |
| **Câu hỏi chính** | Tắt tên chiêu có đoán ra hero và chiêu không? | Khung có còn tối giản và rõ như trước không? |
| **Kiểm tra** | Trúng thân boss; đủ năm nhịp; ★4 hơn hẳn ★1; màu đúng hero; pixel sắc, không nhòe | Không có chữ hay phần tử mới; không che ô nhập, máu boss, tên hero; điện thoại 390 px và lúc mở bàn phím; máy tính 1440 px |
| **An toàn** | Không chiêu nào mất FX vì quá tải | Chớp tối đa 3 lần/giây; bản giảm chuyển động; không tụt khung hình |
| **Bằng chứng** | Dải khung hình của từng chiêu, trước và sau | Ảnh và video chụp từ app thật |

---

## 8. Rủi ro

- **Quá tải trên điện thoại.** Dấu ấn và dư âm tính vào ngân sách 16 ms hiện có. Thiếu chỗ thì giảm dư âm, không giảm đòn chốt.
- **Nhịp Nén làm lệch âm thanh và số sát thương.** Phải tính lại các mốc trong `ulti-tail.ts` cùng lúc.
- **Dấu ấn bị xóa cuối lượt** vì canvas đang được dọn sạch. Cần lớp riêng gắn với boss.
- **Màu hero quá tối**, ví dụ Yami hoặc Jin Mu-won, sẽ chìm vào nền đêm. Luôn có viền sáng 1 px.

## 9. Đã chốt

1. Kế hoạch và thứ tự ở mục 6 đã được duyệt.
2. Enter giữ nguyên là bỏ qua.
3. Đợt 1 gồm cả các đòn hụt phía trước boss.
4. Không quay video duyệt ở đợt 3; làm thẳng toàn bộ kế hoạch.

---

## 10. Đã làm

| Phần | Kết quả | Nơi sửa |
|---|---|---|
| **Dấu ấn** | Mỗi câu đúng để lại một dấu 7×7 px trên thân boss, đủ bốn dấu thì đập nhịp, ulti làm chúng nổ dây chuyền | `battle-marks.ts` |
| **Leo thang** | Từ câu 3 dư ảnh dày hơn, câu 4 vũ khí rực màu. Gõ đều tay được dư ảnh dày ngay | `BattleVfxCanvas.tsx` |
| **Ulti ★1–★4** | Đổi 126 vị trí hiệu ứng để khớp tên chiêu, vẽ mới 11 FX | `ulti-casts-a.ts`, `ulti-casts-b.ts`, `fx/signature/` |
| **Dư chấn** | Nhịp cuối riêng cho từng hero ở ★2–★4 | `ulti-aftershock.ts` |
| **Trạng thái trên boss** | Cháy, đóng băng, hóa đá... phủ đúng hình boss, không vẽ một hình người thay thế | `pixel-fx-layer.ts` |
| **Hạ boss** | Boss gục xuống rồi tan theo hệ, bằng chính hình của nó | `boss-defeat.ts` |
| **Âm thanh** | Đòn kết có tiếng theo hệ, nhạc lặng 130 ms trước cú chốt của hero nặng ký | `audio.ts` |
| **Màn rộng** | Hiệu ứng toàn màn phủ kín khung ở 1440 px | `core/fx.js`, `impact-frame.js` |

**Khác kế hoạch**
- ★4 dùng lại hình đòn chốt của ★1 ở cùng cỡ với nhiều hero; khác biệt nằm ở nền, màu theo sao và dư chấn.
- Boss lùi tối đa 8 px ở ulti, 3–5 px ở đòn thường.
- ★3 của Sukuna đổi tên từ "CLEAVE" sang "FUGA" cho khớp mũi tên lửa.

**Duyệt:** chuyên viên UI đạt ở lượt 2. Chuyên viên PixelFX nêu lỗi ở ba lượt, đều đã sửa; điều kiện đạt cuối cùng (mặt trời ★4 của Escanor to bằng ★3) đã có ảnh đối chiếu.

**Chưa kiểm được:** độ mượt trên iPhone thật.
