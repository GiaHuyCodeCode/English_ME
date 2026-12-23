package com.englishtracker.pvp;

import static org.junit.jupiter.api.Assertions.*;

import com.englishtracker.common.ApiException;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.function.Executable;

class RoomServiceTest {
    private static final String ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

    private final AtomicLong now = new AtomicLong(1_000_000);
    private final InMemoryRoomRegistry registry = new InMemoryRoomRegistry();
    private int usableCards = 10;
    private RoomService service;
    private final UUID host = UUID.randomUUID();
    private final UUID guest = UUID.randomUUID();
    private final UUID third = UUID.randomUUID();
    private final PvpSource all = new PvpSource(true, List.of());

    @BeforeEach
    void setUp() {
        CardSource cards = src -> {
            List<CardData> out = new ArrayList<>();
            for (int i = 0; i < usableCards; i++) out.add(new CardData("c" + i, "w" + i, null, List.of(), "nghĩa", "", null));
            return out;
        };
        service = new RoomService(registry, cards, now::get, new Random(7));
    }

    private Room create(UUID who, Visibility v) {
        return service.create(who, "Host", "🐱", v, all, "dojo");
    }

    private static void assertApi(int status, String code, Executable call) {
        ApiException e = assertThrows(ApiException.class, call);
        assertEquals(code, e.getCode());
        assertEquals(status, e.getStatus().value());
    }

    @Test
    void aNewRoomWaitsWithTheHostAndAShortCode() {
        Room room = create(host, Visibility.PUBLIC);
        assertEquals(4, room.code().length());
        assertTrue(room.code().chars().allMatch(c -> ALPHABET.indexOf(c) >= 0));
        assertEquals(RoomStatus.WAITING, room.status());
        assertEquals(1, room.players().size());
        assertEquals(host, room.players().get(0).studentId());
        assertEquals(host, room.hostId());
    }

    @Test
    void codesNeverCollide() {
        java.util.Set<String> codes = new java.util.HashSet<>();
        for (int i = 0; i < 40; i++) codes.add(create(UUID.randomUUID(), Visibility.PUBLIC).code());
        assertEquals(40, codes.size());
    }

    @Test
    void tooFewUsableWordsIsRefused() {
        usableCards = 4;
        assertApi(422, "NOT_ENOUGH_WORDS", () -> create(host, Visibility.PUBLIC));
    }

    @Test
    void noLessonAndNotAllIsRefused() {
        assertApi(422, "NOT_ENOUGH_WORDS",
                () -> service.create(host, "H", "a", Visibility.PUBLIC, new PvpSource(false, List.of()), null));
    }

    @Test
    void unknownThemeIsRefusedAndNullPicksOne() {
        assertApi(422, "INVALID_THEME", () -> service.create(host, "H", "a", Visibility.PUBLIC, all, "nope"));
        Room room = service.create(host, "H", "a", Visibility.PUBLIC, all, null);
        assertTrue(PvpThemes.IDS.contains(room.themeId()));
    }

    @Test
    void racingRoomsPickAStageAndOtherModesCannot() {
        Room coast = service.create(host, "H", "a", Visibility.PUBLIC, all, "coast", QuestionSettings.DEFAULT, RoomMode.RACING, null);
        assertEquals("coast", coast.themeId());
        Room random = service.create(UUID.randomUUID(), "H", "a", Visibility.PUBLIC, all, null, QuestionSettings.DEFAULT, RoomMode.RACING, null);
        assertTrue(PvpThemes.RACING_IDS.contains(random.themeId()));
        // An older client still sends a sàn đấu for a race: it is kept (the race screen maps it to a stage).
        Room legacy = service.create(UUID.randomUUID(), "H", "a", Visibility.PUBLIC, all, "dojo", QuestionSettings.DEFAULT, RoomMode.RACING, null);
        assertEquals("dojo", legacy.themeId());
        assertApi(422, "INVALID_THEME", () -> service.create(UUID.randomUUID(), "H", "a", Visibility.PUBLIC, all, "coast", QuestionSettings.DEFAULT, RoomMode.DUEL, null));
        Room duel = service.create(UUID.randomUUID(), "H", "a", Visibility.PUBLIC, all, null, QuestionSettings.DEFAULT, RoomMode.DUEL, null);
        assertTrue(PvpThemes.IDS.contains(duel.themeId()));
    }

    @Test
    void creatingWhileAlreadyInARoomIsRefused() {
        create(host, Visibility.PUBLIC);
        assertApi(409, "ALREADY_IN_ROOM", () -> create(host, Visibility.PRIVATE));
    }

