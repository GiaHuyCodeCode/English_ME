package com.englishtracker.pvp;

import java.util.UUID;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

public class PvpWebSocketHandler extends TextWebSocketHandler {
    private final SessionRegistry sessions;
    private final MatchRunner runner;
    private final PvpMessageRouter router;

    public PvpWebSocketHandler(SessionRegistry sessions, MatchRunner runner, PvpMessageRouter router) {
        this.sessions = sessions;
        this.runner = runner;
        this.router = router;
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        UUID student = studentOf(session);
        if (student == null) return;
        sessions.attach(student, session);
        runner.onConnected(student);
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) {
        UUID student = studentOf(session);
        if (student != null) router.route(student, message.getPayload());
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        UUID student = studentOf(session);
        if (student != null && sessions.detach(student, session)) runner.onDisconnected(student);
    }

    private static UUID studentOf(WebSocketSession session) {
        Object id = session.getAttributes().get(PvpHandshakeInterceptor.STUDENT_ATTR);
        return id instanceof UUID u ? u : null;
    }
}
