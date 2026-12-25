# Rà soát chiêu thức hero (24/12/2026)

Yêu cầu: tìm những hero có chiêu còn yếu, nhìn chưa "đã", rồi làm lại cho đẹp.

## 1. Đã đo như thế nào

Một script vẽ cả 150 hero bằng đúng bộ vẽ của game (đòn thường, đòn kết, ulti ở bốn sao) rồi chấm điểm 0-100:

- hình lớn bao nhiêu lúc mạnh nhất, tương phản và số màu;
- chuyển động nhiều hay ít;
- cú đánh có mạnh hơn hẳn đoạn chuẩn bị không;
- hình có giống hero khác không, có dùng hiệu ứng chung không.

Điểm chỉ để lọc. Quyết định cuối cùng là xem ảnh từng khung hình.

**Lưu ý:** điểm chỉ đếm phần vẽ phía trước boss. Các hình mới có nhiều phần nằm sau lưng boss (cánh bướm, trái tim, quả chuông...) nên điểm "sau" thấp hơn cảm giác thật. Tổng điểm gồm cả ulti ★2-★4 (không đổi), nên tăng chậm hơn điểm ulti ★1.

## 2. Phát hiện chính

- Ulti ★1 yếu hơn hẳn các sao khác: trung bình 50 điểm, trong khi ★2 là 71, ★3 là 71, ★4 là 76. Đây lại là ulti mà ai cũng thấy đầu tiên.
- Đòn kết ★1 đa số chỉ là nhát chém thường phóng to, cộng logo của hero và một hiệu ứng nền dùng chung.

## 3. 18 hero đã làm lại

Hạng 1 là yếu nhất trong 150 hero.

| Hero | Tổng điểm | Hạng yếu | Ulti ★1 | Đòn kết ★1 |
|---|---|---|---|---|
| Kocho Shinobu (`insect_breath`) | 45 → 49 | 1 → 2 | 35 → 53 | 26 → 30 |
| Namikaze Minato (`spiral_ninja`) | 47 → 57 | 2 → 17 | 27 → 71 | 27 → 43 |
| Kitamura Motoyasu (`spear_hero`) | 49 → 57 | 4 → 18 | 27 → 73 | 38 → 44 |
| Khun Aguero Agnis (`tower_khun`) | 51 → 59 | 6 → 31 | 29 → 56 | 38 → 60 |
| Pegasus Seiya (`pegasus_knight`) | 51 → 61 | 7 → 51 | 24 → 62 | 46 → 71 |
| Tsukino Usagi (`moon_sailor`) | 52 → 62 | 8 → 62 | 29 → 57 | 34 → 72 |
| Inuzuka Kiba (`beast_tamer`) | 52 → 67 | 10 → 91 | 34 → 88 | 33 → 78 |
| Rudeus Greyrat (`reincarnated_mage`) | 53 → 58 | 11 → 29 | 38 → 58 | 35 → 46 |
| Cu Chulainn (`tower_climber`) | 53 → 57 | 12 → 23 | 32 → 53 | 26 → 30 |
| Bell Cranel (`dungeon_farmer`) | 54 → 59 | 13 → 35 | 35 → 71 | 47 → 42 |
| Desir Arman (`returner_magic`) | 56 → 62 | 25 → 58 | 26 → 54 | 50 → 60 |
| Rengoku Kyojuro (`flame_pillar`) | 60 → 67 | 45 → 96 | 37 → 66 | 62 → 75 |
| Kim Dokja (`reader_omniscient`) | 61 → 69 | 57 → 102 | 15 → 53 | 60 → 75 |
| Kenshiro (`murim_log`) | 66 → 70 | 92 → 109 | 82 → 80 | 53 → 82 |
| Aburame Shino (`insect_shifter`) | 66 → 77 | 93 → 144 | 24 → 78 | 59 → 75 |
| Makunouchi Ippo (`boxer_ghost`) | 67 → 78 | 96 → 146 | 34 → 89 | 52 → 76 |
| John Doe (`unordinary_ace`) | 68 → 74 | 104 → 132 | 31 → 71 | 66 → 67 |
| Uraraka Ochaco (`gravity_hero`) | 72 → 78 | 125 → 145 | 30 → 79 | 74 → 63 |

Hai chỗ điểm không tăng dù hình rõ hơn khi xem ảnh: ulti của `murim_log` (vốn đã có nhiều chấm chuyển động) và đòn kết của `dungeon_farmer`, `gravity_hero` (trước đây hiệu ứng nền chung chiếm nhiều diện tích).

