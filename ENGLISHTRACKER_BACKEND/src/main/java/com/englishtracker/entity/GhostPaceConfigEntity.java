package com.englishtracker.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "ghost_pace_configs")
public class GhostPaceConfigEntity {
    @Id
    private Short id = 1;

    @Column(name = "min_sec_per_word", nullable = false)
    private int minSecPerWord = 8;

    @Column(name = "max_sec_per_word", nullable = false)
    private int maxSecPerWord = 15;

    @Column(name = "seed_modifier", nullable = false)
    private int seedModifier = 0;

    @Column(name = "wrong_read_ms", nullable = false)
    private int wrongReadMs = 2200;

    @Column(name = "correct_advance_ms", nullable = false)
    private int correctAdvanceMs = 1200;

    /** Publish Spaced Repetition reviews on their planned day without the teacher approving them. */
    @Column(name = "auto_sr_enabled", nullable = false)
    private boolean autoSrEnabled = false;

    /** Day the switch was turned on: earlier, never-approved review days are not published retroactively. */
    @Column(name = "auto_sr_since")
    private LocalDate autoSrSince;

    /** Battle pacing and effect budgets as a JSON object (null: the app's defaults). */
    @Column(name = "battle_tuning", columnDefinition = "TEXT")
    private String battleTuning;

    /** Hero pixel art every student sees: "new" (chibi sheets) or "old" (built-in sprites). */
    @Column(name = "pixel_style", nullable = false, length = 8)
    private String pixelStyle = "new";

    /** Most catch-up lessons a student can have open at once (personal mode). */
    @Column(name = "catchup_max_assignments", nullable = false)
    private int catchupMaxAssignments = 3;

    /** Most vocabulary words across a student's open catch-up lessons (personal mode). */
    @Column(name = "catchup_max_words", nullable = false)
    private int catchupMaxWords = 24;

    /** How the typing screen moves to the next word: manual, slow, normal, fast or custom. */
    @Column(name = "typing_advance", nullable = false, length = 8)
    private String typingAdvance = "normal";

    /** For "custom": ms from the right answer to the next word. */
    @Column(name = "typing_advance_ms", nullable = false)
    private int typingAdvanceMs = 4000;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }

    public Short getId() { return id; }
    public void setId(Short id) { this.id = id; }
    public int getMinSecPerWord() { return minSecPerWord; }
    public void setMinSecPerWord(int minSecPerWord) { this.minSecPerWord = minSecPerWord; }
    public int getMaxSecPerWord() { return maxSecPerWord; }
    public void setMaxSecPerWord(int maxSecPerWord) { this.maxSecPerWord = maxSecPerWord; }
    public int getSeedModifier() { return seedModifier; }
    public void setSeedModifier(int seedModifier) { this.seedModifier = seedModifier; }
    public int getWrongReadMs() { return wrongReadMs; }
    public void setWrongReadMs(int wrongReadMs) { this.wrongReadMs = wrongReadMs; }
    public int getCorrectAdvanceMs() { return correctAdvanceMs; }
    public void setCorrectAdvanceMs(int correctAdvanceMs) { this.correctAdvanceMs = correctAdvanceMs; }
    public boolean isAutoSrEnabled() { return autoSrEnabled; }
    public void setAutoSrEnabled(boolean autoSrEnabled) { this.autoSrEnabled = autoSrEnabled; }
    public LocalDate getAutoSrSince() { return autoSrSince; }
    public void setAutoSrSince(LocalDate autoSrSince) { this.autoSrSince = autoSrSince; }
    public String getBattleTuning() { return battleTuning; }
    public void setBattleTuning(String battleTuning) { this.battleTuning = battleTuning; }
    public String getPixelStyle() { return pixelStyle; }
    public void setPixelStyle(String pixelStyle) { this.pixelStyle = pixelStyle; }
    public int getCatchupMaxAssignments() { return catchupMaxAssignments; }
    public void setCatchupMaxAssignments(int v) { this.catchupMaxAssignments = v; }
    public int getCatchupMaxWords() { return catchupMaxWords; }
    public void setCatchupMaxWords(int v) { this.catchupMaxWords = v; }
    public String getTypingAdvance() { return typingAdvance; }
    public void setTypingAdvance(String typingAdvance) { this.typingAdvance = typingAdvance; }
    public int getTypingAdvanceMs() { return typingAdvanceMs; }
    public void setTypingAdvanceMs(int typingAdvanceMs) { this.typingAdvanceMs = typingAdvanceMs; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
