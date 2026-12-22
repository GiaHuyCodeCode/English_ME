package com.englishtracker.pvp;

import static org.junit.jupiter.api.Assertions.*;

import java.util.ArrayList;
import java.util.EnumSet;
import java.util.List;
import java.util.Random;
import org.junit.jupiter.api.Test;

class QuestionSettingsTest {
    private static CardData full(String id, String word) {
        return new CardData(id, word, "/" + word + "/", List.of("syn" + id), "nghĩa " + id,
                "I like the " + word + " a lot.", "http://a/" + id + ".mp3");
    }

    private static QuestionSettings only(HintKind... kinds) {
        return new QuestionSettings(EnumSet.copyOf(List.of(kinds)), false);
    }

    @Test
    void defaultsEnableEveryHintAndNoChoices() {
        assertEquals(EnumSet.of(HintKind.EXAMPLE_BLANK, HintKind.SYNONYMS, HintKind.MEANING, HintKind.PHONETIC, HintKind.AUDIO),
                QuestionSettings.DEFAULT.hints());
        assertFalse(QuestionSettings.DEFAULT.choices());
    }

    @Test
    void parsesNamesAndRejectsUnknownOrEmpty() {
        QuestionSettings s = QuestionSettings.parse(List.of("MEANING", "AUDIO"), true);
        assertEquals(EnumSet.of(HintKind.MEANING, HintKind.AUDIO), s.hints());
        assertTrue(s.choices());
        assertEquals(QuestionSettings.DEFAULT, QuestionSettings.parse(null, null));
        assertThrows(IllegalArgumentException.class, () -> QuestionSettings.parse(List.of("NOPE"), false));
        assertThrows(IllegalArgumentException.class, () -> QuestionSettings.parse(List.of(), false));
    }

    @Test
    void onlyTheEnabledKindsAreDealtAndTheyStartAtTierZero() {
        List<PlannedHint> hints = HintPlanner.plan(full("1", "river"), only(HintKind.MEANING));
        assertEquals(1, hints.size());
        assertEquals(HintKind.MEANING, hints.get(0).kind());
        assertEquals(0, hints.get(0).tier());
        assertEquals(0L, hints.get(0).revealAtMs());
    }

    @Test
    void phoneticAndAudioAreSeparateAndTogetherKeepTheCombinedHint() {
        PlannedHint ph = HintPlanner.plan(full("1", "river"), only(HintKind.PHONETIC)).get(0);
        assertEquals(HintKind.PHONETIC, ph.kind());
        assertEquals("/river/", ph.text());
        assertNull(ph.audioUrl());
        PlannedHint au = HintPlanner.plan(full("1", "river"), only(HintKind.AUDIO)).get(0);
        assertEquals(HintKind.AUDIO, au.kind());
        assertNull(au.text());
        assertEquals("tts:river", au.audioUrl());
        PlannedHint both = HintPlanner.plan(full("1", "river"), only(HintKind.PHONETIC, HintKind.AUDIO)).get(0);
        assertEquals(HintKind.PRONUNCIATION, both.kind());
        assertEquals("/river/", both.text());
        assertEquals("tts:river", both.audioUrl());
    }

    @Test
    void aCardWithNothingForTheChosenKindsIsNotUsable() {
        CardData noAudio = new CardData("1", "river", "/r/", List.of(), "sông", "A river.", null);
        assertTrue(DeckDealer.usable(noAudio, only(HintKind.AUDIO)));
        assertFalse(DeckDealer.usable(noAudio, only(HintKind.SYNONYMS)));
        assertTrue(DeckDealer.usable(noAudio, only(HintKind.MEANING)));
    }

    @Test
    void choicesHoldTheWordAndThreeOtherDistinctWords() {
        List<CardData> cards = new ArrayList<>();
        for (String w : List.of("river", "garden", "window", "quiet", "brave", "heavy")) cards.add(full(w, w));
        QuestionSettings s = new QuestionSettings(EnumSet.of(HintKind.EXAMPLE_BLANK), true);
        for (long seed = 0; seed < 30; seed++) {
            DeckDealer dealer = new DeckDealer(cards, new Random(seed), s);
            for (int i = 0; i < 6; i++) {
                Question q = dealer.next();
                assertEquals(4, q.choices().size());
                assertTrue(q.choices().contains(q.card().word()));
                assertEquals(4, q.choices().stream().map(String::toLowerCase).distinct().count());
            }
        }
    }

    @Test
    void withoutChoicesTheListIsEmpty() {
        DeckDealer dealer = new DeckDealer(List.of(full("1", "river")), new Random(1));
        assertTrue(dealer.next().choices().isEmpty());
    }
}
