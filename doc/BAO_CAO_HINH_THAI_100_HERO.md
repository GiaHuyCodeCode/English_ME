# Báo cáo: 4 hình thái và hiệu ứng đòn đánh của 100 hero

Hình thái II–IV lấy **đúng tên, màu tóc, màu áo, màu hào quang và các bộ phận (vầng hào quang, hơi nước, lửa tóc, quân bóng, quả cầu)** từ `lib/hero-arcs.ts` — cùng nguồn với biểu ngữ biến hình và chiêu cuối trong game, nên tên hình thái, sprite và ultimate luôn khớp nhau. Phần vẽ riêng của sprite: **loại vũ khí, độ dài/dày, hiệu ứng lưỡi, giáp, áo choàng, cánh, mũ**.

## Hiệu ứng đòn đánh theo hình thái (sprite combat)
- **Hình thái II:** vụ nổ đòn nhỏ theo hệ của hero (lửa = ngọn lửa, sét = tia zigzag, băng = mảnh pha lê, nước = sóng, gió = xoáy, bóng/máu = xúc tu, sáng/ma/vũ trụ = sao tia, cỏ/đất = lá/đá, thời gian/cơ khí = vòng đồng hồ) + viền hào quang.
- **Hình thái III:** vụ nổ lớn hơn + vệt tốc độ sau lưng; chiêu chuẩn bị (giơ vũ khí) có tia sáng nạp năng lượng.
- **Hình thái IV:** vụ nổ lớn nhất + vòng sóng xung kích + vệt tốc độ dài, vũ khí phát sáng 2px.
- Chiêu cuối (ultimate) của từng hình thái do engine combat có sẵn dựng riêng cho mỗi hero (`hero-identity/ulti-casts-*.ts`).

