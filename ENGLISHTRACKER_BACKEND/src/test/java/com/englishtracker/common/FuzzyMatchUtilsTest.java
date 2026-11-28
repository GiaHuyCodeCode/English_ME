package com.englishtracker.common;

import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class FuzzyMatchUtilsTest {
    @Test
    void exactAndCaseInsensitiveMatchShouldPass() {
        assertTrue(FuzzyMatchUtils.isFuzzyMatch("Environment", "environment"));
        assertTrue(FuzzyMatchUtils.isFuzzyMatch("  hello  ", "hello"));
    }

    @Test
    void eightyPercentBoundaryShouldMatchAccurately() {
        // "enviroment" vs "environment": distance 1, maxLen 11 -> 1 - 1/11 = 0.909 >= 0.8
        assertTrue(FuzzyMatchUtils.isFuzzyMatch("enviroment", "environment", 0.8));
        // "abcd" vs "axcd": distance 1, maxLen 4 -> 0.75 < 0.8
        assertFalse(FuzzyMatchUtils.isFuzzyMatch("abcd", "axcd", 0.8));
        // "abcde" vs "axcde": distance 1, maxLen 5 -> 0.80 >= 0.8
        assertTrue(FuzzyMatchUtils.isFuzzyMatch("abcde", "axcde", 0.8));
    }

    @Test
    void emptyOrNullShouldReturnFalse() {
        assertFalse(FuzzyMatchUtils.isFuzzyMatch("", "hello"));
        assertFalse(FuzzyMatchUtils.isFuzzyMatch(null, "hello"));
        assertFalse(FuzzyMatchUtils.isFuzzyMatch("hello", null));
    }
}
