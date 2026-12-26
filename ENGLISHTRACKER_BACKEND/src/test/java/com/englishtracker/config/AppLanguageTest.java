package com.englishtracker.config;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class AppLanguageTest {
    @Test
    void readsTheSettingAndRefusesUnknownValues() {
        assertEquals(AppLanguage.EN, AppLanguage.of(""));
        assertEquals(AppLanguage.EN, AppLanguage.of(null));
        assertEquals(AppLanguage.ZH, AppLanguage.of(" ZH "));
        assertEquals("tiếng Nhật", AppLanguage.of("ja").vietnamese);
        assertThrows(IllegalArgumentException.class, () -> AppLanguage.of("zh-CN"));
    }
}
