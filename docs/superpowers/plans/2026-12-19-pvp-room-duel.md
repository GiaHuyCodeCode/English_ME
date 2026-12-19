# PvP Room Duel Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Two students duel 1v1 in realtime over vocabulary: they join a room by code or from a public room list, race to type the word as hints appear, and the faster correct answer hits the other's health bar.

**Architecture:** The Spring Boot backend owns each match. A pure `MatchEngine` (no clock, no I/O) decides who answered first and how much damage lands; a `MatchRunner` drives it with a scheduler and sends JSON messages over a plain WebSocket. Lobby actions (create, join, list) are REST calls. The browser connects straight to the backend with a one-time ticket, because the login token lives in an httpOnly cookie that the Next.js proxy can read but page scripts cannot. The arena reuses `VocabularyScene` in its existing "ghost opponent" mode, and the room list is polled.

**Tech Stack:** Java 21, Spring Boot 3.3.6 (`spring-boot-starter-websocket`), JUnit 5 + Mockito, Postgres + Flyway; Next.js 14 / React 18 / TypeScript, native `WebSocket`, `node --test` with `src/tests/ts-loader.mjs`.

**Spec:** `docs/superpowers/specs/2026-12-19-pvp-room-duel-design.md`

## Global Constraints

- Duel is 1v1 only; random matchmaking, PvP leaderboard, spectators and any free-text chat are out of scope.
- Server is the referee: the client only sends answers; it never reports a win or a hit.
- Room code: 4 characters from `ABCDEFGHJKMNPQRSTUVWXYZ23456789`, matched case-insensitively. A room that nobody joins expires after 10 minutes.
- Hint tiers appear at 0 s, 5 s, 10 s and 15 s: blank-the-word example, synonyms, Vietnamese meaning, phonetic + audio. A tier whose data the card lacks is skipped and later tiers move up (times are assigned by position among the available tiers). A question times out 30 s after it starts, with no damage.
- Answers are compared after trimming, lowercasing, collapsing spaces and stripping surrounding `.,!?;:`. Exact match only, no fuzzy matching.
- A wrong answer locks that player's input for 1 s and costs nothing else.
- Health 100 each. Damage by tier reached when the winner's answer was typed: 30, 22, 16, 12. The third consecutive question won is an ultimate that does double damage, then the streak resets. Losing a question resets your streak.
- Latency compensation: effective time = server receive time − the player's one-way latency (median of their last 5 ping round trips ÷ 2, capped at 300 ms), never earlier than the question start. After the first correct answer the server waits 250 ms for the other player's answer before deciding.
- A disconnected player has 10 s to return; after that they forfeit. If three questions in a row time out the match ends as abandoned with no rewards.
- Rewards go through existing systems: coins via `CoinService`, hero mastery points via `MasteryService.recordWords`. Winner 30 coins, loser 12; a forfeit pays the winner 15 and the leaver 0; no rewards at all unless at least 3 questions were won in the match. At most 10 rewarded matches per student per day (`GachaDays.dayOf`).
- Game view: wide shot by default, close-up cut-away for ultimates (existing `ultiCutaway`), no first-person view.
- Match state lives in memory only; a server restart cancels running matches with no rewards.
- Not in scope for the room list: scoping by class. Students are not grouped into classes in this codebase, so the public list shows all waiting public rooms (a deviation from spec §5.1a, to be flagged to the owner).

## Review Focus

1. Both players answer correctly within a few milliseconds with different latencies: the lower compensated time wins, ties resolve deterministically (Task 2).
2. A student reconnects, or opens a second tab, mid-match: the old socket is replaced and the new one is brought up to date with the current question, shown hints, health and streak (Task 6).
3. A card missing example, synonyms, meaning, phonetic or audio, or whose word appears in the example in another case, inside a hyphenated word or next to punctuation: no empty hint is sent and the word is blanked everywhere it appears as a whole word (Task 1). Answers with capitals, extra spaces or a trailing full stop are accepted (Task 1).
4. Room codes typed in lower case or with spaces, joining your own room, joining while you are already in another room, host leaving a waiting room, and a full or already-started room (Task 4).
5. Both players go idle: the match ends as abandoned after three timeouts (Task 2). Two accounts farming each other: the daily cap holds and settling the same match twice pays once (Task 5).

---

## Wire protocol (shared by backend Tasks 5-7 and frontend Tasks 8-12)

Every WebSocket frame is JSON `{ "type": string, "data": object }`.

Client → server

| type | data |
|---|---|
| `ping` | `{ "t": number }` (client clock; server echoes it) |
| `rtt` | `{ "ms": number }` (client-measured round trip, sent right after each `pong`) |
| `hero` | `{ "heroId": string }` |
| `ready` | `{ "ready": boolean }` |
| `answer` | `{ "questionId": string, "text": string }` |
| `leave` | `{}` |

Server → client

| type | data |
|---|---|
| `room` | `{ code, status: WAITING\|LOBBY\|COUNTDOWN\|IN_MATCH\|FINISHED, hostId, visibility: PUBLIC\|PRIVATE, themeId, source: { all: boolean, assignmentIds: string[] }, players: [{ studentId, name, avatar, heroId\|null, ready, connected }] }` |
| `countdown` | `{ startsInMs }` |
| `question_start` | `{ questionId, index, timeoutMs }` |
| `hint` | `{ questionId, tier, kind: EXAMPLE_BLANK\|SYNONYMS\|MEANING\|PRONUNCIATION, text\|null, audioUrl\|null }` |
| `answer_rejected` | `{ questionId, playerId, reason: WRONG\|LOCKED\|NO_QUESTION, lockMs }` |
| `question_result` | `{ questionId, winnerId\|null, tier, damage, ulti, answer, hp: {id: number}, streak: {id: number} }` |
| `state` | `{ hp: {id: number}, streak: {id: number}, questionIndex }` (sent on reconnect only) |
| `match_end` | `{ winnerId\|null, reason: HP\|FORFEIT\|ABANDONED, rewards: { id: { coins, cappedToday } } }` |
| `pong` | `{ t }` |
| `error` | `{ code, message }` |

The answer word is only ever sent in `question_result`. Hints after tier 0 are sent at their reveal time, never ahead of it.

REST (all under `/api/v1/pvp`, student login required; the Next.js proxy forwards them from `/api/pvp/...`)

| call | body → response |
|---|---|
| `POST /ticket` | → `{ ticket }` |
| `POST /rooms` | `{ visibility, assignmentIds: string[], all: boolean, themeId\|null }` → room view (same shape as the `room` message data) |
| `POST /rooms/join` | `{ code }` → room view |
| `GET /rooms` | → `[{ code, hostName, hostAvatar, hostHeroId\|null, source: {all, assignmentIds}, themeId, createdAt }]` public waiting rooms |
| `GET /rooms/current` | → room view or `204` |
| `DELETE /rooms/current` | leave the current room (only while waiting or in the lobby) |

Error codes (HTTP 409 unless noted): `ALREADY_IN_ROOM`, `ROOM_FULL`, `MATCH_STARTED`, `CANNOT_JOIN_OWN_ROOM`; `404 ROOM_NOT_FOUND`; `422 NOT_ENOUGH_WORDS` (fewer than 5 usable cards), `422 INVALID_THEME`.

## File Structure

Backend, package `com.englishtracker.pvp` under `ENGLISHTRACKER_BACKEND/src/main/java/com/englishtracker/pvp/` (tests mirror it under `src/test/java/...`):

