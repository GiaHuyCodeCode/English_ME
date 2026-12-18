package com.englishtracker.controller;

import com.englishtracker.common.ApiException;
import com.englishtracker.config.UserPrincipal;
import com.englishtracker.repository.StudentRepository;
import com.englishtracker.service.gacha.*;
import com.englishtracker.service.gacha.GachaCatalog.ScopeType;
import com.englishtracker.service.gacha.GachaConfigService.GachaConfig;
import com.englishtracker.service.gacha.GachaService.OpenRequest;
import com.englishtracker.service.gacha.GachaService.OpenResult;
import com.englishtracker.service.gacha.GachaStateService.StateView;
import com.englishtracker.service.gacha.GiftService.GiftResult;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1")
public class GachaController {
    private static final int STARTER_CHESTS = 4;
    public record StarterRequest(List<String> schools) {}
    public record GiftRequest(UUID toStudentId, String heroId) {}
    public record PrefsRequest(String playStyle) {}
    public record GrantCoinsRequest(UUID studentId, int amount) {}
    public record ResetRequest(UUID studentId) {}
    public record BalanceView(int coins) {}

    private final GachaService gacha;
    private final GachaStateService state;
    private final GachaConfigService config;
    private final GiftService gifts;
    private final StudentRepository students;
    private final GachaFeedService feed;
    private final CoinService coins;
    private final GachaStore store;

    public GachaController(GachaService gacha, GachaStateService state, GachaConfigService config, GiftService gifts,
                           StudentRepository students, GachaFeedService feed, CoinService coins, GachaStore store) {
        this.coins = coins;
        this.store = store;
        this.feed = feed;
        this.gacha = gacha;
        this.state = state;
        this.config = config;
        this.gifts = gifts;
        this.students = students;
    }

    @GetMapping("/gacha/state")
    public StateView state(@AuthenticationPrincipal UserPrincipal principal) {
        return state.stateFor(studentId(principal), GachaDays.dayOf(Instant.now()));
    }

    /** Opens the next free starter chest, one per call, so the student opens each chest on its own. */
    @PostMapping("/gacha/starter")
    public List<OpenResult> starter(@AuthenticationPrincipal UserPrincipal principal, @RequestBody(required = false) StarterRequest body) {
        UUID id = studentId(principal);
        int opened = STARTER_CHESTS - Math.min(STARTER_CHESTS, store.loadState(id).starterLeft());
        OpenResult one = gacha.openStarter(id, ScopeType.ALL, GachaCatalog.ALL_ID, "starter-" + opened, Instant.now(),
                ThreadLocalRandom.current());
        return List.of(one);
    }

    @PostMapping("/gacha/open")
    public OpenResult open(@AuthenticationPrincipal UserPrincipal principal, @RequestBody OpenRequest body) {
        UUID id = studentId(principal);
        if (body == null || body.kind() == null || body.scopeType() == null || body.scopeId() == null
                || body.idempotencyKey() == null || body.idempotencyKey().isBlank() || body.idempotencyKey().length() > 80)
            throw bad("kind, scopeType, scopeId and a non-blank idempotencyKey are required.");
        return gacha.open(id, body, Instant.now(), ThreadLocalRandom.current());
    }

    @GetMapping("/gacha/openings/pending")
    public List<OpenResult> pending(@AuthenticationPrincipal UserPrincipal principal) {
        return gacha.pending(studentId(principal));
    }

    @PostMapping("/gacha/openings/{id}/ack")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void ack(@AuthenticationPrincipal UserPrincipal principal, @PathVariable long id) {
        gacha.ack(studentId(principal), id);
    }

    /** The student presses "Nâng cấp" on a hero whose MP is enough for its next star. */
    @PostMapping("/gacha/cards/{heroId}/upgrade")
    public GachaStore.Card upgrade(@AuthenticationPrincipal UserPrincipal principal, @PathVariable String heroId) {
        return gacha.upgradeHero(studentId(principal), heroId);
    }

