package com.englishtracker.common;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

/**
 * Scores a sentence the learner wrote against the lesson's answers, word by word.
 * Same rule as `src/lib/sentence-scoring.ts` in the web app; both are tested with writing-cases.json.
 */
public final class SentenceScoring {
    /** When the next word settles what `'s` or `'d` stands for; otherwise either reading counts. */
    private record Contracted(String form, Set<String> next, String means) {}

    private static final List<Contracted> CONTRACTED = List.of(
            new Contracted("'s", Set.of("a", "an", "the"), "is"),
            new Contracted("'s", Set.of("got", "been"), "has"),
            new Contracted("'d", Set.of("like", "love", "prefer", "rather", "be"), "would"),
            new Contracted("'d", Set.of("better", "got", "been"), "had"));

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
        return best(typed, answer, accept).accuracy() == 100;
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
        List<String> words = DictationWords.words(text, false);
        List<String> out = new ArrayList<>(words);
        for (int i = 0; i + 1 < words.size(); i++) {
            for (Contracted c : CONTRACTED) {
                if (words.get(i).equals(c.form()) && c.next().contains(words.get(i + 1))) out.set(i, c.means());
            }
        }
        return out;
    }

    private static int distance(List<String> a, List<String> b) {
        int[] row = new int[b.size() + 1];
        for (int j = 0; j <= b.size(); j++) row[j] = j;
        for (int i = 1; i <= a.size(); i++) {
            int diagonal = row[0];
            row[0] = i;
            for (int j = 1; j <= b.size(); j++) {
                int above = row[j];
                row[j] = Math.min(Math.min(above, row[j - 1]) + 1, diagonal + (DictationWords.same(a.get(i - 1), b.get(j - 1)) ? 0 : 1));
                diagonal = above;
            }
        }
        return row[b.size()];
    }
}
