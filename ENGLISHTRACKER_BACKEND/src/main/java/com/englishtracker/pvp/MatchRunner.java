package com.englishtracker.pvp;

import com.englishtracker.common.ApiException;
import com.englishtracker.pvp.MatchEvent.AnswerRejected;
import com.englishtracker.pvp.MatchEvent.HintRevealed;
import com.englishtracker.pvp.MatchEvent.MatchEnded;
import com.englishtracker.pvp.MatchEvent.QuestionResolved;
import com.englishtracker.pvp.MatchResult.PlayerResult;
import com.englishtracker.pvp.MatchScheduler.Cancellable;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Random;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.LongSupplier;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;

/**
 * Runs duels: turns player actions into engine calls and engine events into messages. Every entry point takes the
 * room's monitor, so one room is only ever handled by one thread at a time.
 */
public class MatchRunner {
    private static final Logger log = LoggerFactory.getLogger(MatchRunner.class);
    private static final long TICK_MS = 50;
    private static final long ROOM_LINGER_MS = 60_000;
    private static final int MAX_HERO_ID = 64;

    private static final class Match {
        final UUID id = UUID.randomUUID();
        final Room room;
        final UUID a;
        final UUID b;
        final MatchEngine engine;
        final DeckDealer dealer;
        final Map<UUID, LatencyTracker> latency = new HashMap<>();
        final List<PlannedHint> revealed = new ArrayList<>();
        Question current;
        long questionStartedAt;
        Cancellable ticker;
        Cancellable nextQuestion;
        boolean ended;

        Match(Room room, UUID a, UUID b, DeckDealer dealer) {
            this.room = room;
            this.a = a;
            this.b = b;
            this.engine = new MatchEngine(a, b, room.settings().duelTimeoutMs());
            this.dealer = dealer;
            latency.put(a, new LatencyTracker());
            latency.put(b, new LatencyTracker());
        }
    }

    private final RoomRegistry rooms;
    private final RoomService roomService;
    private final CardSource cards;
    private final Broadcaster out;
    private final MatchScheduler scheduler;
    private final LongSupplier nowMs;
    private final PvpRewardService rewards;
    private final Random rng;
    private final Map<RoomMode, ModeRunner> modeRunners = new java.util.EnumMap<>(RoomMode.class);
    private final Map<String, Match> matches = new ConcurrentHashMap<>();
    private final Map<UUID, Cancellable> graceTimers = new ConcurrentHashMap<>();

    public MatchRunner(RoomRegistry rooms, RoomService roomService, CardSource cards, Broadcaster out,
                       MatchScheduler scheduler, LongSupplier nowMs, PvpRewardService rewards, Random rng) {
        this.rooms = rooms;
        this.roomService = roomService;
        this.cards = cards;
        this.out = out;
        this.scheduler = scheduler;
        this.nowMs = nowMs;
        this.rewards = rewards;
        this.rng = rng;
    }

    /** Audition rooms are run by their own runner; duel rooms never touch it. */
    public void audition(AuditionRunner runner) { modeRunners.put(RoomMode.AUDITION, runner); }

    public void racing(ModeRunner runner) { modeRunners.put(RoomMode.RACING, runner); }

    private ModeRunner modeRunner(Room room) { return modeRunners.get(room.mode()); }

    // ---- entry points -------------------------------------------------------------------------------------

    public void onConnected(UUID student) {
        Room room = roomOf(student);
        if (room == null) return;
        synchronized (room) {
            Cancellable timer = graceTimers.remove(student);
            if (timer != null) timer.cancel();
            setConnected(room, student, true);
            broadcastRoom(room);
            ModeRunner mr = modeRunner(room);
            if (mr != null) { mr.syncQuestion(room, student); return; }
            Match m = matches.get(room.code());
            if (m != null && !m.ended && m.engine.questionOpen()) syncQuestion(m, student);
        }
    }