## 4. Vì sao yếu và đã đổi gì

### Kocho Shinobu (`insect_breath`)

- Trước: chỉ là một con bướm nhỏ và một mũi kim (hiệu ứng `butterflySting`).
- Ulti ★1 mới: Bướm đậu im trên con mồi; năm đường kim xuyên cùng một điểm, đôi cánh bướm khổng lồ xòe sau lưng rồi rã thành phấn độc.
- Đòn kết ★1 mới: Ba mũi kim vạch hình tam giác qua thân boss, cánh bướm khép lại đúng nhát cuối.
- Đòn thường `BUTTERFLY STING!`: thay hiệu ứng nền chung bằng `butterflySting`, vốn là hình vẽ riêng cho đúng chiêu này.

### Namikaze Minato (`spiral_ninja`)

- Trước: một kunai bé, chưa hề thấy Rasengan dù tên chiêu có (hiệu ứng `flyingRaijin`).
- Ulti ★1 mới: Kunai treo trên đầu, bóng vàng nháy ở ba chỗ, một nhát chữ Z xuyên thân; Rasengan nghiền xuống rồi xoáy bung về phía sau.
- Đòn kết ★1 mới: Bóng vàng vụt qua hai lần, Rasengan nhỏ khoan vào ngực và hất gió về phía sau.
- Đòn thường `FLYING RAIJIN SLASH!`: thay hiệu ứng nền chung bằng `flyingRaijin`, vốn là hình vẽ riêng cho đúng chiêu này.

### Kitamura Motoyasu (`spear_hero`)

- Trước: vài ngọn giáo nhỏ rơi, không có nét tình yêu của nhân vật (hiệu ứng `meteorSpear`).
- Ulti ★1 mới: Trái tim khổng lồ hiện sau lưng boss; một ngọn thánh giáo xuyên thẳng qua nó, tim nứt làm đôi và hai nửa trượt khỏi nhau, lông Filolial bay theo hướng đâm.
- Đòn kết ★1 mới: Giáo sao băng: ba nhát đâm chéo nhau thành ngôi sao, tim bật ra ở tâm.
- Đòn thường `METEOR SPEAR!`: thay hiệu ứng nền chung bằng `meteorSpear`, vốn là hình vẽ riêng cho đúng chiêu này.

### Khun Aguero Agnis (`tower_khun`)

- Trước: mưa giáo băng li ti, không có cú đánh chính (hiệu ứng `iceLanceRain`).
- Ulti ★1 mới: Một ngọn giáo băng to bằng cột nhà cắm từ trời xuống, vành băng nhọn mọc quanh boss thành đóa hoa; sét chạy dọc giáo và cả khối băng nổ vụn.
- Đòn kết ★1 mới: Bốn khối vuông khóa góc, bốn giáo băng đâm chéo gặp nhau rồi nứt sét.
- Đòn thường `BLUE SPEAR DROP!`: thay hiệu ứng nền chung bằng `iceLanceRain`, vốn là hình vẽ riêng cho đúng chiêu này.

### Pegasus Seiya (`pegasus_knight`)

- Trước: vệt sáng mảnh, không thấy nắm đấm hay chòm sao (hiệu ứng `pegasusMeteor`).
- Ulti ★1 mới: Mỗi nắm đấm là một vì sao: mười hai vết đấm sáng lên đúng chòm Phi Mã trên thân boss, nối lại, rồi đôi cánh bung ra và chòm sao vỡ rơi.
- Đòn kết ★1 mới: Trăm vệt sao băng gom về một nắm đấm, đấm thẳng thành sao chổi xuyên qua boss.
- Đòn thường `PEGASUS METEOR FIST!`: thay hiệu ứng nền chung bằng `pegasusMeteor`, vốn là hình vẽ riêng cho đúng chiêu này.

### Tsukino Usagi (`moon_sailor`)

- Trước: một ngôi sao nổ ở chân boss, không có trăng (hiệu ứng `silverCrystal`).
- Ulti ★1 mới: Trăng lưỡi liềm vàng to bằng nửa sân mọc sau lưng boss, dải ruy băng quấn quanh thân siết chặt một nhịp rồi tung ra thành cánh, bóng tối trong boss bay đi hóa lông trắng.
- Đòn kết ★1 mới: Pha lê bạc nở ra giữa hai cánh trăng khép lại như chiếc kéo.
- Đòn thường `MOON PRINCESS HALATION!`: thay hiệu ứng nền chung bằng `silverCrystal`, vốn là hình vẽ riêng cho đúng chiêu này.

