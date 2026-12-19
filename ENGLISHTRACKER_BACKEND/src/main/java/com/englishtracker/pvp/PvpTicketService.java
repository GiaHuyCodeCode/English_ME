package com.englishtracker.pvp;

import com.englishtracker.common.ApiException;
import com.englishtracker.config.UserPrincipal;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.LongSupplier;
import org.springframework.http.HttpStatus;

/**
 * One-time WebSocket tickets. The login token sits in an httpOnly cookie that page scripts cannot read, so the page
 * asks for a short-lived ticket through the normal authenticated API and presents it when opening the socket.
 */
public class PvpTicketService {
    static final long TTL_MS = 30_000;

    private record Entry(UserPrincipal principal, long expiresAt) {}

    private final Map<String, Entry> tickets = new ConcurrentHashMap<>();
    private final LongSupplier nowMs;

    public PvpTicketService(LongSupplier nowMs) {
        this.nowMs = nowMs;
    }

    public String issue(UserPrincipal student) {
        if (student == null || student.studentId() == null) {
            throw new ApiException(HttpStatus.FORBIDDEN, "STUDENT_ONLY", "Chỉ học sinh mới chơi được chế độ này.");
        }
        long now = nowMs.getAsLong();
        tickets.values().removeIf(e -> e.expiresAt < now);
        String ticket = UUID.randomUUID().toString();
        tickets.put(ticket, new Entry(student, now + TTL_MS));
        return ticket;
    }

    public Optional<UserPrincipal> redeem(String ticket) {
        if (ticket == null) return Optional.empty();
        Entry e = tickets.remove(ticket);
        if (e == null || e.expiresAt < nowMs.getAsLong()) return Optional.empty();
        return Optional.of(e.principal);
    }
}