    public void onDisconnected(UUID student) {
        Room room = roomOf(student);
        if (room == null) return;
        synchronized (room) {
            setConnected(room, student, false);
            broadcastRoom(room);
            Cancellable old = graceTimers.put(student,
                    scheduler.after(MatchRules.RECONNECT_GRACE_MS, () -> graceExpired(student)));
            if (old != null) old.cancel();
        }
    }

    public void onHero(UUID student, String heroId) {
        Room room = roomOf(student);
        if (room == null || heroId == null || heroId.isBlank() || heroId.length() > MAX_HERO_ID) return;
        synchronized (room) {
            if (room.status() != RoomStatus.WAITING && room.status() != RoomStatus.LOBBY) return;
            room.setPlayers(room.players().stream()
                    .map(p -> p.studentId().equals(student) && !heroId.equals(p.heroId()) ? p.withHero(heroId).withReady(false) : p)
                    .toList());
            broadcastRoom(room);
        }
    }

    public void onReady(UUID student, boolean ready) {
        Room room = roomOf(student);
        if (room == null) return;
        synchronized (room) {
            // Dancing and racing can be played alone, so a lone player may ready up while the room is still WAITING.
            boolean soloAllowed = room.status() == RoomStatus.WAITING && modeRunner(room) != null;
            if (room.status() != RoomStatus.LOBBY && !soloAllowed) return;
            room.setPlayers(room.players().stream()
                    .map(p -> p.studentId().equals(student) ? p.withReady(ready) : p).toList());
            broadcastRoom(room);
            ModeRunner mr = modeRunner(room);
            if (mr != null) { mr.maybeStart(room); return; }
            if (room.players().size() == 2 && room.players().stream().allMatch(RoomPlayer::ready)) startMatch(room);
        }
    }

    public void onAnswer(UUID student, String questionId, String text) {
        onAnswer(student, questionId, text, null);
    }

    public void onAnswer(UUID student, String questionId, String text, Long clientElapsedMs) {
        Room room = roomOf(student);
        if (room == null) return;
        synchronized (room) {
            ModeRunner mr = modeRunner(room);
            if (mr != null) { mr.onAnswer(room, student, questionId, text, clientElapsedMs); return; }
            Match m = matches.get(room.code());
            if (m == null || m.ended || m.current == null || !m.current.id().equals(questionId)) return;
            long latency = m.latency.get(student).oneWayMs();
            handle(m, m.engine.submit(student, text, nowMs.getAsLong(), latency));
        }
    }

    public void onRtt(UUID student, long rttMs) {
        Room room = roomOf(student);
        if (room == null) return;
        synchronized (room) {
            Match m = matches.get(room.code());
            if (m != null && m.latency.containsKey(student)) m.latency.get(student).recordRtt(rttMs);
        }
    }

    public void onLeave(UUID student) {
        Room room = roomOf(student);
        if (room == null) return;
        synchronized (room) {
            ModeRunner mr = modeRunner(room);
            if (mr != null && mr.running(room)) { mr.onLeave(room, student); return; }
            Match m = matches.get(room.code());
            if (m != null && !m.ended && (room.status() == RoomStatus.COUNTDOWN || room.status() == RoomStatus.IN_MATCH)) {
                handle(m, m.engine.forfeit(student));
                return;
            }
            leaveRoom(room, student);
        }
    }

    /**
     * A player goes back from the ranking to the waiting room. The first one reopens the room; the others keep looking
     * at the ranking until they follow or leave.
     */
    public Room returnToRoom(UUID student) {
        Room room = roomOf(student);
        if (room == null) throw roomGone();
        synchronized (room) {
            if (rooms.find(room.code()).isEmpty()) throw roomGone();
            if (room.status() == RoomStatus.FINISHED) {
                if (modeRunner(room) == null) {
                    throw new ApiException(HttpStatus.CONFLICT, "MATCH_ENDED", "Trận đấu này đã kết thúc.");
                }
                modeRunner(room).forget(room);
                roomService.reopen(room);
                broadcastRoom(room);
            }
            return room;
        }
    }