### Inuzuka Kiba (`beast_tamer`)

- Trước: một mũi khoan nhỏ, không có cảnh hai bên cùng lao vào (hiệu ứng `gatsuga`).
- Ulti ★1 mới: Hai mũi khoan người và chó lao từ hai phía, xoắn nhau giữa thân boss thành một vòng xé khổng lồ, đất và lông tung hai bên.
- Đòn kết ★1 mới: Sói hai đầu: hai hàm răng dọc kẹp thân boss từ hai phía rồi giật ngược.
- Đòn thường `GATSUGA!`: thay hiệu ứng nền chung bằng `gatsuga`, vốn là hình vẽ riêng cho đúng chiêu này.

### Rudeus Greyrat (`reincarnated_mage`)

- Trước: ba quả cầu nhỏ rồi một vòng tròn nổ, tên chiêu lại là phép nước cấp vua (hiệu ứng `triElement`).
- Ulti ★1 mới: Mây xoáy thành phễu, cả cơn mưa trút xuống thành một cột nước; nước đập sàn dựng vương miện khổng lồ, đứng lặng một nhịp rồi sập ra hai bên.
- Đòn kết ★1 mới: Pháo đá: viên đạn đá xoay rãnh xuyên qua vòng nước, nước vỡ thành hoa sau lưng boss.
- Đòn thường `CUMULONIMBUS!`: thay hiệu ứng nền chung bằng `triElement`, vốn là hình vẽ riêng cho đúng chiêu này.

### Cu Chulainn (`tower_climber`)

- Trước: một cây giáo mảnh bay ngang, không có gai bung ra (hiệu ứng `gaeBolg`).
- Ulti ★1 mới: Giáo đỏ khoan một đường xoắn tới tim, đứng khựng, rồi ba mươi ngạnh gai bung ra từ trong thân boss về phía sau.
- Đòn kết ★1 mới: Giáo gai đâm chếch từ dưới lên, ngạnh bung thành cành ở đầu ra.
- Đòn thường `GAE BOLG!`: thay hiệu ứng nền chung bằng `gaeBolg`, vốn là hình vẽ riêng cho đúng chiêu này.

### Bell Cranel (`dungeon_farmer`)

- Trước: một vòng tròn nhỏ trên ngực rồi một vệt chém (hiệu ứng `argonaut`).
- Ulti ★1 mới: Chuông khổng lồ ngân sau lưng boss; thỏ trắng hóa vệt sáng phóng qua, dao Hestia tím rạch một đường dọc cả màn; hồi chuông thứ hai mới làm vết chém mở toang.
- Đòn kết ★1 mới: Firebolt trắng gấp khúc bắn thẳng, dao tím khóa lại bằng một nhát móc.
- Đòn thường `ARGONAUT!`: thay hiệu ứng nền chung bằng `argonaut`, vốn là hình vẽ riêng cho đúng chiêu này.

### Desir Arman (`returner_magic`)

- Trước: hai vòng chấm mờ, không thấy ý "đảo ngược" (hiệu ứng `circleInversion`).
- Ulti ★1 mới: Vòng phép của địch khựng lại, đổi màu, lật như đồng xu cho tới khi chỉ còn một lưỡi mỏng và cắt ngang thân boss; mọi mảnh vỡ bị tua ngược hút về rồi tắt.
- Đòn kết ★1 mới: Mũi tên phép bay qua boss, khựng, chui vào vòng phép rồi lao ngược ra to gấp đôi, đâm từ sau lưng ra trước.
- Đòn thường `REVERSE CIRCLE!`: thay hiệu ứng nền chung bằng `circleInversion`, vốn là hình vẽ riêng cho đúng chiêu này.

### Rengoku Kyojuro (`flame_pillar`)

- Trước: con hổ lửa cao chưa bằng nửa boss (hiệu ứng `flameTiger`).
- Ulti ★1 mới: Rengoku: một con sóng lửa cao quá đầu cuộn từ trái sang, ngọn lửa ngoạm xuống thân boss, để lại vệt cháy dài trên sàn.
- Đòn kết ★1 mới: Nhát chém ngang cháy thành đuôi lửa cuộn lên trước ngực boss.
- Đòn thường `FLAME TIGER!`: thay hiệu ứng nền chung bằng `flameTiger`, vốn là hình vẽ riêng cho đúng chiêu này.

