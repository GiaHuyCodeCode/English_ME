package com.englishtracker.pvp;

import com.englishtracker.pvp.AuditionEngine.SubmitResult;
import com.englishtracker.pvp.MatchScheduler.Cancellable;
import com.englishtracker.pvp.RacingEngine.CornerOutcome;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Consumer;
import java.util.function.LongSupplier;

/**
 * Runs Racing rooms: a countdown, then every racer runs the same corners on a clock of their own: a cruise to the
 * corner (no input), the corner's word, and straight on to the next cruise the moment the word is answered. Nobody
 * waits for anybody else; the race ends once every racer is home. The clock is the server's; clients animate each racer
 * from the cruise length they are told.
 */
public class RacingRunner implements ModeRunner {
    static final long CRUISE_MS = 4_500;
    /** After a right word the racer swings round the bend before the next cruise starts. */
    static final long DRIFT_MS = 2_400;
    /** After a miss the racer is thrown back off the obstacle before the next cruise starts. */
    static final long CRASH_MS = 900;
    static final long WINDOW_MS = 9_000;
    /** How long the ranking keeps the room open for anyone who wants to go back to the waiting room. */
    static final long ROOM_LINGER_MS = 300_000;

    private static final class Race {
        final Room room;
        final RacingEngine engine;
        final int corners;
        final DeckDealer dealer;
        final Map<UUID, String> names = new LinkedHashMap<>();
        long start;
        final long windowMs;
        /** The words, drawn once so every racer meets the same word at the same corner. */
        final List<Question> words = new ArrayList<>();
        final Map<UUID, Long> windowStartedAt = new ConcurrentHashMap<>();
        final Map<UUID, PlannedHint> shown = new ConcurrentHashMap<>();
        /** The kind each racer was last tested with, so the next word is tested another way. */
        final Map<UUID, HintKind> lastKind = new ConcurrentHashMap<>();
        /** Where each racer is in their own cycle, for a player who reconnects. */
        final Map<UUID, Long> cruiseEndsAt = new ConcurrentHashMap<>();
        final List<Cancellable> timers = new ArrayList<>();
        boolean ended;
        /** The closing standings, kept so a player who reconnects after the race still gets them. */
        ServerMessage endMessage;
        /** A room started with one player is a solo run: it only ends when that player leaves. */
        boolean solo;

        Race(Room room, RacingEngine engine, DeckDealer dealer) {
            this.room = room;
            this.engine = engine;
            this.corners = engine.corners();
            this.dealer = dealer;
            this.windowMs = room.settings().racingWindowMs();
        }

        Question word(int corner) {
            while (words.size() <= corner) words.add(dealer.next());
            return words.get(corner);
        }
    }

    private final RoomRegistry rooms;
    private final CardSource cards;
    private final Broadcaster out;
    private final MatchScheduler scheduler;
    private final LongSupplier nowMs;
    private final Random rng;
    private final Consumer<Room> roomBroadcast;
    private final Map<String, Race> races = new ConcurrentHashMap<>();

    public RacingRunner(RoomRegistry rooms, CardSource cards, Broadcaster out, MatchScheduler scheduler,
                        LongSupplier nowMs, Random rng, Consumer<Room> roomBroadcast) {
        this.rooms = rooms;
        this.cards = cards;
        this.out = out;
        this.scheduler = scheduler;
        this.nowMs = nowMs;
        this.rng = rng;
        this.roomBroadcast = roomBroadcast;
    }

    @Override
    public boolean running(Room room) {
        Race r = races.get(room.code());
        return r != null && !r.ended;
    }

