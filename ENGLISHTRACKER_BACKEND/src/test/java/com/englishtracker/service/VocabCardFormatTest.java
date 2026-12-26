package com.englishtracker.service;

import com.englishtracker.dto.TrackingAndVocabDtos.SessionAnswer;
import com.englishtracker.dto.TrackingAndVocabDtos.VocabCardDto;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class VocabCardFormatTest {
    private static final Map<String, Object> NEW = Map.of(
            "id", "a1", "word", "designate", "phonetic", "/x/", "pos", "v", "core_meaning", "Chỉ định",
            "example", "The patient ___ her son.", "answer", "designated", "lesson", 49,
            "word_family", List.of(),
            "synonyms", List.of(Map.of("word", "appoint", "note", "trao chức vụ"), Map.of("word", "name")));

    @Test
    void newCardKeepsTheOldFieldsAndMovesTheRestToDetail() {
        Map<String, Object> card = VocabCardFormat.canonical(List.of(NEW)).get(0);
        assertEquals("a1", card.get("id"));
        assertEquals("Chỉ định", card.get("meaning"));
        assertEquals(List.of("appoint", "name"), card.get("synonyms"));
        assertEquals(Map.of("lesson", 49, "pos", "v", "answer", "designated",
                "synonym_notes", Map.of("appoint", "trao chức vụ")), card.get("detail"));
        assertFalse(card.containsKey("core_meaning") || card.containsKey("answer") || card.containsKey("word_family"));
        assertEquals(List.of(card), VocabCardFormat.canonical(List.of(card)));
    }

    @Test
    void newCardWithoutAnIdGetsAStableOne() {
        // The lesson file has no ids, and the exercise tells its words apart by id.
        List<Map<String, Object>> file = List.of(Map.of("word", "yield", "core_meaning", "Sản lượng"), Map.of("word", "level", "core_meaning", "Mức"));
        List<Object> ids = VocabCardFormat.canonical(file).stream().map(card -> card.get("id")).toList();
        assertNotNull(ids.get(0));
        assertNotEquals(ids.get(0), ids.get(1));
        assertEquals(ids, VocabCardFormat.canonical(file).stream().map(card -> card.get("id")).toList());
    }

    @Test
    void oldCardIsLeftAlone() {
        Map<String, Object> old = Map.of("word", "Consume", "meaning", "Tiêu thụ", "synonyms", List.of("Absorb"));
        assertEquals(List.of(old), VocabCardFormat.canonical(List.of(old)));
        assertNull(VocabCardFormat.detail(old));
        assertNull(VocabCardFormat.canonical((List<Map<String, Object>>) null));
    }

    @Test
    void theFormInTheSentenceIsARightAnswerWhenTypingOnly() {
        UUID id = UUID.randomUUID();
        var cards = List.of(new VocabCardDto(id, "designate", null, List.of(), "", "", null, Instant.EPOCH, Map.of("answer", "designated")));
        var first = VocabularySessionService.grade("dictation", cards, List.of(new SessionAnswer(id, List.of(" Designated ")))).get(0);
        assertTrue(first.isCorrect());
        assertEquals("designate", first.studentAnswer());
        var fixed = VocabularySessionService.grade("dictation", cards, List.of(new SessionAnswer(id, List.of("appoint", "designated")))).get(0);
        assertFalse(fixed.isCorrect());
        assertTrue(fixed.corrected());
        assertThrows(RuntimeException.class, () -> VocabularySessionService.grade("test", cards, List.of(new SessionAnswer(id, List.of("designated")))));
    }

    @Test
    void acceptsTheSameFormAsTheTypingScreen() throws Exception {
        try (var stream = getClass().getResourceAsStream("/accepted-form-cases.json")) {
            var cases = new com.fasterxml.jackson.databind.ObjectMapper().readTree(stream);
            org.junit.jupiter.api.Assertions.assertFalse(cases.isEmpty());
            for (var item : cases) {
                Map<String, Object> detail = item.has("answer") ? Map.of("answer", item.get("answer").asText()) : null;
                var card = new com.englishtracker.dto.TrackingAndVocabDtos.VocabCardDto(UUID.randomUUID(),
                        item.get("word").asText(), null, List.of(), "", item.get("example").asText(), null,
                        java.time.Instant.EPOCH, detail);
                org.junit.jupiter.api.Assertions.assertEquals(item.get("accepted").asText(),
                        VocabCardFormat.answer(card), item.get("name").asText());
            }
        }
    }
}
