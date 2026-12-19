package com.englishtracker.pvp;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Map;
import java.util.UUID;

/** Turns a client frame into a {@link MatchRunner} call. Anything malformed is dropped silently. */
public class PvpMessageRouter {
    static final int MAX_ANSWER_CHARS = 64;

    private final MatchRunner runner;
    private final ObjectMapper mapper;
    private final Broadcaster out;

    public PvpMessageRouter(MatchRunner runner, ObjectMapper mapper, Broadcaster out) {
        this.runner = runner;
        this.mapper = mapper;
        this.out = out;
    }

    public void route(UUID student, String json) {
        if (json == null) return;
        JsonNode root;
        try {
            root = mapper.readTree(json);
        } catch (Exception e) {
            return;
        }
        if (root == null || !root.hasNonNull("type")) return;
        JsonNode data = root.path("data");
        switch (root.get("type").asText()) {
            case "ping" -> {
                if (data.hasNonNull("t") && data.get("t").isNumber()) {
                    out.send(student, new ServerMessage("pong", Map.of("t", data.get("t").asLong())));
                }
            }
            case "rtt" -> {
                if (data.hasNonNull("ms") && data.get("ms").isNumber()) runner.onRtt(student, data.get("ms").asLong());
            }
            case "hero" -> {
                if (data.hasNonNull("heroId") && data.get("heroId").isTextual()) runner.onHero(student, data.get("heroId").asText());
            }
            case "ready" -> {
                if (data.hasNonNull("ready") && data.get("ready").isBoolean()) runner.onReady(student, data.get("ready").asBoolean());
            }
            case "answer" -> {
                if (data.hasNonNull("questionId") && data.hasNonNull("text") && data.get("text").isTextual()) {
                    String text = data.get("text").asText();
                    if (text.length() > MAX_ANSWER_CHARS) text = text.substring(0, MAX_ANSWER_CHARS);
                    Long elapsed = data.hasNonNull("elapsedMs") && data.get("elapsedMs").isNumber() ? data.get("elapsedMs").asLong() : null;
                    if (elapsed == null) runner.onAnswer(student, data.get("questionId").asText(), text);
                    else runner.onAnswer(student, data.get("questionId").asText(), text, elapsed);
                }
            }
            case "leave" -> runner.onLeave(student);
            default -> { }
        }
    }
}
