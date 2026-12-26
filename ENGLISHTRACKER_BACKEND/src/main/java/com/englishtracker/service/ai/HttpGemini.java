package com.englishtracker.service.ai;

import com.englishtracker.common.ApiException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;

/** Gemini over REST. Models are tried in order, so a smaller one takes over when the better one is out of quota. */
@Component
public class HttpGemini implements AiModel {

    private static final Logger log = LoggerFactory.getLogger(HttpGemini.class);

    private final String apiKey;
    private final List<String> models;
    private final String baseUrl;
    private final ObjectMapper json;
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

    public HttpGemini(@Value("${app.gemini.api-key:}") String apiKey,
                      @Value("${app.gemini.models:gemini-3.8-flash,gemini-3.5-flash-lite}") String models,
                      @Value("${app.gemini.base-url:https://generativelanguage.googleapis.com}") String baseUrl,
                      ObjectMapper json) {
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.models = Arrays.stream(models.split(",")).map(String::trim).filter(m -> !m.isEmpty()).toList();
        this.baseUrl = baseUrl;
        this.json = json;
    }

    @Override
    public boolean ready() {
        return !apiKey.isEmpty();
    }

    @Override
    public String generate(Request request) {
        boolean outOfQuota = false;
        for (String model : models) {
            try {
                HttpResponse<String> response = http.send(HttpRequest
                        .newBuilder(URI.create(baseUrl + "/v1beta/models/" + model + ":generateContent"))
                        .timeout(Duration.ofSeconds(25))
                        .header("x-goog-api-key", apiKey)
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(body(request)))
                        .build(), HttpResponse.BodyHandlers.ofString());
                int status = response.statusCode();
                if (status == 200) return text(response.body());
                log.warn("Gemini {} answered {}", model, status);
                outOfQuota |= status == 429;
                // A wrong key or a bad request fails the same way on every model.
                if (status != 429 && status != 404 && status < 500) break;
            } catch (IOException e) {
                log.warn("Gemini {} failed: {}", model, e.getMessage());
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                break;
            }
        }
        if (outOfQuota) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "AI_QUOTA", "AI đã hết lượt lúc này. Bạn thử lại sau ít phút hoặc ngày mai.");
        }
        throw new ApiException(HttpStatus.BAD_GATEWAY, "AI_UNAVAILABLE", "Chưa gọi được AI. Bạn thử lại sau.");
    }

    private String body(Request r) throws IOException {
        List<Map<String, Object>> parts = new ArrayList<>();
        parts.add(Map.of("text", r.user()));
        if (r.audioBase64() != null) parts.add(Map.of("inlineData", Map.of("mimeType", r.audioMime(), "data", r.audioBase64())));
        return json.writeValueAsString(Map.of(
                "systemInstruction", Map.of("parts", List.of(Map.of("text", r.system()))),
                "contents", List.of(Map.of("role", "user", "parts", parts)),
                "generationConfig", Map.of("responseMimeType", "application/json", "responseSchema", r.schema())));
    }

    private String text(String body) throws IOException {
        StringBuilder out = new StringBuilder();
        for (JsonNode part : json.readTree(body).path("candidates").path(0).path("content").path("parts")) {
            if (!part.path("thought").asBoolean()) out.append(part.path("text").asText(""));
        }
        return out.toString();
    }
}
