package com.englishtracker.pvp;

import com.englishtracker.common.Cjk;

import java.util.Locale;

public final class AnswerNormalizer {
    private AnswerNormalizer() {}

    /** Trim, lower-case, collapse runs of whitespace and strip punctuation around the answer. */
    public static String normalize(String text) {
        if (text == null) return "";
        String s = Cjk.foldWidth(text).trim().toLowerCase(Locale.ROOT);
        if (Cjk.has(s)) return s.replaceAll("[\\p{P}\\p{Z}\\s]", "");
        s = s.replaceAll("\\s+", " ").replaceAll("^[.,!?;:\\u3002\\u3001]+", "").replaceAll("[.,!?;:\\u3002\\u3001]+$", "");
        return s.trim();
    }

    public static boolean matches(String input, String word) {
        String a = normalize(input);
        return !a.isEmpty() && a.equals(normalize(word));
    }
}
