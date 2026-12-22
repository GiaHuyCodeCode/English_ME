package com.englishtracker.pvp;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertNotEquals;

class HintPlannerTest {
    private static CardData card(String example, List<String> synonyms, String meaning, String phonetic, String audio) {
        return new CardData("c1", "heavy", phonetic, synonyms, meaning, example, audio);
    }

    private static CardData full() {
        return card("The box was very heavy.", List.of("weighty", "hefty"), "nặng", "/ˈhevi/", "http://a/b.mp3");
    }

    @Test
    void aFullCardYieldsFourTiersAtTheFixedTimes() {
        List<PlannedHint> hints = HintPlanner.plan(full());
        assertEquals(List.of(HintKind.EXAMPLE_BLANK, HintKind.SYNONYMS, HintKind.MEANING, HintKind.PRONUNCIATION),
                hints.stream().map(PlannedHint::kind).toList());
        assertEquals(List.of(0L, 5_000L, 10_000L, 15_000L), hints.stream().map(PlannedHint::revealAtMs).toList());
        assertEquals(List.of(0, 1, 2, 3), hints.stream().map(PlannedHint::tier).toList());
    }

    @Test
    void theWordIsBlankedOnlyAsAWholeWordIgnoringCase() {
        List<PlannedHint> hints = HintPlanner.plan(card("The Heavy box was heavy-duty, heavy.",
                List.of("weighty"), "nặng", null, null));
        assertEquals("The _____ box was heavy-duty, _____.", hints.get(0).text());
    }

    @Test
    void noHintTextLeaksTheWord() {
        for (PlannedHint h : HintPlanner.plan(full())) {
            if (h.text() != null) assertFalse(h.text().toLowerCase().contains("heavy"), h.kind().name());
        }
    }

    @Test
    void aMissingExampleMakesTheSynonymsTheFirstTier() {
        List<PlannedHint> hints = HintPlanner.plan(card("", List.of("weighty"), "nặng", "/ˈhevi/", null));
        assertEquals(HintKind.SYNONYMS, hints.get(0).kind());
        assertEquals(0L, hints.get(0).revealAtMs());
        assertEquals(0, hints.get(0).tier());
        assertEquals(5_000L, hints.get(1).revealAtMs());
    }

    @Test
    void synonymsEqualToTheWordAreDroppedAndAnEmptyListSkipsTheTier() {
        List<PlannedHint> hints = HintPlanner.plan(card("It is heavy.", List.of("Heavy", "HEAVY"), "nặng", null, null));
        assertEquals(List.of(HintKind.EXAMPLE_BLANK, HintKind.MEANING, HintKind.PRONUNCIATION), hints.stream().map(PlannedHint::kind).toList());
    }

    @Test
    void anAudioOnlyCardStillGetsAPronunciationHintWithoutText() {
        List<PlannedHint> hints = HintPlanner.plan(card("", List.of(), "", null, "http://a/b.mp3"));
        assertEquals(1, hints.size());
        assertEquals(HintKind.PRONUNCIATION, hints.get(0).kind());
        assertNull(hints.get(0).text());
        assertEquals("tts:heavy", hints.get(0).audioUrl());
    }

    @Test
    void aCardWithNothingUsableHasNoHints() {
        assertEquals(List.of(HintKind.PRONUNCIATION),
                HintPlanner.plan(card(null, null, null, null, null)).stream().map(PlannedHint::kind).toList());
    }

    @Test
    void chooseNeverRepeatsTheLastKindWhileAnotherExists() {
        var hints = java.util.List.of(
                new PlannedHint(0, 0, HintKind.MEANING, "m", null),
                new PlannedHint(1, 0, HintKind.SYNONYMS, "s", null),
                new PlannedHint(2, 0, HintKind.EXAMPLE_BLANK, "e", null));
        var rng = new java.util.Random(1);
        for (int i = 0; i < 50; i++) assertNotEquals(HintKind.MEANING, HintPlanner.choose(hints, HintKind.MEANING, rng).kind());
        var only = java.util.List.of(hints.get(0));
        assertEquals(HintKind.MEANING, HintPlanner.choose(only, HintKind.MEANING, rng).kind());
        assertNull(HintPlanner.choose(java.util.List.of(), null, rng));
    }
}
