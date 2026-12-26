package com.englishtracker.common;

import java.text.Normalizer;
import java.util.regex.Pattern;

/**
 * Chinese and Japanese are scored by the script of the text, not by any setting: every Han character or kana is a
 * word of its own, and full-width and half-width forms are the same. Same rules as `src/lib/cjk.ts` in the web app.
 */
public final class Cjk {
    private static final String CHARS = "\\p{IsHan}\\p{IsHiragana}\\p{IsKatakana}ー\\uFF70";
    private static final Pattern ANY = Pattern.compile("[" + CHARS + "]");
    /** One CJK character with the marks that belong to it. */
    private static final Pattern EACH = Pattern.compile("[" + CHARS + "][\\p{M}\\uFF9E\\uFF9F]*");
    /** CJK punctuation and full-width forms: what a Chinese or Japanese input method types. */
    private static final Pattern WIDE = Pattern.compile("[" + CHARS + "\\u3000-\\u303F\\uFF00-\\uFFEF]");

    private Cjk() {}

    public static boolean has(String text) {
        return ANY.matcher(text).find();
    }

    /** NFKC, only for text typed with CJK, so that Latin and Vietnamese are left exactly as they are. */
    public static String foldWidth(String text) {
        return WIDE.matcher(text).find() ? Normalizer.normalize(text, Normalizer.Form.NFKC) : text;
    }

    /** Spaces around every CJK character, so that splitting at spaces gives one word each. */
    public static String space(String text) {
        return EACH.matcher(text).replaceAll(" $0 ");
    }
}
