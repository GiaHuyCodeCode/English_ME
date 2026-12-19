package com.englishtracker.pvp;

import java.util.UUID;

public record RoomPlayer(UUID studentId, String name, String avatar, String heroId, boolean ready, boolean connected) {
    public RoomPlayer withHero(String hero) { return new RoomPlayer(studentId, name, avatar, hero, ready, connected); }
    public RoomPlayer withReady(boolean r) { return new RoomPlayer(studentId, name, avatar, heroId, r, connected); }
    public RoomPlayer withConnected(boolean c) { return new RoomPlayer(studentId, name, avatar, heroId, ready, c); }
}
