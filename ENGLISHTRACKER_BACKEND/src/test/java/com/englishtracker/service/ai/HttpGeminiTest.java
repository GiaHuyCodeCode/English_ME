package com.englishtracker.service.ai;

import com.englishtracker.common.ApiException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class HttpGeminiTest {
    private HttpServer server;
    private final List<String> seen = new ArrayList<>();
    private final List<String> bodies = new ArrayList<>();

    private HttpGemini gemini(int firstStatus) throws IOException {
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/", exchange -> {
            seen.add(exchange.getRequestURI().getPath() + " " + exchange.getRequestHeaders().getFirst("x-goog-api-key"));
            bodies.add(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
            int status = seen.size() == 1 ? firstStatus : 200;
            byte[] out = "{\"candidates\":[{\"content\":{\"parts\":[{\"thought\":true,\"text\":\"hmm\"},{\"text\":\"{\\\"a\\\":1}\"}]}}]}".getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(status, out.length);
            exchange.getResponseBody().write(out);
            exchange.close();
        });
        server.start();
        return new HttpGemini("k-1", "big,small", "http://127.0.0.1:" + server.getAddress().getPort(), new ObjectMapper());
    }

    @AfterEach
    void stop() {
        if (server != null) server.stop(0);
    }

    private static AiModel.Request request() {
        return new AiModel.Request("sys", "hello", "AAAA", "audio/mp3", Map.of("type", "OBJECT"));
    }

    @Test
    void theKeyGoesInAHeaderAndTheNextModelTakesOverAtTheQuota() throws IOException {
        assertEquals("{\"a\":1}", gemini(429).generate(request()));
        assertEquals(List.of("/v1beta/models/big:generateContent k-1", "/v1beta/models/small:generateContent k-1"), seen);
        assertTrue(bodies.get(0).contains("\"inlineData\"") && bodies.get(0).contains("\"responseSchema\""));
    }

    @Test
    void aRefusedKeyIsNotRetried() throws IOException {
        HttpGemini g = gemini(403);
        assertEquals("AI_UNAVAILABLE", assertThrows(ApiException.class, () -> g.generate(request())).getCode());
        assertEquals(1, seen.size());
    }

    @Test
    void noKeyMeansNotReady() {
        assertFalse(new HttpGemini(" ", "big", "http://localhost", new ObjectMapper()).ready());
    }
}
