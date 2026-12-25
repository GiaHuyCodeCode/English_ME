package com.englishtracker.common;

import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

/**
 * Scores a sentence the learner wrote against the lesson's answers, word by word.
 * Same rule as `src/lib/sentence-scoring.ts` in the web app; both are tested with writing-cases.json.
 */
public final class SentenceScoring {
    private static final List<String> NUMBERS = List.of("zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
            "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty");
    private static final Map<String, String> IRREGULAR = Map.of(
            "can't", "can not", "cannot", "can not", "won't", "will not", "shan't", "shall not", "let's", "let us");
    /** Words where 's is read as "is"; elsewhere it is a possessive and stays part of the word. */
    private static final Set<String> S_IS_VERB = Set.of("it", "he", "she", "that", "there", "what", "where", "who", "how", "here", "when");

    /** "She's seen" is "she has", but "she's a cook" is not. */
    private static final Pattern S_IS_HAS = Pattern.compile(
            "\\b(it|he|she|that|there|what|where|who|how|here|when)['’‘`´]s(?!\\s+(?:an?|the)\\b)\\b", Pattern.CASE_INSENSITIVE);

    private SentenceScoring() {}

    /** `model` is the accepted answer closest to what was typed. */
    public record Best(int accuracy, String model) {}

    public static Best best(String typed, String answer, List<String> accept) {
        Best best = new Best(accuracy(typed, answer), answer);
        for (String other : accept) {
            int accuracy = accuracy(typed, other);
            if (accuracy > best.accuracy()) best = new Best(accuracy, other);
        }
        return best;
    }

    /** All words right, for a sentence to correct or to put in order. */
    public static boolean matches(String typed, String answer, List<String> accept) {
        return readings(typed).stream().anyMatch(t -> best(t, answer, accept).accuracy() == 100);
    }

    /** Every reading of each `'s`, since one sentence can hold both "he has gone" and "she is here". */
    private static List<String> readings(String text) {
        List<java.util.regex.MatchResult> found = S_IS_HAS.matcher(text).results().limit(4).toList();
        List<String> out = new ArrayList<>(List.of(text));
        for (int i = found.size() - 1; i >= 0; i--) {
            var m = found.get(i);
            for (String t : List.copyOf(out)) out.add(t.substring(0, m.start()) + m.group(1) + " has" + t.substring(m.end()));
        }
        return out;
    }

    static int accuracy(String typed, String target) {
        List<String> a = words(target);
        List<String> b = words(typed);
        if (a.isEmpty() || b.isEmpty()) return 0;
        int max = Math.max(a.size(), b.size());
        int distance = distance(a, b);
        if (distance == 0) return 100;
        return Math.min(99, (int) Math.round((max - distance) * 100.0 / max));
    }

    static List<String> words(String text) {
        List<String> out = new ArrayList<>();
        String plain = Normalizer.normalize(text == null ? "" : text, Normalizer.Form.NFC)
                .toLowerCase(Locale.ROOT).replaceAll("[’‘`´]", "'");
        for (String raw : plain.split("[^\\p{L}\\p{N}']+")) {
            String word = raw.replaceAll("^'+|'+$", "");
            if (!word.isEmpty()) out.addAll(List.of(expand(word).split(" ")));
        }
        return out;
    }

    private static String expand(String w) {
        if (IRREGULAR.containsKey(w)) return IRREGULAR.get(w);
        if (w.matches("1?[0-9]|20")) return NUMBERS.get(Integer.parseInt(w));
        int cut = w.lastIndexOf('\'');
        if (cut <= 0) return w;
        String head = w.substring(0, cut);
        return switch (w.substring(cut)) {
            case "'t" -> head.endsWith("n") ? head.substring(0, head.length() - 1) + " not" : w;
            case "'m" -> head + " am";
            case "'re" -> head + " are";
            case "'ve" -> head + " have";
            case "'ll" -> head + " will";
            case "'s" -> S_IS_VERB.contains(head) ? head + " is" : w;
            default -> w;
        };
    }

    private static int distance(List<String> a, List<String> b) {
        int[] row = new int[b.size() + 1];
        for (int j = 0; j <= b.size(); j++) row[j] = j;
        for (int i = 1; i <= a.size(); i++) {
            int diagonal = row[0];
            row[0] = i;
            for (int j = 1; j <= b.size(); j++) {
                int above = row[j];
                row[j] = Math.min(Math.min(above, row[j - 1]) + 1, diagonal + (a.get(i - 1).equals(b.get(j - 1)) ? 0 : 1));
                diagonal = above;
            }
        }
        return row[b.size()];
    }
}