    @Override
    public void maybeStart(Room room) {
        synchronized (room) {
            if (races.containsKey(room.code()) || (room.status() != RoomStatus.LOBBY && room.status() != RoomStatus.WAITING)) return;
            List<RoomPlayer> players = room.players();
            if (players.isEmpty() || !players.stream().allMatch(RoomPlayer::ready)) return;
            DeckDealer dealer;
            try {
                dealer = new DeckDealer(cards.cardsFor(room.source()), rng, room.settings(), room.wordHistory());
            } catch (IllegalArgumentException e) {
                room.setPlayers(players.stream().map(p -> p.withReady(false)).toList());
                roomBroadcast.accept(room);
                sendAll(room, new ServerMessage("error", Map.of("code", "NOT_ENOUGH_WORDS",
                        "message", "Phòng này chưa đủ từ để chơi.")));
                return;
            }
            Race r = new Race(room, new RacingEngine(players.stream().map(RoomPlayer::studentId).toList(), rng,
                    RacingEngine.cornersFor(room.settings().questionsFor(dealer.size()))), dealer);
            for (RoomPlayer p : players) r.names.put(p.studentId(), p.name());
            r.solo = players.size() == 1;
            races.put(room.code(), r);
            room.status(RoomStatus.COUNTDOWN);
            roomBroadcast.accept(room);
            sendAll(room, new ServerMessage("countdown", Map.of("startsInMs", MatchRules.COUNTDOWN_MS)));
            r.start = nowMs.getAsLong() + MatchRules.COUNTDOWN_MS;
            at(r, r.start, () -> begin(r));
        }
    }

    private void begin(Race r) {
        r.room.status(RoomStatus.IN_MATCH);
        roomBroadcast.accept(r.room);
        Map<String, Object> d = new LinkedHashMap<>();
        d.put("corners", r.corners);
        d.put("cruiseMs", CRUISE_MS);
        d.put("windowMs", r.windowMs);
        d.put("trackLength", RacingEngine.TRACK_LENGTH);
        d.put("mysteryCorners", r.engine.mysteryCorners());
        sendAll(r.room, new ServerMessage("race_start", d));
        for (RoomPlayer p : r.room.players()) cruise(r, p.studentId(), CRUISE_MS);
    }

    /** One racer runs to their next corner (or the finish line); the word opens when the cruise is over. */
    private void cruise(Race r, UUID who, long cruiseMs) {
        if (r.ended || r.engine.removed(who)) return;
        r.shown.remove(who);
        r.cruiseEndsAt.put(who, nowMs.getAsLong() + cruiseMs);
        sendAll(r.room, new ServerMessage("race_cruise", cruiseData(r, who, cruiseMs)));
        if (r.engine.finished(who)) {
            r.engine.arrive(who, nowMs.getAsLong() + cruiseMs);
            // The last racer's run to the line is still on screen: the ranking follows once it is over.
            at(r, nowMs.getAsLong() + cruiseMs, () -> { if (r.engine.allFinished()) finish(r); });
            return;
        }
        at(r, nowMs.getAsLong() + cruiseMs, () -> openWindow(r, who));
    }

    private Map<String, Object> cruiseData(Race r, UUID who, long cruiseMs) {
        Map<String, Object> positions = new LinkedHashMap<>();
        for (RoomPlayer p : r.room.players()) positions.put(p.studentId().toString(), r.engine.position(p.studentId()));
        Map<String, Object> d = new LinkedHashMap<>();
        d.put("playerId", who.toString());
        d.put("corner", r.engine.corner(who));
        d.put("cruiseMs", cruiseMs);
        d.put("positions", positions);
        return d;
    }

    private void openWindow(Race r, UUID who) {
        if (r.engine.removed(who)) return;
        int corner = r.engine.corner(who);
        Question q = r.word(corner);
        long now = nowMs.getAsLong();
        r.windowStartedAt.put(who, now);
        r.cruiseEndsAt.remove(who);
        r.engine.open(who, q, now, r.windowMs);
        PlannedHint shown = HintPlanner.choose(q.hints(), r.lastKind.get(who), rng);
        if (shown != null) { r.shown.put(who, shown); r.lastKind.put(who, shown.kind()); } else r.shown.remove(who);
        sendAll(r.room, new ServerMessage("race_window", windowData(r, who, r.windowMs, 0)));
        out.send(who, new ServerMessage("question_start", questionData(q, corner, r.windowMs)));
        if (shown != null) out.send(who, new ServerMessage("hint", hintData(q.id(), shown)));
        at(r, now + r.windowMs, () -> closeWindow(r, who, corner));
    }

    private Map<String, Object> windowData(Race r, UUID who, long windowMs, long elapsedMs) {
        Map<String, Object> d = new LinkedHashMap<>();
        d.put("playerId", who.toString());
        d.put("corner", r.engine.corner(who));
        d.put("windowMs", windowMs);
        d.put("elapsedMs", elapsedMs);
        return d;
    }

