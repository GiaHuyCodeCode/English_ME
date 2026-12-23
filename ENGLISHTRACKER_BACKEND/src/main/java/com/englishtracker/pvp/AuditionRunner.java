package com.englishtracker.pvp;

import com.englishtracker.pvp.AuditionEngine.Outcome;
import com.englishtracker.pvp.AuditionEngine.SubmitResult;
import com.englishtracker.pvp.MatchScheduler.Cancellable;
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
 * Runs Audition rooms: a countdown, a lead-in, then one shared word window after another on the song's beat grid.
 * Windows never end early so every client (and the music) stays in step with the server's clock.
 */
public class AuditionRunner implements ModeRunner {
    static final int LEAD_IN_BEATS = 4;
    static final int WINDOW_BEAT_STEP = 8;
    static final long MIN_WINDOW_MS = 9_000;
    static final int MIN_ROUNDS = 3;
    /** How long the ranking keeps the room open for anyone who wants to go back to the waiting room. */
    static final long ROOM_LINGER_MS = 300_000;
    /**
     * The end of every word's slot is kept free of typing: the word closes this long before the next one opens, so its
     * answer is on screen while it is still that word's turn and never appears over the next word.
     */
    static final long REVEAL_MS = 2_500;
    /** The rest between the two halves: sixteen beats in which everyone dances without a word to type. */
    static final int BREAK_BEATS = 16;
    /** After the last word the whole stage dances on for this long before the standings. */
    static final long OUTRO_MS = 5_000;
    /** A show shorter than this has no break. */
    static final int MIN_ROUNDS_FOR_BREAK = 4;

    private static final class Show {
        final Room room;
        final AuditionEngine engine;
        final DeckDealer dealer;
        final Map<UUID, String> names = new LinkedHashMap<>();
        final int rounds;
        final long windowMs;
        final long leadInMs;
        /** Rounds played before the break, 0 when there is none. */
        int breakAfter;
        long breakMs;
        long firstWindowAt;
        int round = -1;
        long roundStartedAt;
        Question current;
        HintKind lastKind;
        final List<PlannedHint> revealed = new ArrayList<>();
        final List<Cancellable> timers = new ArrayList<>();
        boolean ended;
        /** The closing standings, kept so a player who reconnects after the song still gets them. */
        ServerMessage endMessage;
        /** A room started with one player is a solo run: it only ends when that player leaves. */
        boolean solo;

        Show(Room room, AuditionEngine engine, DeckDealer dealer, int rounds, long windowMs, long leadInMs) {
            this.room = room;
            this.engine = engine;
            this.dealer = dealer;
            this.rounds = rounds;
            this.windowMs = windowMs;
            this.leadInMs = leadInMs;
        }
    }

    private final RoomRegistry rooms;
    private final CardSource cards;
    private final Broadcaster out;
    private final MatchScheduler scheduler;
    private final LongSupplier nowMs;
    private final Random rng;
    private final Consumer<Room> roomBroadcast;
    private final Map<String, Show> shows = new ConcurrentHashMap<>();

    public AuditionRunner(RoomRegistry rooms, CardSource cards, Broadcaster out, MatchScheduler scheduler,
                          LongSupplier nowMs, Random rng, Consumer<Room> roomBroadcast) {
        this.rooms = rooms;
        this.cards = cards;
        this.out = out;
        this.scheduler = scheduler;
        this.nowMs = nowMs;
        this.rng = rng;
        this.roomBroadcast = roomBroadcast;
    }

    static long beatMs(int bpm) { return Math.round(60_000.0 / bpm); }

    /** Smallest whole number of eight-beat bars that lasts at least {@link #MIN_WINDOW_MS}. */
    static long windowMs(int bpm) {
        return windowMs(bpm, MIN_WINDOW_MS);
    }

    static long windowMs(int bpm, long minWindowMs) {
        long bar = WINDOW_BEAT_STEP * beatMs(bpm);
        return bar * Math.max(1, (minWindowMs + bar - 1) / bar);
    }

