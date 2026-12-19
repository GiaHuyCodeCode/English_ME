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
 * Runs Racing rooms: a countdown, then for each corner a cruise (no input, the karts run) followed by one shared word
 * window. The clock is the server's; clients animate positions from the cruise length they are told.
 */
public class RacingRunner implements ModeRunner {
    static final long CRUISE_MS = 4_000;
    static final long WINDOW_MS = 9_000;
    static final long ROOM_LINGER_MS = 60_000;

    private static final class Race {
        final Room room;
        final RacingEngine engine;
        final int corners;
        final DeckDealer dealer;
        final Map<UUID, String> names = new LinkedHashMap<>();
        long start;
        int corner = -1;
        long windowStartedAt;
        final long windowMs;
        Question current;
        PlannedHint shown;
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
                dealer = new DeckDealer(cards.cardsFor(room.source()), rng, room.settings());
            } catch (IllegalArgumentException e) {
                room.setPlayers(players.stream().map(p -> p.withReady(false)).toList());
                roomBroadcast.accept(room);
                sendAll(room, new ServerMessage("error", Map.of("code", "NOT_ENOUGH_WORDS",
                        "message", "Phòng này chưa đủ từ để chơi.")));
                return;
            }
            Race r = new Race(room, new RacingEngine(players.stream().map(RoomPlayer::studentId).toList(), rng,
                    RacingEngine.cornersFor(dealer.size())), dealer);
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
        cruise(r, 0);
    }

    private long lapStart(Race r, int corner) { return r.start + corner * (CRUISE_MS + r.windowMs); }

    private void cruise(Race r, int corner) {
        r.corner = corner;
        r.current = null;
        sendAll(r.room, new ServerMessage("race_cruise", cruiseData(r, CRUISE_MS)));
        at(r, lapStart(r, corner) + CRUISE_MS, () -> openWindow(r));
    }

    private Map<String, Object> cruiseData(Race r, long cruiseMs) {
        Map<String, Object> positions = new LinkedHashMap<>();
        for (RoomPlayer p : r.room.players()) positions.put(p.studentId().toString(), r.engine.position(p.studentId(), r.corner));
        Map<String, Object> d = new LinkedHashMap<>();
        d.put("corner", r.corner);
        d.put("cruiseMs", cruiseMs);
        d.put("positions", positions);
        return d;
    }

    private void openWindow(Race r) {
        Question q = r.dealer.next();
        r.current = q;
        r.windowStartedAt = nowMs.getAsLong();
        r.engine.startCorner(q, r.corner, r.windowStartedAt, r.windowMs);
        r.shown = q.hints().isEmpty() ? null : q.hints().get(rng.nextInt(q.hints().size()));
        Map<String, Object> d = new LinkedHashMap<>();
        d.put("questionId", q.id());
        d.put("index", r.corner + 1);
        d.put("timeoutMs", r.windowMs);
        if (!q.choices().isEmpty()) d.put("choices", q.choices());
        sendAll(r.room, new ServerMessage("question_start", d));
        if (r.shown != null) sendAll(r.room, new ServerMessage("hint", hintData(q.id(), r.shown)));
        at(r, r.windowStartedAt + r.windowMs, () -> closeWindow(r));
    }

    private void closeWindow(Race r) {
        Question q = r.current;
        List<CornerOutcome> results = r.engine.closeCorner();
        r.current = null;
        List<Map<String, Object>> rows = new ArrayList<>();
        for (CornerOutcome o : results) {
            Map<String, Object> d = new LinkedHashMap<>();
            d.put("playerId", o.player().toString());
            d.put("judgment", o.judgment().name());
            d.put("delta", o.delta());
            d.put("combo", o.combo());
            d.put("item", o.item() == null ? null : o.item().name());
            d.put("position", r.engine.position(o.player(), r.corner));
            rows.add(d);
        }
        Map<String, Object> d = new LinkedHashMap<>();
        d.put("corner", r.corner);
        d.put("questionId", q.id());
        d.put("answer", q.card().word());
        d.put("results", rows);
        sendAll(r.room, new ServerMessage("race_corner", d));
        if (r.corner + 1 < r.corners) cruise(r, r.corner + 1);
        else finish(r);
    }

    @Override
    public void onAnswer(Room room, UUID student, String questionId, String text) {
        synchronized (room) {
            Race r = races.get(room.code());
            if (r == null || r.ended || r.current == null || !r.current.id().equals(questionId)) return;
            SubmitResult res = r.engine.submit(student, text, nowMs.getAsLong());
            switch (res.kind()) {
                case ACCEPTED -> {
                    Map<String, Object> d = new LinkedHashMap<>();
                    d.put("questionId", questionId);
                    d.put("playerId", student.toString());
                    d.put("judgment", res.outcome().judgment().name());
                    d.put("elapsedMs", nowMs.getAsLong() - r.windowStartedAt);
                    sendAll(room, new ServerMessage("race_judgment", d));
                }
                case WRONG, LOCKED -> {
                    if (res.kind() == SubmitResult.Kind.WRONG) {
                        sendAll(room, new ServerMessage("race_wrong",
                                Map.of("questionId", questionId, "playerId", student.toString())));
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
            if (r == null || r.ended || r.corner < 0) return;
            long remainingCruise = Math.max(0, lapStart(r, r.corner) + CRUISE_MS - nowMs.getAsLong());
            out.send(student, new ServerMessage("race_cruise", cruiseData(r, remainingCruise)));
            if (r.current == null) return;
            long remaining = Math.max(0, r.windowMs - (nowMs.getAsLong() - r.windowStartedAt));
            Map<String, Object> d = new LinkedHashMap<>();
            d.put("questionId", r.current.id());
            d.put("index", r.corner + 1);
            d.put("timeoutMs", remaining);
            if (!r.current.choices().isEmpty()) d.put("choices", r.current.choices());
            out.send(student, new ServerMessage("question_start", d));
            if (r.shown != null) out.send(student, new ServerMessage("hint", hintData(r.current.id(), r.shown)));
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
            if (r.engine.activePlayers() < (r.solo ? 1 : 2)) finish(r);
        }
    }

    private void finish(Race r) {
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
            races.remove(room.code());
            rooms.remove(room.code());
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
