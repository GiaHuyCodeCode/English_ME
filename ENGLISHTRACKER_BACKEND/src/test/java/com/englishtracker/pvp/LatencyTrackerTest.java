package com.englishtracker.pvp;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;

class LatencyTrackerTest {
    @Test
    void noSamplesMeansNoCompensation() {
        assertEquals(0, new LatencyTracker().oneWayMs());
    }

    @Test
    void usesHalfTheMedianRoundTrip() {
        LatencyTracker t = new LatencyTracker();
        t.recordRtt(100);
        t.recordRtt(300);
        t.recordRtt(200);
        assertEquals(100, t.oneWayMs());
    }

    @Test
    void isCappedAtTheMaximumCompensation() {
        LatencyTracker t = new LatencyTracker();
        t.recordRtt(2_000);
        assertEquals(MatchRules.MAX_LATENCY_COMP_MS, t.oneWayMs());
    }

    @Test
    void keepsOnlyTheLastFiveSamples() {
        LatencyTracker t = new LatencyTracker();
        t.recordRtt(10_000);                       // dropped once five newer samples exist
        for (int i = 0; i < 5; i++) t.recordRtt(100);
        assertEquals(50, t.oneWayMs());
    }

    @Test
    void ignoresNegativeSamples() {
        LatencyTracker t = new LatencyTracker();
        t.recordRtt(-5);
        assertEquals(0, t.oneWayMs());
    }
}
