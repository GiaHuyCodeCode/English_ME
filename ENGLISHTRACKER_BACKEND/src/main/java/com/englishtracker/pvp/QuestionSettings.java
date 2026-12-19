package com.englishtracker.pvp;

import java.util.EnumSet;
import java.util.List;
import java.util.Set;

/**
 * What a room asks and shows: which hint kinds are dealt, and whether players pick the word from four choices
 * instead of typing it. Chosen by the host when the room is created.
 */
public record QuestionSettings(Set<HintKind> hints, boolean choices, Pace pace) {
    /** The kinds a host can switch on. PRONUNCIATION is not one of them: it is what PHONETIC plus AUDIO become together. */
    public static final Set<HintKind> SELECTABLE =
            EnumSet.of(HintKind.EXAMPLE_BLANK, HintKind.SYNONYMS, HintKind.MEANING, HintKind.PHONETIC, HintKind.AUDIO);

    public static final QuestionSettings DEFAULT = new QuestionSettings(SELECTABLE, false, Pace.NORMAL);

    public QuestionSettings(Set<HintKind> hints, boolean choices) {
        this(hints, choices, Pace.NORMAL);
    }

    public QuestionSettings {
        pace = pace == null ? Pace.NORMAL : pace;
        hints = hints.isEmpty() ? EnumSet.noneOf(HintKind.class) : EnumSet.copyOf(hints);
    }

    /** Parses the request values; null means "not given" and gives the defaults. Throws on unknown or empty hints. */
    public static QuestionSettings parse(List<String> names, Boolean choices) {
        return parse(names, choices, null);
    }

    public static QuestionSettings parse(List<String> names, Boolean choices, String paceName) {
        boolean pick = choices != null && choices;
        Pace pace = Pace.parse(paceName);
        if (names == null) return new QuestionSettings(SELECTABLE, pick, pace);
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
        return new QuestionSettings(kinds, pick, pace);
    }
}