    /** The host changes the waiting room's settings, the game included. */
    public Room configure(UUID student, Visibility visibility, PvpSource source, String themeId, QuestionSettings settings,
                          RoomMode mode, AuditionSong song) {
        Room room = roomOf(student);
        if (room == null) throw roomGone();
        synchronized (room) {
            roomService.configure(room, student, visibility, source, themeId, settings, mode, song);
            broadcastRoom(room);
            return room;
        }
    }

    private static ApiException roomGone() {
        return new ApiException(HttpStatus.NOT_FOUND, "ROOM_NOT_FOUND", "Phòng này đã đóng.");
    }

    public void broadcastRoom(Room room) {
        ServerMessage msg = new ServerMessage("room", roomData(room));
        for (RoomPlayer p : room.players()) out.send(p.studentId(), msg);
    }

    // ---- match flow ---------------------------------------------------------------------------------------

    private void startMatch(Room room) {
        UUID a = room.players().get(0).studentId();
        UUID b = room.players().get(1).studentId();
        DeckDealer dealer;
        try {
            dealer = new DeckDealer(cards.cardsFor(room.source()), rng, room.settings(), room.wordHistory());
        } catch (IllegalArgumentException e) {
            room.setPlayers(room.players().stream().map(p -> p.withReady(false)).toList());
            broadcastRoom(room);
            sendBoth(room, new ServerMessage("error", Map.of("code", "NOT_ENOUGH_WORDS",
                    "message", "Phòng này chưa đủ từ để chơi.")));
            return;
        }
        Match m = new Match(room, a, b, dealer);
        matches.put(room.code(), m);
        room.status(RoomStatus.COUNTDOWN);
        broadcastRoom(room);
        sendBoth(room, new ServerMessage("countdown", Map.of("startsInMs", MatchRules.COUNTDOWN_MS)));
        scheduler.after(MatchRules.COUNTDOWN_MS, () -> {
            synchronized (room) {
                if (!m.ended) beginFirstQuestion(m);
            }
        });
    }

    private void beginFirstQuestion(Match m) {
        m.room.status(RoomStatus.IN_MATCH);
        broadcastRoom(m.room);
        startNextQuestion(m);
        m.ticker = scheduler.every(TICK_MS, () -> {
            synchronized (m.room) {
                if (!m.ended) handle(m, m.engine.tick(nowMs.getAsLong()));
            }
        });
    }

    private void startNextQuestion(Match m) {
        Question q = m.dealer.next();
        long now = nowMs.getAsLong();
        m.current = q;
        m.questionStartedAt = now;
        m.revealed.clear();
        sendBoth(m.room, new ServerMessage("question_start", questionStart(q.id(), m.engine.questionIndex() + 1,
                m.engine.questionTimeoutMs(), q.choices())));
        handle(m, m.engine.startQuestion(q, now));
    }

    private void handle(Match m, List<MatchEvent> events) {
        for (MatchEvent e : events) {
            if (e instanceof HintRevealed h) {
                m.revealed.add(h.hint());
                sendBoth(m.room, new ServerMessage("hint", hintData(h.questionId(), h.hint())));
            } else if (e instanceof AnswerRejected r) {
                Map<String, Object> d = new LinkedHashMap<>();
                d.put("questionId", r.questionId());
                d.put("playerId", r.player().toString());
                d.put("reason", r.reason().name());
                d.put("lockMs", r.lockMs());
                out.send(r.player(), new ServerMessage("answer_rejected", d));
            } else if (e instanceof QuestionResolved r) {
                m.current = null;
                sendBoth(m.room, new ServerMessage("question_result", resultData(r)));
                if (!m.engine.finished()) {
                    m.nextQuestion = scheduler.after(MatchRules.BETWEEN_QUESTIONS_MS, () -> {
                        synchronized (m.room) {
                            if (!m.ended) startNextQuestion(m);
                        }
                    });
                }
            } else if (e instanceof MatchEnded end) {
                finish(m, end);
            }
        }
    }

