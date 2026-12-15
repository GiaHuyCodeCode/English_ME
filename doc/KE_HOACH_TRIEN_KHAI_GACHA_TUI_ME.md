# Gacha "Túi Mê": Kế hoạch triển khai

> **Dành cho người thực thi (agent hoặc lập trình viên):** dùng `superpowers:subagent-driven-development` hoặc `superpowers:executing-plans` để làm từng task theo thứ tự. Các bước dùng checkbox `- [ ]`.

**Mục tiêu:** dựng vòng lặp học → coin → mở túi → rương hero → trận đấu bằng hero sở hữu → lên sao bằng Mastery, kèm cảnh mở túi cinematic.

**Kiến trúc:** backend Spring Boot là nguồn sự thật (coin, mở túi, pity, sao, MP, giới hạn ngày). Frontend Next.js chỉ hiển thị và điều khiển trận. Danh mục hero xuất từ code TypeScript thành JSON cho backend. Cảnh mở túi là một timeline thuần (test được) cộng một lớp vẽ riêng dùng `pixelfx`.

**Công nghệ:** Next.js + TypeScript (test bằng `node --test`), Java 21, Spring Boot 3, JPA, PostgreSQL, Flyway, JUnit 5 + Mockito.

**Thiết kế gốc:** [`THIET_KE_GACHA_TUI_ME.md`](./THIET_KE_GACHA_TUI_ME.md). Người thực thi đọc cả hai file.

## Ràng buộc chung (áp dụng cho mọi task)

- **Hạn chế Việt hóa.** Tên hero, tên anime/manhwa, tên chiêu và tên Ulti là tên riêng: **giữ nguyên, không bao giờ dịch** ở bất kỳ màn nào. Rương và Sưu tập hiển thị tên và chiêu bằng **tiếng Anh**. Trong cảnh mở túi (Gacha) chỉ phần **mô tả và fact** (nhãn, trường phái, vũ khí, từ gợi ý) mới song ngữ để học viên dễ đoán, theo công tắc của giáo viên. Không hiển thị `title` tiếng Việt cũ của hero ở khu vực gacha, rương và Sưu tập.
- Hero không vũ khí hiển thị **Nhu thuật** (bản chỉ tiếng Anh: **Martial Arts**).
- Giá túi theo kích cỡ nhóm:

| Nhóm có | Thường | Khám phá | Nâng sao |
|---|---|---|---|
| ≥5 hero | 400 | 560 | 440 |
| 3 đến 4 hero | 440 | 620 | 480 |
| 1 đến 2 hero | 500 | 700 | 550 |

- Trường phái của tuần giảm giá: `floor(giá × 0,9 / 10) × 10` (400→360, 440→390, 500→450, 560→500, 620→550, 700→630, 480→430, 550→490).
- **Pity 5** túi thường liên tiếp cùng phạm vi; **tối đa 5 túi mỗi ngày** (không tính 4 túi khởi đầu); bỏ Combo 10.
- Coin nhiệm vụ: `20 + round(1,5 × số câu đúng) + thưởng streak`, thưởng streak cộng dồn: ≥5 +5, ≥10 +10, ≥15 +15, ≥20 +25. Luyện tập: hệ số ×0,4 / ×0,25 / ×0,1 cho lần 1 / 2 / 3 trong ngày của cùng một bài, lần 4 trở đi bằng 0; làm tròn nửa lên.
- MP: +1 cho mỗi từ đúng (mỗi từ một lần mỗi ngày cho mỗi hero), +60 cho mỗi thẻ trùng. Sao theo MP tích lũy: <100 → ★1, 100 → ★2, 400 → ★3, 1.000 → ★4.
- Trong trận: streak 5/10/15 mỗi mốc +1★ (tối đa ★4), streak 20 = Awakened; sai thì mất Awakened trước, sau đó hạ 1★, không thấp hơn sao vĩnh viễn.
- Ngày reset lúc 0h giờ Việt Nam (UTC+7), tính theo đồng hồ server tại lúc phiên hoàn thành.
- Backend: Flyway migration tiếp theo là `V13__gacha.sql`; `studentId` kiểu `UUID`.
- Lệnh test: frontend `cd ENGLISHTRACKER_NEXTJS && node --loader ./src/tests/ts-loader.mjs --test src/tests/<tên>.test.mjs`; backend `cd ENGLISHTRACKER_BACKEND && mvn -q -Dtest=<Lớp> test`.
- Mỗi task kết thúc bằng một commit trên nhánh `claude/trusting-ride-w83twu`. Thông điệp commit kết thúc bằng hai dòng ghi công (Co-Authored-By, Claude-Session) theo cấu hình môi trường.

## Những điểm dễ sai (Review Focus)

