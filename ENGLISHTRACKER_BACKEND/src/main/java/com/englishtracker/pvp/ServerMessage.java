package com.englishtracker.pvp;

/** One frame sent to a browser: {@code {"type": ..., "data": ...}}. */
public record ServerMessage(String type, Object data) {}
