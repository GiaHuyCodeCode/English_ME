package com.englishtracker.pvp;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

/** A duel room. Mutable: callers must hold {@link RoomService}'s lock or the match runner's per-room lock. */
public final class Room {
    private final String code;
    private UUID hostId;
    private final Visibility visibility;
    private final PvpSource source;
    private final String themeId;
    private final long createdAtMs;
    private RoomStatus status = RoomStatus.WAITING;
    private List<RoomPlayer> players = new ArrayList<>();
    private final QuestionSettings settings;
    private final RoomMode mode;
    private final AuditionSong song;

    public Room(String code, UUID hostId, Visibility visibility, PvpSource source, String themeId, long createdAtMs) {
        this(code, hostId, visibility, source, themeId, createdAtMs, QuestionSettings.DEFAULT);
    }

    public Room(String code, UUID hostId, Visibility visibility, PvpSource source, String themeId, long createdAtMs,
                QuestionSettings settings) {
        this(code, hostId, visibility, source, themeId, createdAtMs, settings, RoomMode.DUEL, null);
    }

    public Room(String code, UUID hostId, Visibility visibility, PvpSource source, String themeId, long createdAtMs,
                QuestionSettings settings, RoomMode mode, AuditionSong song) {
        this.mode = mode;
        this.song = song;
        this.settings = settings;
        this.code = code;
        this.hostId = hostId;
        this.visibility = visibility;
        this.source = source;
        this.themeId = themeId;
        this.createdAtMs = createdAtMs;
    }

    public String code() { return code; }
    public UUID hostId() { return hostId; }
    public void hostId(UUID id) { this.hostId = id; }
    public Visibility visibility() { return visibility; }
    public PvpSource source() { return source; }
    public String themeId() { return themeId; }
    public QuestionSettings settings() { return settings; }
    public RoomMode mode() { return mode; }
    public AuditionSong song() { return song; }
    public int capacity() { return mode.capacity(); }
    public long createdAtMs() { return createdAtMs; }
    public RoomStatus status() { return status; }
    public void status(RoomStatus s) { this.status = s; }
    public List<RoomPlayer> players() { return Collections.unmodifiableList(players); }
    public void setPlayers(List<RoomPlayer> p) { this.players = new ArrayList<>(p); }
}