1. **Bấm mở túi hai lần hoặc mạng chậm gửi lặp:** chỉ trừ coin và ra hero đúng một lần (khóa `idempotencyKey`). Test ở Task 8.
2. **Phiên hoàn thành sát 0h giờ Việt Nam:** lượt luyện tập, giới hạn túi và mục tiêu ngày tính theo ngày lúc server nhận hoàn thành. Test ở Task 5 và 8.
3. **Phạm vi không hợp lệ:** Túi Khám phá khi đã đủ bộ, Túi Nâng sao khi chưa có hero nào, túi Anime đang tắt, thiếu coin: báo lỗi rõ, không trừ coin. Test ở Task 8.
4. **Thoát giữa cảnh mở túi:** hero đã được lưu trước khi chiếu, lần vào sau cảnh được chiếu lại cho tới khi báo đã xem. Test ở Task 8 và 22.
5. **Client khai gian:** streak lớn hơn số câu đúng, hero không sở hữu trong danh sách từ đúng, hoặc gửi lại cùng phiên hai lần. Server cắt hoặc từ chối. Test ở Task 5 và 6.

---

## Bản đồ file

**Backend** (`ENGLISHTRACKER_BACKEND/src/main/java/com/englishtracker/`)
- `entity/`: `HeroCardEntity`, `CoinLedgerEntity`, `GachaStateEntity`, `GachaOpeningEntity`, `PracticeAttemptEntity`, `MasteryWordEntity`, `GachaConfigEntity`
- `service/gacha/`: `GachaEconomy` (hàm thuần), `GachaCatalog`, `CoinService`, `RewardService`, `MasteryService`, `GachaService`, `DailyGoalService`, `GiftService`, `GachaConfigService`
- `controller/GachaController.java`; migration `src/main/resources/db/migration/V13__gacha.sql`; danh mục `src/main/resources/gacha/hero-catalog.json`

**Frontend** (`ENGLISHTRACKER_NEXTJS/src/`)
- `lib/gacha/`: `catalog.ts`, `teasers.ts`, `facts.ts`, `api.ts`, `store.ts`, `play-style.ts`, `chest-lineup.ts`; `lib/hero-progress.ts`
- `components/gacha/`: `BagShop`, `HeroChest`, `HeroCard`, `FormLadder`, `CollectionGrid`, `BattleSetupSheet`, `PlayStyleToggle`, `opening/` (timeline, stage, audio)
- `components/teacher/GachaSettingsCard.tsx`
- Sửa: `combat-engine.ts`, `DictationBlock.tsx`, `VocabularyScene.tsx`, `lib/warrior-deck.ts`, `lib/local-store.ts`, `components/map/QuestLobby.tsx`, `app/teacher/settings/page.tsx`

---

## Giai đoạn A: Dữ liệu và danh mục hero

### Task 1: Danh mục hero và kiểm tra dữ liệu

**Files:** Create `lib/gacha/catalog.ts`, `lib/gacha/teasers.ts`, `scripts/export-hero-catalog.mjs`, `src/tests/gacha-catalog.test.mjs`; output `ENGLISHTRACKER_BACKEND/src/main/resources/gacha/hero-catalog.json`.

**Interfaces — Produces:**
- `interface HeroCatalogEntry { id: WarriorArchetypeId; name: string; school: SchoolId; work: string; character: string; legendary: boolean; unarmed: boolean; ultiName: string; firstTechnique: string; teaser: string }`
- `HERO_CATALOG: readonly HeroCatalogEntry[]`, `heroesBySchool(s: SchoolId): HeroCatalogEntry[]`, `heroesByWork(w: string): HeroCatalogEntry[]`, `poolPriceTier(size: number): 1 | 2 | 3` (≥5 → 1, 3 đến 4 → 2, ≤2 → 3).

- [ ] **Test** `gacha-catalog.test.mjs`: số hero bằng độ dài `WARRIOR_ROSTER`; đúng 10 hero `legendary`; mọi hero có `school`, `work`, `character`, `ultiName`, `firstTechnique`; `name`, `ultiName`, `firstTechnique` không chứa ký tự có dấu tiếng Việt; mỗi từ trong `teasers.ts` được **đúng 1 lần gán cho mỗi hero** và dùng cho **ít nhất 5 hero**; `poolPriceTier(5)===1`, `(4)===2`, `(2)===3`.
- [ ] **Cài đặt** `catalog.ts` bằng cách ghép `WARRIOR_ROSTER`, `HERO_IDENTITY` và `HERO_WEAPON_FORGE`/`warrior-weapons`. `unarmed` là `true` khi loại vũ khí thuộc tập quyền/găng/cước (`fist`, `glove`, `starfist`, `flame_kick_gear` và các loại tương đương; bước này liệt kê toàn bộ `WeaponKind` và archetype trong `weapon-forge.ts` rồi chốt tập, ghi vào comment). `teasers.ts` là bảng tay: 8 đến 10 tính từ tiếng Anh ("Fierce", "Swift"...), mỗi hero đúng một từ.
- [ ] **Xuất JSON:** `scripts/export-hero-catalog.mjs` ghi `hero-catalog.json` với các trường `id, school, work, legendary`. Thêm test so khớp: chạy script, đọc lại file và so với `HERO_CATALOG`.
- [ ] **Kiểm chứng:** chạy test, kỳ vọng PASS. In ra bảng số hero mỗi trường phái và mỗi anime vào `doc/` dưới dạng phụ lục ngắn trong commit message.
- [ ] **Commit.**

### Task 2: Fact song ngữ và gợi ý hero chưa mở

**Files:** Create `lib/gacha/facts.ts`, `src/tests/gacha-facts.test.mjs`.