- `MatchRules.java`: every constant and the `damageFor` function.
- `CardData.java`, `HintKind.java`, `PlannedHint.java`, `HintPlanner.java`, `AnswerNormalizer.java`: turning a vocabulary card into hints and judging text.
- `Question.java`, `MatchEvent.java`, `MatchEngine.java`: the pure match state machine.
- `LatencyTracker.java`, `DeckDealer.java`, `CardSource.java`, `JpaCardSource.java`: supporting pieces.
- `Room.java`, `RoomStatus.java`, `Visibility.java`, `RoomPlayer.java`, `PvpSource.java`, `RoomRegistry.java`, `InMemoryRoomRegistry.java`, `RoomService.java`, `PvpThemes.java`: rooms.
- `PvpEconomy.java`, `PvpResultEntity.java`, `PvpResultRepository.java`, `PvpRewardService.java`: persistence and rewards. Migration `V19__pvp_results.sql`.
- `ServerMessage.java`, `Broadcaster.java`, `MatchScheduler.java`, `ExecutorMatchScheduler.java`, `MatchRunner.java`: runtime.
- `PvpTicketService.java`, `PvpController.java`, `PvpWebSocketConfig.java`, `PvpHandshakeInterceptor.java`, `PvpWebSocketHandler.java`, `PvpMessageRouter.java`, `SessionRegistry.java`: wiring.

Frontend, under `ENGLISHTRACKER_NEXTJS/src/`:

- `lib/pvp/protocol.ts`, `lib/pvp/reducer.ts`, `lib/pvp/api.ts`, `lib/pvp/socket.ts`, `lib/pvp/themes.ts`, `lib/pvp/room-form.ts`, `lib/pvp/arena-props.ts`
- `app/api/pvp/ticket/route.ts`, `app/api/pvp/rooms/route.ts`, `app/api/pvp/rooms/join/route.ts`, `app/api/pvp/rooms/current/route.ts`
- `app/student/pvp/page.tsx` (lobby), `app/student/pvp/[code]/page.tsx` (room, countdown, arena, result)
- `components/pvp/CreateRoomSheet.tsx`, `RoomList.tsx`, `HeroPicker.tsx`, `PvpHud.tsx`, `PvpArena.tsx`, `PvpResult.tsx`, `PvpArena.module.css`
- Modify `components/exercises/vocabulary-blocks/VocabularyScene.tsx` and `race-progress.ts`, `lib/game-sfx.ts`, `components/map/QuestLobby.tsx`, `Dockerfile`, `docker-compose.yml`
- Tests in `src/tests/pvp-*.test.mjs`.

---

## Task 1: Rules, hints and answer matching

**Files:**
- Create: `pvp/MatchRules.java`, `pvp/CardData.java`, `pvp/HintKind.java`, `pvp/PlannedHint.java`, `pvp/HintPlanner.java`, `pvp/AnswerNormalizer.java`
- Test: `pvp/HintPlannerTest.java`, `pvp/AnswerNormalizerTest.java`, `pvp/MatchRulesTest.java`

**Interfaces:**
- Produces:
  ```java
  public final class MatchRules {
    public static final int MAX_HP = 100, ULTI_STREAK = 3, MAX_CONSECUTIVE_TIMEOUTS = 3;
    public static final int[] TIER_DAMAGE = {30, 22, 16, 12};
    public static final long[] HINT_REVEAL_MS = {0, 5_000, 10_000, 15_000};
    public static final long QUESTION_TIMEOUT_MS = 30_000, WRONG_LOCKOUT_MS = 1_000, JUDGE_WINDOW_MS = 250,
        RECONNECT_GRACE_MS = 10_000, MAX_LATENCY_COMP_MS = 300, ROOM_WAIT_EXPIRY_MS = 600_000,
        COUNTDOWN_MS = 3_000, BETWEEN_QUESTIONS_MS = 1_500;
    public static int damageFor(int tier, boolean ulti);   // tier past the table uses the last value; ulti doubles
  }
  public record CardData(String id, String word, String phonetic, List<String> synonyms, String meaning, String example, String audioUrl) {}
  public enum HintKind { EXAMPLE_BLANK, SYNONYMS, MEANING, PRONUNCIATION }
  public record PlannedHint(int tier, long revealAtMs, HintKind kind, String text, String audioUrl) {}
  public final class HintPlanner { public static List<PlannedHint> plan(CardData card); }
  public final class AnswerNormalizer {
    public static String normalize(String text);
    public static boolean matches(String input, String word);
  }
  ```

- [ ] **Step 1: Write the failing tests**
  - `MatchRulesTest`: `damageFor(0,false)==30`, `damageFor(3,false)==12`, `damageFor(9,false)==12`, `damageFor(0,true)==60`.
  - `HintPlannerTest`:
    - a full card yields 4 hints with kinds `EXAMPLE_BLANK, SYNONYMS, MEANING, PRONUNCIATION`, `revealAtMs` 0/5000/10000/15000 and tiers 0..3;
    - example `"The Heavy box was heavy-duty, heavy."` with word `heavy` gives text `"The _____ box was heavy-duty, _____."` (whole word, case-insensitive, hyphenated compound untouched);
    - a card with no example starts with the synonyms hint at `revealAtMs 0`, tier 0, and later tiers shift up;
    - synonyms equal to the word (any case) are dropped, and a synonyms list that becomes empty skips the tier;
    - a card with only `audioUrl` (no phonetic) still produces a `PRONUNCIATION` hint with `text == null`;
    - a card with nothing usable returns an empty list; no hint's `text` ever contains the word (assert on the full-card case).
  - `AnswerNormalizerTest`: `matches("  Heavy. ", "heavy")`, `matches("ice   cream", "Ice cream")`, `!matches("heavi","heavy")`, `!matches("", "heavy")`, `!matches(null,"heavy")`.

- [ ] **Step 2: Run to verify it fails**
  Run: `cd ENGLISHTRACKER_BACKEND && mvn -q test -Dtest='MatchRulesTest,HintPlannerTest,AnswerNormalizerTest'`
  Expected: FAIL, classes do not compile.

- [ ] **Step 3: Implement the classes with the signatures above**
  Blanking uses a regex of the quoted word between `(?<![\p{L}\p{N}-])` and `(?![\p{L}\p{N}-])`, case-insensitive. Hint times are `HINT_REVEAL_MS[position among available hints]`.

- [ ] **Step 4: Run to verify it passes**
  Run: same command. Expected: PASS.

- [ ] **Step 5: Commit**
  ```bash
  git add ENGLISHTRACKER_BACKEND/src/main/java/com/englishtracker/pvp ENGLISHTRACKER_BACKEND/src/test/java/com/englishtracker/pvp
  git commit -m "feat(pvp): match rules, hint planner and answer matching"
  ```

## Task 2: The match engine

**Files:**
- Create: `pvp/Question.java`, `pvp/MatchEvent.java`, `pvp/MatchEngine.java`
- Test: `pvp/MatchEngineTest.java`

