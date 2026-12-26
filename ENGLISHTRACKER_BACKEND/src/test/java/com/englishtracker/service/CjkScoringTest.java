package com.englishtracker.service;

import com.englishtracker.common.DictationWords;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

/** Chinese and Japanese scoring; src/tests/cjk-scoring.test.mjs runs the same cases against the web app. */
class CjkScoringTest {
    @Test
    void eachCharacterIsOneWord() throws Exception {
        JsonNode cases = new ObjectMapper().readTree(getClass().getResourceAsStream("/cjk-word-cases.json"));
        for (JsonNode c : cases.get("words")) {
            List<String> expected = new ObjectMapper().convertValue(c.get("words"), new ObjectMapper().getTypeFactory().constructCollectionType(List.class, String.class));
            assertEquals(expected, DictationWords.words(c.get("text").asText(), true), c.toString());
        }
        for (JsonNode c : cases.get("dictation")) {
            assertEquals(c.get("perfect").asBoolean(), DictationWords.perfect(c.get("target").asText(), c.get("typed").asText()), c.toString());
        }
    }
}
