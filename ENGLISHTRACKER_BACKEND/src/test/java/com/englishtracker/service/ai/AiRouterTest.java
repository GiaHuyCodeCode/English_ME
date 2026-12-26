package com.englishtracker.service.ai;

import com.englishtracker.common.ApiException;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class AiRouterTest {
    private static AiModel model(boolean ready, String reply) {
        return new AiModel() {
            public boolean ready() { return ready; }
            public String generate(Request r) {
                if (reply == null) throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "AI_QUOTA", "hết lượt");
                return reply;
            }
        };
    }

    private static AiModel.Request request(String audio) {
        return new AiModel.Request("s", "u", audio, null, Map.of());
    }

    @Test
    void theSpareCoversTextButNeverARecording() {
        AiRouter router = new AiRouter(model(true, null), model(true, "spare"));
        assertEquals("spare", router.generate(request(null)));
        assertThrows(ApiException.class, () -> router.generate(request("AAAA")));
    }

    @Test
    void theSpareAloneCannotHear() {
        AiRouter router = new AiRouter(model(false, "x"), model(true, "spare"));
        assertTrue(router.ready());
        assertFalse(router.hearsAudio());
        assertEquals("spare", router.generate(request(null)));
    }
}