    @Override
    public boolean running(Room room) {
        Show s = shows.get(room.code());
        return s != null && !s.ended;
    }

    /** Starts the countdown once at least two players are in and every one of them is ready. */
    @Override
    public void maybeStart(Room room) {
        synchronized (room) {
            if (shows.containsKey(room.code()) || (room.status() != RoomStatus.LOBBY && room.status() != RoomStatus.WAITING)) return;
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
            AuditionSong song = room.song();
            long window = windowMs(song.bpm(), room.settings().auditionMinWindowMs());
            long leadIn = LEAD_IN_BEATS * beatMs(song.bpm());
            // As many words as the host asked for (or the whole deck); a song shorter than that simply plays again.
            int rounds = Math.max(MIN_ROUNDS, room.settings().questionsFor(dealer.size()));
            Show s = new Show(room, new AuditionEngine(players.stream().map(RoomPlayer::studentId).toList()),
                    dealer, rounds, window, leadIn);
            for (RoomPlayer p : players) s.names.put(p.studentId(), p.name());
            s.solo = players.size() == 1;
            if (rounds >= MIN_ROUNDS_FOR_BREAK) {
                s.breakAfter = rounds / 2;
                s.breakMs = BREAK_BEATS * beatMs(song.bpm());
            }
            shows.put(room.code(), s);
            room.status(RoomStatus.COUNTDOWN);
            roomBroadcast.accept(room);
            sendAll(room, new ServerMessage("countdown", Map.of("startsInMs", MatchRules.COUNTDOWN_MS)));
            s.firstWindowAt = nowMs.getAsLong() + MatchRules.COUNTDOWN_MS + leadIn;
            at(s, nowMs.getAsLong() + MatchRules.COUNTDOWN_MS, () -> begin(s));
        }
    }

    private void begin(Show s) {
        s.room.status(RoomStatus.IN_MATCH);
        roomBroadcast.accept(s.room);
        Map<String, Object> d = new LinkedHashMap<>();
        d.put("rounds", s.rounds);
        d.put("windowMs", s.windowMs);
        d.put("leadInMs", s.leadInMs);
        d.put("breakAfter", s.breakAfter);
        d.put("breakMs", s.breakMs);
        d.put("outroMs", OUTRO_MS);
        sendAll(s.room, new ServerMessage("audition_start", d));
        at(s, s.firstWindowAt, () -> startRound(s, 0));
    }

    /** When a round's window opens: back to back, with the break after the first half. */
    private static long roundStart(Show s, int round) {
        return s.firstWindowAt + round * s.windowMs + (s.breakAfter > 0 && round >= s.breakAfter ? s.breakMs : 0);
    }

    /** How much of a word's slot is open for typing; the rest shows the answer. */
    private static long typingMs(Show s) { return Math.max(1_000, s.windowMs - REVEAL_MS); }

    private void startRound(Show s, int round) {
        s.round = round;
        long start = roundStart(s, round);
        Question q = s.dealer.next();
        s.current = q;
        s.revealed.clear();
        s.roundStartedAt = nowMs.getAsLong();
        s.engine.startRound(q, s.roundStartedAt, typingMs(s));
        Map<String, Object> d = new LinkedHashMap<>();
        d.put("questionId", q.id());
        d.put("index", round + 1);
        d.put("timeoutMs", typingMs(s));
        if (!q.choices().isEmpty()) d.put("choices", q.choices());
        sendAll(s.room, new ServerMessage("question_start", d));
        // One hint per word, drawn at random from the kinds the room allows, shown for the whole window.
        if (!q.hints().isEmpty()) {
            PlannedHint pick = HintPlanner.choose(q.hints(), s.lastKind, rng);
            s.lastKind = pick.kind();
            reveal(s, new PlannedHint(0, 0, pick.kind(), pick.text(), pick.audioUrl()));
        }
        at(s, start + typingMs(s), () -> closeRound(s));
    }