    @Test
    void joinNormalisesTheCodeAndFillsTheRoom() {
        Room room = create(host, Visibility.PRIVATE);
        Room joined = service.join(" " + room.code().toLowerCase() + " ", guest, "Guest", "🐶");
        assertEquals(RoomStatus.LOBBY, joined.status());
        assertEquals(2, joined.players().size());
        assertEquals(guest, joined.players().get(1).studentId());
    }

    @Test
    void joinRefusesUnknownOwnFullAndStartedRooms() {
        assertApi(404, "ROOM_NOT_FOUND", () -> service.join("ZZZZ", guest, "G", "a"));
        Room room = create(host, Visibility.PUBLIC);
        assertApi(409, "CANNOT_JOIN_OWN_ROOM", () -> service.join(room.code(), host, "H", "a"));
        service.join(room.code(), guest, "G", "a");
        assertApi(409, "ROOM_FULL", () -> service.join(room.code(), third, "T", "a"));
        room.status(RoomStatus.IN_MATCH);
        assertApi(409, "MATCH_STARTED", () -> service.join(room.code(), third, "T", "a"));
    }

    @Test
    void joiningWhileInAnotherRoomIsRefused() {
        Room mine = create(host, Visibility.PUBLIC);
        Room other = create(third, Visibility.PUBLIC);
        service.join(mine.code(), guest, "G", "a");
        assertApi(409, "ALREADY_IN_ROOM", () -> service.join(other.code(), guest, "G", "a"));
    }

    @Test
    void theHostLeavingAWaitingRoomClosesIt() {
        Room room = create(host, Visibility.PUBLIC);
        service.leave(host);
        assertTrue(registry.find(room.code()).isEmpty());
        assertTrue(service.current(host).isEmpty());
    }

    @Test
    void aGuestLeavingTheLobbyReopensTheRoom() {
        Room room = create(host, Visibility.PUBLIC);
        service.join(room.code(), guest, "G", "a");
        service.leave(guest);
        assertEquals(RoomStatus.WAITING, room.status());
        assertEquals(1, room.players().size());
        assertEquals(host, room.players().get(0).studentId());
    }

    @Test
    void theHostLeavingTheLobbyHandsTheRoomToTheGuest() {
        Room room = create(host, Visibility.PUBLIC);
        service.join(room.code(), guest, "G", "a");
        service.leave(host);
        assertEquals(guest, room.hostId());
        assertEquals(RoomStatus.WAITING, room.status());
    }

    @Test
    void leavingDuringAMatchIsRefused() {
        Room room = create(host, Visibility.PUBLIC);
        service.join(room.code(), guest, "G", "a");
        room.status(RoomStatus.IN_MATCH);
        assertApi(409, "MATCH_STARTED", () -> service.leave(guest));
    }

    @Test
    void leavingWithNoRoomDoesNothing() {
        assertDoesNotThrow(() -> service.leave(host));
    }

    @Test
    void theListShowsOnlyPublicWaitingRoomsNewestFirst() {
        Room older = create(host, Visibility.PUBLIC);
        now.addAndGet(1_000);
        Room newer = create(guest, Visibility.PUBLIC);
        create(third, Visibility.PRIVATE);
        Room full = create(UUID.randomUUID(), Visibility.PUBLIC);
        service.join(full.code(), UUID.randomUUID(), "x", "a");
        assertEquals(List.of(newer.code(), older.code()), service.listPublicWaiting().stream().map(Room::code).toList());
    }

    @Test
    void staleWaitingRoomsExpireAndOthersStay() {
        Room waiting = create(host, Visibility.PUBLIC);
        Room lobby = create(guest, Visibility.PUBLIC);
        service.join(lobby.code(), third, "T", "a");
        now.addAndGet(MatchRules.ROOM_WAIT_EXPIRY_MS + 1);
        assertEquals(1, service.expireStale());
        assertTrue(registry.find(waiting.code()).isEmpty());
        assertTrue(registry.find(lobby.code()).isPresent());
    }

    @Test
    void theRoomKeepsTheHostsQuestionSettings() {
        QuestionSettings qs = QuestionSettings.parse(List.of("MEANING"), true);
        Room room = service.create(host, "Host", "x", Visibility.PUBLIC, all, "dojo", qs);
        assertEquals(qs, room.settings());
        assertEquals(QuestionSettings.DEFAULT, create(guest, Visibility.PUBLIC).settings());
    }

