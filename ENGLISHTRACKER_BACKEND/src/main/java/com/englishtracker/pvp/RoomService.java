package com.englishtracker.pvp;

import com.englishtracker.common.ApiException;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Random;
import java.util.UUID;
import java.util.function.LongSupplier;
import org.springframework.http.HttpStatus;

/** Creating, joining, listing and leaving rooms. Methods are synchronised: rooms are few and operations are tiny. */
public class RoomService {
    static final String CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
    static final int CODE_LENGTH = 4;
    static final int MIN_USABLE_WORDS = 5;

    private final RoomRegistry registry;
    private final CardSource cards;
    private final LongSupplier nowMs;
    private final Random rng;

    public RoomService(RoomRegistry registry, CardSource cards, LongSupplier nowMs, Random rng) {
        this.registry = registry;
        this.cards = cards;
        this.nowMs = nowMs;
        this.rng = rng;
    }

    public Room create(UUID host, String name, String avatar, Visibility visibility, PvpSource source, String themeId) {
        return create(host, name, avatar, visibility, source, themeId, QuestionSettings.DEFAULT);
    }

    public Room create(UUID host, String name, String avatar, Visibility visibility, PvpSource source,
                       String themeId, QuestionSettings settings) {
        return create(host, name, avatar, visibility, source, themeId, settings, RoomMode.DUEL, null);
    }

