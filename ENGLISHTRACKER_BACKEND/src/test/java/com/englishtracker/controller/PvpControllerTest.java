package com.englishtracker.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.englishtracker.common.ApiException;
import com.englishtracker.common.GlobalExceptionHandler;
import com.englishtracker.config.UserPrincipal;
import com.englishtracker.entity.StudentEntity;
import com.englishtracker.pvp.*;
import com.englishtracker.repository.StudentRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.method.annotation.AuthenticationPrincipalArgumentResolver;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class PvpControllerTest {
    private RoomService rooms;
    private Matchmaker matchmaker;
    private MatchRunner runner;
    private PvpTicketService tickets;
    private MockMvc mvc;
    private final UUID me = UUID.randomUUID();
    private final UserPrincipal principal = new UserPrincipal(UUID.randomUUID(), "anna", "student", me);

    @BeforeEach
    void setUp() {
        rooms = mock(RoomService.class);
        runner = mock(MatchRunner.class);
        matchmaker = mock(Matchmaker.class);
        tickets = mock(PvpTicketService.class);
        StudentRepository students = mock(StudentRepository.class);
        StudentEntity entity = new StudentEntity();
        entity.setName("Anna");
        entity.setAvatar("🐱");
        when(students.findById(me)).thenReturn(Optional.of(entity));
        mvc = MockMvcBuilders.standaloneSetup(new PvpController(rooms, runner, tickets, students, matchmaker))
                .setControllerAdvice(new GlobalExceptionHandler())
                .setCustomArgumentResolvers(new AuthenticationPrincipalArgumentResolver())
                .build();
        login(principal);
    }

    @AfterEach
    void clear() { SecurityContextHolder.clearContext(); }

    private void login(UserPrincipal p) {
        SecurityContextHolder.getContext().setAuthentication(new UsernamePasswordAuthenticationToken(p, null, List.of()));
    }

    private Room room() {
        Room r = new Room("K7QX", me, Visibility.PUBLIC, new PvpSource(true, List.of()), "dojo", 1_000_000L);
        r.setPlayers(List.of(new RoomPlayer(me, "Anna", "🐱", "zoro", false, true)));
        return r;
    }

    @Test
    void ticketIsIssuedForTheCaller() throws Exception {
        when(tickets.issue(principal)).thenReturn("abc");
        mvc.perform(post("/api/v1/pvp/ticket")).andExpect(status().isOk()).andExpect(jsonPath("$.ticket").value("abc"));
    }

    @Test
    void creatingARoomReturnsItsViewAndTellsTheRunner() throws Exception {
        Room r = room();
        when(rooms.create(eq(me), eq("Anna"), eq("🐱"), eq(Visibility.PUBLIC), eq(new PvpSource(false, List.of("A1"))), eq("dojo"), eq(QuestionSettings.DEFAULT), eq(RoomMode.DUEL), isNull()))
                .thenReturn(r);
        mvc.perform(post("/api/v1/pvp/rooms").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"visibility\":\"PUBLIC\",\"assignmentIds\":[\"A1\"],\"all\":false,\"themeId\":\"dojo\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.code").value("K7QX"))
                .andExpect(jsonPath("$.status").value("WAITING"))
                .andExpect(jsonPath("$.players[0].name").value("Anna"))
                .andExpect(jsonPath("$.source.all").value(true));
        verify(runner).broadcastRoom(r);
    }

    @Test
    void joiningByCodeBroadcastsTheRoom() throws Exception {
        Room r = room();
        when(rooms.join("k7qx", me, "Anna", "🐱")).thenReturn(r);
        mvc.perform(post("/api/v1/pvp/rooms/join").contentType(MediaType.APPLICATION_JSON).content("{\"code\":\"k7qx\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.code").value("K7QX"));
        verify(runner).broadcastRoom(r);
    }

    @Test
    void aFullRoomComesBackAsAConflictWithItsCode() throws Exception {
        when(rooms.join(any(), any(), any(), any()))
                .thenThrow(new ApiException(HttpStatus.CONFLICT, "ROOM_FULL", "Phòng đã đủ người."));
        mvc.perform(post("/api/v1/pvp/rooms/join").contentType(MediaType.APPLICATION_JSON).content("{\"code\":\"K7QX\"}"))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("ROOM_FULL"));
    }

    @Test
    void theListShowsPublicWaitingRooms() throws Exception {
        when(rooms.listPublicWaiting()).thenReturn(List.of(room()));
        mvc.perform(get("/api/v1/pvp/rooms"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].code").value("K7QX"))
                .andExpect(jsonPath("$[0].hostName").value("Anna"))
                .andExpect(jsonPath("$[0].hostHeroId").value("zoro"))
                .andExpect(jsonPath("$[0].themeId").value("dojo"));
    }

    @Test
    void noCurrentRoomIsNoContent() throws Exception {
        when(rooms.current(me)).thenReturn(Optional.empty());
        mvc.perform(get("/api/v1/pvp/rooms/current")).andExpect(status().isNoContent());
    }

    @Test
    void theCurrentRoomIsReturnedWhenThereIsOne() throws Exception {
        when(rooms.current(me)).thenReturn(Optional.of(room()));
        mvc.perform(get("/api/v1/pvp/rooms/current")).andExpect(status().isOk()).andExpect(jsonPath("$.code").value("K7QX"));
    }

    @Test
    void leavingGoesThroughTheRunner() throws Exception {
        mvc.perform(delete("/api/v1/pvp/rooms/current")).andExpect(status().isNoContent());
        verify(runner).onLeave(me);
    }

    @Test
    void aTeacherWithoutAStudentIdIsForbidden() throws Exception {
        login(new UserPrincipal(UUID.randomUUID(), "t", "admin", null));
        mvc.perform(post("/api/v1/pvp/ticket")).andExpect(status().isForbidden());
        mvc.perform(get("/api/v1/pvp/rooms")).andExpect(status().isForbidden());
    }

    @Test
    void creatingARoomPassesTheChosenQuestionSettings() throws Exception {
        Room r = room();
        when(rooms.create(any(), any(), any(), any(), any(), any(), eq(QuestionSettings.parse(List.of("MEANING", "AUDIO"), true)), eq(RoomMode.DUEL), isNull()))
                .thenReturn(r);
        mvc.perform(post("/api/v1/pvp/rooms").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"visibility\":\"PUBLIC\",\"all\":true,\"hints\":[\"MEANING\",\"AUDIO\"],\"choices\":true}"))
                .andExpect(status().isOk());
    }

    @Test
    void anUnknownHintKindIsRejected() throws Exception {
        mvc.perform(post("/api/v1/pvp/rooms").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"all\":true,\"hints\":[\"NOPE\"]}"))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.code").value("INVALID_SETTINGS"));
    }

    @Test
    void queueingWithoutAPartnerKeepsYouWaiting() throws Exception {
        when(matchmaker.enqueue(me, "Anna", "🐱")).thenReturn(Optional.empty());
        mvc.perform(post("/api/v1/pvp/queue"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("WAITING"));
    }

    @Test
    void queueingWithAPartnerReturnsTheRoomAndBroadcastsIt() throws Exception {
        Room r = room();
        when(matchmaker.enqueue(me, "Anna", "🐱")).thenReturn(Optional.of(r));
        mvc.perform(post("/api/v1/pvp/queue"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("MATCHED"))
                .andExpect(jsonPath("$.room.code").value("K7QX"));
        verify(runner).broadcastRoom(r);
    }

    @Test
    void pollingTheQueueReportsMatchedWaitingOrIdle() throws Exception {
        when(rooms.current(me)).thenReturn(Optional.of(room()));
        mvc.perform(get("/api/v1/pvp/queue")).andExpect(jsonPath("$.status").value("MATCHED"))
                .andExpect(jsonPath("$.room.code").value("K7QX"));
        when(rooms.current(me)).thenReturn(Optional.empty());
        when(matchmaker.isWaiting(me)).thenReturn(true);
        mvc.perform(get("/api/v1/pvp/queue")).andExpect(jsonPath("$.status").value("WAITING"));
        when(matchmaker.isWaiting(me)).thenReturn(false);
        mvc.perform(get("/api/v1/pvp/queue")).andExpect(jsonPath("$.status").value("IDLE"));
    }

    @Test
    void leavingTheQueueIsNoContent() throws Exception {
        mvc.perform(delete("/api/v1/pvp/queue")).andExpect(status().isNoContent());
        verify(matchmaker).leave(me);
    }

    @Test
    void creatingAnAuditionRoomPassesTheSong() throws Exception {
        Room r = room();
        when(rooms.create(any(), any(), any(), any(), any(), any(), any(), eq(RoomMode.AUDITION), eq(new AuditionSong("s1", 100, 90))))
                .thenReturn(r);
        mvc.perform(post("/api/v1/pvp/rooms").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"all\":true,\"mode\":\"AUDITION\",\"songId\":\"s1\",\"bpm\":100,\"durationSec\":90}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.mode").value("DUEL"));
    }

    @Test
    void theListTellsHowFullEachRoomIs() throws Exception {
        when(rooms.listPublicWaiting()).thenReturn(List.of(room()));
        mvc.perform(get("/api/v1/pvp/rooms"))
                .andExpect(jsonPath("$[0].mode").value("DUEL"))
                .andExpect(jsonPath("$[0].players").value(1))
                .andExpect(jsonPath("$[0].capacity").value(2));
    }

    @Test
    void theHostUpdatesTheRoomThroughTheRunner() throws Exception {
        Room r = room();
        when(runner.configure(eq(me), eq(Visibility.PUBLIC), eq(new PvpSource(true, List.of())), isNull(), any(), eq(RoomMode.AUDITION),
                eq(new AuditionSong("s1", 120, 200)))).thenReturn(r);
        mvc.perform(put("/api/v1/pvp/rooms/current").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"visibility\":\"PUBLIC\",\"all\":true,\"mode\":\"AUDITION\",\"songId\":\"s1\",\"bpm\":120,\"durationSec\":200}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.code").value("K7QX"));
    }

    @Test
    void returningToTheRoomGivesItsView() throws Exception {
        Room r = room();
        when(runner.returnToRoom(me)).thenReturn(r);
        mvc.perform(post("/api/v1/pvp/rooms/current/return")).andExpect(status().isOk()).andExpect(jsonPath("$.code").value("K7QX"));
    }
}