**Interfaces:**
- Consumes: `CardData`, `PlannedHint`, `HintPlanner`, `MatchRules`, `AnswerNormalizer` from Task 1.
- Produces:
  ```java
  public record Question(String id, CardData card, List<PlannedHint> hints) {
    public static Question of(CardData card);   // id = card.id()
  }
  public sealed interface MatchEvent {
    record HintRevealed(String questionId, PlannedHint hint) implements MatchEvent {}
    record AnswerRejected(String questionId, UUID player, Reason reason, long lockMs) implements MatchEvent {
      public enum Reason { WRONG, LOCKED, NO_QUESTION }
    }
    record QuestionResolved(String questionId, UUID winner /*nullable*/, int tier, int damage, boolean ulti,
        String answer, Map<UUID,Integer> hp, Map<UUID,Integer> streak) implements MatchEvent {}
    record MatchEnded(UUID winner /*nullable*/, Reason reason) implements MatchEvent {
      public enum Reason { HP, FORFEIT, ABANDONED }
    }
  }
  public final class MatchEngine {
    public MatchEngine(UUID a, UUID b);
    public List<MatchEvent> startQuestion(Question q, long nowMs);          // reveals tier 0 immediately
    public List<MatchEvent> submit(UUID player, String text, long receivedAtMs, long latencyMs);
    public List<MatchEvent> tick(long nowMs);                               // hint reveals, judging, timeout
    public List<MatchEvent> forfeit(UUID leaver);
    public boolean questionOpen(); public boolean finished(); public Optional<UUID> winner();
    public int hp(UUID p); public int streak(UUID p); public int questionIndex();
    public int resolvedWins(); public Map<UUID,List<String>> wonQuestionIds();
  }
  ```

- [ ] **Step 1: Write the failing tests** (each builds two UUIDs, a `Question.of` card with four hints, and drives the engine with explicit millisecond values)
  - `startQuestion` returns `HintRevealed` tier 0; `tick(5_000)` returns tier 1 only once; `tick(15_000)` after a skipped tick returns the missing tiers in order.
  - Correct answer at 2 s (tier 0) from A: nothing happens on `submit`; `tick(received+249)` returns nothing; `tick(received+250)` returns `QuestionResolved(winner=A, tier=0, damage=30, ulti=false)` with `hp(B)==70`.
  - Review Focus 1: A correct at receive 1000 ms latency 0; B correct at receive 1100 ms latency 300 (effective 800) → B wins. Equal effective times → the earlier received wins; equal received → the first submitted wins.
  - Latency above 300 is clamped; effective time never before the question start.
  - Tier uses the effective time: a winning answer effective at 5 s is tier 1 (damage 22); at 14.9 s tier 2; at 15 s tier 3.
  - Wrong answer → `AnswerRejected(WRONG, lockMs=1000)`; a second submit within 1 s → `AnswerRejected(LOCKED)` with remaining `lockMs`; after 1 s a correct answer is accepted. The other player is unaffected.
  - Same player submitting a second correct answer inside the judge window changes nothing.
  - Third consecutive win: `ulti=true`, `damage=60` (tier 0), winner streak back to 0; losing a question resets the loser's streak.
  - HP reaching 0 yields `QuestionResolved` followed by `MatchEnded(winner, HP)`, and `finished()` is true; further `submit` returns empty.
  - No answers: `tick(30_000)` → `QuestionResolved(winner=null, damage=0)`; three such timeouts in a row then `MatchEnded(null, ABANDONED)`; any won question resets the counter.
  - `submit` when no question is open → `AnswerRejected(NO_QUESTION)`.
  - `forfeit(A)` → `MatchEnded(B, FORFEIT)`; a forfeit after the match ended is ignored.
  - `wonQuestionIds()` lists, per player, the question ids they won.

- [ ] **Step 2: Run to verify it fails**
  Run: `cd ENGLISHTRACKER_BACKEND && mvn -q test -Dtest=MatchEngineTest`
  Expected: FAIL, class not defined.

- [ ] **Step 3: Implement `MatchEngine`**
  Plain single-threaded state machine, no clocks or randomness; the caller serialises access. A pending correct answer holds `(player, effectiveMs, receivedAtMs, sequence)`; `decideAt = firstCorrectReceivedAt + JUDGE_WINDOW_MS`. Compare `(effectiveMs, receivedAtMs, sequence)` lexicographically.

- [ ] **Step 4: Run to verify it passes**
  Run: same command. Expected: PASS.

- [ ] **Step 5: Commit**
  ```bash
  git add ENGLISHTRACKER_BACKEND/src/main/java/com/englishtracker/pvp ENGLISHTRACKER_BACKEND/src/test/java/com/englishtracker/pvp
  git commit -m "feat(pvp): pure match engine with latency-fair judging"
  ```

## Task 3: Latency tracking, question deck and card source

**Files:**
- Create: `pvp/LatencyTracker.java`, `pvp/DeckDealer.java`, `pvp/PvpSource.java`, `pvp/CardSource.java`, `pvp/JpaCardSource.java`
- Test: `pvp/LatencyTrackerTest.java`, `pvp/DeckDealerTest.java`, `pvp/JpaCardSourceTest.java`

**Interfaces:**
- Consumes: `CardData`, `HintPlanner`, `Question` (Tasks 1-2); `VocabCardRepository.findAllByOrderByCreatedAtAsc()`, `VocabCardEntity` getters (`getId`, `getWord`, `getPhonetic`, `getSynonyms`, `getMeaning`, `getExample`, `getAudioUrl`, `getSources`).
- Produces:
  ```java
  public final class LatencyTracker {
    public void recordRtt(long rttMs);          // keeps the last 5
    public long oneWayMs();                     // median / 2, capped at MAX_LATENCY_COMP_MS, 0 with no samples
  }
  public record PvpSource(boolean all, List<String> assignmentIds) {}
  public interface CardSource { List<CardData> cardsFor(PvpSource source); }
  public final class JpaCardSource implements CardSource { public JpaCardSource(VocabCardRepository repo); }
  public final class DeckDealer {
    public DeckDealer(List<CardData> cards, java.util.Random rng);   // throws IllegalArgumentException if no usable card
    public static boolean usable(CardData c);                        // word not blank and at least one hint
    public Question next();
  }
  ```

- [ ] **Step 1: Write the failing tests**
  - `LatencyTrackerTest`: no samples → 0; samples 100,200,300 → 100 (median 200 ÷ 2); one sample 2000 → 300 (cap); a sixth sample drops the oldest.
  - `DeckDealerTest`: 5 usable cards dealt 5 times yields 5 distinct ids; the 6th call reshuffles and never equals the 5th; unusable cards (blank word, or no hint data) are never dealt; an all-unusable list throws; with a seeded `Random` the order is reproducible.
  - `JpaCardSourceTest` (mock repo returning `VocabCardEntity` objects, `getSources().put("assignment:A1", Map.of())`): `all=true` returns every card; `assignmentIds=["A1"]` returns only cards with that key; `["A1","A2"]` returns the union without duplicates; an unknown id returns an empty list.

- [ ] **Step 2: Run to verify it fails**
  Run: `cd ENGLISHTRACKER_BACKEND && mvn -q test -Dtest='LatencyTrackerTest,DeckDealerTest,JpaCardSourceTest'`
  Expected: FAIL.

- [ ] **Step 3: Implement** the classes above. `JpaCardSource` loads all cards and filters in Java (class-sized data; avoids jsonb operator quirks in JPQL). Map `getSynonyms()` null to empty.

- [ ] **Step 4: Run to verify it passes**
  Run: same command. Expected: PASS.

- [ ] **Step 5: Commit**
  ```bash
  git add ENGLISHTRACKER_BACKEND/src
  git commit -m "feat(pvp): latency tracker, question deck and card source"
  ```

## Task 4: Rooms

**Files:**
- Create: `pvp/RoomStatus.java`, `pvp/Visibility.java`, `pvp/RoomPlayer.java`, `pvp/Room.java`, `pvp/RoomRegistry.java`, `pvp/InMemoryRoomRegistry.java`, `pvp/PvpThemes.java`, `pvp/RoomService.java`
- Test: `pvp/RoomServiceTest.java`

