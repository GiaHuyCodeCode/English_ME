package com.englishtracker.pvp;

import com.englishtracker.entity.VocabCardEntity;
import com.englishtracker.repository.VocabCardRepository;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

/** Reads the vocabulary table. Filtering happens in Java: the data is class-sized and this avoids jsonb operators. */
@Component
public class JpaCardSource implements CardSource {
    private final VocabCardRepository repo;

    public JpaCardSource(VocabCardRepository repo) {
        this.repo = repo;
    }

    @Override
    public List<CardData> cardsFor(PvpSource source) {
        Set<String> keys = source.all() ? Set.of() : source.assignmentIds().stream()
                .map(id -> "assignment:" + id).collect(Collectors.toSet());
        return repo.findAllByOrderByCreatedAtAsc().stream()
                .filter(c -> source.all() || c.getSources().keySet().stream().anyMatch(keys::contains))
                .map(JpaCardSource::toData)
                .toList();
    }

    private static CardData toData(VocabCardEntity c) {
        return new CardData(c.getId().toString(), c.getWord(), c.getPhonetic(),
                c.getSynonyms() == null ? List.of() : c.getSynonyms(),
                c.getMeaning(), c.getExample(), c.getAudioUrl());
    }
}
