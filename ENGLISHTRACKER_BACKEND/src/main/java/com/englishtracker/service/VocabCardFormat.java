package com.englishtracker.service;

import com.englishtracker.common.Cjk;
import com.englishtracker.dto.TrackingAndVocabDtos.VocabCardDto;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * The 2026 vocabulary card format. A card posted in it is stored with the fields every screen already reads
 * (word, phonetic, synonyms as text, meaning, example) and the rest under {@code detail}.
 * Mirrors {@code canonicalVocabCard} in the front end's vocab-card.ts.
 */
final class VocabCardFormat {
    private static final List<String> DETAIL_FIELDS = List.of("lesson", "topic", "pos", "secondary_meaning", "answer",
            "collocation", "word_family", "synonym_contrast", "trap");

    private VocabCardFormat() {}

    /** Converts new-format cards; old and already stored cards come back untouched. */
    static List<Map<String, Object>> canonical(List<Map<String, Object>> cards) {
        if (cards == null) return null;
        List<Map<String, Object>> result = new ArrayList<>(cards.size());
        for (Map<String, Object> card : cards) {
            Map<String, Object> stored = canonical(card);
            // The lesson file has no ids, and the exercise tells its words apart by id.
            if (stored != card && isEmpty(stored.get("id"))) {
                stored.put("id", UUID.nameUUIDFromBytes((result.size() + "|" + stored.get("word")).getBytes(StandardCharsets.UTF_8)).toString());
            }
            result.add(stored);
        }
        return result;
    }

    private static Map<String, Object> canonical(Map<String, Object> card) {
        if (card == null || !card.containsKey("core_meaning")) return card;
        Map<String, Object> detail = new LinkedHashMap<>();
        for (String field : DETAIL_FIELDS) {
            if (!isEmpty(card.get(field))) detail.put(field, card.get(field));
        }
        List<String> synonyms = new ArrayList<>();
        Map<String, Object> notes = new LinkedHashMap<>();
        if (card.get("synonyms") instanceof List<?> list) {
            for (Object item : list) {
                Object word = item instanceof Map<?, ?> entry ? entry.get("word") : item;
                if (!(word instanceof String name) || name.isBlank()) continue;
                synonyms.add(name.trim());
                if (item instanceof Map<?, ?> entry && !isEmpty(entry.get("note"))) notes.put(name.trim(), entry.get("note"));
            }
        }
        if (!notes.isEmpty()) detail.put("synonym_notes", notes);

        Map<String, Object> result = new LinkedHashMap<>(card);
        DETAIL_FIELDS.forEach(result::remove);
        result.put("meaning", result.remove("core_meaning"));
        result.put("synonyms", synonyms);
        result.put("detail", detail);
        return result;
    }

    @SuppressWarnings("unchecked")
    static Map<String, Object> detail(Map<String, Object> card) {
        return card.get("detail") instanceof Map<?, ?> detail && !detail.isEmpty() ? (Map<String, Object>) detail : null;
    }

    private static final Pattern BLANK = Pattern.compile("_{2,}([a-z]*)", Pattern.CASE_INSENSITIVE);

    /**
     * The form of the word its example needs, normalized. An old card stores none, so it is read off the example the
     * way {@code toTypingCard} in vocab-card.ts does (shared cases: accepted-form-cases.json).
     */
    static String answer(VocabCardDto card) {
        if (card.detail() != null && card.detail().get("answer") instanceof String form && !form.isBlank()) {
            return normalize(form);
        }
        // As written, for looking it up in the example; answers are compared in their normalized form.
        String word = card.word().trim().replaceAll("\\s+", " ").toLowerCase(Locale.ROOT);
        String example = card.example() == null ? "" : card.example();
        Matcher blank = BLANK.matcher(example);
        if (blank.find()) return normalize(word + blank.group(1));
        // Chinese and Japanese have no spaces between words and no endings, so the word is looked up as written.
        String source = Cjk.has(word) ? Pattern.quote(word) : "\\b" + Pattern.quote(word) + "[a-z]*";
        Matcher spelled = Pattern.compile(source, Pattern.CASE_INSENSITIVE).matcher(example);
        return normalize(spelled.find() ? spelled.group() : word);
    }

    /** Trimmed, single-spaced, lower case: how the typing screen compares answers. */
    static String normalize(String text) {
        String s = Cjk.foldWidth(text).trim().toLowerCase(Locale.ROOT);
        // In Chinese and Japanese neither punctuation nor spaces count.
        if (Cjk.has(s)) return s.replaceAll("[\\p{P}\\p{Z}\\s]", "");
        return s.replaceAll("\\s+", " ");
    }

    private static boolean isEmpty(Object value) {
        return value == null || value instanceof String text && text.isBlank() || value instanceof List<?> list && list.isEmpty();
    }
}
