package com.englishtracker.common;

import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class GlobalExceptionHandlerTest {
    enum Kind { A }
    record Body(Kind kind) {}

    @RestController
    static class Probe {
        @PostMapping("/probe")
        void body(@RequestBody Body body) {}

        @GetMapping("/probe/{id}")
        void id(@PathVariable UUID id) {}
    }

    private final MockMvc mvc = MockMvcBuilders.standaloneSetup(new Probe())
            .setControllerAdvice(new GlobalExceptionHandler()).build();

    @Test
    void badInputIsTheCallersMistake() throws Exception {
        mvc.perform(post("/probe").contentType("application/json").content("{\"kind\":\"B\"}")).andExpect(status().isBadRequest());
        mvc.perform(get("/probe/not-a-uuid")).andExpect(status().isBadRequest());
    }
}