    private void reveal(Show s, PlannedHint h) {
        if (s.ended || s.current == null) return;
        s.revealed.add(h);
        sendAll(s.room, new ServerMessage("hint", hintData(s.current.id(), h)));
    }

    private void closeRound(Show s) {
        if (s.ended) return;
        Question q = s.current;
        List<Outcome> outcomes = s.engine.closeRound();
        s.current = null;
        Map<String, Object> d = new LinkedHashMap<>();
        d.put("questionId", q.id());
        d.put("answer", q.card().word());
        d.put("results", outcomes.stream().map(AuditionRunner::outcomeData).toList());
        sendAll(s.room, new ServerMessage("audition_round", d));
        int next = s.round + 1;
        if (next >= s.rounds) {
            // The last word is in: the stage dances on for a few seconds before the standings.
            sendAll(s.room, new ServerMessage("audition_outro", Map.of("durationMs", OUTRO_MS)));
            at(s, nowMs.getAsLong() + OUTRO_MS, () -> finish(s));
        } else if (next == s.breakAfter && s.breakMs > 0) {
            // The rest runs from now to the next word's slot, so it includes the moment the answer stays up.
            sendAll(s.room, new ServerMessage("audition_break", Map.of("durationMs", Math.max(s.breakMs, roundStart(s, next) - nowMs.getAsLong()))));
            at(s, roundStart(s, next), () -> startRound(s, next));
        } else {
            // The answer stays up until the next word's slot opens, on the song's beat grid.
            at(s, roundStart(s, next), () -> startRound(s, next));
        }
    }

    /** The most a player's own clock may move an answer earlier, to make up for the trip of the word and of the answer. */
    static final long MAX_LATENCY_COMPENSATION_MS = 1_200;

    @Override
    public void onAnswer(Room room, UUID student, String questionId, String text) {
        onAnswer(room, student, questionId, text, null);
    }

    /**
     * The player judges the moment on the marker they saw, which started when the word reached them. Their own
     * elapsed time is trusted down to {@link #MAX_LATENCY_COMPENSATION_MS} earlier than what the server measured.
     */
    @Override
    public void onAnswer(Room room, UUID student, String questionId, String text, Long clientElapsedMs) {
        synchronized (room) {
            Show s = shows.get(room.code());
            if (s == null || s.ended || s.current == null || !s.current.id().equals(questionId)) return;
            long now = nowMs.getAsLong();
            long compensation = 0;
            if (clientElapsedMs != null && clientElapsedMs >= 0) {
                compensation = Math.min(MAX_LATENCY_COMPENSATION_MS, Math.max(0, now - s.roundStartedAt - clientElapsedMs));
            }
            SubmitResult r = s.engine.submit(student, text, now - compensation);
            switch (r.kind()) {
                case ACCEPTED -> {
                    Map<String, Object> d = outcomeData(r.outcome());
                    d.put("questionId", questionId);
                    sendAll(room, new ServerMessage("audition_judgment", d));
                    // What the player has just learnt: the rest of the word's card, for them alone, to read while the others type.
                    out.send(student, new ServerMessage("audition_learn", learnData(questionId, s.current.card())));
                }
                case WRONG, LOCKED -> {
                    if (r.kind() == SubmitResult.Kind.WRONG) {
                        sendAll(room, new ServerMessage("audition_wrong",
                                Map.of("questionId", questionId, "playerId", student.toString())));
                    }
                    Map<String, Object> d = new LinkedHashMap<>();
                    d.put("questionId", questionId);
                    d.put("playerId", student.toString());
                    d.put("reason", r.kind().name());
                    d.put("lockMs", r.kind() == SubmitResult.Kind.WRONG ? r.lockMs() : 0);
                    out.send(student, new ServerMessage("answer_rejected", d));
                }
                default -> { }
            }
        }
    }

