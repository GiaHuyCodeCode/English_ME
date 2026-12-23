package com.englishtracker.pvp;

import java.util.List;
import java.util.Random;

/**
 * The track an Audition room dances to. Only tempo and length matter to the server: they set the pacing.
 * `pool` holds the tracks to draw from when the host left the song to chance, and is empty for a song picked by hand.
 */
public record AuditionSong(String id, int bpm, int durationSec, List<AuditionSong> pool) {
    public static final int MIN_BPM = 60;
    public static final int MAX_BPM = 200;
    public static final int MIN_SECONDS = 30;
    public static final int MAX_SECONDS = 600;
    public static final int MAX_POOL = 200;

    public AuditionSong {
        pool = pool == null ? List.of() : pool.stream().filter(s -> s != null && s.valid()).limit(MAX_POOL).toList();
    }

    public AuditionSong(String id, int bpm, int durationSec) { this(id, bpm, durationSec, List.of()); }

    public boolean valid() {
        return id != null && !id.isBlank() && id.length() <= 64
                && bpm >= MIN_BPM && bpm <= MAX_BPM && durationSec >= MIN_SECONDS && durationSec <= MAX_SECONDS;
    }

    public boolean random() { return !pool.isEmpty(); }

    /** The song of the next game: another one from the pool when there is one, or this same song when picked by hand. */
    public AuditionSong next(Random rng) {
        List<AuditionSong> others = pool.stream().filter(s -> !s.id().equals(id)).toList();
        if (others.isEmpty()) return this;
        AuditionSong s = others.get(rng.nextInt(others.size()));
        return new AuditionSong(s.id(), s.bpm(), s.durationSec(), pool);
    }
}
