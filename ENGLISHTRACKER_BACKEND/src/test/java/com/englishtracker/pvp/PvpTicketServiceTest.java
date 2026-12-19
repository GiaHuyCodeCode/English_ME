package com.englishtracker.pvp;

import static org.junit.jupiter.api.Assertions.*;

import com.englishtracker.common.ApiException;
import com.englishtracker.config.UserPrincipal;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;
import org.junit.jupiter.api.Test;

class PvpTicketServiceTest {
    private final AtomicLong now = new AtomicLong(0);
    private final PvpTicketService tickets = new PvpTicketService(now::get);
    private final UserPrincipal student = new UserPrincipal(UUID.randomUUID(), "s", "student", UUID.randomUUID());

    @Test
    void aTicketRedeemsOnceThenIsGone() {
        String t = tickets.issue(student);
        assertEquals(student, tickets.redeem(t).orElseThrow());
        assertTrue(tickets.redeem(t).isEmpty());
    }

    @Test
    void aTicketExpiresAfterThirtySeconds() {
        String t = tickets.issue(student);
        now.set(30_001);
        assertTrue(tickets.redeem(t).isEmpty());
    }

    @Test
    void aTicketStillWorksJustBeforeItExpires() {
        String t = tickets.issue(student);
        now.set(30_000);
        assertTrue(tickets.redeem(t).isPresent());
    }

    @Test
    void anUnknownTicketIsRefused() {
        assertTrue(tickets.redeem("nope").isEmpty());
        assertTrue(tickets.redeem(null).isEmpty());
    }

    @Test
    void ticketsAreUnique() {
        assertNotEquals(tickets.issue(student), tickets.issue(student));
    }

    @Test
    void onlyStudentsGetTickets() {
        UserPrincipal teacher = new UserPrincipal(UUID.randomUUID(), "t", "admin", null);
        ApiException e = assertThrows(ApiException.class, () -> tickets.issue(teacher));
        assertEquals(403, e.getStatus().value());
    }
}