### Kim Dokja (`reader_omniscient`)

- Trước: dùng chung cột sáng thánh, che hero đi thì không biết là ai (hiệu ứng `holyPillar`).
- Ulti ★1 mới: Cả cảnh truyện hiện thành một trang giấy khổng lồ sau lưng boss; thanh kiếm gãy rạch chéo một đường, trang giấy xé làm đôi, chữ rơi lả tả khỏi trang.
- Đòn kết ★1 mới: Trang sách xếp thành lưỡi quạt chém ngang, cửa sổ hệ thống vỡ sau lưng boss.

### Kenshiro (`murim_log`)

- Trước: điểm cao nhưng nhìn chỉ là các chấm đỏ bé, đoạn cuối là vòng tròn nổ chung chung (hiệu ứng `hokutoHundred`).
- Ulti ★1 mới: Hai ngón tay chạm nhẹ vào ngực boss, im lặng; bảy huyệt nổ lần lượt từ dưới lên, mỗi huyệt phụt một lưỡi sáng đỏ ra một hướng, bóng Bắc Đẩu cháy sau lưng.
- Đòn kết ★1 mới: Atatata: nắm đấm dựng thành bức tường dày đặc, cú cuối lõm cả bức tường.
- Đòn thường `HOKUTO HYAKURETSU KEN!`: thay hiệu ứng nền chung bằng `hokutoHundred`, vốn là hình vẽ riêng cho đúng chiêu này.

### Aburame Shino (`insect_shifter`)

- Trước: vài chấm bọ rời rạc, không thành hình gì (hiệu ứng `kikaichu`).
- Ulti ★1 mới: Bầy bọ trồi khỏi sàn kết thành một bàn tay khổng lồ, năm ngón khép chặt quanh boss, hút cạn rồi rã thành hai dòng bọ chảy về hai bên.
- Đòn kết ★1 mới: Bầy bọ xoáy từ chân lên phủ kín boss rồi bung ra thành vòng.
- Đòn thường `HIDDEN INSECT SWARM!`: thay hiệu ứng nền chung bằng `kikaichu`, vốn là hình vẽ riêng cho đúng chiêu này.

### Makunouchi Ippo (`boxer_ghost`)

- Trước: hai chấm tròn chạy theo số tám, không thấy găng đấm (hiệu ứng `dempseyRoll`).
- Ulti ★1 mới: Bốn cú móc nối nhau trái, phải, trái, phải: mỗi cú quét một vệt dày hơn cú trước, đầu boss bị giật qua lại, cú cuối hất cả mồ hôi và không khí bay sang một bên.
- Đòn kết ★1 mới: Thụp xuống, một cú móc lên từ sàn hất ngược cằm boss.
- Đòn thường `DEMPSEY ROLL!`: thay hiệu ứng nền chung bằng `dempseyRoll`, vốn là hình vẽ riêng cho đúng chiêu này.

### John Doe (`unordinary_ace`)

- Trước: vài vòng elip mờ, không có lá Ace (hiệu ứng `kineticQuake`).
- Ulti ★1 mới: Bốn năng lực chép được lao vào từ bốn góc: vuốt lửa, mũi băng, tia sét, lưỡi tím; gặp nhau ở boss rồi dấu Ace xanh dập xuống, nền sân bật lên thành bậc.
- Đòn kết ★1 mới: Ba màu chụm một điểm rồi lá Ace xanh úp ngang mặt boss.
- Đòn thường `SHOCKWAVE!`: thay hiệu ứng nền chung bằng `kineticQuake`, vốn là hình vẽ riêng cho đúng chiêu này.

### Uraraka Ochaco (`gravity_hero`)

- Trước: các mảnh tam giác nhỏ trôi lên rồi rơi, không có sức nặng (hiệu ứng `meteorRain`).
- Ulti ★1 mới: Tảng đá cuốn đuôi hồng như sao chổi đâm vào boss và vỡ; mọi mảnh vỡ đứng yên giữa không trung, trôi lên chậm rãi, rồi cô chụm tay: tất cả rơi sầm cùng lúc.
- Đòn kết ★1 mới: Chạm năm ngón cho boss nhẹ bẫng, rồi 'nhả': năm tảng đá dội xuống từng nhịp.
- Đòn thường `METEOR SHOWER!`: thay hiệu ứng nền chung bằng `meteorRain`, vốn là hình vẽ riêng cho đúng chiêu này.