    @Test
    void audioOnlyNeedsNoRecordedFileBecauseTheWordIsSpoken() {
        QuestionSettings audioOnly = QuestionSettings.parse(List.of("AUDIO"), false);
        assertNotNull(service.create(host, "Host", "x", Visibility.PUBLIC, all, "dojo", audioOnly));
    }

    private Room audition(UUID who) {
        return service.create(who, "H", "x", Visibility.PUBLIC, all, "dojo", QuestionSettings.DEFAULT,
                RoomMode.AUDITION, new AuditionSong("s1", 100, 90));
    }

    @Test
    void aRacingRoomKeepsItsSongAndRunsWithoutOne() {
        Room withSong = service.create(host, "H", "x", Visibility.PUBLIC, all, "dojo", QuestionSettings.DEFAULT,
                RoomMode.RACING, new AuditionSong("s1", 123, 195));
        assertEquals("s1", withSong.song().id());
        Room silent = service.create(UUID.randomUUID(), "H", "x", Visibility.PUBLIC, all, "dojo", QuestionSettings.DEFAULT,
                RoomMode.RACING, null);
        assertNull(silent.song());
        Room bad = service.create(UUID.randomUUID(), "H", "x", Visibility.PUBLIC, all, "dojo", QuestionSettings.DEFAULT,
                RoomMode.RACING, new AuditionSong("s1", 400, 195));
        assertNull(bad.song());
    }

    @Test
    void anAuditionRoomTakesSixPlayersAndStaysListedUntilFull() {
        Room room = audition(host);
        assertEquals(RoomMode.AUDITION, room.mode());
        assertEquals(6, room.capacity());
        for (int i = 0; i < 5; i++) {
            service.join(room.code(), UUID.randomUUID(), "P" + i, "x");
            assertEquals(i < 4, service.listPublicWaiting().contains(room), "after " + (i + 2) + " players");
        }
        assertApi(409, "ROOM_FULL", () -> service.join(room.code(), UUID.randomUUID(), "late", "x"));
    }

    @Test
    void anAuditionRoomNeedsAValidSong() {
        assertApi(422, "INVALID_SONG", () -> service.create(host, "H", "x", Visibility.PUBLIC, all, "dojo",
                QuestionSettings.DEFAULT, RoomMode.AUDITION, null));
        assertApi(422, "INVALID_SONG", () -> service.create(host, "H", "x", Visibility.PUBLIC, all, "dojo",
                QuestionSettings.DEFAULT, RoomMode.AUDITION, new AuditionSong("s", 400, 90)));
    }

    @Test
    void aDuelRoomStillTakesOnlyTwo() {
        Room room = create(host, Visibility.PUBLIC);
        service.join(room.code(), guest, "G", "x");
        assertApi(409, "ROOM_FULL", () -> service.join(room.code(), third, "T", "x"));
        assertNull(room.song());
    }

    @Test
    void whenAnAuditionPlayerLeavesTheRoomStaysALobbyWhileTwoRemain() {
        Room room = audition(host);
        service.join(room.code(), guest, "G", "x");
        service.join(room.code(), third, "T", "x");
        service.leave(third);
        assertEquals(RoomStatus.LOBBY, room.status());
        service.leave(guest);
        assertEquals(RoomStatus.WAITING, room.status());
    }

    private void configure(Room room, UUID who, RoomMode mode, AuditionSong song) {
        service.configure(room, who, Visibility.PRIVATE, all, null, QuestionSettings.parse(List.of("MEANING"), true), mode, song);
    }

    @Test
    void theHostChangesTheGameWithoutANewRoomAndEveryoneReadiesAgain() {
        Room room = audition(host);
        service.join(room.code(), guest, "G", "x");
        room.setPlayers(room.players().stream().map(p -> p.withHero("zoro").withReady(true)).toList());
        String code = room.code();
        configure(room, host, RoomMode.RACING, null);
        assertEquals(code, room.code());
        assertEquals(RoomMode.RACING, room.mode());
        assertNull(room.song());
        assertTrue(PvpThemes.RACING_IDS.contains(room.themeId()));
        assertEquals(Visibility.PRIVATE, room.visibility());
        assertTrue(room.settings().choices());
        assertEquals(2, room.players().size());
        assertTrue(room.players().stream().noneMatch(RoomPlayer::ready));
        assertTrue(room.players().stream().allMatch(p -> "zoro".equals(p.heroId())));
    }