**Interfaces:**
- Consumes: `PvpSource`, `CardSource`, `DeckDealer.usable`, `MatchRules.ROOM_WAIT_EXPIRY_MS`, `com.englishtracker.common.ApiException`.
- Produces:
  ```java
  public enum RoomStatus { WAITING, LOBBY, COUNTDOWN, IN_MATCH, FINISHED }
  public enum Visibility { PUBLIC, PRIVATE }
  public record RoomPlayer(UUID studentId, String name, String avatar, String heroId, boolean ready, boolean connected) {}
  public final class Room {   // mutable; callers hold RoomService's lock or the runner's per-room lock
    public String code(); public UUID hostId(); public Visibility visibility(); public PvpSource source();
    public String themeId(); public long createdAtMs(); public RoomStatus status(); public void status(RoomStatus s);
    public List<RoomPlayer> players(); public void setPlayers(List<RoomPlayer> p);
  }
  public interface RoomRegistry {
    Optional<Room> find(String code); void put(Room room); void remove(String code);
    Collection<Room> all(); Optional<Room> findByPlayer(UUID studentId);
  }
  public final class PvpThemes { public static final List<String> IDS = List.of("dojo", "rooftop", "temple"); }
  public final class RoomService {
    public RoomService(RoomRegistry registry, CardSource cards, java.util.function.LongSupplier nowMs, java.util.Random rng);
    public synchronized Room create(UUID host, String name, String avatar, Visibility v, PvpSource src, String themeIdOrNull);
    public synchronized Room join(String code, UUID student, String name, String avatar);
    public synchronized List<Room> listPublicWaiting();
    public synchronized Optional<Room> current(UUID student);
    public synchronized void leave(UUID student);          // WAITING/LOBBY only
    public synchronized int expireStale();                 // returns removed count
  }
  ```

- [ ] **Step 1: Write the failing tests** (fake `CardSource` returning N usable cards, fixed `nowMs`, seeded `Random`)
  - `create` returns a room with a 4-char code from the allowed alphabet, status `WAITING`, the host as sole player; a collision with an existing code picks another.
  - `create` with fewer than 5 usable cards throws `ApiException` `NOT_ENOUGH_WORDS` (422); `themeId "nope"` → `INVALID_THEME`; a null theme picks one of `PvpThemes.IDS`; an empty `assignmentIds` with `all=false` → `NOT_ENOUGH_WORDS`.
  - `join` normalises the code (`" k7qx "` works); unknown → `ROOM_NOT_FOUND`; own room → `CANNOT_JOIN_OWN_ROOM`; a student in another room → `ALREADY_IN_ROOM`; a full room → `ROOM_FULL`; a room past `WAITING`/`LOBBY` → `MATCH_STARTED`; success sets status `LOBBY` with two players.
  - `create` while already in a room → `ALREADY_IN_ROOM`.
  - Review Focus 4: host `leave` in `WAITING` removes the room; guest `leave` in `LOBBY` returns it to `WAITING` with the host only; `leave` while `IN_MATCH` throws `MATCH_STARTED`.
  - `listPublicWaiting` returns only `PUBLIC` rooms with status `WAITING`, newest first; private rooms and full rooms are absent.
  - `expireStale` removes `WAITING` rooms older than `ROOM_WAIT_EXPIRY_MS` and nothing else.

- [ ] **Step 2: Run to verify it fails**
  Run: `cd ENGLISHTRACKER_BACKEND && mvn -q test -Dtest=RoomServiceTest`
  Expected: FAIL.

- [ ] **Step 3: Implement** the classes. `ApiException(HttpStatus, code, message)` is the project's error type and `GlobalExceptionHandler` renders it.

- [ ] **Step 4: Run to verify it passes**
  Run: same command. Expected: PASS.

- [ ] **Step 5: Commit**
  ```bash
  git add ENGLISHTRACKER_BACKEND/src
  git commit -m "feat(pvp): rooms, room codes and public room list"
  ```

## Task 5: Results table and rewards

**Files:**
- Create: `ENGLISHTRACKER_BACKEND/src/main/resources/db/migration/V19__pvp_results.sql`, `pvp/PvpEconomy.java`, `pvp/PvpResultEntity.java`, `pvp/PvpResultRepository.java`, `pvp/PvpRewardService.java`
- Test: `pvp/PvpEconomyTest.java`, `pvp/PvpRewardServiceTest.java`

**Interfaces:**
- Consumes: `CoinService.credit(UUID, int, String, String, Instant)`, `MasteryService.recordWords(UUID, Map<String,List<String>>, LocalDate)`, `GachaDays.dayOf(Instant)`, `InMemoryGachaStore` (test fake), `MatchEvent.MatchEnded.Reason`.
- Produces:
  ```java
  public final class PvpEconomy {
    public static final int WIN_COINS = 30, LOSS_COINS = 12, FORFEIT_WIN_COINS = 15, MIN_WON_QUESTIONS = 3, DAILY_REWARDED_MATCHES = 10;
    public static int coins(Outcome o);   // WIN 30, LOSS 12, FORFEIT_WIN 15, FORFEIT_LOSS 0, ABANDONED 0
    public enum Outcome { WIN, LOSS, FORFEIT_WIN, FORFEIT_LOSS, ABANDONED }
  }
  public record PvpReward(int coins, boolean cappedToday) {}
  public record MatchResult(UUID matchId, String roomCode, Instant endedAt, MatchEnded.Reason reason, UUID winner /*nullable*/,
      List<PlayerResult> players) {
    public record PlayerResult(UUID studentId, String heroId /*nullable*/, int finalHp, List<String> wonQuestionIds) {}
  }
  public class PvpRewardService {
    public PvpRewardService(CoinService coins, MasteryService mastery, PvpResultRepository results);
    public Map<UUID, PvpReward> settle(MatchResult result);   // idempotent per matchId
  }
  ```
  Table `pvp_results` (one row per player per match): `id uuid pk default gen_random_uuid()`, `match_id uuid not null`, `room_code varchar(8) not null`, `student_id uuid not null references students(id) on delete cascade`, `opponent_id uuid null`, `hero_id varchar(64) null`, `outcome varchar(16) not null`, `end_reason varchar(16) not null`, `questions_won int not null`, `final_hp int not null`, `coins int not null default 0`, `rewarded boolean not null default false`, `ended_at timestamptz not null`, `unique (match_id, student_id)`, index on `(student_id, ended_at)`. Repository: `long countByStudentIdAndRewardedTrueAndEndedAtBetween(UUID, Instant, Instant)` and `boolean existsByMatchId(UUID)`.

- [ ] **Step 1: Write the failing tests**
  - `PvpEconomyTest`: the five coin values; `MIN_WON_QUESTIONS` is 3.
  - `PvpRewardServiceTest` (Mockito repo with `countBy...` returning 0, `InMemoryGachaStore` behind real `CoinService` and `MasteryService`, saved rows captured with an `ArgumentCaptor`):
    - HP win: winner credited 30 coins, loser 12; both rows saved with `rewarded=true`; winner's won word ids passed to `recordWords` under their hero id.
    - Forfeit: winner 15, leaver 0 and `rewarded=false` for the leaver.
    - Abandoned: nobody paid; rows still saved with `rewarded=false`.
    - Fewer than 3 total won questions (summed over both players): nobody paid.
    - Daily cap: repo returns 10 for the loser → loser gets `PvpReward(0, true)`, the winner is unaffected.
    - Settling the same `matchId` twice (repo `existsByMatchId` true on the second call) pays once and returns the saved rewards unchanged (assert coin balance after both calls).
    - A player with `heroId == null` still gets coins and no `recordWords` call.

- [ ] **Step 2: Run to verify it fails**
  Run: `cd ENGLISHTRACKER_BACKEND && mvn -q test -Dtest='PvpEconomyTest,PvpRewardServiceTest'`
  Expected: FAIL.