## 5. Nhịp của mỗi ulti mới

1. Báo trước: một cảnh nhỏ cho biết chiêu gì sắp tới.
2. Lặng: màn trống một nhịp ngắn.
3. Trúng đòn: một hình lớn duy nhất, màu trắng chỉ xuất hiện đúng lúc chạm.
4. Dư âm: mảnh vỡ bay theo hướng đòn đánh, vết cháy, bụi hoặc nước còn lại trên sàn.

Mỗi hình có lớp phía sau và lớp phía trước boss nên có chiều sâu. Tên chiêu, sát thương, điểm và thời lượng trận đánh giữ nguyên.

## 6. Đợt hai (cùng ngày)

Làm tiếp bốn hero còn yếu đã nêu ở đợt một. Điểm đo bằng đúng cách ở mục 1, xếp hạng 1 là yếu nhất trong 150 hero.

| Hero | Điểm tổng | Hạng | Ulti ★1 | Đòn kết ★1 | Đòn thường ★1 |
|---|---|---|---|---|---|
| `insect_breath` | 49 → 75 | 2 → 138 | 53 → 53 | 30 → 93 | 23 → 100 |
| `bamboo_demon` | 59 → 68 | 38 → 99 | 15 → 78 | 59 → 59 | 65 → 65 |
| `crimson_magus` | 56 → 67 | 13 → 91 | 22 → 77 | 57 → 82 | 47 → 47 |
| `frost_spirit` | 48 → 57 | 1 → 15 | 24 → 56 | 54 → 88 | 34 → 34 |

### Kocho Shinobu (`insect_breath`)

- Trước: mọi đòn thường dùng chung một mũi kim mảnh, chỉ xoay góc khác nhau.
- Nay: mỗi đòn là một hình riêng, có lớp trước và lớp sau boss. Bướm xoáy quanh kim, bốn nhát chích liền nhau, mắt kép sáu lục giác, rết trăm chân, giàn tử đằng rủ, bướm bung cánh khi đáp.
- Đòn mới và đòn kết của ★2-★4 cũng có hình riêng: ba ống kim, vòng mười kim, lọ thuốc đổ, ống tiêm, nhịp cánh lớn, bảy mươi liều, đường gấp khúc, bầy bướm về hoa, áo haori.
- Đòn kết ★1: ba nhát lượn thành tam giác, cánh ong vằn xòe ra, một mũi kim to cắm vào giữa.

### Kamado Nezuko (`bamboo_demon`)

- Trước: một vệt lửa vòng cung có sẵn, dùng chung với hero khác.
- Nay: gót chân nâng lên trước mặt trăng rồi bổ xuống. Nền gãy hình chữ V, rừng tre phía sau bị phạt xéo, lửa máu màu hồng bén theo vết gãy.

### Tohsaka Rin (`crimson_magus`)

- Trước: một quả cầu phép nhỏ bay vòng rồi nổ.
- Nay: bàn tay chĩa như nòng súng, dấu phép sáng dần dọc cánh tay. Viên nguyền đen viền đỏ khoan thủng con mồi, bóng ma phía sau gục xuống, ngọc đã dùng rơi ra như vỏ đạn.
- Đòn kết ★1: mặt dây hồng ngọc văng như quả lắc, vỡ đôi và trút hết vàng ngọc xuống sàn.

### Emilia (`frost_spirit`)

- Trước: một viên pha lê nở thành ngôi sao tròn.
- Nay: đại kiếm băng rơi thẳng xuống, đông con mồi thành khối băng. Thương, rìu, búa băng cắm quanh phía sau, rồi khối băng nứt làm đôi.
- Đòn kết ★1: bóng mèo tinh linh khổng lồ hiện ra, hai hàm răng băng táp lại một tiếng.

## 7. Đợt ba (25/12/2026)

Bốn hero yếu nhất còn lại. Cột ulti ghi điểm ★1/★2/★3/★4, cột đòn kết ghi ★1/★4.

