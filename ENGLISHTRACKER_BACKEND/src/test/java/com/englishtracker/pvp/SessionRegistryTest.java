package com.englishtracker.pvp;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;

class SessionRegistryTest {
    private SessionRegistry registry;
    private final UUID student = UUID.randomUUID();

    @BeforeEach
    void setUp() {
        registry = new SessionRegistry(new ObjectMapper());
    }

    private static WebSocketSession open() {
        WebSocketSession s = mock(WebSocketSession.class);
        when(s.isOpen()).thenReturn(true);
        return s;
    }

    @Test
    void aSecondConnectionReplacesAndClosesTheFirst() throws IOException {
        WebSocketSession first = open();
        WebSocketSession second = open();
        registry.attach(student, first);
        registry.attach(student, second);
        verify(first).close(any());
        registry.send(student, new ServerMessage("pong", Map.of("t", 1)));
        verify(second).sendMessage(any(TextMessage.class));
        verify(first, never()).sendMessage(any());
    }

    @Test
    void detachingAStaleSessionChangesNothing() {
        WebSocketSession first = open();
        WebSocketSession second = open();
        registry.attach(student, first);
        registry.attach(student, second);
        assertFalse(registry.detach(student, first));
        assertTrue(registry.detach(student, second));
    }

    @Test
    void messagesAreSentAsTypeAndDataJson() throws IOException {
        WebSocketSession s = open();
        registry.attach(student, s);
        registry.send(student, new ServerMessage("pong", Map.of("t", 7)));
        var captor = org.mockito.ArgumentCaptor.forClass(TextMessage.class);
        verify(s).sendMessage(captor.capture());
        assertEquals("{\"type\":\"pong\",\"data\":{\"t\":7}}", captor.getValue().getPayload());
    }

    @Test
    void sendingToAnUnknownOrBrokenConnectionNeverThrows() throws IOException {
        assertDoesNotThrow(() -> registry.send(UUID.randomUUID(), new ServerMessage("x", Map.of())));
        WebSocketSession broken = open();
        doThrow(new IOException("gone")).when(broken).sendMessage(any());
        registry.attach(student, broken);
        assertDoesNotThrow(() -> registry.send(student, new ServerMessage("x", Map.of())));
    }
}
