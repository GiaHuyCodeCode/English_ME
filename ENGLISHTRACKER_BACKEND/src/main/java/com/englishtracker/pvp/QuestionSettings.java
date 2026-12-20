package com.englishtracker.pvp;

import java.util.EnumSet;
import java.util.List;
import java.util.Set;

/**
 * What a room asks and shows: which hint kinds are dealt, and whether players pick the word from four choices
 * instead of typing it. Chosen by the host when the room is created.
 */
public record QuestionSettings(Set<HintKind> hints, boolean choices, Pace pace, Integer wordSeconds, Integer questionCount) {
    public static final int MIN_WORD_SECONDS = 5;
    public static final int MAX_WORD_SECONDS = 90;

    /** The kinds a host can switch on. PRONUNCIATION is not one of them: it is what PHONETIC plus AUDIO become together. */
    public static final Set<HintKind> SELECTABLE =
            EnumSet.of(HintKind.EXAMPLE_BLANK, HintKind.SYNONYMS, HintKind.MEANING, HintKind.PHONETIC, HintKind.AUDIO);

    public static final QuestionSettings DEFAULT = new QuestionSettings(SELECTABLE, false, Pace.NORMAL);

    public static final int MAX_QUESTIONS = 500;

    /** How many words a shared (Audition, Racing) room asks: the host's number, or null for every word of the deck ("all in"). */
    public int questionsFor(int deckSize) {
        return questionCount == null ? deckSize : Math.max(1, Math.min(questionCount, deckSize));
    }

    public QuestionSettings(Set<HintKind> hints, boolean choices, Pace pace, Integer wordSeconds) {
        this(hints, choices, pace, wordSeconds, null);
    }

    public QuestionSettings(Set<HintKind> hints, boolean choices) {
        this(hints, choices, Pace.NORMAL, null);
    }

    public QuestionSettings(Set<HintKind> hints, boolean choices, Pace pace) {
        this(hints, choices, pace, null);
    }

    /** The host's own seconds per word when given, else what the pace gives. */
    public long duelTimeoutMs() { return wordSeconds != null ? wordSeconds * 1000L : pace.duelTimeoutMs(); }

    public long auditionMinWindowMs() { return wordSeconds != null ? wordSeconds * 1000L : pace.auditionMinWindowMs(); }

    public long racingWindowMs() { return wordSeconds != null ? wordSeconds * 1000L : pace.racingWindowMs(); }

    public QuestionSettings {
        pace = pace == null ? Pace.NORMAL : pace;
        if (wordSeconds != null && (wordSeconds < MIN_WORD_SECONDS || wordSeconds > MAX_WORD_SECONDS))
            throw new IllegalArgumentException("wordSeconds out of range: " + wordSeconds);
        if (questionCount != null && (questionCount < 1 || questionCount > MAX_QUESTIONS))
            throw new IllegalArgumentException("questionCount out of range: " + questionCount);
        hints = hints.isEmpty() ? EnumSet.noneOf(HintKind.class) : EnumSet.copyOf(hints);
    }

    /** Parses the request values; null means "not given" and gives the defaults. Throws on unknown or empty hints. */
    public static QuestionSettings parse(List<String> names, Boolean choices) {
        return parse(names, choices, null);
    }

    public static QuestionSettings parse(List<String> names, Boolean choices, String paceName) {
        return parse(names, choices, paceName, null);
    }

    public static QuestionSettings parse(List<String> names, Boolean choices, String paceName, Integer wordSeconds) {
        return parse(names, choices, paceName, wordSeconds, null);
    }

    public static QuestionSettings parse(List<String> names, Boolean choices, String paceName, Integer wordSeconds, Integer questionCount) {
        boolean pick = choices != null && choices;
        Pace pace = Pace.parse(paceName);
        if (names == null) return new QuestionSettings(SELECTABLE, pick, pace, wordSeconds, questionCount);
        EnumSet<HintKind> kinds = EnumSet.noneOf(HintKind.class);
        for (String n : names) {
            HintKind k;
            try {
                k = HintKind.valueOf(n == null ? "" : n.trim());
            } catch (IllegalArgumentException e) {
                throw new IllegalArgumentException("unknown hint kind: " + n);
            }
            if (!SELECTABLE.contains(k)) throw new IllegalArgumentException("unknown hint kind: " + n);
            kinds.add(k);
        }
        if (kinds.isEmpty()) throw new IllegalArgumentException("at least one hint kind is required");
        return new QuestionSettings(kinds, pick, pace, wordSeconds, questionCount);
    }
}
