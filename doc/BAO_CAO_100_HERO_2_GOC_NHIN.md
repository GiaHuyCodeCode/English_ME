# Báo cáo: 100 hero × 2 góc nhìn (chính diện + nghiêng chiến đấu)

Nhánh `claude/inspiring-thompson-qtuaeu`, thư mục `spike/dark-fantasy-base/heroes100/`. **Chỉ là spike, chưa đụng code sản phẩm `ENGLISHTRACKER_NEXTJS/`.**

## 1. Đã làm
- Dựng bộ sinh hero theo dữ liệu (`gen.py` tóc/mũ/dấu mặt, `gen2.py` trang phục/phụ kiện, `gen3.py` góc nghiêng, `data100.py` 100 hero) trên engine chibi hồng nhạt anh đã duyệt (đầu nhỏ, thân vẽ tay, 100px cao).
- Mỗi hero có: **chính diện** (12 biểu cảm, sheet hiển thị calm + special) và **nghiêng quay phải** 4 thế: đứng, đấm, đá, trúng đòn.
- Giới tính theo nguyên tác; **Garou = Nam** (đã sửa theo anh), Maka (Soul Eater) = Nữ. Tổng: 16 nữ, 84 nam.
- Góc nghiêng: áo kéo thẳng lên tới đầu, **không lộ cổ trần** (trừ các hero canon hở ngực như Luffy/Ace/Zoro/Zaraki/Kenshiro...).
- Không hở cơ bắp: chỉ hở vùng ngực ở nhân vật canon hở, không vẽ múi.

## 2. Kết quả
- Ảnh tổng quan: `out/sheets/overview-front.png`, `out/sheets/overview-side.png`.
- 10 sheet chi tiết: `out/sheets/batch-01..10.png` (mỗi hero: chính diện, biểu cảm, nghiêng đứng/đấm/đá/trúng đòn).
- PNG riêng 128×128: `out/front/<id>.png` (+`_happy/_angry/_special`), `out/side/<id>_<pose>.png`.
- Chạy lại: `python3 run.py && python3 sheets.py`.