    @Test
    void settingsAreRefusedForGuestsRunningGamesDuelsBadSongsAndTooManyPlayers() {
        Room room = audition(host);
        service.join(room.code(), guest, "G", "x");
        assertApi(403, "HOST_ONLY", () -> configure(room, guest, RoomMode.RACING, null));
        assertApi(422, "INVALID_MODE", () -> configure(room, host, RoomMode.DUEL, null));
        assertApi(422, "INVALID_SONG", () -> configure(room, host, RoomMode.AUDITION, null));
        for (int i = 0; i < 3; i++) service.join(room.code(), UUID.randomUUID(), "P" + i, "x");
        assertApi(409, "TOO_MANY_PLAYERS", () -> configure(room, host, RoomMode.RACING, null));
        room.status(RoomStatus.IN_MATCH);
        assertApi(409, "MATCH_STARTED", () -> configure(room, host, RoomMode.AUDITION, new AuditionSong("s", 100, 90)));
        assertEquals(RoomMode.AUDITION, room.mode());
        assertEquals("s1", room.song().id());
    }

    @Test
    void leavingAFinishedAuditionKeepsTheRoomForTheOthers() {
        Room room = audition(host);
        service.join(room.code(), guest, "G", "x");
        room.status(RoomStatus.FINISHED);
        service.leave(host);
        assertTrue(registry.find(room.code()).isPresent());
        assertEquals(guest, room.hostId());
        assertEquals(RoomStatus.FINISHED, room.status());
        service.leave(guest);
        assertTrue(registry.find(room.code()).isEmpty());
    }

    @Test
    void aGuestLeavingDoesNotTakeTheRoomFromItsHost() {
        Room room = audition(host);
        service.join(room.code(), guest, "G", "x");
        service.join(room.code(), third, "T", "x");
        service.leave(host);
        assertEquals(guest, room.hostId());
        service.join(room.code(), host, "H", "x");
        service.leave(host);
        assertEquals(guest, room.hostId());
    }

    @Test
    void aReopenedRoomIsNotExpiredForItsAge() {
        Room room = audition(host);
        now.addAndGet(MatchRules.ROOM_WAIT_EXPIRY_MS + 1);
        room.status(RoomStatus.FINISHED);
        service.reopen(room);
        assertEquals(RoomStatus.WAITING, room.status());
        assertEquals(0, service.expireStale());
        now.addAndGet(MatchRules.ROOM_WAIT_EXPIRY_MS + 1);
        assertEquals(1, service.expireStale());
    }

    @Test
    void aRandomSongAndStageStayRandomAndAreDrawnAgainForTheNextGame() {
        Room room = audition(host);
        List<AuditionSong> pool = List.of(new AuditionSong("a", 100, 90), new AuditionSong("b", 120, 90), new AuditionSong("bad", 1, 1));
        configure(room, host, RoomMode.AUDITION, new AuditionSong("a", 100, 90, pool));
        for (String expected : List.of("b", "a", "b")) {
            room.status(RoomStatus.FINISHED);
            service.reopen(room);
            assertEquals(expected, room.song().id());
            assertTrue(room.song().random());
            assertTrue(room.randomTheme());
            assertTrue(PvpThemes.IDS.contains(room.themeId()));
        }
        assertEquals(120, room.song().bpm());
        assertEquals(true, MatchRunner.roomData(room).get("randomSong"));
        assertEquals(true, MatchRunner.roomData(room).get("randomTheme"));
    }

    @Test
    void aSongAndStagePickedByHandStayTheSameForTheNextGame() {
        Room room = audition(host);
        service.configure(room, host, Visibility.PRIVATE, all, "temple", QuestionSettings.DEFAULT, RoomMode.AUDITION, new AuditionSong("s", 100, 90));
        room.status(RoomStatus.FINISHED);
        service.reopen(room);
        assertEquals("s", room.song().id());
        assertEquals("temple", room.themeId());
        assertEquals(false, MatchRunner.roomData(room).get("randomSong"));
        assertEquals(false, MatchRunner.roomData(room).get("randomTheme"));
    }

    @Test
    void theSongsToDrawFromAreReadFromTheRequest() throws Exception {
        var req = new com.fasterxml.jackson.databind.ObjectMapper().readValue(
                "{\"all\":true,\"songId\":\"a\",\"songPool\":[{\"id\":\"a\",\"bpm\":100,\"durationSec\":90}]}",
                PvpController.CreateRoomRequest.class);
        assertEquals(List.of(new AuditionSong("a", 100, 90)), req.songPool());
    }

    @Test
    void everySongLengthTheLibraryHoldsIsAccepted() {
        assertTrue(new AuditionSong("waka", 127, 397).valid());
    }
}