- [ ] **Step 3: Implement** migration, entity, repository and services. Use `refKey = "pvp:" + matchId` for the coin ledger so a retry cannot double pay. Hibernate runs with `ddl-auto: validate`, so the entity must match the migration exactly.

- [ ] **Step 4: Run to verify it passes**
  Run: same command, then `mvn -q test` for the whole backend. Expected: PASS.

- [ ] **Step 5: Commit**
  ```bash
  git add ENGLISHTRACKER_BACKEND/src
  git commit -m "feat(pvp): result table and reward settlement"
  ```

## Task 6: Match runner

**Files:**
- Create: `pvp/ServerMessage.java`, `pvp/Broadcaster.java`, `pvp/MatchScheduler.java`, `pvp/ExecutorMatchScheduler.java`, `pvp/MatchRunner.java`
- Test: `pvp/MatchRunnerTest.java` (with test fakes `RecordingBroadcaster` and `ManualScheduler` in the same test package)

**Interfaces:**
- Consumes: everything from Tasks 1-5.
- Produces:
  ```java
  public record ServerMessage(String type, Object data) {}
  public interface Broadcaster { void send(UUID student, ServerMessage message); }
  public interface MatchScheduler {
    Cancellable every(long periodMs, Runnable task);
    Cancellable after(long delayMs, Runnable task);
    interface Cancellable { void cancel(); }
  }
  public class MatchRunner {
    public MatchRunner(RoomRegistry rooms, CardSource cards, Broadcaster out, MatchScheduler scheduler,
                       java.util.function.LongSupplier nowMs, PvpRewardService rewards, java.util.Random rng);
    public void onConnected(UUID student);             // sends `room`, and `question_start`/`hint`s/`state` if a match runs
    public void onDisconnected(UUID student);
    public void onHero(UUID student, String heroId);
    public void onReady(UUID student, boolean ready);  // both ready → COUNTDOWN → first question
    public void onAnswer(UUID student, String questionId, String text);
    public void onRtt(UUID student, long rttMs);
    public void onLeave(UUID student);                 // in a match this is a forfeit
    public void broadcastRoom(Room room);              // used by RoomService callers after create/join
  }
  ```
  All entry points synchronise on the room so one match is handled by one thread at a time. A stale `questionId` in `onAnswer` is ignored.

- [ ] **Step 1: Write the failing tests** (manual scheduler lets the test advance time and run ticks, `nowMs` is a mutable field)
  - Both players `onReady(true)` → both receive `room` with `COUNTDOWN`, then `countdown {startsInMs: 3000}`; after 3 s a `question_start` (index 0) and `hint` tier 0 reach both; later `hint` tiers arrive only after their reveal times (assert none after 4.9 s, one after 5 s).
  - `onAnswer` with the right word by A: after the judge window both receive one `question_result` with `winnerId=A`, hp for both, and the answer word; the answer word appears in no earlier message (scan all recorded messages).
  - Wrong answer: only the sender receives `answer_rejected` with `lockMs`.
  - HP reaching 0 → `match_end` to both with `reason HP`, rewards from the (mock) `PvpRewardService`, room status `FINISHED`; `settle` called exactly once.
  - Review Focus 2: `onDisconnected(A)` mid-match → B sees `room` with `connected=false` for A; `onConnected(A)` within 10 s sends A the `room`, the current `question_start`, every already revealed `hint`, and `state`; staying away for 10 s ends the match as `FORFEIT` in B's favour. Disconnecting while the room is only in the lobby marks the player disconnected and removes them after the grace period without a forfeit result.
  - `onLeave` during a match forfeits; `onLeave` in the lobby returns the room to waiting (via the registry) and broadcasts `room`.
  - `onHero` in the lobby updates the player's `heroId`, un-readies both players, and broadcasts `room`; `onHero` during a match is ignored.
  - Three timeouts in a row → `match_end` with `ABANDONED`; `settle` is still called (it records rows and pays nothing).
  - `onRtt` updates the tracker used for that player's next judged answer (assert through a scenario where B's high RTT lets B beat a slightly earlier A).

- [ ] **Step 2: Run to verify it fails**
  Run: `cd ENGLISHTRACKER_BACKEND && mvn -q test -Dtest=MatchRunnerTest`
  Expected: FAIL.

- [ ] **Step 3: Implement** `MatchRunner` and `ExecutorMatchScheduler` (a `ScheduledThreadPoolExecutor` with 2 daemon threads). Tick every 50 ms while a match is in progress; schedule the next question `BETWEEN_QUESTIONS_MS` after each resolution. Keep one `LatencyTracker` and one `MatchEngine` per running match, and remove a finished room from the registry 60 s after `match_end`.

- [ ] **Step 4: Run to verify it passes**
  Run: same command. Expected: PASS.

- [ ] **Step 5: Commit**
  ```bash
  git add ENGLISHTRACKER_BACKEND/src
  git commit -m "feat(pvp): match runner driving the engine over a scheduler"
  ```

## Task 7: REST endpoints, ticket and WebSocket wiring

**Files:**
- Modify: `ENGLISHTRACKER_BACKEND/pom.xml` (add `spring-boot-starter-websocket`), `config/SecurityConfig.java` (permit `/ws/pvp`)
- Create: `pvp/PvpTicketService.java`, `pvp/PvpController.java`, `pvp/PvpMessageRouter.java`, `pvp/SessionRegistry.java`, `pvp/PvpHandshakeInterceptor.java`, `pvp/PvpWebSocketHandler.java`, `pvp/PvpWebSocketConfig.java`, `pvp/PvpBeans.java`
- Test: `pvp/PvpTicketServiceTest.java`, `pvp/PvpMessageRouterTest.java`, `controller/PvpControllerTest.java`

**Interfaces:**
- Consumes: `RoomService`, `MatchRunner`, `UserPrincipal(userId, username, role, studentId)`, `StudentRepository`/`StudentEntity` (`getName`, `getAvatar`), `ErrorResponse`.
- Produces:
  ```java
  public class PvpTicketService {
    public PvpTicketService(java.util.function.LongSupplier nowMs);
    public String issue(UserPrincipal student);                       // random UUID string, valid 30 s, single use
    public Optional<UserPrincipal> redeem(String ticket);
  }
  public class PvpMessageRouter {
    public PvpMessageRouter(MatchRunner runner, com.fasterxml.jackson.databind.ObjectMapper mapper);
    public void route(UUID student, String json);                    // unknown type or malformed JSON → no throw, no effect
  }
  public class SessionRegistry implements Broadcaster {
    public void attach(UUID student, org.springframework.web.socket.WebSocketSession s);   // closes and replaces an older session
    public void detach(UUID student, WebSocketSession s);                                  // ignored if s is no longer current
  }
  ```
  `PvpBeans` defines the `RoomRegistry`, `CardSource`, `MatchScheduler`, `LongSupplier` (system millis), `Random` beans. The WebSocket endpoint is `/ws/pvp?ticket=...`, allowed origins taken from `app.cors.allowed-origins`.

