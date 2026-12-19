package com.englishtracker.pvp;

import java.util.List;

/** Where a room's words come from: every card ({@code all}) or the cards of the listed assignment ids. */
public record PvpSource(boolean all, List<String> assignmentIds) {}