| Hero | Điểm tổng | Hạng | Ulti | Đòn kết | Đòn thường ★1 |
|---|---|---|---|---|---|
| `frost_spirit` | 57 → 76 | 15 → 137 | 56/46/58/85 → 56/72/58/85 | 88/32 → 79/88 | 34 → 96 |
| `king_of_knights` | 49 → 83 | 1 → 149 | 44/86/56/46 → 86/86/56/80 | 43/29 → 80/98 | 34 → 98 |
| `phantom_sniper` | 52 → 81 | 2 → 146 | 88/62/45/60 → 88/62/83/60 | 35/29 → 88/95 | 40 → 95 |
| `zenin_blade` | 54 → 88 | 3 → 150 | 35/41/87/54 → 87/71/87/78 | 54/73 → 96/100 | 37 → 100 |

Mỗi hero có 12 đòn thường, mỗi đòn một hình riêng, có lớp trước và lớp sau boss.

### Emilia (`frost_spirit`)

- Đòn thường: dao băng gấp giấy, quạt băng, vòng mèo tinh linh, hoa huệ, người tuyết, chuông băng, hai quạt khép, dấu chân, cành đông, rừng thông, giày trượt, cửa kính hoa hồng.
- Ulti ★2: hàng trụ băng chạy qua sàn, trụ cuối cao nhất mọc ngay dưới con mồi.
- Đòn kết ★2, ★3, ★4: viên ngọc ghép từ hai nửa, rừng bạch dương, tà váy và vương miện nữ hoàng.

### Artoria Pendragon (`king_of_knights`)

- Đòn thường: cờ hiệu, đầu sư tử, khiên, gió xoáy, bát cơm khổng lồ, ngựa trắng, mặt trời, hai kiếm bắt chéo, hoa lily, kiếm trong đá, bàn tròn, vỏ kiếm Avalon.
- Ulti ★1: mũi khoan gió lao tới rồi bung ra, lộ lưỡi kiếm bên trong. Ulti ★4: các con dấu sáng lên rồi vỡ, kiếm ánh sáng bổ từ trời xuống.
- Bốn đòn kết mới: trăng và vòng triệu hồi, cột sáng ngả xuống, vương miện, thành trắng Avalon.

### Sinon (`phantom_sniper`)

- Đòn thường: súng Hecate, ống ngắm, súng lục, mìn, vung báng súng, nóc nhà, cung tai mèo, vòng lá, thấu kính nắng, đôi cánh, đạn dội hình sao, nỗi sợ bị bắn vỡ.
- Ulti ★3: cung vàng bắn mũi tên to như cột sáng, mặt trời mọc sau lưng con mồi.
- Bốn đòn kết mới: một phát sau nhịp thở, mũi tên xuyên rừng, con mắt mặt trời, viên đạn cuối cùng. Ulti ★1, ★2, ★4 giữ nguyên.

### Maki Zenin (`zenin_blade`)

- Đòn thường: nắm đấm, giáo, gối hổ, kính vỡ, kho vũ khí, mái nhà, chuôi kiếm, đao xương, cắt linh hồn, vết sẹo, bậc thang vô hình, xiềng xích.
- Ulti ★1: tam khúc côn nện tan áng mây. Ulti ★2: hàm rồng ngoạm theo đường chém. Ulti ★4: đường kiếm chẻ đôi vầng trăng.
- Bốn đòn kết mới: lá bùa bị rạch, xương sống rồng, hai chị em, cổng gia tộc đổ.

## 8. Chưa làm

- Điểm tổng thấp nhất hiện nay: `lycoris_ace` (54), `water_king_mage` (55), `goddess_hope` (55), `dancer_hunter` (55), `aurora_valkyrie` (55), `story_reader` (55).
- Ulti ★1 yếu nhất còn lại: `dumpling_chef` (26), `frost_demon_maid` (31), `plum_swordsman` (31), `red_diva` (33), `barbarian_survivor` (33), `godspeed_kid` (33), `crimson_explosion` (33).

## 9. Nơi sửa

- Hình vẽ mới: `src/lib/pixelfx/fx/signature/heroes/first-star.js`
- Gắn vào hero: `hero-identity/ultimates.ts` và các file `hero-identity/*.ts`
- Đòn thường của Shinobu: `heroes/butterfly-dances.js`; phần dùng chung (khung trúng đòn, mảnh vỡ, bụi): `heroes/_blow.js`
- Ba hero nữ: `src/lib/pixelfx/fx/signature/heroines/first-star.js`
- Bốn hero đợt ba: `heroines/frost-dances.js`, `knight-dances.js`, `sniper-dances.js`, `zenin-dances.js`
