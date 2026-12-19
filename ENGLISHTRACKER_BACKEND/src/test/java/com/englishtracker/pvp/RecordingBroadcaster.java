package com.englishtracker.pvp;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/** Test double that remembers every message in the order it was sent. */
class RecordingBroadcaster implements Broadcaster {
    record Sent(UUID to, ServerMessage message) {
        String type() { return message.type(); }
        @SuppressWarnings("unchecked")
        Map<String, Object> data() { return (Map<String, Object>) message.data(); }
    }

    final List<Sent> sent = new ArrayList<>();

    @Override
    public void send(UUID student, ServerMessage message) {
        sent.add(new Sent(student, message));
    }

    List<Sent> to(UUID student, String type) {
        return sent.stream().filter(s -> s.to.equals(student) && s.type().equals(type)).toList();
    }

    Sent last(UUID student, String type) {
        List<Sent> all = to(student, type);
        return all.isEmpty() ? null : all.get(all.size() - 1);
    }

    int count(String type) {
        return (int) sent.stream().filter(s -> s.type().equals(type)).count();
    }
}
