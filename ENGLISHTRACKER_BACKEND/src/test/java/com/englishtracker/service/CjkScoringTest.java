package com.englishtracker.service;

import com.englishtracker.common.DictationWords;
import com.englishtracker.dto.TrackingAndVocabDtos;
import com.englishtracker.pvp.AnswerNormalizer;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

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

    @Test
    void typedAnswersKeepTheirCharacters() throws Exception {
        JsonNode cases = new ObjectMapper().readTree(getClass().getResourceAsStream("/cjk-answer-cases.json"));
        for (JsonNode c : cases.get("gap")) {
            Map<String, Object> gap = Map.of("answer", c.get("answer").asText());
            assertEquals(c.get("ok").asBoolean(), SubmissionService.gapAnswerMatches(gap, c.get("typed").asText()), c.toString());
        }
        for (JsonNode c : cases.get("choice")) {
            Map<String, Object> choice = Map.of("kind", "choice", "answer", c.get("answer").asText());
            assertEquals(c.get("ok").asBoolean(), SubmissionService.comprehensionAnswerMatches(choice, c.get("typed").asText()), c.toString());
        }
        for (JsonNode c : cases.get("pvp")) {
            assertEquals(c.get("ok").asBoolean(), AnswerNormalizer.matches(c.get("typed").asText(), c.get("answer").asText()), c.toString());
        }
        assertEquals("我喜欢", SubmissionService.normalizeAnswer(" 我 喜欢。 "));
    }

    @Test
    void aDifferentChineseWordIsNotASpellingSlip() {
        var school = new TrackingAndVocabDtos.VocabCardDto(UUID.randomUUID(), "学校", "", List.of(), "trường học", "", "", Instant.now());
        assertFalse(VocabularySessionService.spellingSlip(school, Set.of(), "学生"));
        assertFalse(VocabularySessionService.spellingSlip(school, Set.of(), "校"));
        var apple = new TrackingAndVocabDtos.VocabCardDto(UUID.randomUUID(), "apple", "", List.of(), "táo", "", "", Instant.now());
        assertTrue(VocabularySessionService.spellingSlip(apple, Set.of(), "aple"));
        assertEquals("コーヒー", VocabCardFormat.normalize(" ｺｰﾋｰ。 "));
    }
}
