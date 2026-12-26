package com.englishtracker.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class LanguageConfig {
    @Bean
    public AppLanguage appLanguage(@Value("${app.language:en}") String value) {
        return AppLanguage.of(value);
    }
}
