package com.englishtracker.pvp;

import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.server.HandshakeInterceptor;
import org.springframework.web.util.UriComponentsBuilder;

/** Redeems the one-time ticket from the query string and remembers which student is connecting. */
public class PvpHandshakeInterceptor implements HandshakeInterceptor {
    public static final String STUDENT_ATTR = "studentId";
    private final PvpTicketService tickets;

    public PvpHandshakeInterceptor(PvpTicketService tickets) {
        this.tickets = tickets;
    }

    @Override
    public boolean beforeHandshake(ServerHttpRequest request, ServerHttpResponse response, WebSocketHandler handler,
                                   Map<String, Object> attributes) {
        String ticket = UriComponentsBuilder.fromUri(request.getURI()).build().getQueryParams().getFirst("ticket");
        var principal = tickets.redeem(ticket);
        if (principal.isEmpty() || principal.get().studentId() == null) {
            response.setStatusCode(HttpStatus.UNAUTHORIZED);
            return false;
        }
        attributes.put(STUDENT_ATTR, principal.get().studentId());
        return true;
    }

    @Override
    public void afterHandshake(ServerHttpRequest request, ServerHttpResponse response, WebSocketHandler handler,
                               Exception exception) {
        // nothing to do
    }
}
