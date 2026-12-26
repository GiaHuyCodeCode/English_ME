package com.englishtracker.config;

import java.util.Locale;

/**
 * One server teaches one language. APP_LANGUAGE must match NEXT_PUBLIC_APP_LANGUAGE of the frontend
 * (lib/language.ts).
 */
public enum AppLanguage {
    EN("English", "tiếng Anh"),
    ZH("Chinese", "tiếng Trung"),
    JA("Japanese", "tiếng Nhật");

    /** Name used when instructing the AI teacher. */
    public final String teaching;
    /** Name shown to Vietnamese readers. */
    public final String vietnamese;

    AppLanguage(String teaching, String vietnamese) {
        this.teaching = teaching;
        this.vietnamese = vietnamese;
    }

    public boolean isEnglish() {
        return this == EN;
    }

    /** A misspelt value stops the server: falling back to English would load English content into another database. */
    public static AppLanguage of(String value) {
        String code = value == null || value.isBlank() ? "en" : value.trim().toLowerCase(Locale.ROOT);
        for (AppLanguage language : values()) {
            if (language.name().toLowerCase(Locale.ROOT).equals(code)) return language;
        }
        throw new IllegalArgumentException("APP_LANGUAGE must be en, zh or ja, not \"" + value + "\"");
    }
}