## 3. Danh sách hero (màu/kiểu tóc, trang phục, mũ-đồ đầu, phụ kiện, dấu mặt)
| # | Hero | Nguồn | Giới | Tóc / kiểu | Trang phục | Đồ đầu | Phụ kiện | Dấu mặt |
|---|---|---|---|---|---|---|---|---|
| 1 | Kirito | Sword Art Online | Nam | #1c1c28 / sweep | coat #1c1c24 | — | sword_back | — |
| 2 | Uzui Tengen | Demon Slayer | Nam | #f2f0f6 / sweep | shirt #2a2a3a | headband | bracer, pauldron, sword_hip | paint_red |
| 3 | Portgas D. Ace | One Piece | Nam | #1c1c28 / messy | open #2a3a6a | hat | pendant | freckles |
| 4 | Guts | Berserk | Nam | #1c1c28 / spiky | armor #2a2a34 | — | pauldron, gauntlet, cape, sword_back | scar_nose, scar_eye_l |
| 5 | Kokushibo | Demon Slayer | Nam | #3a2a4a / ponytail | kimono #4a3a6a | — | sword_hip | tattoo_face |
| 6 | Escanor | Seven Deadly Sins | Nam | #e8c060 / sweep | jacket #6a2a2a | — | cape, bracer | — |
| 7 | Shinazugawa Sanemi | Demon Slayer | Nam | #e8e8f0 / wild | open #1c1c28 | — | cape, sword_hip | scar_cross, scar_eye_r |
| 8 | Agatsuma Zenitsu | Demon Slayer | Nam | #f4c430 / messy + #e8862a | coat #f0c030 | — | sword_hip | — |
| 9 | Maka Albarn | Soul Eater | Nữ | #d8c890 / twin | jacket #1c1c24 | — | tie | — |
| 10 | Asuna | Sword Art Online | Nữ | #d9772b / long | dress #f4f1f6 | — | sword_hip | — |
| 11 | Namikaze Minato | Naruto | Nam | #f7d447 / spiky | jacket #4a6a4a | forehead_protector | cape | — |
| 12 | Vegeta | Dragon Ball | Nam | #1c1c28 / wild | armor #2a4aa8 | — | pauldron | — |
| 13 | Tomioka Giyu | Demon Slayer | Nam | #1c1c28 / ponytail | jacket #1c1c24 | — | cape, sword_hip | — |
| 14 | Roronoa Zoro | One Piece | Nam | #4ea85a / short | open #e8e4d8 | earrings | sword_hip | scar_eye_l |
| 15 | Levi Ackerman | Attack on Titan | Nam | #1c1c28 / part | jacket #7a5a3a | — | cape, bandolier, tie | — |
| 16 | Gojo Satoru | Jujutsu Kaisen | Nam | #f4f6ff / spiky | shirt #1c2438 | blind | — | — |
| 17 | Edward Elric | Fullmetal Alchemist | Nam | #f0c850 / braid | coat #b0302a | — | gauntlet | — |
| 18 | Tsukino Usagi | Sailor Moon | Nữ | #f7d447 / twin | sailor #f4f0ea | odango, tiara | bow_chest | — |
| 19 | Rengoku Kyojuro | Demon Slayer | Nam | #f0c040 / spiky + #d03a2a | coat #f4f0ea | — | sword_hip | — |
| 20 | Killua Zoldyck | Hunter x Hunter | Nam | #f0f0ff / messy | shirt #3a4a7a | — | — | — |
| 21 | Uchiha Sasuke | Naruto | Nam | #1c1c28 / sweep | shirt #3a4a8a | forehead_protector | — | — |
| 22 | Saitama | One Punch Man | Nam | #f4f0e8 / bald | shirt #f0d030 | — | cape | — |
| 23 | Todoroki Shoto | My Hero Academia | Nam | #c8392a / part + #f4f0f0 | shirt #f4f4fa | — | — | burn |
| 24 | Pegasus Seiya | Saint Seiya | Nam | #6a4a30 / wild | armor #c8a878 | headband, wings_head | pauldron | — |
| 25 | Fushiguro Megumi | Jujutsu Kaisen | Nam | #1c1c28 / spiky | shirt #1c2438 | — | — | — |
| 26 | Cu Chulainn | Fate | Nam | #3a5ad8 / ponytail | armor #2a4ad0 | earrings | pauldron, bracer | — |
| 27 | Isaac Netero | Hunter x Hunter | Nam | #f0f0f0 / bald | robe #e8e0d0 | — | pendant | beard, mustache |
| 28 | Yu Iseol | Return of the Mount Hua Sect | Nam | #1c1c28 / topknot | jacket #f4f0f0 | — | sword_hip | — |
| 29 | Hisoka Morow | Hunter x Hunter | Nam | #e8508a / sweep | jacket #e8e0f0 | — | — | star_tear |
| 30 | Suzuya Juuzou | Tokyo Ghoul | Nam | #e8e8f4 / messy | jacket #1c1c28 | — | tie | stitch |
| 31 | Inuzuka Kiba | Naruto | Nam | #6a4a30 / wild | jacket #a8a8b8 | forehead_protector | collar_fur | tri_cheeks |
| 32 | Simon | Gurren Lagann | Nam | #3a5ad8 / wild | jacket #3a7a4a | goggles | pendant | — |
| 33 | Hatsune Miku | Vocaloid | Nữ | #3ac8c8 / twin | shirt #c8ccd0 | headset | tie | — |
| 34 | Sai | Naruto | Nam | #1c1c28 / part | open #1c1c28 | — | sword_back | — |
| 35 | Dragon Shiryu | Saint Seiya | Nam | #1c1c28 / long | armor #3a7a4a | — | pauldron, gauntlet | — |
| 36 | DIO | JoJo's Bizarre Adventure | Nam | #f4d84a / slick | jacket #f4e040 | headband | bracer | — |
| 37 | Phoenix Ikki | Saint Seiya | Nam | #2a3a6a / wild | armor #c0502a | — | pauldron, wing_back | — |
| 38 | Ryomen Sukuna | Jujutsu Kaisen | Nam | #f08aa0 / spiky | kimono #f4f0e8 | — | bracer | sukuna |
| 39 | Senju Hashirama | Naruto | Nam | #3a2a2a / long | armor #2a3a6a | — | pauldron | — |
| 40 | Vinsmoke Sanji | One Piece | Nam | #f4d84a / sweep | jacket #1c1c28 | cigarette | tie | beard |
| 41 | Noelle Silva | Black Clover | Nữ | #e0e0f0 / twin | dress #3a4a9a | ribbon | cape | — |
| 42 | Miroku | Inuyasha | Nam | #1c1c28 / ponytail | robe #4a3a8a | — | pendant | — |
| 43 | Shihoin Yoruichi | Bleach | Nữ | #5a3a8a / ponytail | shirt #f08a2c | — | bracer | — |
| 44 | Lloyd Frontera | The Greatest Estate Developer | Nam | #2a2a3a / messy | jacket #4a5a7a | — | belt_pouch | — |
| 45 | Aburame Shino | Naruto | Nam | #3a2a2a / spiky | coat #7a7a5a | glasses, forehead_protector | — | — |
| 46 | Aizen Sosuke | Bleach | Nam | #5a3a2a / slick | coat #f4f4f4 | glasses | sword_hip | — |
| 47 | Zaraki Kenpachi | Bleach | Nam | #1c1c28 / spiky | open #1c1c24 | eyepatch | cape, sword_hip | scar_eye_r |
| 48 | Makunouchi Ippo | Hajime no Ippo | Nam | #1c1c28 / short | shirt #f4f4f8 | headband | — | — |
| 49 | Thorkell | Vinland Saga | Nam | #f4d070 / braid | armor #6a5a4a | — | shoulder_fur, sword_back | beard |
| 50 | Lucy | Elfen Lied | Nữ | #f4a8c0 / bob | dress #f4f0f0 | horns | — | — |
| 51 | Garou | One Punch Man | Nam | #d8d8e0 / wild | shirt #2a2a34 | — | bracer | scar_cheek |
| 52 | Bell Cranel | DanMachi | Nam | #f4f4f8 / messy | armor #e8e8f0 | — | sword_hip | — |
| 53 | Uzumaki Naruto | Naruto | Nam | #f7d447 / spiky | jacket #f08a2c | forehead_protector | — | whiskers |
| 54 | Son Goku | Dragon Ball | Nam | #1c1c28 / wild | shirt #f2862a | — | — | — |
| 55 | Monkey D. Luffy | One Piece | Nam | #1c1c28 / messy | open #c94658 | hat | — | scar_eye_l |
| 56 | Kurosaki Ichigo | Bleach | Nam | #f08a2c / spiky | kimono #1c1c24 | — | sword_back | — |
| 57 | Hatake Kakashi | Naruto | Nam | #d8dce8 / spiky | jacket #4a6a4a | slant_protector, mask_lower | bracer | — |
| 58 | Natsu Dragneel | Fairy Tail | Nam | #f0909a / spiky | open #1c1c24 | — | scarf | — |
| 59 | Eren Yeager | Attack on Titan | Nam | #3a2a2a / messy | jacket #7a5a3a | — | cape, bandolier | — |
| 60 | Kurapika | Hunter x Hunter | Nam | #f0d870 / part | coat #2a3a8a | earrings | hand_chain | — |
| 61 | Kamado Tanjiro | Demon Slayer | Nam | #6a2a2a / messy | coat #2a5a3a | hanafuda, stripe | sword_hip | — |
| 62 | Tokito Muichiro | Demon Slayer | Nam | #1c2a3a / long + #a8e0d8 | coat #f0f0f8 | — | sword_hip | — |
| 63 | Kocho Shinobu | Demon Slayer | Nữ | #2a2438 / bob + #8a5ab8 | shirt #2a2438 | clip | cape, sword_hip | — |
| 64 | Kanroji Mitsuri | Demon Slayer | Nữ | #f08aa8 / twin + #6ac07a | dress #2a2a34 | — | cape, sword_hip | blush |
| 65 | Asta | Black Clover | Nam | #e8e8f0 / spiky | shirt #8a8a9a | headband | cape, sword_back | — |
| 66 | Yuno | Black Clover | Nam | #1c1c28 / part | coat #f4f4f4 | — | cape, pendant | — |
| 67 | Midoriya Izuku | My Hero Academia | Nam | #2a5a3a / messy | shirt #3a8a4a | — | — | freckles |
| 68 | Bakugo Katsuki | My Hero Academia | Nam | #f0d868 / spiky | shirt #1c1c24 | — | gauntlet | — |
| 69 | Uraraka Ochaco | My Hero Academia | Nữ | #6a4a30 / bob | shirt #f08aa8 | — | — | blush |
| 70 | Yor Forger | Spy x Family | Nữ | #1c1c28 / long | dress #1c1c24 | tiara, earrings | sword_hip | — |
| 71 | Tatsumaki | One Punch Man | Nữ | #2a6a4a / bob | dress #1c1c24 | — | — | — |
| 72 | Denji | Chainsaw Man | Nam | #f0d870 / messy | jacket #1c1c28 | — | tie, pendant | fangs |
| 73 | Reze | Chainsaw Man | Nữ | #2a1e3a / bob | dress #3a2a4a | earrings | pendant | — |
| 74 | Yami Sukehiro | Black Clover | Nam | #1c1c28 / wild | open #1c1c24 | — | cape, sword_back | mustache |
| 75 | Okumura Rin | Blue Exorcist | Nam | #1c2a4a / sweep | jacket #1c1c24 | — | tie, tail, sword_back | fangs |
| 76 | Roy Mustang | Fullmetal Alchemist | Nam | #1c1c28 / part | jacket #2a3a6a | — | — | — |
| 77 | Ishigami Senku | Dr. Stone | Nam | #e8f4e0 / spiky + #6ac05a | shirt #e0d8b8 | — | — | — |
| 78 | Mei Chang | Fullmetal Alchemist | Nữ | #1c1c28 / twin | dress #d84a6a | flower | — | — |
| 79 | Rimuru Tempest | That Time I Got Reincarnated as a Slime | Nam | #8ac8f0 / long | coat #1c1c28 | — | cape | — |
| 80 | Iwatani Naofumi | The Rising of the Shield Hero | Nam | #1c1c28 / short | armor #3a3a4a | — | cape, gauntlet | — |
| 81 | Kitamura Motoyasu | The Rising of the Shield Hero | Nam | #e8a040 / part | armor #f0c840 | — | cape, pauldron | — |
| 82 | Rudeus Greyrat | Mushoku Tensei | Nam | #8a5a3a / short | coat #6a6a8a | — | cape | — |
| 83 | Cid Kagenou | The Eminence in Shadow | Nam | #1c1c28 / part | coat #1c1c24 | — | cape, sword_hip | — |
| 84 | Natsuki Subaru | Re:Zero | Nam | #1c1c28 / spiky | jacket #2a6a4a | — | — | — |
| 85 | Sung Jinwoo | Solo Leveling | Nam | #1f1b2c / sweep | coat #262234 | earring_one | sword_hip | — |
| 86 | Igris | Solo Leveling | Nam | #8a2a2a / bald | armor #8a2a2a | helm | pauldron, cape, sword_back | — |
| 87 | Twenty-Fifth Bam | Tower of God | Nam | #1c1c28 / messy | coat #2a3a6a | — | sword_hip | — |
| 88 | Khun Aguero Agnis | Tower of God | Nam | #1c1c28 / spiky | coat #2a4a8a | glasses | collar_fur | — |
| 89 | Rak Wraithraiser | Tower of God | Nam | #e8e8f4 / spiky | armor #2a2a34 | — | pauldron | fangs |
| 90 | Jin Mu-won | Return of the Murim | Nam | #1c1c28 / ponytail | jacket #2a2a34 | — | sword_hip | — |
| 91 | Chung Myung | Return of the Mount Hua Sect | Nam | #1c1c28 / topknot | jacket #f4f0f0 | ribbon | sword_hip | — |
| 92 | Cheon Yeo-woon | Nano Machine | Nam | #1c1c28 / ponytail | robe #1c1c24 | — | — | — |
| 93 | Kenshiro | Fist of the North Star | Nam | #1c1c28 / spiky | open #1c1c24 | — | pauldron | dot_fore |
| 94 | Kim Dokja | Omniscient Reader | Nam | #1c1c28 / short | jacket #2a3a5a | glasses | tie | — |
| 95 | Han Sooyoung | Omniscient Reader | Nữ | #1c1c28 / long | coat #1c1c28 | — | sword_hip | — |
| 96 | Desir Arman | The Returner's Magic Should Be Special | Nam | #1c1c28 / part | coat #2a2a4a | — | cape | — |
| 97 | Bulma | Dragon Ball | Nữ | #58d0c8 / twin | dress #f08aa8 | ribbon | pendant | — |
| 98 | Cadis Etrama Di Raizel | Noblesse | Nam | #1c1c28 / part | coat #1c1c28 | — | cape, pendant | — |
| 99 | John Doe | unOrdinary | Nam | #2a2a3a / messy | jacket #2a3a5a | glasses | tie | — |
| 100 | Gon Freecss | Hunter x Hunter | Nam | #1c1c28 / spiky | jacket #2a8a4a | — | sword_back | — |

