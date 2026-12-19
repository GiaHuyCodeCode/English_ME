package com.englishtracker.pvp;

import java.util.List;

/** What a duel needs from a vocabulary card; any field except the id and word may be null or blank. */
public record CardData(String id, String word, String phonetic, List<String> synonyms, String meaning,
                       String example, String audioUrl) {}
