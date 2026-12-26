package com.englishtracker.service.ai;

import com.englishtracker.common.ApiException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Component;

/** Gemini first; the other service covers for it, except with a recording, which only Gemini can hear. */
@Component
@Primary
public class AiRouter implements AiModel {
    private final AiModel main;
    private final AiModel spare;

    @Autowired
    public AiRouter(HttpGemini main, OpenAiCompatible spare) {
        this((AiModel) main, spare);
    }

    AiRouter(AiModel main, AiModel spare) {
        this.main = main;
        this.spare = spare;
    }

    @Override
    public boolean ready() {
        return main.ready() || spare.ready();
    }

    @Override
    public boolean hearsAudio() {
        return main.ready();
    }

    @Override
    public String generate(Request request) {
        if (!main.ready()) return spare.generate(request);
        try {
            return main.generate(request);
        } catch (ApiException e) {
            if (request.audioBase64() != null || !spare.ready()) throw e;
            return spare.generate(request);
        }
    }
}
