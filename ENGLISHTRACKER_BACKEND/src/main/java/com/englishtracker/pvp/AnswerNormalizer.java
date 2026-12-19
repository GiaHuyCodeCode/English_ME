package com.englishtracker.pvp;

import java.util.Locale;

public final class AnswerNormalizer {
    private AnswerNormalizer() {}

    /** Trim, lower-case, collapse runs of whitespace and strip punctuation around the answer. */
    public static String normalize(String text) {
        if (text == null) return "";
        String s = text.trim().toLowerCase(Locale.ROOT).replaceAll("\\s+", " ");
        s = s.replaceAll("^[.,!?;:]+", "").replaceAll("[.,!?;:]+$", "");
        return s.trim();
    }

    public static boolean matches(String input, String word) {
        String a = normalize(input);
        return !a.isEmpty() && a.equals(normalize(word));
    }
}