**Interfaces — Consumes:** `HeroCatalogEntry` (Task 1). **Produces:**
- `type FactMode = 'EN' | 'BI'`
- `interface Fact { kind: 'work' | 'school' | 'weapon' | 'ulti'; label: { en: string; vi?: string }; value: { en: string; vi?: string } }` (`label` là nhãn như Origin/Xuất xứ; `value` là nội dung; với tên riêng như anime, hero, Ulti thì `value.vi` luôn vắng)
- `buildBeats(hero: HeroCatalogEntry, mode: FactMode): Fact[]` (đúng 4 phần tử theo thứ tự work, school, weapon, ulti; mode `'EN'` thì không có `vi`)
- `collectionTeaser(hero: HeroCatalogEntry, mode: FactMode): { work: string; fact: Fact }` (chỉ chứa tên tác phẩm và từ gợi ý)

- [ ] **Test:** hero `unarmed` có `weapon.value.vi === 'Nhu thuật'` và `value.en === 'Martial Arts'`; mode `'EN'` không có `vi` ở bất kỳ trường nào; `work.value.vi` và `ulti.value.vi` luôn vắng kể cả mode `'BI'` (tên riêng không dịch); `school`, `weapon` và nhãn có `vi` ở mode `'BI'`; mọi `value.en` có tối đa 8 từ; tên Ulti và tên chiêu trong `buildBeats` giống hệt `hero-identity`; `JSON.stringify(collectionTeaser(h,'BI'))` không chứa `h.character` hay `h.name` cho mọi hero; có bảng nhãn trường phái 24 mục EN/VI.
- [ ] **Cài đặt** hai hàm và các bảng nhãn trường phái và vũ khí EN/VI trong `facts.ts`.
- [ ] **Chạy test** `gacha-facts.test.mjs`, kỳ vọng PASS. **Commit.**

---

## Giai đoạn B: Backend

### Task 3: Migration và entity

**Files:** Create `V13__gacha.sql`, 7 entity và repository tương ứng.

**Interfaces — Produces:** bảng và khóa chính:
- `hero_card(student_id, hero_id, star, mp, acquired_at)` PK `(student_id, hero_id)`
- `coin_ledger(id, student_id, delta, reason, ref_key, created_at)` UNIQUE `(student_id, ref_key)`
- `gacha_state(student_id PK, pity int, bags_day date, bags_today int, starter_left int, goal_day date, goal_words int, goal_claimed bool, goal_streak int, play_style jsonb)`
- `gacha_opening(id, student_id, bag_kind, scope_type, scope_id, hero_id, is_new, mp_gained, star_before, star_after, pity_before, pity_after, idempotency_key, acked bool, created_at)` UNIQUE `(student_id, idempotency_key)`
- `practice_attempt(student_id, lesson_id, day, attempts)` PK 3 cột; `mastery_word(student_id, hero_id, word_id, day)` PK 4 cột
- `gacha_config(id=1, anime_enabled jsonb, fact_mode varchar, weekly_school varchar null)`

- [ ] **Viết** migration và entity theo pattern các entity hiện có (`GhostPaceConfigEntity`).
- [ ] **Kiểm chứng:** `mvn -q -DskipTests package` thành công; khởi động ứng dụng với PostgreSQL từ `docker-compose.yml` ở thư mục gốc và xác nhận migration áp dụng bằng `scripts/verify-migrations.sh`.
- [ ] **Commit.**

### Task 4: `GachaEconomy` (hàm thuần)

**Files:** Create `service/gacha/GachaEconomy.java`, test `GachaEconomyTest.java`.

**Interfaces — Produces** (tất cả `static`):
- `enum BagKind { THUONG, KHAM_PHA, NANG_SAO }`
- `int bagPrice(BagKind kind, int poolSize, boolean weeklyDiscount)`
- `int questCoins(int correct, int streakMax)`
- `int practiceCoins(int questEquivalentCoins, int attemptNo)`
- `int starForMp(int mp)`; `int mpForNextStar(int star)` (100, 400, 1000, rồi 0 ở ★4)

- [ ] **Test:** `bagPrice(THUONG,5,false)==400`, `(THUONG,4,false)==440`, `(KHAM_PHA,2,false)==700`, `(NANG_SAO,3,false)==480`, `(THUONG,5,true)==360`, `(KHAM_PHA,3,true)==550`; `questCoins(24,20)==111`, `questCoins(0,0)==20`; `practiceCoins(111,1)==44`, `(111,2)==28`, `(111,3)==11`, `(111,4)==0`; `starForMp(99)==1`, `(100)==2`, `(399)==2`, `(400)==3`, `(999)==3`, `(1000)==4`.
- [ ] **Cài đặt** đúng theo ràng buộc chung. **Chạy:** `mvn -q -Dtest=GachaEconomyTest test`, kỳ vọng PASS. **Commit.**

### Task 5: Sổ coin và thưởng sau mỗi trận

**Files:** Create `CoinService`, `RewardService`, tests `CoinServiceTest`, `RewardServiceTest`; Modify `VocabularySessionService` (nơi phiên được chấm và hoàn thành).

