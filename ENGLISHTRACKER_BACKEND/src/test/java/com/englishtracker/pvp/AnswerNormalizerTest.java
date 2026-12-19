package com.englishtracker.pvp;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;

class AnswerNormalizerTest {
    @Test
    void ignoresCaseSurroundingSpaceAndTrailingPunctuation() {
        assertTrue(AnswerNormalizer.matches("  Heavy. ", "heavy"));
    }

    @Test
    void collapsesInnerWhitespace() {
        assertTrue(AnswerNormalizer.matches("ice   cream", "Ice cream"));
    }

    @Test
    void doesNotAcceptNearMisses() {
        assertFalse(AnswerNormalizer.matches("heavi", "heavy"));
    }

    @Test
    void emptyOrNullInputNeverMatches() {
        assertFalse(AnswerNormalizer.matches("", "heavy"));
        assertFalse(AnswerNormalizer.matches(null, "heavy"));
    }
}