    public synchronized Room create(UUID host, String name, String avatar, Visibility visibility, PvpSource source,
                                    String themeId, QuestionSettings settings, RoomMode mode, AuditionSong song) {
        requireSong(mode, song);
        if (registry.findByPlayer(host).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "ALREADY_IN_ROOM", "Bạn đang ở trong một phòng khác.");
        }
        String theme = resolveTheme(mode, themeId);
        requireWords(source, settings);
        Room room = new Room(freshCode(), host, visibility, source, theme, nowMs.getAsLong(), settings, mode, songFor(mode, song));
        room.randomTheme(themeId == null);
        room.setPlayers(List.of(new RoomPlayer(host, name, avatar, null, false, true)));
        registry.put(room);
        return room;
    }

    /**
     * The host changes what a waiting Audition or Racing room plays, the game itself included. Everyone has to ready up
     * again, because they agreed to the old settings. The caller holds the room's monitor.
     */
    public synchronized void configure(Room room, UUID student, Visibility visibility, PvpSource source, String themeId,
                                       QuestionSettings settings, RoomMode mode, AuditionSong song) {
        if (!room.hostId().equals(student)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "HOST_ONLY", "Chỉ chủ phòng mới đổi được cài đặt.");
        }
        if (room.status() != RoomStatus.WAITING && room.status() != RoomStatus.LOBBY) {
            throw new ApiException(HttpStatus.CONFLICT, "MATCH_STARTED", "Trận đấu đã bắt đầu.");
        }
        if (mode == RoomMode.DUEL || room.mode() == RoomMode.DUEL) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "INVALID_MODE", "Phòng này chỉ đổi được giữa Audition và Đua xe.");
        }
        if (room.players().size() > mode.capacity()) {
            throw new ApiException(HttpStatus.CONFLICT, "TOO_MANY_PLAYERS",
                    "Chế độ này chỉ dành cho tối đa " + mode.capacity() + " người.");
        }
        requireSong(mode, song);
        String theme = resolveTheme(mode, themeId);
        requireWords(source, settings);
        room.configure(visibility, source, theme, settings, mode, songFor(mode, song));
        room.randomTheme(themeId == null);
        room.setPlayers(room.players().stream().map(p -> p.withReady(false)).toList());
        room.idleSinceMs(nowMs.getAsLong());
    }

    /**
     * Turns a finished room back into a waiting room with the same players and settings. What the host left to chance
     * (song, stage) stays on chance and is drawn again for the next game. The caller holds the room's monitor.
     */
    public synchronized void reopen(Room room) {
        if (room.status() != RoomStatus.FINISHED) return;
        room.redraw(room.randomTheme() ? resolveTheme(room.mode(), null) : room.themeId(),
                room.song() == null ? null : room.song().next(rng));
        room.setPlayers(room.players().stream().map(p -> p.withReady(false)).toList());
        room.status(room.players().size() >= 2 ? RoomStatus.LOBBY : RoomStatus.WAITING);
        room.idleSinceMs(nowMs.getAsLong());
    }

    private static void requireSong(RoomMode mode, AuditionSong song) {
        if (mode == RoomMode.AUDITION && (song == null || !song.valid())) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "INVALID_SONG", "Bài hát không hợp lệ.");
        }
    }

    private static AuditionSong songFor(RoomMode mode, AuditionSong song) {
        return mode == RoomMode.AUDITION || (mode == RoomMode.RACING && song != null && song.valid()) ? song : null;
    }

    private String resolveTheme(RoomMode mode, String themeId) {
        boolean racing = mode == RoomMode.RACING;
        // Racing also keeps the older sàn đấu ids so a stale client can still open a race; the race screen maps them to a stage.
        if (themeId != null && !PvpThemes.IDS.contains(themeId) && !(racing && PvpThemes.RACING_IDS.contains(themeId))) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "INVALID_THEME", "Đấu trường không hợp lệ.");
        }
        List<String> pool = racing ? PvpThemes.RACING_IDS : PvpThemes.IDS;
        return themeId != null ? themeId : pool.get(rng.nextInt(pool.size()));
    }

    private void requireWords(PvpSource source, QuestionSettings settings) {
        long usable = (!source.all() && source.assignmentIds().isEmpty()) ? 0
                : cards.cardsFor(source).stream().filter(c -> DeckDealer.usable(c, settings)).count();
        if (usable < MIN_USABLE_WORDS) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "NOT_ENOUGH_WORDS",
                    "Cần ít nhất " + MIN_USABLE_WORDS + " từ dùng được để mở phòng.");
        }
    }

    public synchronized Room join(String rawCode, UUID student, String name, String avatar) {
        String code = rawCode == null ? "" : rawCode.replaceAll("\\s+", "").toUpperCase(Locale.ROOT);
        Room room = registry.find(code).orElseThrow(() ->
                new ApiException(HttpStatus.NOT_FOUND, "ROOM_NOT_FOUND", "Không tìm thấy phòng này."));
        if (room.players().stream().anyMatch(p -> p.studentId().equals(student))) {
            throw new ApiException(HttpStatus.CONFLICT, "CANNOT_JOIN_OWN_ROOM", "Bạn đang ở trong phòng này rồi.");
        }
        if (registry.findByPlayer(student).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "ALREADY_IN_ROOM", "Bạn đang ở trong một phòng khác.");
        }
        if (room.status() != RoomStatus.WAITING && room.status() != RoomStatus.LOBBY) {
            throw new ApiException(HttpStatus.CONFLICT, "MATCH_STARTED", "Trận đấu đã bắt đầu.");
        }
        if (room.players().size() >= room.capacity()) {
            throw new ApiException(HttpStatus.CONFLICT, "ROOM_FULL", "Phòng đã đủ người.");
        }
        List<RoomPlayer> players = new java.util.ArrayList<>(room.players());
        players.add(new RoomPlayer(student, name, avatar, null, false, true));
        room.setPlayers(players);
        room.status(RoomStatus.LOBBY);
        return room;
    }

    public synchronized List<Room> listPublicWaiting() {
        return registry.all().stream()
                .filter(r -> r.visibility() == Visibility.PUBLIC
                        && (r.status() == RoomStatus.WAITING || r.status() == RoomStatus.LOBBY)
                        && r.players().size() < r.capacity())
                .sorted(Comparator.comparingLong(Room::createdAtMs).reversed())
                .toList();
    }

    public synchronized Optional<Room> current(UUID student) {
        return registry.findByPlayer(student);
    }

    /** Leaves a room that has not started. A finished duel is closed; a finished Audition or race stays for those who want another go. */
    public synchronized void leave(UUID student) {
        Optional<Room> found = registry.findByPlayer(student);
        if (found.isEmpty()) return;
        Room room = found.get();
        if (room.status() == RoomStatus.COUNTDOWN || room.status() == RoomStatus.IN_MATCH) {
            throw new ApiException(HttpStatus.CONFLICT, "MATCH_STARTED", "Trận đang diễn ra, không thể rời phòng.");
        }
        List<RoomPlayer> rest = room.players().stream().filter(p -> !p.studentId().equals(student))
                .map(p -> p.withReady(false)).toList();
        if (rest.isEmpty() || (room.status() == RoomStatus.FINISHED && room.mode() == RoomMode.DUEL)) {
            registry.remove(room.code());
            return;
        }
        room.setPlayers(rest);
        room.hostId(rest.stream().anyMatch(p -> p.studentId().equals(room.hostId())) ? room.hostId() : rest.get(0).studentId());
        if (room.status() == RoomStatus.FINISHED) return;
        room.idleSinceMs(nowMs.getAsLong());
        room.status(rest.size() >= 2 ? RoomStatus.LOBBY : RoomStatus.WAITING);
    }

    public synchronized int expireStale() {
        long now = nowMs.getAsLong();
        List<Room> stale = registry.all().stream()
                .filter(r -> r.status() == RoomStatus.WAITING && now - r.idleSinceMs() > MatchRules.ROOM_WAIT_EXPIRY_MS)
                .toList();
        stale.forEach(r -> registry.remove(r.code()));
        return stale.size();
    }

    private String freshCode() {
        String code;
        do {
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < CODE_LENGTH; i++) sb.append(CODE_ALPHABET.charAt(rng.nextInt(CODE_ALPHABET.length())));
            code = sb.toString();
        } while (registry.find(code).isPresent());
        return code;
    }
}