**Interfaces — Consumes:** `GachaEconomy`. **Produces:**
- `CoinService`: `int balance(UUID student)`; `boolean credit(UUID, int amount, String reason, String refKey)` (trả `false` nếu `refKey` đã tồn tại); `void debit(UUID, int amount, String reason, String refKey)` ném `ApiException("INSUFFICIENT_COINS")`
- `record RewardResult(int coins, int attemptNo, boolean capped)`
- `RewardService.awardSession(UUID student, SessionKind kind, String lessonId, int correct, int streakMax, Instant at)`; `enum SessionKind { QUEST, PRACTICE }`

- [ ] **Khảo sát (ghi kết quả vào mô tả commit):** xác định trong `VocabularyReviewSession` / `VocabularySessionService` cách phân biệt nhiệm vụ (`assignmentId`) và luyện tập, và điểm phiên hoàn thành được chấm.
- [ ] **Test** `RewardServiceTest`: nhiệm vụ 24 đúng, streak 20 → 111 coin; luyện tập cùng bài lần 1/2/3/4 → 44/28/11/0; hoàn thành lại cùng `sessionId` không cộng lần hai; `streakMax` lớn hơn `correct` bị cắt bằng `correct`; phiên lúc 23:59:59 và 00:00:01 giờ Việt Nam rơi vào hai ngày khác nhau (lượt luyện tập đếm lại từ 1).
- [ ] **Cài đặt** `RewardService` dùng `practice_attempt`; `refKey = "session:" + sessionId`. Gọi `awardSession` từ chỗ hoàn thành phiên và trả `RewardResult` trong phản hồi.
- [ ] **Chạy** `mvn -q -Dtest='CoinServiceTest,RewardServiceTest' test`, kỳ vọng PASS. **Commit.**

### Task 6: Mastery và sao

**Files:** Create `MasteryService`, `MasteryServiceTest`; Modify DTO phản hồi hoàn thành phiên.

**Interfaces — Produces:** `record StarChange(String heroId, int starBefore, int starAfter, int mpAfter)`; `List<StarChange> recordWords(UUID student, Map<String, List<String>> wordIdsByHero, LocalDate day)`; `HeroCardEntity addMp(UUID student, String heroId, int mp)` (dùng chung cho thẻ trùng).

- [ ] **Test:** 150 từ đúng khác nhau với hero ★1 → MP 150, ★2; cùng một từ gửi hai lần trong ngày chỉ +1; sang ngày khác được +1 lần nữa; hero không sở hữu bị bỏ qua và không tạo thẻ; vượt 1.000 MP thì ★4 và MP không tăng thêm sao.
- [ ] **Cài đặt** dùng `mastery_word` và `GachaEconomy.starForMp`. Mở rộng body hoàn thành phiên nhận `wordIdsByHero`. **Chạy** `mvn -q -Dtest=MasteryServiceTest test`, kỳ vọng PASS. **Commit.**

### Task 7: Danh mục phía server và cấu hình giáo viên

**Files:** Create `GachaCatalog`, `GachaConfigService`, tests `GachaCatalogTest`, `GachaConfigServiceTest`; Modify `GamificationController`/`BootstrapController` để trả cấu hình.

**Interfaces — Produces:**
- `record CatalogHero(String id, String school, String work, boolean legendary)`; `GachaCatalog.pool(ScopeType type, String scopeId): List<CatalogHero>`; `enum ScopeType { SCHOOL, ANIME }`
- `record GachaConfig(Set<String> animeEnabled, String factMode, String weeklySchool)`; `GachaConfigService.get()`, `update(GachaConfig)` (chỉ giáo viên); `currentWeeklySchool(LocalDate day): String` (ghim nếu có, nếu không xoay vòng theo số tuần trong 24 trường phái)

- [ ] **Test:** tổng số hero trong catalog bằng số bản ghi của `hero-catalog.json`; `pool(SCHOOL,"breathing")` có đúng kích cỡ ghi trong JSON; xoay vòng tuần cho cùng kết quả suốt một tuần và đổi sang tuần sau; `factMode` chỉ nhận `EN` hoặc `BI`.
- [ ] **Cài đặt** đọc JSON một lần khi khởi động; `update` ghi vào `gacha_config`. Thêm `res.put("gacha", config)` vào bootstrap theo mẫu `ghostPace`.
- [ ] **Chạy** `mvn -q -Dtest='GachaCatalogTest,GachaConfigServiceTest' test`, kỳ vọng PASS. **Commit.**

### Task 8: Mở túi

**Files:** Create `GachaService`, `GachaServiceTest`.

**Interfaces — Consumes:** Task 3 đến 7. **Produces:**
- `record OpenRequest(BagKind kind, ScopeType scopeType, String scopeId, String idempotencyKey)`
- `record OpenResult(long openingId, String heroId, boolean isNew, int mpGained, int starBefore, int starAfter, int pityAfter, int coinsAfter, boolean legendary)`
- `OpenResult open(UUID student, OpenRequest req, Instant at, RandomGenerator rng)`; `void ack(UUID student, long openingId)`; `List<OpenResult> pending(UUID student)`; `OpenResult openStarter(UUID student, ScopeType t, String scopeId, String key)`