## 4. Hạn chế thật (cần anh biết)
1. **Màu/chi tiết làm từ trí nhớ nguyên tác**, không có ảnh tham chiếu trong container. Độ chắc chắn thấp hơn ở: Rak Wraithraiser, Desir Arman, John Doe, Lloyd Frontera, Cheon Yeo-woon, Jin Mu-won, Twenty-Fifth Bam (webtoon/novel ít tham chiếu). Cần anh/đội đối chiếu.
2. Trang phục là **mẫu tham số** (shirt/jacket/coat/robe/dress/armor/open/kimono/sailor) tô màu theo nguyên tác; chi tiết hoa văn (họa tiết haori, caro Tanjiro, logo) chỉ xấp xỉ bằng viền/emblem nhỏ.
3. Tóc 17 kiểu mẫu: tóc dài/đuôi dài (Miku, Mitsuri, Muichiro) bị rút ngắn; hai màu tóc chỉ theo vùng (tips/split).
4. Vũ khí chỉ dạng phụ kiện (kiếm đeo hông/lưng, găng); không có vũ khí cỡ lớn riêng, không có animation nhiều khung.
5. Chi nghiêng vẫn cứng (capsule thẳng), chi xa tối hơn; mặt nghiêng đơn giản; một số mặt-nạ/che mắt (Sanji tóc che mắt, Gojo bịt mắt) chỉ xấp xỉ.
6. Da khác hồng nhạt chỉ áp cho Escanor, Yoruichi (đổi bằng ánh xạ độ sáng).
7. Chưa tích hợp vào sản phẩm, chưa xử lý lỗi hiển thị 1,5× (vẫn chờ anh quyết).

## 5. Câu hỏi còn mở
- Anh duyệt/chỉnh bộ màu các hero độ chắc chắn thấp ở mục 4.1?
- Có làm sửa hiển thị 1,5× → scale nguyên/DPR không (3–5 ngày)?
- Bước kế: animation đa khung (idle/run/attack) hay tích hợp rương Túi Mê trước?
