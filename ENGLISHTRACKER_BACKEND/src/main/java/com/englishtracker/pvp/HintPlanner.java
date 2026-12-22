package com.englishtracker.pvp;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class HintPlanner {
    private static final String BLANK = "_____";

    private HintPlanner() {}

    /** The hints a card can give, in the order they appear. Tiers the card has no data for are left out. */
    public static List<PlannedHint> plan(CardData card) {
        return plan(card, QuestionSettings.DEFAULT);
    }

    /** Like {@link #plan(CardData)} but only the hint kinds the room switched on. */
    public static List<PlannedHint> plan(CardData card, QuestionSettings settings) {
        var on = settings.hints();
        List<PlannedHint> out = new ArrayList<>();
        String word = card.word() == null ? "" : card.word().trim();

        if (on.contains(HintKind.EXAMPLE_BLANK) && notBlank(card.example())) {
            out.add(next(out, HintKind.EXAMPLE_BLANK, blank(card.example(), word), null));
        }
        List<String> synonyms = card.synonyms() == null ? List.of() : card.synonyms().stream()
                .filter(s -> s != null && !s.isBlank() && !s.trim().equalsIgnoreCase(word)).toList();
        if (on.contains(HintKind.SYNONYMS) && !synonyms.isEmpty()) {
            out.add(next(out, HintKind.SYNONYMS, String.join(", ", synonyms), null));
        }
        if (on.contains(HintKind.MEANING) && notBlank(card.meaning())) {
            out.add(next(out, HintKind.MEANING, card.meaning().trim(), null));
        }
        boolean phoneticOn = on.contains(HintKind.PHONETIC);
        boolean audioOn = on.contains(HintKind.AUDIO);
        String phonetic = notBlank(card.phonetic()) ? card.phonetic().trim() : null;
        // Spoken by the client's text-to-speech, like the rest of the app: most cards have no recorded file.
        String audio = word.isEmpty() ? null : "tts:" + word;
        if (phoneticOn && audioOn) {
            if (phonetic != null || audio != null) out.add(next(out, HintKind.PRONUNCIATION, phonetic, audio));
        } else if (phoneticOn && phonetic != null) {
            out.add(next(out, HintKind.PHONETIC, phonetic, null));
        } else if (audioOn && audio != null) {
            out.add(next(out, HintKind.AUDIO, null, audio));
        }
        return out;
    }

    /**
     * The hint to test a word with: drawn at random from every kind the card can give (and the room allows), but never
     * the same kind as the previous word when another is available, so over a show every kind comes up.
     */
    public static PlannedHint choose(List<PlannedHint> hints, HintKind previous, java.util.Random rng) {
        if (hints.isEmpty()) return null;
        List<PlannedHint> fresh = hints.stream().filter(h -> h.kind() != previous).toList();
        List<PlannedHint> from = fresh.isEmpty() ? hints : fresh;
        return from.get(rng.nextInt(from.size()));
    }

    private static PlannedHint next(List<PlannedHint> soFar, HintKind kind, String text, String audio) {
        int tier = soFar.size();
        return new PlannedHint(tier, MatchRules.HINT_REVEAL_MS[Math.min(tier, MatchRules.HINT_REVEAL_MS.length - 1)],
                kind, text, audio);
    }

    private static String blank(String example, String word) {
        if (word.isEmpty()) return example;
        Pattern p = Pattern.compile("(?<![\\p{L}\\p{N}-])" + Pattern.quote(word) + "(?![\\p{L}\\p{N}-])",
                Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE);
        return p.matcher(example).replaceAll(Matcher.quoteReplacement(BLANK));
    }

    private static boolean notBlank(String s) {
        return s != null && !s.isBlank();
    }
}