    private Map<String, Object> questionData(Question q, int corner, long timeoutMs) {
        Map<String, Object> d = new LinkedHashMap<>();
        d.put("questionId", q.id());
        d.put("index", corner + 1);
        d.put("timeoutMs", timeoutMs);
        if (!q.choices().isEmpty()) d.put("choices", q.choices());
        return d;
    }

    /** The racer's word is over (answered, or out of time): score it, tell everyone, and start their next cruise. */
    private static Map<String, Object> learnData(String questionId, CardData c) {
        Map<String, Object> d = new LinkedHashMap<>();
        d.put("questionId", questionId);
        d.put("word", c.word() == null ? "" : c.word().trim());
        d.put("phonetic", c.phonetic());
        d.put("synonyms", c.synonyms() == null ? List.of() : c.synonyms());
        d.put("example", c.example());
        d.put("meaning", c.meaning());
        d.put("audioUrl", c.audioUrl());
        return d;
    }

    private void closeWindow(Race r, UUID who, int corner) {
        if (r.engine.removed(who) || !r.engine.isOpen(who) || r.engine.corner(who) != corner) return;
        Question q = r.word(corner);
        CornerOutcome o = r.engine.closeCorner(who);
        r.windowStartedAt.remove(who);
        Map<String, Object> row = new LinkedHashMap<>();
        row.put("playerId", o.player().toString());
        row.put("judgment", o.judgment().name());
        row.put("delta", o.delta());
        row.put("combo", o.combo());
        row.put("item", o.item() == null ? null : o.item().name());
        row.put("position", r.engine.checkpoint(o.player(), corner));
        // The word is only revealed to the racer it belongs to: the others have not reached it yet.
        Map<String, Object> own = new LinkedHashMap<>();
        own.put("corner", corner);
        own.put("playerId", who.toString());
        own.put("questionId", q.id());
        own.put("answer", q.card().word());
        own.put("results", List.of(row));
        Map<String, Object> others = new LinkedHashMap<>(own);
        others.put("questionId", null);
        others.put("answer", null);
        for (RoomPlayer p : r.room.players()) {
            out.send(p.studentId(), new ServerMessage("race_corner", p.studentId().equals(who) ? own : others));
        }
        long pause = o.judgment() == AuditionEngine.Judgment.MISS ? CRASH_MS : DRIFT_MS;
        // The box's time change is read when the cruise starts, so a slow prize drawn during the drift still counts.
        at(r, nowMs.getAsLong() + pause, () -> cruise(r, who, CRUISE_MS + r.engine.takeCruiseShift(who)));
    }

    @Override
    public void onAnswer(Room room, UUID student, String questionId, String text) {
        synchronized (room) {
            Race r = races.get(room.code());
            if (r == null || r.ended || r.engine.removed(student) || !r.engine.isOpen(student)) return;
            Question q = r.word(r.engine.corner(student));
            if (!q.id().equals(questionId)) return;
            SubmitResult res = r.engine.submit(student, text, nowMs.getAsLong());
            switch (res.kind()) {
                case ACCEPTED -> {
                    Map<String, Object> d = new LinkedHashMap<>();
                    d.put("questionId", questionId);
                    d.put("playerId", student.toString());
                    d.put("corner", r.engine.corner(student));
                    d.put("judgment", res.outcome().judgment().name());
                    d.put("elapsedMs", nowMs.getAsLong() - r.windowStartedAt.get(student));
                    sendAll(room, new ServerMessage("race_judgment", d));
                    // A right word closes the racer's corner at once: they drift round the bend and run on.
                    Question done = r.word(r.engine.corner(student));
                    out.send(student, new ServerMessage("audition_learn", learnData(questionId, done.card())));
                    closeWindow(r, student, r.engine.corner(student));
                }
                case WRONG, LOCKED -> {
                    if (res.kind() == SubmitResult.Kind.WRONG) {
                        sendAll(room, new ServerMessage("race_wrong", Map.of("questionId", questionId,
                                "playerId", student.toString(), "corner", r.engine.corner(student))));
                    }
                    Map<String, Object> d = new LinkedHashMap<>();
                    d.put("questionId", questionId);
                    d.put("playerId", student.toString());
                    d.put("reason", res.kind().name());
                    d.put("lockMs", res.kind() == SubmitResult.Kind.WRONG ? res.lockMs() : 0);
                    out.send(student, new ServerMessage("answer_rejected", d));
                }
                default -> { }
            }
        }
    }

