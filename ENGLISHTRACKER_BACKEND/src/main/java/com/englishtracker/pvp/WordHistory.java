package com.englishtracker.pvp;

import java.util.HashMap;
import java.util.Map;

/** Which words a room has already asked, so its next game starts with others. Lives as long as the room. */
public final class WordHistory {
    private final Map<String, Integer> lastGame = new HashMap<>();
    private int game;

    void startGame() { game++; }

    void asked(String cardId) { lastGame.put(cardId, game); }

    /** The number of the latest game that asked this word; 0 when none has. */
    int lastGame(String cardId) { return lastGame.getOrDefault(cardId, 0); }
}