    /** Re-sends the open question and the hints already shown to a player who just reconnected. */
    @Override
    public void syncQuestion(Room room, UUID student) {
        synchronized (room) {
            Show s = shows.get(room.code());
            if (s != null && s.ended && s.endMessage != null) { out.send(student, s.endMessage); return; }
            if (s == null || s.ended || s.current == null) return;
            long remaining = Math.max(0, typingMs(s) - (nowMs.getAsLong() - s.roundStartedAt));
            Map<String, Object> d = new LinkedHashMap<>();
            d.put("questionId", s.current.id());
            d.put("index", s.round + 1);
            d.put("timeoutMs", remaining);
            if (!s.current.choices().isEmpty()) d.put("choices", s.current.choices());
            out.send(student, new ServerMessage("question_start", d));
            for (PlannedHint h : s.revealed) out.send(student, new ServerMessage("hint", hintData(s.current.id(), h)));
        }
    }

    /** A player leaves (or is gone for good) while the song runs; their score stays on the board. */
    @Override
    public void onLeave(Room room, UUID student) {
        synchronized (room) {
            Show s = shows.get(room.code());
            if (s == null || s.ended) return;
            s.engine.remove(student);
            List<RoomPlayer> rest = room.players().stream().filter(p -> !p.studentId().equals(student)).toList();
            room.setPlayers(rest);
            if (!rest.isEmpty() && room.hostId().equals(student)) room.hostId(rest.get(0).studentId());
            roomBroadcast.accept(room);
            if (s.engine.activePlayers() < (s.solo ? 1 : 2)) finish(s);
        }
    }

    @Override
    public void forget(Room room) {
        synchronized (room) {
            Show s = shows.get(room.code());
            if (s != null && s.ended) shows.remove(room.code());
        }
    }

    private void finish(Show s) {
        s.ended = true;
        s.timers.forEach(Cancellable::cancel);
        List<Map<String, Object>> ranking = new ArrayList<>();
        for (AuditionEngine.Standing st : s.engine.ranking()) {
            Map<String, Object> d = new LinkedHashMap<>();
            d.put("playerId", st.player().toString());
            d.put("name", s.names.getOrDefault(st.player(), ""));
            d.put("score", st.score());
            d.put("place", st.place());
            d.put("perfects", st.perfects());
            d.put("goods", st.goods());
            d.put("misses", st.misses());
            ranking.add(d);
        }
        Room room = s.room;
        room.status(RoomStatus.FINISHED);
        room.setPlayers(room.players().stream().map(p -> p.withReady(false)).toList());
        s.endMessage = new ServerMessage("audition_end", Map.of("ranking", ranking));
        sendAll(room, s.endMessage);
        roomBroadcast.accept(room);
        scheduler.after(ROOM_LINGER_MS, () -> {
            synchronized (room) {
                // Nobody went back to the waiting room: close it. Had someone, this game would have been forgotten already.
                if (shows.remove(room.code(), s)) rooms.remove(room.code());
            }
        });
    }

    private void at(Show s, long absoluteMs, Runnable task) {
        long delay = Math.max(0, absoluteMs - nowMs.getAsLong());
        s.timers.add(scheduler.after(delay, () -> {
            synchronized (s.room) {
                if (!s.ended) task.run();
            }
        }));
    }

    private void sendAll(Room room, ServerMessage msg) {
        for (RoomPlayer p : room.players()) out.send(p.studentId(), msg);
    }

    private static Map<String, Object> outcomeData(Outcome o) {
        Map<String, Object> d = new LinkedHashMap<>();
        d.put("playerId", o.player().toString());
        d.put("judgment", o.judgment().name());
        d.put("points", o.points());
        d.put("combo", o.combo());
        d.put("total", o.total());
        return d;
    }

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

    private static Map<String, Object> hintData(String questionId, PlannedHint h) {
        Map<String, Object> d = new LinkedHashMap<>();
        d.put("questionId", questionId);
        d.put("tier", h.tier());
        d.put("kind", h.kind().name());
        d.put("text", h.text());
        d.put("audioUrl", h.audioUrl());
        return d;
    }
}
