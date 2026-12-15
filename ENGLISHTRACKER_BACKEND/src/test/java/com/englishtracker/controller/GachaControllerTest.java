package com.englishtracker.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.englishtracker.common.GlobalExceptionHandler;
import com.englishtracker.config.UserPrincipal;
import com.englishtracker.repository.StudentRepository;
import com.englishtracker.service.gacha.*;
import com.englishtracker.service.gacha.GachaConfigService.GachaConfig;
import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.method.annotation.AuthenticationPrincipalArgumentResolver;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class GachaControllerTest {
    private InMemoryGachaStore store;
    private GachaConfigService config;
    private MockMvc mvc;
    private final UUID alice = UUID.randomUUID();
    private final UUID bob = UUID.randomUUID();

    @BeforeEach
    void setUp() {
        store = new InMemoryGachaStore();
        GachaCatalog catalog = new GachaCatalog();
        config = new GachaConfigService(store, catalog);
        CoinService coins = new CoinService(store);
        MasteryService mastery = new MasteryService(store);
        GachaService gacha = new GachaService(store, catalog, config, coins, mastery);
        GachaStateService state = new GachaStateService(store, catalog, config, coins);
        StudentRepository students = mock(StudentRepository.class);
        when(students.existsById(any())).thenReturn(true);
        GachaController controller = new GachaController(gacha, state, config, new GiftService(store, mastery), students, new GachaFeedService(store, new GachaCatalog()));
        mvc = MockMvcBuilders.standaloneSetup(controller)
                .setControllerAdvice(new GlobalExceptionHandler())
                .setCustomArgumentResolvers(new AuthenticationPrincipalArgumentResolver())
                .build();
        store.addLedger(alice, 2000, "TEST", "seed", Instant.now());
    }

    @AfterEach
    void clear() { SecurityContextHolder.clearContext(); }

    private void login(UserPrincipal p) {
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(p, null, List.of()));
    }

    private UserPrincipal student(UUID id) { return new UserPrincipal(UUID.randomUUID(), "s", "student", id); }

    private UserPrincipal admin() { return new UserPrincipal(UUID.randomUUID(), "t", "admin", null); }

    @Test
    void studentCannotChangeTheTeacherConfig() throws Exception {
        login(student(alice));
        mvc.perform(put("/api/v1/gamification/gacha-config").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"animeEnabled\":[],\"factMode\":\"EN\",\"weeklySchool\":null}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void teacherCanChangeTheConfig() throws Exception {
        login(admin());
        mvc.perform(put("/api/v1/gamification/gacha-config").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"animeEnabled\":[],\"factMode\":\"EN\",\"weeklySchool\":null}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.factMode").value("EN"));
    }

    @Test
    void twoStudentsDoNotSeeEachOthersChest() throws Exception {
        store.saveCard(alice, "azure_blade", 2, 130);
        login(student(bob));
        mvc.perform(get("/api/v1/gacha/state")).andExpect(status().isOk())
                .andExpect(jsonPath("$.cards.length()").value(0))
                .andExpect(jsonPath("$.coins").value(0));
        login(student(alice));
        mvc.perform(get("/api/v1/gacha/state")).andExpect(status().isOk())
                .andExpect(jsonPath("$.cards.length()").value(1))
                .andExpect(jsonPath("$.cards[0].heroId").value("azure_blade"))
                .andExpect(jsonPath("$.coins").value(2000));
    }

    @Test
    void disabledAnimeBagsAreNotInTheShop() throws Exception {
        String work = new GachaCatalog().all().get(0).work();
        login(student(alice));
        mvc.perform(get("/api/v1/gacha/state")).andExpect(status().isOk())
                .andExpect(jsonPath("$.shop[?(@.scopeType=='ANIME')]").isEmpty())
                .andExpect(jsonPath("$.shop[?(@.scopeType=='SCHOOL')]").value(org.hamcrest.Matchers.hasSize(24)));
        config.update(new GachaConfig(Set.of(work), "BI", null));
        mvc.perform(get("/api/v1/gacha/state")).andExpect(status().isOk())
                .andExpect(jsonPath("$.shop[?(@.scopeType=='ANIME')].scopeId").value(work));
    }

    @Test
    void blankIdempotencyKeyIsABadRequest() throws Exception {
        login(student(alice));
        mvc.perform(post("/api/v1/gacha/open").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"kind\":\"THUONG\",\"scopeType\":\"SCHOOL\",\"scopeId\":\"breathing\",\"idempotencyKey\":\"  \"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void openingABagReturnsTheHeroAndItStaysPendingUntilAck() throws Exception {
        login(student(alice));
        mvc.perform(post("/api/v1/gacha/open").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"kind\":\"THUONG\",\"scopeType\":\"SCHOOL\",\"scopeId\":\"breathing\",\"idempotencyKey\":\"k1\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.isNew").value(true));
        mvc.perform(get("/api/v1/gacha/openings/pending")).andExpect(jsonPath("$.length()").value(1));
        mvc.perform(post("/api/v1/gacha/openings/1/ack")).andExpect(status().isNoContent());
        mvc.perform(get("/api/v1/gacha/openings/pending")).andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void adminHasNoChest() throws Exception {
        login(admin());
        mvc.perform(get("/api/v1/gacha/state")).andExpect(status().isForbidden());
    }
}