| # | Hero | Hệ | I | II | III | IV |
|---|---|---|---|---|---|---|
| 1 | Kirito | ma thuật | Kiếm Sĩ Đơn Độc | **SONG KIẾM** — STARBURST STREAM: SIXTEEN HITS | **SPRIGGAN** — THE ECLIPSE: TWENTY-SEVEN HITS | **ĐIỀU KHIỂN HỆ THỐNG** — SYSTEM CALL: ULTIMATE SWORD |
| 2 | Uzui Tengen | vũ trụ | Thần Nhạc Công | **ÂM TRỤ** — MUSICAL SCORE: FLASHY | **TIẾT TẤU HOÀN HẢO** — MUSICAL SCORE: ROARING | **THẦN ÂM** — MUSICAL SCORE: COMPLETE |
| 3 | Portgas D. Ace | lửa | Hỏa Quyền | **MERA MERA NO MI** — HIKEN: FIRE FIST | **ĐỘI TRƯỞNG ĐỘI 2** — ENTEI: FLAME EMPEROR | **HỎA QUYỀN VĨNH HẰNG** — DAI ENKAI: ENTEI |
| 4 | Guts | máu | Kiếm Sĩ Đen | **KIẾM SĨ ĐEN** — DRAGONSLAYER SWING | **BERSERKER ARMOR** — BERSERKER ARMOR: SHRIEKING | **QUỶ TÀ SÁT THẦN** — BERSERKER ARMOR: DRAGONSLAYER |
| 5 | Kokushibo | bóng tối | Thượng Huyền Nhất | **THƯỢNG HUYỀN NHẤT** — MOON BREATHING: DARK MOON | **NGUYỆT KIẾM** — MOON BREATHING: CRESCENT MOONS | **QUỶ NGUYỆT** — TENMAN CRESCENT MOON |
| 6 | Escanor | ánh sáng | Sư Tử Tội Lỗi | **ESCANOR BAN NGÀY** — SUNSHINE: ASCENDING | **THE ONE** — CRUEL SUN | **MẶT TRỜI CHẾT CHÓC** — ROCCHA: SOLAR SUPERNOVA |
| 7 | Shinazugawa Sanemi | gió | Phong Trụ | **PHONG TRỤ** — FIRST FORM: DUST WHIRLWIND CUTTER | **DẤU ẤN GIÓ** — FOURTH FORM: RISING DUST STORM | **THẤU THẾ GIỚI** — IDATEN TYPHOON |
| 8 | Agatsuma Zenitsu | sét | Kẻ Ngủ Gật | **TIA CHỚP ĐẦU TIÊN** — FIRST FORM: THUNDERCLAP AND FLASH | **TIA CHỚP BẤT TẬN** — SIXTH FORM: ELECTRICAL HELL | **LÔI THẦN** — SEVENTH FORM: HONOIKAZUCHI NO KAMI |
| 9 | Maka Albarn | máu | Thợ Săn Hồn | **NGƯỜI SỬ DỤNG LƯỠI HÁI** — WITCH HUNTER | **SOUL RESONANCE** — SOUL RESONANCE: WITCH HUNTER | **KISHIN HUNTER** — BLACK BLOOD: KISHIN HUNTER |
| 10 | Asuna | ánh sáng | Kiếm Sĩ Chớp | **PHÓ ĐỘI TRƯỞNG** — FLASHING PENETRATOR | **FLASH** — SHOOTING STAR | **YUUKI MẸ HIỀN** — MOTHER'S ROSARIO: ELEVEN THRUSTS |
| 11 | Namikaze Minato | sét | Hokage Đệ Tứ | **TIA CHỚP VÀNG** — FLYING THUNDER GOD: THREE-PRONGED KUNAI | **HOKAGE ĐỆ TỨ** — FLYING THUNDER GOD: RASENGAN | **SENNIN CHAKRA** — REAPER DEATH SEAL |
| 12 | Vegeta | vũ trụ | Vương Tử Saiyan | **SUPER SAIYAN VEGETA** — GALICK GUN | **SUPER SAIYAN BLUE** — FINAL FLASH: BLUE | **ULTRA EGO** — HAKAI: ULTRA EGO |
| 13 | Tomioka Giyu | nước | Thủy Trụ | **THỦY TRỤ** — NINTH FORM: SPLASHING WATER FLOW | **DẤU ẤN SÁT QUỶ** — ELEVENTH FORM: CALM | **THẤU THẾ GIỚI** — TRANSPARENT FLUX: WATER DRAGON |
| 14 | Roronoa Zoro | bóng tối | Thợ Săn Hải Tặc | **SANTORYU** — ONI GIRI | **ASURA** — ASURA: ICHIBUGIN | **KING OF HELL** — KYUTORYU ASURA |
| 15 | Levi Ackerman | gió | Binh Sĩ Mạnh Nhất | **ODM ĐẠI SƯ** — SPINNING SLASH | **TRƯỞNG ĐỘI** — THUNDER SPEAR STRIKE | **CHIẾN BINH MẠNH NHẤT** — HUMANITY'S STRONGEST SOLDIER |
| 16 | Gojo Satoru | ma thuật | Chú Thuật Sư | **VÔ HẠ NHẤT** — CURSED TECHNIQUE: BLUE | **ĐỎ & TÍM** — HOLLOW PURPLE | **LÃNH ĐỊA VÔ BIÊN** — DOMAIN EXPANSION: UNLIMITED VOID |
| 17 | Edward Elric | đất | Thép Luyện Kim | **NHÀ GIẢ KIM THÉP** — AUTOMAIL BLADE TRANSMUTATION | **CỔNG CHÂN LÝ** — ALCHEMY WITHOUT CIRCLE: SPIKES | **GIÁ TRAO ĐỔI NGANG BẰNG** — GIANT STONE HAND TRANSMUTATION |
| 18 | Tsukino Usagi | ánh sáng | Chiến Sĩ Mặt Trăng | **SAILOR MOON** — MOON TIARA ACTION | **SUPER SAILOR MOON** — MOON SPIRAL HEART ATTACK | **ETERNAL SAILOR MOON** — SILVER MOON CRYSTAL POWER |
| 19 | Rengoku Kyojuro | lửa | Viêm Trụ | **VIÊM TRỤ** — FIFTH FORM: FLAMING TIGER | **NGỌN LỬA BỪNG CHÁY** — NINTH FORM: RENGOKU | **HỎA LONG** — NINTH FORM: BLAZING RENGOKU |
| 20 | Killua Zoldyck | sét | Sát Thủ Zoldyck | **SÁT THỦ ZOLDYCK** — THUNDERBOLT: WHIRLWIND | **NEN ĐIỆN** — GODSPEED: KANMURU | **GODSPEED TUYỆT ĐỐI** — GODSPEED: NARUKAMI |
| 21 | Uchiha Sasuke | sét | Kẻ Báo Thù | **CHIDORI** — CHIDORI: SHARPENED | **MANGEKYO SHARINGAN** — AMATERASU: BLACK FLAME | **RINNEGAN & SUSANOO** — SUSANOO: INDRA'S ARROW |
| 22 | Saitama | vũ trụ | Anh Hùng Giải Trí | **BẬC 1 NGHIÊM TÚC** — CONSECUTIVE NORMAL PUNCHES | **SERIOUS SERIES** — SERIOUS SERIES: SERIOUS TABLE FLIP | **SERIOUS PUNCH** — SERIOUS SERIES: SERIOUS PUNCH |
| 23 | Todoroki Shoto | băng | Băng Hỏa Song Sinh | **BĂNG TRÁI** — FLASHFREEZE HEATWAVE | **HỎA TRÁI** — FLAMBE: SCARLET SKY | **HỦY DIỆT HOÀN HẢO** — FLASHFREEZE HEATWAVE: FINAL |
| 24 | Pegasus Seiya | vũ trụ | Thánh Đấu Sĩ Đồng | **GIÁP ĐỒNG PEGASUS** — PEGASUS METEOR FIST | **GIÁP THẦN** — PEGASUS COMET FIST | **GIÁC QUAN THỨ BẢY** — PEGASUS RYUSEIKEN: SEVENTH SENSE |
| 25 | Fushiguro Megumi | bóng tối | Thuật Sư Bóng | **MƯỜI BÓNG** — TEN SHADOWS: DIVINE DOGS | **TRIỆU HỒI VÕ TƯỚNG** — DIVINE GENERAL MAHORAGA | **LÃNH ĐỊA BÓNG** — CHIMERA SHADOW GARDEN |
| 26 | Cu Chulainn | máu | Anh Hùng Ulster | **LANCER XANH** — GAE BOLG | **GAE BOLG: GIẾT NGƯỢC** — GAE BOLG: SOARING SPEAR OF PIERCING DEATH | **BẢO BỐI CỦA HÀNH QUYẾT** — GAE BOLG ALTERNATIVE |
| 27 | Isaac Netero | ánh sáng | Hội Trưởng Thợ Săn | **CHỦ TỊCH HIỆP HỘI** — HUNDRED-TYPE GUANYIN | **QUÁN THẾ ÂM** — HUNDRED-TYPE GUANYIN: ZERO HAND | **KHÔNG THỦ** — ZERO HAND: BODHISATTVA |
| 28 | Yu Iseol | cỏ cây | Kiếm Sĩ Mai Hoa | **MAI KIẾM HỘ VỆ** — PLUM BLOSSOM: FALLING | **TUYẾT HOA** — PLUM BLOSSOM UNDER SNOW | **MAI HOA TỪ BI** — PLUM BLOSSOM: ETERNAL SNOW |
| 29 | Hisoka Morow | bóng tối | Ảo Thuật Gia | **HOA & TRÒ CHƠI** — BUNGEE GUM | **TEXTURE SURPRISE** — TEXTURE SURPRISE: HEART | **MAGICIAN SHOW** — BUNGEE GUM: MAGICIAN SHOW |
| 30 | Suzuya Juuzou | máu | Tiểu Đội Hạng Một | **ĐẶC LỚP** — SCYTHE CARNIVAL | **QUINQUE JASON** — JASON: SPINNING CHAIN | **THẦN LUÂN HỒI** — SPECIAL CLASS: SCYTHE CARNIVAL |
| 31 | Inuzuka Kiba | cỏ cây | Móng Vuốt Sói | **CHÓ SÓI HÓA** — GATSUUGA: FANG OVER FANG | **SÓI HAI ĐẦU** — GARO GATSUUGA: DOUBLE HEADED WOLF | **SÓI TRĂNG** — SOUJUU GOUGA: TWIN WOLF DRILL |
| 32 | Simon | cơ khí | Kẻ Khoan Thiên | **GURREN LAGANN** — DRILL BREAK | **LAGANN ĐẠI HỢP THỂ** — GIGA DRILL: BREAK | **TENGEN TOPPA** — GIGA DRILL BREAKER |
| 33 | Hatsune Miku | vũ trụ | Ca Sĩ Ảo | **VOCALOID** — MIKU MIKU BEAM | **WORLD IS MINE** — WORLD'S END DANCEHALL | **DIVA TOÀN CẦU** — MIKU MIKU BEAM: MEGAMIX |
| 34 | Sai | bóng tối | Họa Sư Mực | **CHOJU GIGA** — SUPER BEAST SCROLL: INK LIONS | **CHU RỒNG MỰC** — INK DRAGON: ART OF COLORS | **BẬC THẦY BÚT MỰC** — SUPER BEAST SCROLL: BIRD STAMPEDE |
| 35 | Dragon Shiryu | nước | Rồng Lô Sơn | **GIÁP ĐỒNG THIÊN LONG** — ROZAN DRAGON FLIGHT | **GIÁP THẦN LONG** — ROZAN HUNDRED DRAGONS | **KIẾM EXCALIBUR** — EXCALIBUR: DRAGON'S WRATH |
| 36 | DIO | thời gian | Thống Trị Đêm | **DIO BRANDO** — THE WORLD: ZA WARUDO | **THE WORLD: ĐỒNG HỒ** — THE WORLD: TIME STOP | **THE WORLD: OVER HEAVEN** — THE WORLD: ROAD ROLLER |
| 37 | Phoenix Ikki | lửa | Phượng Hoàng | **GIÁP ĐỒNG PHƯỢNG HOÀNG** — PHOENIX ILLUSION FIST | **GIÁP THẦN PHƯỢNG** — HOUOU GENMA KEN | **PHƯỢNG HOÀNG TÁI SINH** — PHOENIX REBIRTH: HOUGA TENSHO |
| 38 | Ryomen Sukuna | máu | Vua Nguyền Rủa | **VUA CỦA LỜI NGUYỀN** — DISMANTLE | **MƯỜI NGÓN THÚ** — CLEAVE | **ĐỀN MA THỊNH** — DOMAIN EXPANSION: MALEVOLENT SHRINE |
| 39 | Senju Hashirama | cỏ cây | Thần Nhẫn | **MỘC ĐỘN** — WOOD STYLE: DEEP FOREST EMERGENCE | **SENNIN MODE** — SAGE ART: WOOD GOLEM | **THẦN RỪNG** — TRUE SEVERAL THOUSAND HANDS |
| 40 | Vinsmoke Sanji | lửa | Đầu Bếp Chân Đen | **DIABLE JAMBE** — DIABLE JAMBE: PREMIER HACHIS | **RAID SUIT** — RAID SUIT: ENHANCED KICK | **IFRIT JAMBE** — IFRIT JAMBE |
| 41 | Noelle Silva | nước | Nữ Pháp Sư Ngân | **CÔNG CHÚA THỦY TINH** — WATER CREATION: SPEAR | **VALKYRIE ARMOR** — VALKYRIE: SEA DRAGON ROAR | **SAINT STAGE** — SAINT STAGE: VALKYRIE DRESS |
| 42 | Miroku | ánh sáng | Pháp Sư Lỗ Đen | **PHÁP SƯ ĐÀN TRÀNG** — SUTRA TALISMAN | **KAZAANA** — KAZAANA: WIND TUNNEL | **KAZAANA THỨC TỈNH** — KAZAANA: ABSOLUTE VACUUM |
| 43 | Shihoin Yoruichi | sét | Mèo Chớp | **MÈO ĐEN CHỚP NHOÁNG** — FLASH STEP | **SHUNKO** — SHUNKO: RAIJIN SENKOCHO | **SHUNKO BÓ HÌNH** — SHUNKO: ULTRA |
| 44 | Lloyd Frontera | cơ khí | Kỹ Sư Lãnh Địa | **LỮ KHÁCH XÂY DỰNG** — BLUEPRINT: WALL | **THỢ XÂY TRÊN CAO** — BLUEPRINT: DAM | **ĐẠI KIẾN TRÚC SƯ** — GREATEST ESTATE: FRONTERA DAM |
| 45 | Aburame Shino | cỏ cây | Ninja Côn Trùng | **KIKAICHU** — PARASITIC INSECT JUTSU: SWARM | **TRÙNG CẦU** — INSECT SPHERE: HIDDEN SWARM | **TRÙNG VƯƠNG** — INSECT CLONE: BLACK SKY |
| 46 | Aizen Sosuke | ma thuật | Đội Trưởng Phản Bội | **NGUYỆT NHÃN** — KYOKA SUIGETSU: SHIKAI | **HYOGYOKU** — KYOKA SUIGETSU: COMPLETE HYPNOSIS | **HÀO QUANG CHÍNH ĐẠO** — FINAL SHIKAI: HOGYOKU FUSION |
| 47 | Zaraki Kenpachi | máu | Kẻ Cuồng Chiến | **KIẾM SĨ ĐẪM MÁU** — RAGING SLASH | **GIẢI PHÓNG GIỚI HẠN** — REIATSU RELEASE | **BANKAI: NOZARASHI** — NOZARASHI |
| 48 | Makunouchi Ippo | vũ trụ | Võ Sĩ Quyền Anh | **CHÀNG TRAI KHÓC NHÈ** — HEAVY GUT PUNCH | **PEEKABOO STYLE** — DEMPSEY ROLL | **KING OF THE RING** — NEW DEMPSEY ROLL |
| 49 | Thorkell | máu | Chiến Thần Nanh | **CHIẾN BINH BĂNG** — AXE CLEAVE | **KẺ ĐIÊN VIKING** — RAGE OF THE JOMSVIKINGS | **TRẬN CẦU LONDON** — BATTLE OF LONDON BRIDGE |
| 50 | Lucy | cơ khí | Cô Gái Sừng | **NETRUNNER** — NETRUNNER: HACK | **CYBERWARE** — MONOWIRE: CHAIN | **SANDEVISTAN** — SANDEVISTAN: FLY ME TO THE MOON |
| 51 | Garou | vũ trụ | Thợ Săn Anh Hùng | **KẺ SĂN ANH HÙNG** — WATER STREAM ROCK SMASHING FIST | **QUÁI NHÂN** — MONSTER SHRED | **COSMIC FEAR** — COSMIC FEAR: NUCLEAR FISSION |
| 52 | Bell Cranel | ánh sáng | Mạo Hiểm Giả Mới | **CHIM SẺ MẦM** — FIREBOLT | **ARGONAUT** — ARGONAUT: ONE SECOND CHARGE | **ANH HÙNG TÂN THỜI** — ARGONAUT: HERO'S WISH |
| 53 | Uzumaki Naruto | ánh sáng | Nhẫn Giả Hokage | **KYUUBI CHAKRA MODE** — TAILED BEAST BOMB: MINI | **SIX PATHS SAGE MODE** — RASENSHURIKEN: SAGE | **BARYON MODE** — BIJUU MODE: BARYON RASENGAN |
| 54 | Son Goku | vũ trụ | Chiến Binh Saiyan | **SUPER SAIYAN** — KAMEHAMEHA: SUPER | **SUPER SAIYAN 3** — DRAGON FIST | **ULTRA INSTINCT** — SPIRIT BOMB: ULTRA INSTINCT |
| 55 | Monkey D. Luffy | gió | Thuyền Trưởng Mũ Rơm | **GEAR SECOND** — GEAR SECOND: JET BAZOOKA | **GEAR FOURTH: BOUNDMAN** — GEAR FOURTH: KONG GUN | **GEAR FIFTH: NIKA** — GEAR FIFTH: BAJRANG GUN |
| 56 | Kurosaki Ichigo | ánh sáng | Tử Thần Đại Diện | **SHIKAI: ZANGETSU** — GETSUGA TENSHO | **BANKAI & HOLLOW** — TENSA ZANGETSU: GETSUGA | **FINAL GETSUGA** — MUGETSU |
| 57 | Hatake Kakashi | thời gian | Ninja Sao Chép | **SHARINGAN** — RAIKIRI: LIGHTNING BLADE | **MANGEKYO** — KAMUI: DIMENSIONAL RAIKIRI | **SUSANOO HOÀN CHỈNH** — PERFECT SUSANOO: KAMUI LIGHTNING |
| 58 | Natsu Dragneel | lửa | Rồng Lửa Fairy Tail | **SÁT LONG NHÂN LỬA** — FIRE DRAGON'S ROAR | **DRAGON FORCE** — DRAGON FORCE: LIGHTNING FLAME DRAGON | **E.N.D.** — FIRE DRAGON KING'S MODE: END |
| 59 | Eren Yeager | máu | Kẻ Phá Tường | **TITAN TẤN CÔNG** — ATTACK TITAN: HARDENED PUNCH | **CỔ TITAN CHIẾN BÚA** — FOUNDING TITAN: COORDINATE | **ĐẠI ĐỊA CHẤN ĐỘNG** — THE RUMBLING |
| 60 | Kurapika | máu | Ấn Thần Xích | **NHÃN ĐỎ** — CHAIN JAIL | **NĂM CHUỖI** — EMPEROR TIME | **THƯỢNG ĐẾ THỜI GIAN** — SCARLET EYES: EMPEROR TIME |
| 61 | Kamado Tanjiro | lửa | Thợ Săn Quỷ | **NHẬT HƠI THỞ** — DANCE OF THE FIRE GOD | **HINOKAMI KAGURA** — FIRE GOD: DANCE OF THE SUN | **DẤU ẤN MẶT TRỜI** — THIRTEENTH FORM |
| 62 | Tokito Muichiro | gió | Hà Trụ | **HÀ TRỤ** — FIRST FORM: WAFTING HAZE | **DẤU ẤN SƯƠNG** — FOURTH FORM: SHIFTING FLUX | **KÝ ỨC TRỞ LẠI** — SEVENTH FORM: OBSCURING CLOUDS |
| 63 | Kocho Shinobu | cỏ cây | Trùng Trụ | **TRÙNG TRỤ** — BUTTERFLY DANCE: CARING | **ĐỘC FUJI** — DRAGONFLY HEXAGON: HONEY | **ĐỘC DƯỢC TỐI THƯỢNG** — INSECT BREATHING: WISTERIA DANCE |
| 64 | Kanroji Mitsuri | cỏ cây | Luyến Trụ | **LUYẾN TRỤ** — LOVE BREATHING: SHIVERING SEVEN | **DẤU ẤN TÌNH YÊU** — LOVE BREATHING: CAT-LEGGED WINDING | **TÌNH YÊU VÔ HẠN** — LOVE BREATHING: SWAYING LOVE |
| 65 | Asta | bóng tối | Kẻ Không Ma Lực | **KHÔNG MA PHÁP** — ANTI-MAGIC: DEMON-SLAYER | **DEVIL UNION** — DEVIL UNION: BLACK MAELSTROM | **ASTA TỐI THƯỢNG** — DEVIL UNION: BLACK DIVIDER |
| 66 | Yuno | gió | Kiếm Sĩ Gió | **SAO GIÓ** — WIND CREATION: SPIRAL | **SPIRIT DIVE** — SPIRIT DIVE: ZEPHYR SLASH | **SPIRIT OF ZEPHYR** — STAR MAGIC: ZEPHYR SLASH |
| 67 | Midoriya Izuku | vũ trụ | Học Sinh Anh Hùng | **ONE FOR ALL: 5%** — DELAWARE SMASH | **FULL COWL: 100%** — DETROIT SMASH: FULL COWL | **UNITED STATES OF SMASH** — ONE FOR ALL: UNITED STATES OF SMASH |
| 68 | Bakugo Katsuki | lửa | Quả Bom Nổ | **BÙNG NỔ** — HOWITZER IMPACT | **GIÁP BÙNG NỔ** — HOWITZER IMPACT: AP SHOT | **KING EXPLOSION MURDER** — HOWITZER IMPACT: CLUSTER |
| 69 | Uraraka Ochaco | vũ trụ | Bé Trọng Lực | **NHẸ NHƯ KHÔNG** — COMET HOME RUN | **GRAVITY ARMOR** — METEOR SHOWER | **TRỌNG LỰC VÔ BIÊN** — COMET HOME RUN: ZERO |
| 70 | Yor Forger | máu | Công Chúa Gai | **SÁT THỦ HOA HỒNG** — THORN: SILENT STRIKE | **THORN PRINCESS** — THORN PRINCESS: SILENT NIGHT | **NỮ HOÀNG HOÀNG HÔN** — THORN PRINCESS: TWILIGHT |
| 71 | Tatsumaki | gió | Ngự Lực Nhỏ | **TATSUMAKI** — PSYCHOKINESIS: LIFT | **ESPER HẠNG B** — TORNADO OF TERROR: CITY LIFT | **ESPER HẠNG S** — TORNADO OF TERROR: MAXIMUM |
| 72 | Denji | máu | Quỷ Cưa | **CHAINSAW MAN** — CHAINSAW SPIN | **HERO OF HELL** — HERO OF HELL | **THẦN CƯA** — CHAINSAW DEVIL: ALL-OUT |
| 73 | Reze | lửa | Cô Gái Bom | **QUỶ BOM** — BOMB: BLAST | **HOA BOM** — BOMB: FLOWER BURST | **TYPHOON OF FIRE** — TYPHOON OF FIRE |
| 74 | Yami Sukehiro | bóng tối | Đội Trưởng Kỵ Sĩ | **KIẾM SĨ ĐEN** — DARK CLOAKED BLADE | **KHÍ MA PHÁP** — DIMENSION SLASH | **VƯỢT QUA GIỚI HẠN** — DIMENSION SLASH: SURPASS YOUR LIMITS |
| 75 | Okumura Rin | lửa | Con Của Satan | **SON CỦA SATAN** — BLUE FLAMES: KURIKARA | **MA HỎA** — BLUE NIGHT | **SATAN'S FLAME** — BLUE NIGHT: SATAN'S FLAME |
| 76 | Roy Mustang | lửa | Quốc Gia Luyện Kim | **QUỐC GIA GIẢ KIM** — FLAME ALCHEMY: SNAP | **HỎA NGỤC** — FLAME ALCHEMY: INFERNO | **FULL OXYGEN** — FLAME ALCHEMY: FULL OXYGEN |
| 77 | Ishigami Senku | cơ khí | Nhà Khoa Học Đá | **KHOA HỌC THẾ GIỚI ĐÁ** — SULFURIC ACID BOMB | **NHÀ MÁY HÓA THẠCH** — RAILGUN: SENKU | **MỘT TRĂM TỶ PHẦN TRĂM** — ONE HUNDRED BILLION PERCENT: MEDUSA |
| 78 | Mei Chang | ma thuật | Công Chúa Nhỏ | **ĐẠI TIỂU THƯ XIN** — ALKAHESTRY: ARRAY | **TRIỆU THƯỜNG ĐẠI** — ALKAHESTRY: DRAGON PULSE | **RỒNG MẠCH ĐỊA** — ALKAHESTRY: DRAGON PULSE ARRAY |
| 79 | Rimuru Tempest | ma thuật | Slime Mới Sinh | **SLIME TIẾN HÓA** — WATER BLADE | **MA VƯƠNG RIMURU** — GLUTTONY: DEVOUR | **THẦN TRÍ TUỆ** — DISINTEGRATION |
| 80 | Iwatani Naofumi | ánh sáng | Khiên Anh Hùng | **KHIÊN ANH HÙNG** — AIR STRIKE SHIELD | **KHIÊN PHẪN NỘ** — SHIELD OF WRATH: BLOOD SACRIFICE | **KHIÊN ƯỚC NGUYỆN** — SHIELD OF CONNECTION: HOPE |
| 81 | Kitamura Motoyasu | ánh sáng | Thương Anh Hùng | **THƯƠNG ANH HÙNG** — BRIONAC: MOTOYASU | **THƯƠNG TỘI LỖI** — LOVE HUNTER: BRIONAC | **THƯƠNG THỨC TỈNH** — BRIONAC: REPENT |
| 82 | Rudeus Greyrat | nước | Pháp Sư Tái Sinh | **PHÁP SƯ TRÁNH KIẾP** — STONE CANNON | **VUA BĂNG** — KING-CLASS WATER MAGIC | **CUMULONIMBUS** — CUMULONIMBUS: KING-CLASS WATER MAGIC |
| 83 | Cid Kagenou | bóng tối | Ẩn Mình Trong Bóng | **KẺ XUYÊN KHÔNG** — SLIME SWORD: ECHO | **SHADOW GARDEN** — SHADOW: MAGICAL SLASH | **I AM ATOMIC** — I AM ATOMIC |
| 84 | Natsuki Subaru | thời gian | Kẻ Tái Sinh | **KẺ TRỞ VỀ** — UNSEEN HAND: SEIZE | **MA THỂ LINH HỒN** — MINERVA'S: BIG BROTHER | **RETURN BY DEATH** — RETURN BY DEATH |
| 85 | Sung Jinwoo | bóng tối | Thợ Săn Cấp E | **THỨC TỈNH: NGƯỜI CHƠI** — DAGGER RUSH: KASAKA | **SHADOW SOVEREIGN** — SHADOW EXCHANGE: IGRIS | **MONARCH OF SHADOWS** — ARISE: SHADOW ARMY |
| 86 | Igris | bóng tối | Hiệp Sĩ Máu | **HIỆP SĨ BÓNG TỐI** — KNIGHT'S ELITE SWORD | **SHADOW IGRIS** — SHADOW SOLDIER: IGRIS | **RED KNIGHT** — RED KNIGHT: IGRIS THE BLOODRED |
| 87 | Twenty-Fifth Bam | ma thuật | Kẻ Leo Tháp | **NGƯỜI THỨ HAI MƯƠI LĂM** — SHINSU: LIGHT BLUE | **SLAYER** — IRREGULAR: SHINSU CONTROL | **VUA ZAHARD** — ZAHARD'S: KING OF THE TOWER |
| 88 | Khun Aguero Agnis | băng | Kẻ Mưu Lược | **THIÊN TÀI SHINSU** — AGUERO: WINDS | **THÁP CHÍNH LƯỢC** — KHUN STRATEGY: ICE | **HOÀNG THÂN AGNIS** — KHUN STRATEGY: THUNDER BLOOM |
| 89 | Rak Wraithraiser | cỏ cây | Chiến Binh Sét | **LÍNH THƯƠNG LIZARD** — SPEAR STRIKE | **CHIẾN BINH KHỦNG LONG** — LIZARD: HEAVY SPEAR | **ĐẠI GIA ĐÌNH CHIẾN BINH** — GREAT FAMILY WARRIOR |
| 90 | Jin Mu-won | bóng tối | Kiếm Khách Tái Sinh | **BẮC KIẾM** — NORTHERN BLADE: BLACK WIND | **LONG HÀN** — NORTHERN BLADE: ICE DRAGON | **BẮC HẢI THIÊN** — NORTHERN HEAVENLY SECT: BLACK WIND |
| 91 | Chung Myung | cỏ cây | Kiếm Thánh Hoa Sơn | **MAI HOA KIẾM** — PLUM BLOSSOM SWORD | **MAI HOA NỞ RỘ** — PLUM BLOSSOM SWORD: FULL BLOOM | **THIÊN HOA THẦN KIẾM** — PLUM BLOSSOM: HEAVENLY STORM |
| 92 | Cheon Yeo-woon | cơ khí | Ma Giáo Công Tử | **NANO MA GIÁO** — NANO: SWORD AURA | **THIÊN MA KHỞI THỨC** — NANO: OVERLOAD | **HEAVENLY DEMON** — HEAVENLY DEMON: NANO OVERDRIVE |
| 93 | Kenshiro | vũ trụ | Quyền Vương Hoang Dã | **BẮC ĐẨU THẦN QUYỀN** — HOKUTO HYAKURETSU KEN | **BẢY VẾT SẸO** — HOKUTO: SHIN-HAGAN | **UJO HAGAN KEN** — HOKUTO UJO HAGAN KEN |
| 94 | Kim Dokja | vũ trụ | Độc Giả Duy Nhất | **ĐỘC GIẢ** — DEMON KING: SALVATION | **KẺ GIẾT TRUYỆN** — CONSTELLATION: INVOCATION | **VUA CỦA SỰ CỨU RỖI** — DEMON KING OF SALVATION |
| 95 | Han Sooyoung | vũ trụ | Tác Giả Hạng Sao | **TÁC GIẢ** — SCENARIO: INK | **SAO ĐEN** — CONSTELLATION: BLACK FLAME | **SCENARIO: THE END** — SCENARIO: THE END |
| 96 | Desir Arman | ma thuật | Pháp Sư Hồi Quy | **NGƯỜI TRỞ LẠI** — THIRD CIRCLE: FIREBALL | **VÒNG THỨ TƯ** — FOURTH CIRCLE: MAGIC DANCE | **VÒNG THỨ NĂM** — FIFTH CIRCLE: REVERSAL |
| 97 | Bulma | cơ khí | Thiên Tài Capsule | **THIÊN TÀI CÔNG NGHỆ** — CAPSULE CORP: DRONE | **MÁY BAY PHẢN LỰC** — CAPSULE CORP: JETPACK | **MÁY THỜI GIAN** — CAPSULE CORP: TIME MACHINE |
| 98 | Cadis Etrama Di Raizel | máu | Quý Tộc Ngủ Say | **QUÝ TỘC** — BLOOD FIELD: SPEAR | **NOBLESSE** — SOUL WEAPON: NOBLESSE | **CHÚA TỂ NHÂN** — BLOOD FIELD: NOBLESSE |
| 99 | John Doe | vũ trụ | Học Sinh Bình Thường | **HOC SINH BÌNH THƯỜNG** — ACE: WHISPER | **KHỐI ĐẠI CHẤN** — ACE: SHATTERING FIST | **TÂM ĐIỂM TẤT CẢ** — THE ACE: ALL ABILITIES |
| 100 | Gon Freecss | vũ trụ | Thợ Săn Trẻ | **GON TRẺ CON** — JAJANKEN: ROCK | **NEN TỔNG LỰC** — JAJANKEN: PAPER | **GON TRƯỞNG THÀNH** — ADULT GON: JAJANKEN ROCK |

## Giới hạn
- Sprite combat ~40px trên canvas 64×48: chi tiết nhỏ chỉ thấy qua màu và viền.
- Hiệu ứng đòn trong sprite là một khung tĩnh theo hệ; hiệu ứng kỹ năng động trong lúc đánh vẫn do engine FX của game.
- `NEXT_PUBLIC_CHIBI_SHEETS=false` trả combat về sprite cũ.