    @PostMapping("/gacha/gift")
    public GiftResult gift(@AuthenticationPrincipal UserPrincipal principal, @RequestBody GiftRequest body) {
        UUID from = studentId(principal);
        if (body == null || body.toStudentId() == null || body.heroId() == null || body.heroId().isBlank())
            throw bad("toStudentId and heroId are required.");
        if (!students.existsById(body.toStudentId()))
            throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Student not found.");
        return gifts.gift(from, body.toStudentId(), body.heroId(), GachaDays.dayOf(Instant.now()));
    }

    @PutMapping("/gacha/prefs")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void prefs(@AuthenticationPrincipal UserPrincipal principal, @RequestBody PrefsRequest body) {
        UUID id = studentId(principal);
        if (body == null || body.playStyle() == null || body.playStyle().length() > 400)
            throw bad("playStyle is required (max 400 chars).");
        state.savePlayStyle(id, body.playStyle());
    }

    @GetMapping("/gamification/gacha-config")
    public GachaConfig getConfig() {
        return config.get();
    }

    @PutMapping("/gamification/gacha-config")
    @PreAuthorize("hasRole('ADMIN')")
    public GachaConfig putConfig(@AuthenticationPrincipal UserPrincipal principal, @RequestBody GachaConfig body) {
        if (principal == null || !principal.isAdmin())
            throw new ApiException(HttpStatus.FORBIDDEN, "FORBIDDEN", "Teacher access required.");
        try {
            return config.update(body);
        } catch (IllegalArgumentException e) {
            throw bad(e.getMessage());
        }
    }

    /** Teacher test tool: adds (or, when negative, removes) coins. Each call is its own ledger entry. */
    @PostMapping("/gacha/admin/coins")
    @PreAuthorize("hasRole('ADMIN')")
    public BalanceView grantCoins(@AuthenticationPrincipal UserPrincipal principal, @RequestBody GrantCoinsRequest body) {
        requireAdmin(principal);
        if (body == null || body.studentId() == null || body.amount() == 0 || Math.abs(body.amount()) > 1_000_000)
            throw bad("studentId and a non-zero amount (max 1,000,000) are required.");
        if (!students.existsById(body.studentId()))
            throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Student not found.");
        String ref = "admin-" + UUID.randomUUID();
        Instant now = Instant.now();
        if (body.amount() > 0) coins.credit(body.studentId(), body.amount(), "ADMIN_GRANT", ref, now);
        else coins.debit(body.studentId(), -body.amount(), "ADMIN_GRANT", ref, now);
        return new BalanceView(coins.balance(body.studentId()));
    }

    /** Teacher test tool: wipes the student's heroes and bag counters so the starter bags can be rolled again. */
    @PostMapping("/gacha/admin/reset")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void resetHeroes(@AuthenticationPrincipal UserPrincipal principal, @RequestBody ResetRequest body) {
        requireAdmin(principal);
        if (body == null || body.studentId() == null) throw bad("studentId is required.");
        if (!students.existsById(body.studentId()))
            throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Student not found.");
        store.resetHeroes(body.studentId());
    }

    private static void requireAdmin(UserPrincipal principal) {
        if (principal == null || !principal.isAdmin())
            throw new ApiException(HttpStatus.FORBIDDEN, "FORBIDDEN", "Teacher access required.");
    }

    private static UUID studentId(UserPrincipal principal) {
        if (principal == null || principal.isAdmin() || principal.studentId() == null)
            throw new ApiException(HttpStatus.FORBIDDEN, "FORBIDDEN", "A student account is required.");
        return principal.studentId();
    }

    private static ApiException bad(String message) {
        return new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", message);
    }

    public record FeedView(List<GachaFeedService.FeedEvent> events, List<GachaFeedService.Profile> profiles) {}

    /** The class's big pulls of the last week, plus every student's title and avatar frame. */
    @GetMapping("/gacha/feed")
    public FeedView feed() {
        return new FeedView(feed.events(Instant.now().minus(java.time.Duration.ofDays(7))), feed.profiles());
    }
}
