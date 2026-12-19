package com.englishtracker.pvp;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class PvpMessageRouterTest {
    private MatchRunner runner;
    private RecordingBroadcaster out;
    private PvpMessageRouter router;
    private final UUID me = UUID.randomUUID();

    @BeforeEach
    void setUp() {
        runner = mock(MatchRunner.class);
        out = new RecordingBroadcaster();
        router = new PvpMessageRouter(runner, new ObjectMapper(), out);
    }

    @Test
    void pingIsEchoedAsPong() {
        router.route(me, "{\"type\":\"ping\",\"data\":{\"t\":12345}}");
        assertEquals(1, out.to(me, "pong").size());
        assertEquals(12345L, ((Number) out.last(me, "pong").data().get("t")).longValue());
    }

    @Test
    void eachClientMessageReachesTheRunner() {
        router.route(me, "{\"type\":\"rtt\",\"data\":{\"ms\":240}}");
        router.route(me, "{\"type\":\"hero\",\"data\":{\"heroId\":\"zoro\"}}");
        router.route(me, "{\"type\":\"ready\",\"data\":{\"ready\":true}}");
        router.route(me, "{\"type\":\"answer\",\"data\":{\"questionId\":\"q1\",\"text\":\"heavy\"}}");
        router.route(me, "{\"type\":\"leave\",\"data\":{}}");
        verify(runner).onRtt(me, 240L);
        verify(runner).onHero(me, "zoro");
        verify(runner).onReady(me, true);
        verify(runner).onAnswer(me, "q1", "heavy");
        verify(runner).onLeave(me);
    }

    @Test
    void badInputIsIgnoredWithoutThrowing() {
        assertDoesNotThrow(() -> {
            router.route(me, "not json");
            router.route(me, "{\"type\":\"explode\",\"data\":{}}");
            router.route(me, "{\"type\":\"answer\",\"data\":{\"questionId\":\"q1\"}}");
            router.route(me, "{\"type\":\"hero\",\"data\":{}}");
            router.route(me, "{\"type\":\"ready\",\"data\":{}}");
            router.route(me, "{\"data\":{}}");
            router.route(me, null);
        });
        verifyNoInteractions(runner);
    }

    @Test
    void aLongAnswerIsTruncatedToSixtyFourCharacters() {
        String longText = "a".repeat(200);
        router.route(me, "{\"type\":\"answer\",\"data\":{\"questionId\":\"q1\",\"text\":\"" + longText + "\"}}");
        verify(runner).onAnswer(eq(me), eq("q1"), eq("a".repeat(64)));
    }
}