    private void finish(Match m, MatchEnded end) {
        m.ended = true;
        if (m.ticker != null) m.ticker.cancel();
        if (m.nextQuestion != null) m.nextQuestion.cancel();
        graceTimers.values().forEach(Cancellable::cancel);
        graceTimers.clear();

        Room room = m.room;
        List<PlayerResult> players = new ArrayList<>();
        for (RoomPlayer p : room.players()) {
            players.add(new PlayerResult(p.studentId(), p.heroId(), m.engine.hp(p.studentId()),
                    List.copyOf(m.engine.wonQuestionIds().getOrDefault(p.studentId(), List.of()))));
        }
        Map<UUID, PvpReward> paid = Map.of();
        try {
            paid = rewards.settle(new MatchResult(m.id, room.code(), Instant.ofEpochMilli(nowMs.getAsLong()),
                    end.reason(), end.winner(), players));
        } catch (RuntimeException e) {
            log.error("PvP settlement failed for match {}", m.id, e);
        }
        Map<String, Object> rewardData = new LinkedHashMap<>();
        for (Map.Entry<UUID, PvpReward> r : paid.entrySet()) {
            rewardData.put(r.getKey().toString(), Map.of("coins", r.getValue().coins(),
                    "cappedToday", r.getValue().cappedToday()));
        }
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("winnerId", end.winner() == null ? null : end.winner().toString());
        data.put("reason", end.reason().name());
        data.put("rewards", rewardData);
        room.status(RoomStatus.FINISHED);
        room.setPlayers(room.players().stream().map(p -> p.withReady(false)).toList());
        sendBoth(room, new ServerMessage("match_end", data));
        broadcastRoom(room);
        scheduler.after(ROOM_LINGER_MS, () -> {
            matches.remove(room.code());
            rooms.remove(room.code());
        });
    }

    private void graceExpired(UUID student) {
        graceTimers.remove(student);
        Room room = roomOf(student);
        if (room == null) return;
        synchronized (room) {
            boolean stillAway = room.players().stream()
                    .anyMatch(p -> p.studentId().equals(student) && !p.connected());
            if (!stillAway) return;
            ModeRunner mr = modeRunner(room);
            if (mr != null && mr.running(room)) { mr.onLeave(room, student); return; }
            Match m = matches.get(room.code());
            if (m != null && !m.ended && (room.status() == RoomStatus.COUNTDOWN || room.status() == RoomStatus.IN_MATCH)) {
                handle(m, m.engine.forfeit(student));
            } else {
                leaveRoom(room, student);
            }
        }
    }

    private void leaveRoom(Room room, UUID student) {
        try {
            roomService.leave(student);
        } catch (ApiException e) {
            return;
        }
        if (rooms.find(room.code()).isPresent()) broadcastRoom(room);
    }

    // ---- helpers ------------------------------------------------------------------------------------------

    private Room roomOf(UUID student) {
        Optional<Room> r = rooms.findByPlayer(student);
        return r.orElse(null);
    }

    private void setConnected(Room room, UUID student, boolean connected) {
        room.setPlayers(room.players().stream()
                .map(p -> p.studentId().equals(student) ? p.withConnected(connected) : p).toList());
    }

    private void sendBoth(Room room, ServerMessage msg) {
        for (RoomPlayer p : room.players()) out.send(p.studentId(), msg);
    }

