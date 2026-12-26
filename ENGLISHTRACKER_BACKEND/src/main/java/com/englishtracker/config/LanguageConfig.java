package com.englishtracker.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.flyway.FlywayConfigurationCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class LanguageConfig {
    @Bean
    public AppLanguage appLanguage(@Value("${app.language:en}") String value) {
        return AppLanguage.of(value);
    }

    /**
     * db/migration builds the empty schema every server shares. db/migration-en holds English lesson content, so
     * only the English server runs it. A database moved to the other kind of server fails validation and stops.
     */
    @Bean
    public FlywayConfigurationCustomizer languageMigrations(AppLanguage language) {
        return flyway -> flyway.locations(migrationLocations(language));
    }

    static String[] migrationLocations(AppLanguage language) {
        return language.isEnglish()
                ? new String[]{"classpath:db/migration", "classpath:db/migration-en"}
                : new String[]{"classpath:db/migration"};
    }
}
