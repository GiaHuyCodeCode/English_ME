package com.englishtracker.service.ai;

import java.util.List;

/** What the learner is told. {@code heard} and {@code pronunciation} are filled for a spoken answer with its recording. */
public record AiFeedback(String summary, List<String> strengths, List<Fix> fixes, String nextStep,
                         String heard, List<Sound> pronunciation) {
    public record Fix(String quote, String better, String why) {}
    public record Sound(String word, String tip) {}
}
