package com.englishtracker.service.ai;

import java.util.Map;

/** A language model that answers in JSON. */
public interface AiModel {
    /** False when no key is set; the web app then hides the feature. */
    boolean ready();

    /** Whether a recording can be sent along. */
    default boolean hearsAudio() { return true; }

    String generate(Request request);

    /** {@code audioBase64} is null for a text-only question. */
    record Request(String system, String user, String audioBase64, String audioMime, Map<String, Object> schema) {}
}
