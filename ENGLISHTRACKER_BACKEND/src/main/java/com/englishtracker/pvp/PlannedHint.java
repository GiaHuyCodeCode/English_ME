package com.englishtracker.pvp;

/** One hint of a question: when it appears and what it shows. {@code text} or {@code audioUrl} may be null. */
public record PlannedHint(int tier, long revealAtMs, HintKind kind, String text, String audioUrl) {}
