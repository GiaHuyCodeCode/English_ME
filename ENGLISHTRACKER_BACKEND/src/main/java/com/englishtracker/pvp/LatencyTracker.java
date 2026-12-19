package com.englishtracker.pvp;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.List;

/** One player's connection delay, estimated from their last few ping round trips. */
public final class LatencyTracker {
    private static final int SAMPLES = 5;
    private final Deque<Long> rtts = new ArrayDeque<>();

    public synchronized void recordRtt(long rttMs) {
        if (rttMs < 0) return;
        rtts.addLast(rttMs);
        while (rtts.size() > SAMPLES) rtts.removeFirst();
    }

    /** Half the median round trip, never more than {@link MatchRules#MAX_LATENCY_COMP_MS}; 0 with no samples. */
    public synchronized long oneWayMs() {
        if (rtts.isEmpty()) return 0;
        List<Long> sorted = rtts.stream().sorted().toList();
        long median = sorted.get(sorted.size() / 2);
        return Math.min(median / 2, MatchRules.MAX_LATENCY_COMP_MS);
    }
}
