package com.englishtracker.pvp;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

/** A duel room. Mutable: callers must hold {@link RoomService}'s lock or the match runner's per-room lock. */
public final class Room {
    private final String code;
    private UUID hostId;
    private Visibility visibility;
    private PvpSource source;
    private String themeId;
    /** The host left the stage to chance: every game gets a freshly drawn one. */
    private boolean randomTheme;
    private final long createdAtMs;
    /** Since when nothing has happened in the waiting room; an idle one is closed after a while. */
    private long idleSinceMs;
    private RoomStatus status = RoomStatus.WAITING;
    private List<RoomPlayer> players = new ArrayList<>();
    private QuestionSettings settings;
    private RoomMode mode;
    private AuditionSong song;
    private final WordHistory wordHistory = new WordHistory();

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
        this.idleSinceMs = createdAtMs;
    }

    /** The host changes what the room plays; the code, the host and the players stay. */
    void configure(Visibility visibility, PvpSource source, String themeId, QuestionSettings settings, RoomMode mode, AuditionSong song) {
        this.visibility = visibility;
        this.source = source;
        this.themeId = themeId;
        this.settings = settings;
        this.mode = mode;
        this.song = song;
    }

    /** The stage and song drawn for the next game; the host's settings stay as they are. */
    void redraw(String themeId, AuditionSong song) {
        this.themeId = themeId;
        this.song = song;
    }

    public String code() { return code; }
    public UUID hostId() { return hostId; }
    public void hostId(UUID id) { this.hostId = id; }
    public Visibility visibility() { return visibility; }
    public PvpSource source() { return source; }
    public String themeId() { return themeId; }
    public boolean randomTheme() { return randomTheme; }
    public void randomTheme(boolean random) { this.randomTheme = random; }
    public QuestionSettings settings() { return settings; }
    public RoomMode mode() { return mode; }
    public AuditionSong song() { return song; }
    WordHistory wordHistory() { return wordHistory; }
    public int capacity() { return mode.capacity(); }
    public long createdAtMs() { return createdAtMs; }
    public long idleSinceMs() { return idleSinceMs; }
    public void idleSinceMs(long at) { this.idleSinceMs = at; }
    public RoomStatus status() { return status; }
    public void status(RoomStatus s) { this.status = s; }
    public List<RoomPlayer> players() { return Collections.unmodifiableList(players); }
    public void setPlayers(List<RoomPlayer> p) { this.players = new ArrayList<>(p); }
}
