package com.englishtracker.config;

import org.junit.jupiter.api.Test;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;

import java.io.IOException;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;

class LanguageConfigTest {
    @Test
    void onlyTheEnglishServerLoadsTheEnglishLessons() throws IOException {
        assertArrayEquals(new String[]{"classpath:db/migration", "classpath:db/migration-en"},
                LanguageConfig.migrationLocations(AppLanguage.EN));
        assertArrayEquals(new String[]{"classpath:db/migration"}, LanguageConfig.migrationLocations(AppLanguage.ZH));
        var resources = new PathMatchingResourcePatternResolver();
        assertEquals(0, resources.getResources("classpath:db/migration/*toeic*.sql").length);
        assertEquals(1, resources.getResources("classpath:db/migration-en/V24__toeic600_lessons_1_24.sql").length);
    }
}