- [ ] **Test** (RNG có hạt giống cố định, in-memory mocks):
  - túi thường đủ coin: trừ đúng giá, tạo thẻ ★1 nếu mới, `isNew=true`;
  - hero trùng: không tạo thẻ mới, `mpGained==60`, MP và sao cập nhật;
  - **pity:** 4 túi trùng liên tiếp, túi thứ 5 chắc chắn ra hero chưa có khi còn hero chưa có; hết hero chưa có thì không áp pity; pity về 0 sau khi ra hero mới;
  - **giới hạn:** túi thứ 6 trong ngày ném `DAILY_LIMIT`; túi khởi đầu không tính; qua 0h giờ Việt Nam thì được mở lại;
  - **phạm vi:** Khám phá khi đã đủ bộ ném `NO_NEW_HERO`; Nâng sao khi chưa có hero nào ném `NO_OWNED_HERO`; Anime bị tắt ném `SCOPE_DISABLED`; thiếu coin ném `INSUFFICIENT_COINS`; các lỗi này không đổi số dư;
  - **idempotency:** gọi hai lần cùng `idempotencyKey` chỉ trừ một lần và trả cùng kết quả;
  - kết quả được lưu với `acked=false`; `pending` trả về cho tới khi `ack`;
  - trường phái của tuần dùng giá giảm 10%.
- [ ] **Cài đặt** trong một transaction: kiểm tra, trừ coin, chọn hero (đều trong pool), ghi `gacha_opening`, cập nhật thẻ và pity.
- [ ] **Chạy** `mvn -q -Dtest=GachaServiceTest test`, kỳ vọng PASS. **Commit.**

### Task 9: Mục tiêu ngày, chuỗi 7 ngày, Thẻ quà

**Files:** Create `DailyGoalService`, `GiftService`, `GiftServiceTest`, `DailyGoalServiceTest`.

**Interfaces — Produces:** `DailyGoalResult addCorrectWords(UUID, int words, LocalDate day)` trả `{ goalReached, coinsGranted, streakDays, freeKhamPhaGranted }`; `GiftResult gift(UUID from, UUID to, String heroId, LocalDate day)`.

- [ ] **Test:** đạt 50 từ đúng trong ngày được +100 coin đúng một lần mỗi ngày; 7 ngày liên tiếp đạt mục tiêu được 1 túi Khám phá miễn phí (tính vào giới hạn ngày) và chuỗi về 0; bỏ một ngày thì chuỗi về 0; gửi quà chỉ cho hero đã ★4 của người gửi; người nhận chưa có thì nhận ★1, đã có thì +60 MP; quá 3 lần gửi mỗi ngày ném `GIFT_LIMIT`; không gửi cho chính mình.
- [ ] **Cài đặt** và gắn `addCorrectWords` vào bước hoàn thành phiên (Task 5). **Chạy** hai lớp test, kỳ vọng PASS. **Commit.**

### Task 10: API gacha

**Files:** Create `controller/GachaController.java`, DTO, `GachaControllerTest.java` (MockMvc, security test).

**Interfaces — Produces** (tiền tố `/api/v1`):
- `GET /gacha/state` → ví, rương, pity, số túi hôm nay, bảng giá từng phạm vi, cấu hình hiện hành
- `POST /gacha/starter` body `{ schools: [4 mục] }`
- `POST /gacha/open` body `OpenRequest`; `GET /gacha/openings/pending`; `POST /gacha/openings/{id}/ack`
- `POST /gacha/gift`; `PUT /gacha/prefs` (play style)
- `GET/PUT /gamification/gacha-config` (PUT chỉ giáo viên)

- [ ] **Test:** học viên gọi `PUT gacha-config` bị 403; hai học viên không thấy rương của nhau; túi Anime đang tắt không xuất hiện trong `state.shop`; gửi sai `idempotencyKey` rỗng bị 400.
- [ ] **Cài đặt** theo mẫu `VocabularyController`. **Chạy** `mvn -q -Dtest=GachaControllerTest test`, kỳ vọng PASS. **Commit.**

---

## Giai đoạn C: Trận đấu

### Task 11: Logic sao trong trận (hàm thuần)

**Files:** Create `lib/hero-progress.ts`, test `src/tests/hero-progress.test.mjs`.

**Interfaces — Produces:**
- `interface StarState { star: 1|2|3|4; streak: number; awakened: boolean }`
- `initialStarState(permanentStar: 1|2|3|4): StarState`
- `advanceStar(state: StarState, correct: boolean, permanentStar: 1|2|3|4): StarState`

- [ ] **Test:** hero ★1 streak 5/10/15 → ★2/3/4; hero ★2 streak 5/10 → ★3/4; hero ★3 streak 5 → ★4; hero ★4 bắt đầu ở ★4; streak 20 → `awakened`; sai khi `awakened` → `awakened=false` và `star` giữ nguyên; sai khi không awakened → hạ 1★ nhưng không dưới `permanentStar` (hero ★2 từ ★4 sai hai lần về ★3 rồi ★2 và dừng); streak về 0 khi sai.
- [ ] **Cài đặt**, **chạy** test kỳ vọng PASS, **commit.**

### Task 12: Danh sách hero cho chế độ Random

