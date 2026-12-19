package com.englishtracker.pvp;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "pvp_results")
public class PvpResultEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "match_id", nullable = false)
    private UUID matchId;

    @Column(name = "room_code", nullable = false, length = 8)
    private String roomCode;

    @Column(name = "student_id", nullable = false)
    private UUID studentId;

    @Column(name = "opponent_id")
    private UUID opponentId;

    @Column(name = "hero_id", length = 64)
    private String heroId;

    @Column(nullable = false, length = 16)
    private String outcome;

    @Column(name = "end_reason", nullable = false, length = 16)
    private String endReason;

    @Column(name = "questions_won", nullable = false)
    private int questionsWon;

    @Column(name = "final_hp", nullable = false)
    private int finalHp;

    @Column(nullable = false)
    private int coins;

    @Column(nullable = false)
    private boolean rewarded;

    @Column(name = "ended_at", nullable = false)
    private Instant endedAt;

    protected PvpResultEntity() {}

    public PvpResultEntity(UUID matchId, String roomCode, UUID studentId, UUID opponentId, String heroId, String outcome,
                           String endReason, int questionsWon, int finalHp, int coins, boolean rewarded, Instant endedAt) {
        this.matchId = matchId;
        this.roomCode = roomCode;
        this.studentId = studentId;
        this.opponentId = opponentId;
        this.heroId = heroId;
        this.outcome = outcome;
        this.endReason = endReason;
        this.questionsWon = questionsWon;
        this.finalHp = finalHp;
        this.coins = coins;
        this.rewarded = rewarded;
        this.endedAt = endedAt;
    }

    public UUID getMatchId() { return matchId; }
    public UUID getStudentId() { return studentId; }
    public int getCoins() { return coins; }
    public boolean isRewarded() { return rewarded; }
    public String getOutcome() { return outcome; }
}