- [ ] **Step 1: Write the failing tests**
  - `PvpTicketServiceTest`: a ticket redeems once and then returns empty; after 30 001 ms it returns empty; an unknown ticket returns empty; `issue` for a principal with `studentId == null` throws `ApiException` 403.
  - `PvpMessageRouterTest` (mock `MatchRunner`): each client message type in the protocol table calls the right method with the right arguments (`rtt` → `onRtt`, `answer` → `onAnswer(student, questionId, text)`); malformed JSON, an unknown type and an `answer` without `text` call nothing and do not throw; an `answer` text longer than 64 characters is truncated to 64 before routing.
  - `PvpControllerTest` (standalone MockMvc as in `GachaControllerTest`, mocked services): `POST /api/v1/pvp/ticket` returns `{ticket}`; `POST /rooms` with a valid body returns the room view JSON with the fields in the protocol table and calls `broadcastRoom`; `POST /rooms/join` with `{code:"k7qx"}` joins; `GET /rooms` returns the summary list; `GET /rooms/current` returns 204 when none; `DELETE /rooms/current` calls `leave`; a `ROOM_FULL` `ApiException` comes back as 409 with `code`; a request from a principal without a `studentId` gets 403.

- [ ] **Step 2: Run to verify it fails**
  Run: `cd ENGLISHTRACKER_BACKEND && mvn -q test -Dtest='PvpTicketServiceTest,PvpMessageRouterTest,PvpControllerTest'`
  Expected: FAIL.

- [ ] **Step 3: Implement** the classes. The handshake interceptor redeems the ticket and stores the student id in the session attributes, answering 401 when it cannot. The handler calls `SessionRegistry.attach` then `runner.onConnected`, routes text frames through `PvpMessageRouter`, and on close calls `detach` then `runner.onDisconnected` only if that session was still the current one. Add `.requestMatchers("/ws/pvp").permitAll()` in `SecurityConfig` (the ticket is the credential). Set `spring.websocket` message size limit via `ServletServerContainerFactoryBean` to 8 KB.

- [ ] **Step 4: Run to verify it passes**
  Run: same command, then `mvn -q test`. Expected: PASS.

- [ ] **Step 5: Commit**
  ```bash
  git add ENGLISHTRACKER_BACKEND/pom.xml ENGLISHTRACKER_BACKEND/src
  git commit -m "feat(pvp): REST lobby, one-time ticket and WebSocket endpoint"
  ```

## Task 8: Frontend protocol and state reducer

**Files:**
- Create: `ENGLISHTRACKER_NEXTJS/src/lib/pvp/protocol.ts`, `ENGLISHTRACKER_NEXTJS/src/lib/pvp/reducer.ts`
- Test: `ENGLISHTRACKER_NEXTJS/src/tests/pvp-reducer.test.mjs`

**Interfaces:**
- Produces:
  ```ts
  // protocol.ts: TypeScript types mirroring the wire protocol table, plus:
  export type ServerMessage = { type: 'room'; data: RoomView } | { type: 'countdown'; data: { startsInMs: number } } | /* …one variant per row of the server table… */;
  export type ClientMessage = /* one variant per row of the client table */;
  // reducer.ts
  export type PvpPhase = 'lobby' | 'countdown' | 'question' | 'between' | 'ended';
  export interface PvpViewState {
    connection: 'idle' | 'connecting' | 'open' | 'closed';
    room: RoomView | null; phase: PvpPhase; countdownEndsAt: number | null;
    question: { id: string; index: number; timeoutMs: number; startedAt: number; hints: HintView[] } | null;
    hp: Record<string, number>; streak: Record<string, number>; wins: Record<string, number>;
    lockUntil: number; lastResult: (QuestionResultView & { seq: number }) | null; resultSeq: number;
    ended: { winnerId: string | null; reason: 'HP' | 'FORFEIT' | 'ABANDONED'; rewards: Record<string, { coins: number; cappedToday: boolean }> } | null;
    error: { code: string; message: string } | null;
  }
  export type PvpAction =
    | { type: 'server'; msg: ServerMessage; now: number }
    | { type: 'connection'; status: PvpViewState['connection'] }
    | { type: 'reset' };
  export const initialPvpState: PvpViewState;
  export function pvpReducer(state: PvpViewState, action: PvpAction): PvpViewState;
  ```

- [ ] **Step 1: Write the failing tests** (`node:test`, import from `../lib/pvp/reducer.ts`)
  - `room` message stores the room and sets `phase 'lobby'`; a later `room` with `status IN_MATCH` and no question yet keeps `phase 'between'`.
  - `countdown` sets `phase 'countdown'` and `countdownEndsAt = now + startsInMs`.
  - `question_start` sets `phase 'question'`, an empty hint list, `startedAt = now`; `hint` appends in tier order and ignores a hint whose `questionId` is not the current question.
  - `answer_rejected` sets `lockUntil = now + lockMs` (the server sends it only to the player who answered).
  - `question_result` sets `hp`, `streak`, `phase 'between'`, `lastResult` with an increasing `seq`, adds one to `wins[winnerId]` (nothing for a null winner), and clears the question.
  - `state` (reconnect) replaces `hp` and `streak`.
  - `match_end` sets `phase 'ended'` and `ended`.
  - `error` stores the error; `reset` returns `initialPvpState`.
  - A `question_result` for a question id that is not the current one is still applied (the server is authoritative).

- [ ] **Step 2: Run to verify it fails**
  Run: `cd ENGLISHTRACKER_NEXTJS && node --loader ./src/tests/ts-loader.mjs --test src/tests/pvp-reducer.test.mjs`
  Expected: FAIL, module not found.

- [ ] **Step 3: Implement** both files with no React imports so the tests run under plain Node.

- [ ] **Step 4: Run to verify it passes**
  Run: same command, then `npx tsc --noEmit`. Expected: PASS.

- [ ] **Step 5: Commit**
  ```bash
  git add ENGLISHTRACKER_NEXTJS/src/lib/pvp ENGLISHTRACKER_NEXTJS/src/tests/pvp-reducer.test.mjs
  git commit -m "feat(pvp): protocol types and view-state reducer"
  ```

## Task 9: Frontend API layer and socket client

**Files:**
- Create: `lib/pvp/api.ts`, `lib/pvp/socket.ts`, `app/api/pvp/ticket/route.ts`, `app/api/pvp/rooms/route.ts`, `app/api/pvp/rooms/join/route.ts`, `app/api/pvp/rooms/current/route.ts`
- Modify: `ENGLISHTRACKER_NEXTJS/Dockerfile`, `docker-compose.yml`
- Test: `src/tests/pvp-socket.test.mjs`

**Interfaces:**
- Consumes: `bffFetch` from `lib/api-client.ts`, `proxyJsonToBackend` from `lib/bff-proxy.ts`, types from Task 8.
- Produces:
  ```ts
  // api.ts
  export const pvpApi: {
    createRoom(req: { visibility: 'PUBLIC'|'PRIVATE'; assignmentIds: string[]; all: boolean; themeId: string|null }): Promise<RoomView>;
    joinRoom(code: string): Promise<RoomView>;
    listRooms(): Promise<RoomSummary[]>;
    currentRoom(): Promise<RoomView | null>;
    leaveRoom(): Promise<void>;
    ticket(): Promise<{ ticket: string }>;
  };
  // socket.ts
  export function pvpSocketUrl(base: string | undefined, ticket: string): string;   // wss/ws base + /ws/pvp?ticket=
  export function reconnectDelayMs(attempt: number): number;                        // 500, 1000, 2000 then give up (returns -1) once total passes 10 s
  export function createPvpSocket(opts: {
    onMessage(msg: ServerMessage): void; onStatus(s: 'connecting'|'open'|'closed'): void;
    getTicket(): Promise<string>; baseUrl: string | undefined; now?: () => number;
  }): { send(msg: ClientMessage): void; close(): void };
  ```
  The socket sends `ping {t: now}` every 2 s, answers each `pong` with `rtt {ms: now - t}`, and reconnects with a fresh ticket per `reconnectDelayMs`.
  Env var: `NEXT_PUBLIC_PVP_WS_URL` (for example `wss://api.example.com`); in `docker-compose.yml` and the `Dockerfile` pass it as a build argument defaulting to `ws://localhost:8080`.