**Files:** Create `lib/gacha/chest-lineup.ts`, test `src/tests/chest-lineup.test.mjs`.

**Interfaces — Produces:** `chestLineup(owned: readonly { id: WarriorArchetypeId; star: number }[], rng?: () => number): MatchWarriors` (5 phần tử, chỉ từ `owned`, cho phép lặp khi ít hơn 5, hero legendary ưu tiên ở vị trí cuối nếu có).

- [ ] **Test:** rương 4 hero → trả đúng 5 id đều thuộc rương; rương 1 hero → cả 5 là hero đó; rương có legendary → vị trí cuối là legendary; không bao giờ trả id ngoài rương.
- [ ] **Cài đặt**, **chạy**, **commit.**

### Task 13: Client gacha, store và tùy chọn chơi

**Files:** Create `lib/gacha/api.ts`, `lib/gacha/store.ts`, `lib/gacha/play-style.ts`, test `src/tests/gacha-store.test.mjs`; Modify `lib/local-store.ts` (nhận `gacha` từ bootstrap).

**Interfaces — Produces:** `getGachaState(): GachaState`, `refreshGachaState(): Promise<GachaState>`, `openBag(req): Promise<OpenResult>`, `ackOpening(id)`, `savePlayStyle(style)`, `getPlayStyle(): PlayStyle`, `giftCard(toStudentId, heroId)`.

- [ ] **Test:** `getPlayStyle` mặc định `{mode:'NORMAL', hero:'RANDOM'}`; sau `savePlayStyle` thì giá trị giữ nguyên qua `refreshGachaState`; `openBag` luôn gửi `idempotencyKey` khác nhau cho hai lượt mở và dùng lại khóa cho lần thử lại cùng lượt.
- [ ] **Cài đặt** theo mẫu `bffFetch` và `memStore`. **Chạy**, kỳ vọng PASS. **Commit.**

### Task 14: Kết nối trận đấu với rương, hai chế độ, Awakened

**Files:** Modify `combat-engine.ts`, `DictationBlock.tsx`, `VocabularyScene.tsx`, `lib/warrior-deck.ts`; Test `src/tests/battle-chest-mode.test.mjs`.

**Interfaces — Consumes:** Task 11, 12, 13. **Produces:** `type PlayStyle = { mode: 'NORMAL' | 'CINEMATIC'; hero: 'RANDOM' | 'FIXED'; fixedHeroId?: string }`.

- [ ] **Test:** ở `FIXED`, nhiều lần `advanceStar` cho ra đúng chuỗi form theo Task 11 và `form` truyền vào `drawHeroCombatSprite` bằng `star` (★n ứng với Form n); ở `RANDOM`, `matchWarriors` luôn lấy từ `chestLineup`; không còn lời gọi `drawMatchWarriors` bốc ngoài rương.
- [ ] **Cài đặt:** thay `drawMatchWarriors` và `rerollFreshWarrior` bằng nguồn từ rương; thêm Awakened ở streak 20 chiếu Ulti đầy đủ; gom từ đúng theo hero (`wordIdsByHero`) và gửi cùng kết quả phiên; màn kết thúc hiện coin nhận được (số lượng trả về từ Task 5).
- [ ] **Chạy** `npm test` toàn bộ để chắc không làm hỏng test trận cũ, kỳ vọng PASS. **Commit.**

### Task 15: Màn setup trước trận và nút ở Lobby

**Files:** Create `components/gacha/BattleSetupSheet.tsx`, `PlayStyleToggle.tsx`; Modify `components/map/QuestLobby.tsx`.

- [ ] **Cài đặt:** khi bấm bắt đầu nhiệm vụ, hiện sheet Normal/Cinematic và Random/Hero chỉ định (kèm danh sách thẻ trong rương để chọn). Lobby có nút đổi phong cách chơi, lựa chọn lưu qua `savePlayStyle` và không hỏi lại ở các bài sau.
- [ ] **Kiểm chứng bằng trình duyệt Playwright có sẵn:** mở Lobby, đổi phong cách, tải lại trang và xác nhận lựa chọn còn giữ; chụp màn hình.
- [ ] **Commit.**

---

## Giai đoạn D: Giao diện gacha

### Task 16: Shop túi

**Files:** Create `components/gacha/BagShop.tsx`; Modify nơi đặt shop trong Lobby.

- [ ] **Cài đặt:** tab Trường phái luôn có; tab Anime chỉ hiện khi `state.config.animeEnabled` không rỗng và chỉ liệt kê bộ đang bật; mỗi phạm vi có 3 loại túi và giá đúng bảng ràng buộc (giá giảm hiển thị cho trường phái của tuần); 5 chấm pity; bộ đếm "đã mở n/5 hôm nay"; túi Khám phá mờ với nhãn "Đã đủ bộ"; tỉ lệ rơi hiển thị công khai.
- [ ] **Kiểm chứng bằng trình duyệt:** với cấu hình Anime tắt, không thấy tab Anime; bật bộ "Naruto" thì chỉ thấy bộ đó; chụp màn hình. **Commit.**

### Task 17: Rương, thẻ hero, dải 4 Form, gửi Thẻ quà

