package com.englishtracker.pvp;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;

/** One live socket per student: a new connection replaces and closes the old one. */
public class SessionRegistry implements Broadcaster {
    private static final Logger log = LoggerFactory.getLogger(SessionRegistry.class);
    private final Map<UUID, WebSocketSession> sessions = new ConcurrentHashMap<>();
    private final ObjectMapper mapper;

    public SessionRegistry(ObjectMapper mapper) {
        this.mapper = mapper;
    }

    public void attach(UUID student, WebSocketSession session) {
        WebSocketSession old = sessions.put(student, session);
        if (old != null && old != session) {
            try {
                old.close(CloseStatus.NORMAL.withReason("replaced"));
            } catch (IOException | RuntimeException ignored) {
                // already gone
            }
        }
    }

    /** Returns true when {@code session} was the current one (the student has really gone, not just reconnected). */
    public boolean detach(UUID student, WebSocketSession session) {
        return sessions.remove(student, session);
    }

    @Override
    public void send(UUID student, ServerMessage message) {
        WebSocketSession s = sessions.get(student);
        if (s == null || !s.isOpen()) return;
        try {
            Map<String, Object> frame = new LinkedHashMap<>();
            frame.put("type", message.type());
            frame.put("data", message.data());
            String json = mapper.writeValueAsString(frame);
            synchronized (s) {
                s.sendMessage(new TextMessage(json));
            }
        } catch (IOException | RuntimeException e) {
            log.debug("PvP send to {} failed: {}", student, e.getMessage());
        }
    }
}