- [ ] **Step 1: Write the failing tests**
  `pvpSocketUrl('wss://h.example', 'abc')` → `wss://h.example/ws/pvp?ticket=abc`; a trailing slash on the base is removed; an `https://` base is converted to `wss://`; `undefined` base throws an `Error` mentioning `NEXT_PUBLIC_PVP_WS_URL`. `reconnectDelayMs` gives 500, 1000, 2000, then -1 from the 4th attempt on. Ticket values are URL-encoded.

- [ ] **Step 2: Run to verify it fails**
  Run: `cd ENGLISHTRACKER_NEXTJS && node --loader ./src/tests/ts-loader.mjs --test src/tests/pvp-socket.test.mjs`
  Expected: FAIL.

- [ ] **Step 3: Implement**
  The route handlers follow `app/api/gacha/state/route.ts`: `proxyJsonToBackend('/api/v1/pvp/...', {...}, { requireAuth: true })`, forwarding the request body for `POST`.

- [ ] **Step 4: Run to verify it passes**
  Run: same command, then `npx tsc --noEmit`. Expected: PASS.

- [ ] **Step 5: Commit**
  ```bash
  git add ENGLISHTRACKER_NEXTJS docker-compose.yml
  git commit -m "feat(pvp): proxy routes, API client and socket with reconnect"
  ```

## Task 10: Lobby page

**Files:**
- Create: `lib/pvp/room-form.ts`, `lib/pvp/themes.ts`, `components/pvp/CreateRoomSheet.tsx`, `components/pvp/RoomList.tsx`, `app/student/pvp/page.tsx`
- Modify: `components/map/QuestLobby.tsx` (a "Đấu PvP" entry linking to `/student/pvp`, hidden for teachers)
- Test: `src/tests/pvp-room-form.test.mjs`

