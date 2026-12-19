package com.englishtracker.pvp;

public enum RoomMode {
    DUEL(2), AUDITION(6), RACING(4);

    private final int capacity;

    RoomMode(int capacity) { this.capacity = capacity; }

    public int capacity() { return capacity; }
}
