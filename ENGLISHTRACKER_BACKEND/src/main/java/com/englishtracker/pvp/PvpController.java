package com.englishtracker.pvp;

import com.englishtracker.common.ApiException;
import com.englishtracker.config.UserPrincipal;
import com.englishtracker.entity.StudentEntity;
import com.englishtracker.repository.StudentRepository;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/pvp")
public class PvpController {
    public record CreateRoomRequest(Visibility visibility, List<String> assignmentIds, boolean all, String themeId,
                                    List<String> hints, Boolean choices,
                                    RoomMode mode, String songId, Integer bpm, Integer durationSec, String pace,
                                    Integer wordSeconds, Integer questionCount,
                                    /* The tracks to draw from, sent only when the song is left to chance. */
                                    List<AuditionSong> songPool) {}
    public record JoinRoomRequest(String code) {}

    private final RoomService rooms;
    private final MatchRunner runner;
    private final PvpTicketService tickets;
    private final StudentRepository students;
    private final Matchmaker matchmaker;

    public PvpController(RoomService rooms, MatchRunner runner, PvpTicketService tickets, StudentRepository students,
                         Matchmaker matchmaker) {
        this.matchmaker = matchmaker;
        this.rooms = rooms;
        this.runner = runner;
        this.tickets = tickets;
        this.students = students;
    }

    @PostMapping("/ticket")
    public Map<String, String> ticket(@AuthenticationPrincipal UserPrincipal principal) {
        studentId(principal);
        return Map.of("ticket", tickets.issue(principal));
    }

    @PostMapping("/rooms")
    public Map<String, Object> create(@AuthenticationPrincipal UserPrincipal principal, @RequestBody CreateRoomRequest req) {
        UUID id = studentId(principal);
        StudentEntity me = student(id);
        Room room = rooms.create(id, me.getName(), me.getAvatar(), visibilityOf(req), sourceOf(req), req.themeId(),
                settingsOf(req), modeOf(req), songOf(req));
        runner.broadcastRoom(room);
        return MatchRunner.roomData(room);
    }

    @PostMapping("/rooms/join")
    public Map<String, Object> join(@AuthenticationPrincipal UserPrincipal principal, @RequestBody JoinRoomRequest req) {
        UUID id = studentId(principal);
        StudentEntity me = student(id);
        Room room = rooms.join(req.code(), id, me.getName(), me.getAvatar());
        runner.broadcastRoom(room);
        return MatchRunner.roomData(room);
    }

    @GetMapping("/rooms")
    public List<Map<String, Object>> list(@AuthenticationPrincipal UserPrincipal principal) {
        studentId(principal);
        List<Map<String, Object>> out = new ArrayList<>();
        for (Room room : rooms.listPublicWaiting()) {
            RoomPlayer host = room.players().get(0);
            Map<String, Object> d = new LinkedHashMap<>();
            d.put("code", room.code());
            d.put("hostName", host.name());
            d.put("hostAvatar", host.avatar());
            d.put("hostHeroId", host.heroId());
            d.put("source", Map.of("all", room.source().all(), "assignmentIds", room.source().assignmentIds()));
            d.put("themeId", room.themeId());
            d.put("mode", room.mode().name());
            d.put("players", room.players().size());
            d.put("capacity", room.capacity());
            d.put("createdAt", Instant.ofEpochMilli(room.createdAtMs()).toString());
            out.add(d);
        }
        return out;
    }

    @GetMapping("/rooms/current")
    public ResponseEntity<Map<String, Object>> current(@AuthenticationPrincipal UserPrincipal principal) {
        UUID id = studentId(principal);
        return rooms.current(id).map(r -> ResponseEntity.ok(MatchRunner.roomData(r)))
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    /** The host changes the waiting room without closing it. */
    @PutMapping("/rooms/current")
    public Map<String, Object> configure(@AuthenticationPrincipal UserPrincipal principal, @RequestBody CreateRoomRequest req) {
        return MatchRunner.roomData(runner.configure(studentId(principal), visibilityOf(req), sourceOf(req), req.themeId(),
                settingsOf(req), modeOf(req), songOf(req)));
    }

    /** From the ranking back to the waiting room, with the same code and players. */
    @PostMapping("/rooms/current/return")
    public Map<String, Object> returnToRoom(@AuthenticationPrincipal UserPrincipal principal) {
        return MatchRunner.roomData(runner.returnToRoom(studentId(principal)));
    }

    /** Leaving a room that has not started closes or reopens it; leaving a running match forfeits it. */
    @DeleteMapping("/rooms/current")
    public ResponseEntity<Void> leave(@AuthenticationPrincipal UserPrincipal principal) {
        runner.onLeave(studentId(principal));
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/queue")
    public Map<String, Object> queue(@AuthenticationPrincipal UserPrincipal principal) {
        UUID id = studentId(principal);
        StudentEntity me = student(id);
        Optional<Room> room = matchmaker.enqueue(id, me.getName(), me.getAvatar());
        room.ifPresent(runner::broadcastRoom);
        return room.<Map<String, Object>>map(r -> Map.of("status", "MATCHED", "room", MatchRunner.roomData(r)))
                .orElseGet(() -> Map.of("status", "WAITING"));
    }

    @GetMapping("/queue")
    public Map<String, Object> queueStatus(@AuthenticationPrincipal UserPrincipal principal) {
        UUID id = studentId(principal);
        Optional<Room> room = rooms.current(id);
        if (room.isPresent()) return Map.of("status", "MATCHED", "room", MatchRunner.roomData(room.get()));
        return Map.of("status", matchmaker.isWaiting(id) ? "WAITING" : "IDLE");
    }

    @DeleteMapping("/queue")
    public ResponseEntity<Void> leaveQueue(@AuthenticationPrincipal UserPrincipal principal) {
        matchmaker.leave(studentId(principal));
        return ResponseEntity.noContent().build();
    }

    private static Visibility visibilityOf(CreateRoomRequest req) {
        return req.visibility() == null ? Visibility.PRIVATE : req.visibility();
    }

    private static PvpSource sourceOf(CreateRoomRequest req) {
        return new PvpSource(req.all(), req.assignmentIds() == null ? List.of() : req.assignmentIds());
    }

    private static RoomMode modeOf(CreateRoomRequest req) { return req.mode() == null ? RoomMode.DUEL : req.mode(); }

    private static AuditionSong songOf(CreateRoomRequest req) {
        return modeOf(req) != RoomMode.DUEL && req.bpm() != null && req.durationSec() != null
                ? new AuditionSong(req.songId(), req.bpm(), req.durationSec(), req.songPool()) : null;
    }

    private static QuestionSettings settingsOf(CreateRoomRequest req) {
        try {
            return QuestionSettings.parse(req.hints(), req.choices(), req.pace(), req.wordSeconds(), req.questionCount());
        } catch (IllegalArgumentException e) {
            throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "INVALID_SETTINGS", "Cài đặt câu hỏi không hợp lệ.");
        }
    }

    private static UUID studentId(UserPrincipal principal) {
        if (principal == null || principal.studentId() == null) {
            throw new ApiException(HttpStatus.FORBIDDEN, "STUDENT_ONLY", "Chỉ học sinh mới chơi được chế độ này.");
        }
        return principal.studentId();
    }

    private StudentEntity student(UUID id) {
        return students.findById(id).orElseThrow(() ->
                new ApiException(HttpStatus.NOT_FOUND, "STUDENT_NOT_FOUND", "Không tìm thấy học sinh."));
    }
}
