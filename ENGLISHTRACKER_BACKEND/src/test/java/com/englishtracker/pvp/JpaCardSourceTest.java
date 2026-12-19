package com.englishtracker.pvp;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.englishtracker.entity.VocabCardEntity;
import com.englishtracker.repository.VocabCardRepository;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class JpaCardSourceTest {
    private JpaCardSource source;
    private final UUID id1 = UUID.randomUUID();
    private final UUID id2 = UUID.randomUUID();
    private final UUID id3 = UUID.randomUUID();

    private static VocabCardEntity entity(UUID id, String word, String... sources) {
        VocabCardEntity e = new VocabCardEntity();
        e.setId(id);
        e.setWord(word);
        e.setMeaning("nghĩa");
        e.setSynonyms(null);
        for (String s : sources) e.getSources().put(s, Map.of());
        return e;
    }

    @BeforeEach
    void setUp() {
        VocabCardRepository repo = mock(VocabCardRepository.class);
        when(repo.findAllByOrderByCreatedAtAsc()).thenReturn(List.of(
                entity(id1, "one", "assignment:A1"),
                entity(id2, "two", "assignment:A2", "assignment:A1"),
                entity(id3, "three", "assignment:A3")));
        source = new JpaCardSource(repo);
    }

    private List<String> words(PvpSource src) {
        return source.cardsFor(src).stream().map(CardData::word).toList();
    }

    @Test
    void allReturnsEveryCard() {
        assertEquals(List.of("one", "two", "three"), words(new PvpSource(true, List.of())));
    }

    @Test
    void oneLessonReturnsOnlyItsCards() {
        assertEquals(List.of("one", "two"), words(new PvpSource(false, List.of("A1"))));
    }

    @Test
    void severalLessonsReturnTheUnionWithoutDuplicates() {
        assertEquals(List.of("one", "two", "three"), words(new PvpSource(false, List.of("A1", "A2", "A3"))));
    }

    @Test
    void anUnknownLessonReturnsNothing() {
        assertEquals(List.of(), words(new PvpSource(false, List.of("missing"))));
    }

    @Test
    void mapsCardFieldsAndTreatsNullSynonymsAsEmpty() {
        CardData c = source.cardsFor(new PvpSource(true, List.of())).get(0);
        assertEquals(id1.toString(), c.id());
        assertEquals(List.of(), c.synonyms());
        assertEquals("nghĩa", c.meaning());
    }
}