    private void syncQuestion(Match m, UUID student) {
        long remaining = Math.max(0, m.engine.questionTimeoutMs() - (nowMs.getAsLong() - m.questionStartedAt));
        out.send(student, new ServerMessage("question_start", questionStart(m.current.id(), m.engine.questionIndex(), remaining, m.current.choices())));
        for (PlannedHint h : m.revealed) out.send(student, new ServerMessage("hint", hintData(m.current.id(), h)));
        Map<String, Object> state = new LinkedHashMap<>();
        state.put("hp", idMap(m, true));
        state.put("streak", idMap(m, false));
        state.put("questionIndex", m.engine.questionIndex());
        out.send(student, new ServerMessage("state", state));
    }

    private static Map<String, Object> questionStart(String id, int index, long timeoutMs, List<String> choices) {
        Map<String, Object> d = new LinkedHashMap<>();
        d.put("questionId", id);
        d.put("index", index);
        d.put("timeoutMs", timeoutMs);
        if (choices != null && !choices.isEmpty()) d.put("choices", choices);
        return d;
    }

    private static Map<String, Object> hintData(String questionId, PlannedHint h) {
        Map<String, Object> d = new LinkedHashMap<>();
        d.put("questionId", questionId);
        d.put("tier", h.tier());
        d.put("kind", h.kind().name());
        d.put("text", h.text());
        d.put("audioUrl", h.audioUrl());
        return d;
    }

    private static Map<String, Object> resultData(QuestionResolved r) {
        Map<String, Object> d = new LinkedHashMap<>();
        d.put("questionId", r.questionId());
        d.put("winnerId", r.winner() == null ? null : r.winner().toString());
        d.put("tier", r.tier());
        d.put("damage", r.damage());
        d.put("ulti", r.ulti());
        d.put("answer", r.answer());
        d.put("hp", stringKeys(r.hp()));
        d.put("streak", stringKeys(r.streak()));
        return d;
    }

    private static Map<String, Object> stringKeys(Map<UUID, Integer> in) {
        Map<String, Object> out = new LinkedHashMap<>();
        in.forEach((k, v) -> out.put(k.toString(), v));
        return out;
    }

    private Map<String, Object> idMap(Match m, boolean hp) {
        Map<String, Object> d = new LinkedHashMap<>();
        for (UUID p : List.of(m.a, m.b)) d.put(p.toString(), hp ? m.engine.hp(p) : m.engine.streak(p));
        return d;
    }

    public static Map<String, Object> roomData(Room room) {
        Map<String, Object> source = new LinkedHashMap<>();
        source.put("all", room.source().all());
        source.put("assignmentIds", room.source().assignmentIds());
        List<Map<String, Object>> players = new ArrayList<>();
        for (RoomPlayer p : room.players()) {
            Map<String, Object> d = new LinkedHashMap<>();
            d.put("studentId", p.studentId().toString());
            d.put("name", p.name());
            d.put("avatar", p.avatar());
            d.put("heroId", p.heroId());
            d.put("ready", p.ready());
            d.put("connected", p.connected());
            players.add(d);
        }
        Map<String, Object> d = new LinkedHashMap<>();
        d.put("code", room.code());
        d.put("status", room.status().name());
        d.put("hostId", room.hostId().toString());
        d.put("visibility", room.visibility().name());
        d.put("themeId", room.themeId());
        d.put("randomTheme", room.randomTheme());
        d.put("mode", room.mode().name());
        if (room.song() != null) {
            d.put("song", Map.of("id", room.song().id(), "bpm", room.song().bpm(), "durationSec", room.song().durationSec()));
            d.put("randomSong", room.song().random());
        }
        d.put("source", source);
        Map<String, Object> settings = new LinkedHashMap<>();
        settings.put("hints", room.settings().hints().stream().map(Enum::name).toList());
        settings.put("choices", room.settings().choices());
        settings.put("pace", room.settings().pace().name());
        if (room.settings().wordSeconds() != null) settings.put("wordSeconds", room.settings().wordSeconds());
        if (room.settings().questionCount() != null) settings.put("questionCount", room.settings().questionCount());
        d.put("settings", settings);
        d.put("players", players);
        return d;
    }
}