**Interfaces:**
- Produces:
  ```ts
  // room-form.ts
  export function normalizeRoomCode(input: string): string;      // trim, uppercase, strip spaces; max 4 chars kept
  export function isValidRoomCode(code: string): boolean;        // 4 chars from the allowed alphabet
  export function canCreateRoom(sel: { all: boolean; assignmentIds: string[] }): boolean;   // all, or at least one lesson
  // themes.ts
  export const PVP_THEMES: { id: 'dojo'|'rooftop'|'temple'; label: string; css: string }[];
  ```
  The lobby page has three parts: "Tạo phòng" (opens `CreateRoomSheet`: lesson checkboxes from the student's assignments, an "All" toggle that disables the checkboxes, public/private, theme picker, and a note that the lessons must hold at least 5 usable words), "Nhập mã phòng" (a 4-character input using `normalizeRoomCode`), and the `RoomList` of public rooms polled every 3 s while the tab is visible. On load it calls `pvpApi.currentRoom()` and goes straight to `/student/pvp/{code}` if the student is already in a room. Server error codes are shown as Vietnamese messages (`ROOM_FULL`, `ROOM_NOT_FOUND`, `MATCH_STARTED`, `NOT_ENOUGH_WORDS`, `ALREADY_IN_ROOM`).

- [ ] **Step 1: Write the failing tests**
  `normalizeRoomCode(' k7 qx ')` → `K7QX`; `normalizeRoomCode('k7qxz')` → `K7QX`; `isValidRoomCode('K7QX')` true, `'K0QX'` and `'K7Q'` false (0, O, 1, I, L are not in the alphabet); `canCreateRoom({all:false, assignmentIds:[]})` false, `{all:true, assignmentIds:[]}` true, `{all:false, assignmentIds:['a']}` true.

- [ ] **Step 2: Run to verify it fails**
  Run: `cd ENGLISHTRACKER_NEXTJS && node --loader ./src/tests/ts-loader.mjs --test src/tests/pvp-room-form.test.mjs`
  Expected: FAIL.

- [ ] **Step 3: Implement** the helpers, components and page; follow the look of `QuestLobby` and the existing UI kit (`components/ui`).

- [ ] **Step 4: Verify**
  Run: the test command above (PASS), `npx tsc --noEmit`, `npm run lint`. Then start the app (`npm run dev`), log in as a student and take a mobile-size screenshot of `/student/pvp` with Playwright (`deviceScaleFactor: 1`); the three sections must be visible and the keyboard input must not hide the room list.

- [ ] **Step 5: Commit**
  ```bash
  git add ENGLISHTRACKER_NEXTJS/src
  git commit -m "feat(pvp): lobby page with create, join by code and room list"
  ```

## Task 11: Room screen, hero choice and live socket hook

**Files:**
- Create: `lib/pvp/usePvpMatch.ts`, `components/pvp/HeroPicker.tsx`, `app/student/pvp/[code]/page.tsx`
- Test: none new (the logic lives in Tasks 8-9); verification below.

**Interfaces:**
- Consumes: `pvpReducer`, `createPvpSocket`, `pvpApi`, `gachaApi.state()` (owned heroes as `GachaCard[]`), `HeroSprite`.
- Produces:
  ```ts
  export function usePvpMatch(code: string): {
    state: PvpViewState;
    setHero(heroId: string): void; setReady(ready: boolean): void;
    answer(text: string): void; leave(): Promise<void>;
  };
  ```
  `answer` ignores calls while `Date.now() < state.lockUntil` or when no question is open, and sends the current `question.id`. The page shows the two players with their hero, a "Sẵn sàng" toggle, the room code (copy button), the countdown, and then the arena (Task 12). `leave` calls `pvpApi.leaveRoom()` in the lobby and sends a `leave` message mid-match (with a confirm because it counts as a loss). If the room no longer exists the page returns to `/student/pvp` with a message.

- [ ] **Step 1: Implement** the hook and page. A student with no heroes cannot be in a room (the existing hero gate already enforces a starter hero), so `HeroPicker` lists owned heroes and preselects the play-style fixed hero, else the first one.

- [ ] **Step 2: Verify**
  Run `npx tsc --noEmit` and `npm run lint`. Then, with the backend running (`docker compose up postgres backend`, or `mvn spring-boot:run` against a local Postgres, plus `npm run dev`), use two Playwright browser contexts logged in as two students: one creates a room, the other joins by code; both pick heroes and press ready. Expected: both pages show the opposing hero, then the 3-2-1 countdown. Record what you saw; if no Postgres is available in this environment, say so and run only the type and lint checks.

- [ ] **Step 3: Commit**
  ```bash
  git add ENGLISHTRACKER_NEXTJS/src
  git commit -m "feat(pvp): room screen, hero choice and live match hook"
  ```

## Task 12: Arena view with wide shot, HUD and ultimate close-up

**Files:**
- Modify: `components/exercises/vocabulary-blocks/race-progress.ts`, `components/exercises/vocabulary-blocks/VocabularyScene.tsx`, `lib/game-sfx.ts`
- Create: `lib/pvp/arena-props.ts`, `components/pvp/PvpArena.tsx`, `components/pvp/PvpHud.tsx`, `components/pvp/PvpArena.module.css`
- Test: extend `src/tests/vocabulary-race-progress.test.mjs`; create `src/tests/pvp-arena-props.test.mjs`

**Interfaces:**
- Produces:
  ```ts
  // race-progress.ts (extracted from the ghost-attack effect in VocabularyScene.tsx lines ~668-688)
  export function ghostAttackShouldFire(p: { seq: number; prevSeq: number; ghostCompleted: number; handled: number; finished: boolean; force: boolean }): boolean;
  //   force=false keeps today's rule: seq > prevSeq && ghostCompleted > handled && !finished
  //   force=true:                     seq > prevSeq
  // VocabularyScene.tsx: VocabularySceneGhostOpponent gains optional `warriorId?: WarriorArchetypeId` (used instead of
  //   pickGhostWarriorId when set) and `forceAttackFx?: boolean` (passed to ghostAttackShouldFire).
  // arena-props.ts
  export interface ArenaProps {
    phase: VocabularyScenePhase; eventKey: string; completed: number; total: number; streak: number;
    ghostOpponent: VocabularySceneGhostOpponent; selfWarriorId: string | undefined;
    ultimate: 'self' | 'opponent' | null;
  }
  export function toArenaProps(view: PvpViewState, selfId: string, now: number): ArenaProps | null;   // null until the room has both players
  ```
  Mapping decisions: `phase` is `'typing'` while a question is open, `'first-correct'` for 1200 ms after the viewer wins a question, `'wrong'` while `now < lockUntil`, otherwise `'idle'`; `eventKey` is the `lastResult.seq` or question id so the scene replays on every change; `completed` is the viewer's won questions and `ghostOpponent.completed`/`attackSeq` the opponent's (from `PvpViewState.wins`); `total` is a nominal 20 so the existing evolution forms still progress; `ultimate` is set for the result where `ulti` is true.

- [ ] **Step 1: Write the failing tests**
  - `ghostAttackShouldFire`: unchanged cases return what the old inline condition returned (seq not greater → false; `ghostCompleted <= handled` → false; finished → false; all true → true); with `force: true` the same inputs with `ghostCompleted <= handled` and `finished` return true as long as `seq > prevSeq`.
  - `toArenaProps`: returns null with one player; open question → `'typing'`; own win 500 ms ago → `'first-correct'`, 1300 ms ago → `'typing'` or `'idle'` as per state; lockout → `'wrong'`; an opponent win increments `ghostOpponent.attackSeq`; the opponent's `heroId` becomes `ghostOpponent.warriorId`; `ultimate` is `'self'`/`'opponent'` for an ulti result and `null` otherwise.

- [ ] **Step 2: Run to verify it fails**
  Run: `cd ENGLISHTRACKER_NEXTJS && node --loader ./src/tests/ts-loader.mjs --test src/tests/vocabulary-race-progress.test.mjs src/tests/pvp-arena-props.test.mjs`
  Expected: FAIL.

- [ ] **Step 3: Implement**
  1. Extract `ghostAttackShouldFire` and call it from the scene effect with `force: Boolean(ghostOpponent.forceAttackFx)`; use `ghostOpponent.warriorId ?? pickGhostWarriorId(...)`. Single-player behaviour must not change: run the whole suite (`npm test`) before and after.
  2. `PvpHud` (below the scene, above the keyboard): both health bars with names, a 3-pip ultimate meter from `streak`, the revealed hints (example, synonyms, meaning, phonetic with a play button that also auto-plays `audioUrl` once), and the answer input (disabled during lockout with a visible 1 s cooldown, `inputMode="text"`, `autoCapitalize="none"`, `autoCorrect="off"`). Hit feedback: a short screen shake and red flash when the opponent wins a question.
  3. `PvpArena` composes `VocabularyScene` (`opponentMode="ghost"`, `ghostOpponent` from `toArenaProps`, `warriorId` of the viewer's hero) with the HUD. For an ultimate (either side) pass the existing `ultiCutaway` prop the same way `VocabularyExercise.tsx` builds it so the close-up plays; the question timer is not paused. Apply the room theme through a wrapper class from `PVP_THEMES` (floor strip and vignette around the scene; the scene's own backdrop stays).
  4. In `game-sfx.ts` add `playPvpHitSfx()` and `playCountdownSfx()` built from the existing `playTone`; use `playAttackSfx`, `playDamageSfx`, `playVictorySfx`, `playDefeatSfx` for the rest. Respect `isSfxMuted()`.

- [ ] **Step 4: Run to verify it passes, then look at it**
  Run: the test command above plus `npm test` (the whole frontend suite) and `npx tsc --noEmit`. Expected: PASS. Then, with two browser contexts as in Task 11, play one question and take a mobile screenshot (390×844) at the typing state with the on-screen keyboard emulated closed: both heroes, both health bars and the input must be visible without scrolling.

- [ ] **Step 5: Commit**
  ```bash
  git add ENGLISHTRACKER_NEXTJS/src
  git commit -m "feat(pvp): arena view with HUD, hit feedback and ultimate close-up"
  ```

## Task 13: Result screen and end-to-end smoke check

**Files:**
- Create: `components/pvp/PvpResult.tsx`, `ENGLISHTRACKER_BACKEND/scripts/pvp-smoke.mjs`
- Modify: `app/student/pvp/[code]/page.tsx` (show `PvpResult` when `phase === 'ended'`)

**Interfaces:**
- Produces: `PvpResult({ ended, selfId, room })` showing win/lose/forfeit/abandoned text in Vietnamese, the viewer's coins (and "đã đạt giới hạn thưởng hôm nay" when `cappedToday`), and two buttons: "Về sảnh" (`/student/pvp`) and, for the host only, nothing else (rematch is out of scope). `pvp-smoke.mjs` takes `BASE_URL`, `WS_URL` and two student logins from environment variables. It logs both in through `/api/v1/auth/login`, creates a room with `all=true`, joins, picks no hero, readies both, and then sends one deliberately wrong answer from the first client and nothing else (the script cannot know the word). It asserts that both clients receive, in order: `room`, `countdown`, `question_start`, `hint` (tier 0); that only the sender receives `answer_rejected` with `reason WRONG`; and that after 30 s of no correct answer both receive `question_result` with `winnerId: null`. It exits non-zero on any mismatch.

- [ ] **Step 1: Implement** the result component and the smoke script. The script uses Node's built-in `WebSocket` (Node 22+) and `fetch`.

- [ ] **Step 2: Verify**
  With Postgres and the backend running locally: `cd ENGLISHTRACKER_BACKEND && node scripts/pvp-smoke.mjs`. Expected: prints each step and exits 0. Then play a full match to the end in two browser contexts and confirm `PvpResult` shows coins, that `select count(*) from pvp_results` increases by 2, and that settling twice (refresh the result page) does not add rows. If Postgres or the seed students are unavailable here, state exactly which of these checks did not run.

- [ ] **Step 3: Commit**
  ```bash
  git add ENGLISHTRACKER_BACKEND/scripts ENGLISHTRACKER_NEXTJS/src
  git commit -m "feat(pvp): result screen and end-to-end smoke script"
  ```

---

## Self-review notes

- **Spec coverage:** room by code and public list (Tasks 4, 7, 10), source = lessons or All (Tasks 3-4, 10), tiered hints (Task 1), server referee with latency compensation (Task 2), HP and ulti (Task 2), wrong lockout, timeout, abandon (Task 2), disconnect and restart (Task 6), rewards and daily cap (Task 5), wide shot with ulti close-up, hit feedback, themes and sound (Task 12), no free chat (no chat message exists in the protocol).
- **Deviations from the spec, to flag when handing over:** plain JSON WebSocket instead of STOMP (spec §7 leaves this to the builder); no class scoping for the room list because students have no class concept in the data; sound reuses the existing synthesised `game-sfx.ts` instead of a baked audio file (the spec said no shared sound system exists; one does).
- **Known risk:** Task 12 changes the large `VocabularyScene.tsx`. The only edits allowed are the two optional fields and the extracted function; the full frontend suite must pass before and after. Whether the scene's own backdrop hides the theme wrapper can only be judged from a screenshot.