**Files:** Create `HeroChest.tsx`, `HeroCard.tsx`, `FormLadder.tsx`.

- [ ] **Cài đặt:** thẻ có chibi, tên EN, tác phẩm, 4 chấm ★, thanh MP tới mốc kế, thống kê hero, fact theo `factMode`; `FormLadder` hiện 4 ô, ô chưa mở là "?" và chạm để xem trước hình thái 2 giây bằng renderer có sẵn (`form` = bậc ô); Thẻ quà có nút Gửi chọn bạn cùng lớp.
- [ ] **Kiểm chứng bằng trình duyệt**, chụp màn hình thẻ ★1 và ★4. **Commit.**

### Task 18: Sưu tập 100 ô ở Lobby

**Files:** Create `CollectionGrid.tsx`.

- [ ] **Cài đặt:** lưới nhóm theo 24 trường phái, tiến độ "x/n". Ô chưa có là ô "?" giống hệt nhau kèm tên anime; chạm xem `collectionTeaser`; ô đã có đủ màu kèm ★. Chỉ vẽ sprite của ô đang trong màn hình, cache sprite sau lần vẽ đầu. Gom đủ nhóm hiện khung avatar của nhóm.
- [ ] **Kiểm chứng bằng trình duyệt:** cuộn lưới, đo khung hình không tụt bằng `PerfProbe` có sẵn, không có gói dữ liệu hero chưa sở hữu trong phản hồi mạng. **Commit.**

### Task 19: Cài đặt giáo viên

**Files:** Create `components/teacher/GachaSettingsCard.tsx`; Modify `app/teacher/settings/page.tsx`.

- [ ] **Cài đặt:** thẻ "Gacha" gồm công tắc chung "Túi Anime" và danh sách bật từng bộ (mặc định tắt); chọn fact "Chỉ tiếng Anh" hoặc "Song ngữ"; ghim hoặc tự xoay "Trường phái của tuần". Lưu qua `PUT /gamification/gacha-config` theo mẫu `saveAutoSrSetting`.
- [ ] **Kiểm chứng bằng trình duyệt:** bật "Naruto" rồi đăng nhập học viên thấy túi; tắt thì biến mất. **Commit.**

---

## Giai đoạn E: Cảnh mở túi

### Task 20: Timeline cảnh mở túi (hàm thuần)

**Files:** Create `components/gacha/opening/timeline.ts`, test `src/tests/opening-timeline.test.mjs`.

**Interfaces — Produces:**
- `type BeatKind = 'tear' | 'leak' | 'fact' | 'flip' | 'perform' | 'banner' | 'mpSurge' | 'starUp' | 'legendaryExtra' | 'toChest'`
- `interface TimelineStep { kind: BeatKind; at: number; dur: number; factIndex?: number }` (đơn vị giây)
- `buildTimeline(r: { legendary: boolean; isNew: boolean; starBefore: number; starAfter: number; pityHit: boolean }): TimelineStep[]`

- [ ] **Test:** hero thường mới → có đúng 4 bước `fact`, không có `mpSurge`, tổng thời lượng trong 12 đến 14 giây; hero legendary → thêm 2 bước `legendaryExtra`, tổng 18 đến 22 giây; hero trùng → có `mpSurge` sau `banner`; hero trùng vượt mốc sao (`starAfter > starBefore`) → có `starUp` ngay sau `mpSurge`; các bước không chồng lấn quá mức và `at` tăng dần; **không có bước nào cho phép bỏ qua**.
- [ ] **Cài đặt**, **chạy**, **commit.**

### Task 21: Sân khấu cảnh mở túi

**Files:** Create `components/gacha/opening/OpeningStage.tsx` và các lớp vẽ con; dùng `pixel-fx-client`, `cinematic-director`.

- [ ] **Cài đặt:** xé túi bằng vuốt hoặc chạm giữ (tự xé sau 3 giây nếu không chạm), ánh sáng rò, bốn thẻ fact kèm khựng hình 60ms và tia lửa, chớp trắng, sóng xung kích, thẻ lật, hero biểu diễn `firstTechnique` với bảng màu hero, banner tên và ★. Màu nền và hiệu ứng theo trường phái.
- [ ] **Kiểm chứng bằng trình duyệt Playwright:** chạy một lượt mở hero thường và chụp 5 khung theo `buildTimeline`; kiểm tra console không có lỗi. **Commit.**

### Task 22: Thẻ trùng, nghi thức lên sao, Legendary, pity, phát lại

**Files:** Modify `OpeningStage.tsx`; Create `opening/MpSurge.tsx`, `opening/StarUpCeremony.tsx`.

- [ ] **Cài đặt:** thanh MP đầy +60 kèm tia sáng; khi vượt mốc sao thì vũ khí biến sang Form kế tiếp (dùng renderer với `form` mới); Legendary có hai nhịp thêm, màn hình tối, hào quang, linh thú `form4Companion` bay ngang; túi phát sáng vàng từ túi thứ 4 và cảnh pity riêng ở túi thứ 5; khi vào ứng dụng gọi `pending` và chiếu lại cảnh chưa `ack` trước khi làm việc khác.
- [ ] **Kiểm chứng bằng trình duyệt:** tải lại trang giữa cảnh, vào lại thấy cảnh phát lại cho cùng hero, chạm hoàn tất thì `ack` và không phát lại nữa. **Commit.**

