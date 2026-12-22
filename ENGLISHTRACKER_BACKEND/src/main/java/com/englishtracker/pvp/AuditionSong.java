package com.englishtracker.pvp;

/** The track an Audition room dances to. Only tempo and length matter to the server: they set the pacing. */
public record AuditionSong(String id, int bpm, int durationSec) {
    public static final int MIN_BPM = 60;
    public static final int MAX_BPM = 200;
    public static final int MIN_SECONDS = 30;
    public static final int MAX_SECONDS = 600;

    public boolean valid() {
        return id != null && !id.isBlank() && id.length() <= 64
                && bpm >= MIN_BPM && bpm <= MAX_BPM && durationSec >= MIN_SECONDS && durationSec <= MAX_SECONDS;
    }
}