    @Override
    public void syncQuestion(Room room, UUID student) {
        synchronized (room) {
            Race r = races.get(room.code());
            if (r != null && r.ended && r.endMessage != null) { out.send(student, r.endMessage); return; }
            if (r == null || r.ended) return;
            long now = nowMs.getAsLong();
            for (RoomPlayer p : room.players()) {
                UUID who = p.studentId();
                if (r.engine.removed(who)) continue;
                Long opened = r.windowStartedAt.get(who);
                if (opened != null && r.engine.isOpen(who)) {
                    long elapsed = Math.max(0, now - opened);
                    out.send(student, new ServerMessage("race_window", windowData(r, who, r.windowMs, elapsed)));
                    if (who.equals(student)) {
                        Question q = r.word(r.engine.corner(who));
                        out.send(student, new ServerMessage("question_start", questionData(q, r.engine.corner(who), Math.max(0, r.windowMs - elapsed))));
                        PlannedHint shown = r.shown.get(who);
                        if (shown != null) out.send(student, new ServerMessage("hint", hintData(q.id(), shown)));
                    }
                } else {
                    long left = Math.max(0, r.cruiseEndsAt.getOrDefault(who, now) - now);
                    out.send(student, new ServerMessage("race_cruise", cruiseData(r, who, left)));
                }
            }
        }
    }

    @Override
    public void onLeave(Room room, UUID student) {
        synchronized (room) {
            Race r = races.get(room.code());
            if (r == null || r.ended) return;
            r.engine.remove(student);
            List<RoomPlayer> rest = room.players().stream().filter(p -> !p.studentId().equals(student)).toList();
            room.setPlayers(rest);
            if (!rest.isEmpty() && room.hostId().equals(student)) room.hostId(rest.get(0).studentId());
            roomBroadcast.accept(room);
            if (r.engine.activePlayers() < (r.solo ? 1 : 2) || r.engine.allFinished()) finish(r);
        }
    }

    @Override
    public void forget(Room room) {
        synchronized (room) {
            Race r = races.get(room.code());
            if (r != null && r.ended) races.remove(room.code());
        }
    }

    private void finish(Race r) {
        if (r.ended) return;
        r.ended = true;
        r.timers.forEach(Cancellable::cancel);
        List<Map<String, Object>> ranking = new ArrayList<>();
        for (RacingEngine.RaceStanding s : r.engine.ranking()) {
            Map<String, Object> d = new LinkedHashMap<>();
            d.put("playerId", s.player().toString());
            d.put("name", r.names.getOrDefault(s.player(), ""));
            d.put("score", RacingEngine.TRACK_LENGTH + s.gap());
            d.put("place", s.place());
            d.put("perfects", s.perfects());
            d.put("goods", s.goods());
            d.put("misses", s.misses());
            ranking.add(d);
        }
        Room room = r.room;
        room.status(RoomStatus.FINISHED);
        room.setPlayers(room.players().stream().map(p -> p.withReady(false)).toList());
        r.endMessage = new ServerMessage("race_end", Map.of("ranking", ranking));
        sendAll(room, r.endMessage);
        roomBroadcast.accept(room);
        scheduler.after(ROOM_LINGER_MS, () -> {
            synchronized (room) {
                // Nobody went back to the waiting room: close it. Had someone, this game would have been forgotten already.
                if (races.remove(room.code(), r)) rooms.remove(room.code());
            }
        });
    }

    private void at(Race r, long absoluteMs, Runnable task) {
        long delay = Math.max(0, absoluteMs - nowMs.getAsLong());
        r.timers.add(scheduler.after(delay, () -> {
            synchronized (r.room) {
                if (!r.ended) task.run();
            }
        }));
    }

    private void sendAll(Room room, ServerMessage msg) {
        for (RoomPlayer p : room.players()) out.send(p.studentId(), msg);
    }

    private static Map<String, Object> hintData(String questionId, PlannedHint h) {
        Map<String, Object> d = new LinkedHashMap<>();
        d.put("questionId", questionId);
        d.put("tier", 0);
        d.put("kind", h.kind().name());
        d.put("text", h.text());
        d.put("audioUrl", h.audioUrl());
        return d;
    }
}