### Task 23: Âm thanh và rung

**Files:** Create `opening/audio.ts`; dùng `lib/audio.ts` và `lib/game-sfx.ts`.

- [ ] **Khảo sát:** đọc `game-sfx.ts` để chọn cách tổng hợp âm bằng WebAudio hoặc nạp mẫu, theo cách dự án đang làm; chốt và ghi vào mô tả commit.
- [ ] **Cài đặt:** âm xé, riser tăng nấc qua 4 nhịp fact, va chạm mỗi thẻ, chớp lật, chuông ★, đoạn nhấn Legendary; `navigator.vibrate` theo mẫu ngắn khi xé và dài khi lật (bỏ qua nếu không hỗ trợ, ví dụ iOS Safari).
- [ ] **Kiểm chứng:** test thuần kiểm tra mỗi `BeatKind` trong `buildTimeline` có một âm tương ứng; nghe thử trong trình duyệt. **Commit.**

### Task 24: Hiệu năng, iOS Safari, giảm chuyển động

**Files:** Modify `opening/OpeningStage.tsx`, `fx-warmup.ts` nếu cần.

- [ ] **Cài đặt:** chỉ làm nóng (warm-up) các hiệu ứng của đúng hero sắp mở; tôn trọng `prefers-reduced-motion` tự động (giảm rung và chớp, không thêm tùy chọn trong app); đảm bảo không giật khi hero Legendary có nhiều hiệu ứng nhất.
- [ ] **Kiểm chứng:** đo bằng `PerfProbe`/Playwright cho hero nặng nhất, ghi số khung hình vào mô tả commit; chạy thử với giả lập iPhone (WebKit nếu có sẵn). **Commit.**

---

## Giai đoạn F: Tính năng đã duyệt và triển khai

### Task 25: Thông báo cả lớp và danh hiệu

**Files:** Modify `SocialActivityToast.tsx` và nguồn dữ liệu của nó; Create backend sự kiện; Modify `VocabLeaderboardModal.tsx`.

- [ ] **Khảo sát:** xác định `SocialActivityToast` lấy dữ liệu từ đâu; nếu chưa có nguồn thì thêm `GET /gacha/feed` trả sự kiện Legendary và ★4 gần đây của lớp.
- [ ] **Test (Java):** lượt mở Legendary và lên ★4 sinh sự kiện, lượt mở thường thì không.
- [ ] **Cài đặt:** toast cho lớp; 3 nhiệm vụ cố định mỗi hero ("Streak 15", "Awakened", "100 từ đúng") kiểm bằng dữ liệu đã có; danh hiệu và khung avatar hiện trên bảng xếp hạng. **Commit.**

### Task 26: Triển khai và dọn dẹp

**Files:** Modify `lib/warrior-deck.ts`, `docs`/`doc` liên quan; script di chuyển dữ liệu.

- [ ] **Cài đặt:** cờ tính năng bật theo môi trường; học viên hiện có nhận 4 túi khởi đầu ở lần vào đầu tiên; xóa đường `localStorage` `et-recent-warriors` và `et-recent-legendary-warriors` sau khi rương hoạt động.
- [ ] **Kiểm chứng đầu cuối bằng Playwright:** học viên mới chọn 4 trường phái → có 4 hero → làm nhiệm vụ nhận coin → mở túi → chọn hero chỉ định → chơi một trận lên ★ và Awakened. Chạy toàn bộ `npm test` và `mvn -q test`, kỳ vọng PASS.
- [ ] **Cập nhật** `doc/THIET_KE_GACHA_TUI_ME.md` nếu số đo thật khác giả định. **Commit.**

---

## Tự kiểm tra kế hoạch

- **Bao phủ thiết kế:** túi trường phái và Anime ẩn (Task 7, 16, 19); 4 túi khởi đầu (Task 8, 26); sao trong trận và Awakened (Task 11, 13); hai chế độ và setup (Task 12, 13, 15); coin nhiệm vụ và luyện tập (Task 4, 5); Mastery (Task 6); cảnh mở túi (Task 20 đến 24); fact song ngữ có công tắc và hero chưa mở không lộ (Task 2, 18, 19); Nhu thuật và tên EN (Task 1, 2); 6 tính năng bổ sung (Task 8 giới hạn 5 túi, Task 9 mục tiêu ngày và Thẻ quà, Task 7 trường phái của tuần, Task 25 thông báo và danh hiệu).
- **Phụ thuộc giữa task:** Task 5 đến 10 phụ thuộc Task 3 và 4; Task 14 phụ thuộc Task 11, 12, 13; Task 15 đến 19 phụ thuộc Task 13; Task 21 đến 24 phụ thuộc Task 20.
- **Điều chưa kiểm chứng:** điểm chính xác nơi phiên được hoàn thành và cách phân biệt nhiệm vụ với luyện tập (Task 5 khảo sát); cách tạo âm thanh của dự án (Task 23 khảo sát); nguồn dữ liệu của `SocialActivityToast` (Task 25 khảo sát).
