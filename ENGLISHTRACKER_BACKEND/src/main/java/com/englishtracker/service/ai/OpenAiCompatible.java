package com.englishtracker.service.ai;

import com.englishtracker.common.ApiException;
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
import java.util.List;
import java.util.Map;

/** The chat-completions API that Groq, OpenRouter and many free services share. Text only. */
@Component
public class OpenAiCompatible implements AiModel {
    private static final Logger log = LoggerFactory.getLogger(OpenAiCompatible.class);

    private final String apiKey;
    private final String model;
    private final String baseUrl;
    private final ObjectMapper json;
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

    public OpenAiCompatible(@Value("${app.ai-fallback.api-key:}") String apiKey,
                            @Value("${app.ai-fallback.model:openai/gpt-oss-120b}") String model,
                            @Value("${app.ai-fallback.base-url:https://api.groq.com/openai/v1}") String baseUrl,
                            ObjectMapper json) {
        this.apiKey = apiKey == null ? "" : apiKey.trim();
        this.model = model;
        this.baseUrl = baseUrl;
        this.json = json;
    }

    @Override
    public boolean ready() {
        return !apiKey.isEmpty();
    }

    @Override
    public boolean hearsAudio() {
        return false;
    }

    @Override
    public String generate(Request r) {
        try {
            // These services do not all take a schema, so the shape is asked for in words.
            String system = r.system() + "\nReply with one JSON object only, following this schema: " + json.writeValueAsString(r.schema());
            HttpResponse<String> response = http.send(HttpRequest
                    .newBuilder(URI.create(baseUrl + "/chat/completions"))
                    .timeout(Duration.ofSeconds(25))
                    .header("Authorization", "Bearer " + apiKey)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(json.writeValueAsString(Map.of(
                            "model", model,
                            "messages", List.of(Map.of("role", "system", "content", system), Map.of("role", "user", "content", r.user())),
                            "response_format", Map.of("type", "json_object")))))
                    .build(), HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() == 200) {
                return json.readTree(response.body()).path("choices").path(0).path("message").path("content").asText("");
            }
            log.warn("Fallback AI {} answered {}", model, response.statusCode());
            if (response.statusCode() == 429) {
                throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "AI_QUOTA", "AI đã hết lượt lúc này. Bạn thử lại sau ít phút hoặc ngày mai.");
            }
        } catch (IOException e) {
            log.warn("Fallback AI failed: {}", e.getMessage());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        throw new ApiException(HttpStatus.BAD_GATEWAY, "AI_UNAVAILABLE", "Chưa gọi được AI. Bạn thử lại sau.");
    }
}
