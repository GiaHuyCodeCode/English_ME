package com.englishtracker.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "assignments")
public class AssignmentEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, length = 32)
    private String type;

    @Column(length = 32)
    private String skill;

    @Column(columnDefinition = "text")
    private String passage;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb", nullable = false)
    private List<Map<String, Object>> keywords = new ArrayList<>();

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb", nullable = false)
    private List<Map<String, Object>> questions = new ArrayList<>();

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "vocab_cards", columnDefinition = "jsonb", nullable = false)
    private List<Map<String, Object>> vocabCards = new ArrayList<>();

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb", nullable = false)
    private List<Map<String, Object>> sentences = new ArrayList<>();

    @Column(name = "image_url")
    private String imageUrl;

    @Column(name = "pdf_url")
    private String pdfUrl;

    @Column(name = "pdf_mode", length = 32)
    private String pdfMode;

    @Column(name = "allow_hints", nullable = false)
    private boolean allowHints = true;

    @Column(name = "is_hidden", nullable = false)
    private boolean hidden = false;

    @Column(name = "is_scheduled", nullable = false)
    private boolean scheduled = false;

    @Column(name = "source_dictation_id", length = 64)
    private String sourceDictationId;

    @Column(name = "linked_assignment_id", length = 64)
    private String linkedAssignmentId;

    @Column(name = "sr_review_date")
    private LocalDate srReviewDate;

    @Column(name = "due_date")
    private LocalDate dueDate;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @PrePersist
    void onCreate() {
        if (id == null || id.isBlank()) id = UUID.randomUUID().toString();
        Instant now = Instant.now();
        if (createdAt == null) createdAt = now;
        if (updatedAt == null) updatedAt = now;
        if (keywords == null) keywords = new ArrayList<>();
        if (questions == null) questions = new ArrayList<>();
        if (vocabCards == null) vocabCards = new ArrayList<>();
        if (sentences == null) sentences = new ArrayList<>();
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getSkill() { return skill; }
    public void setSkill(String skill) { this.skill = skill; }
    public String getPassage() { return passage; }
    public void setPassage(String passage) { this.passage = passage; }
    public List<Map<String, Object>> getKeywords() { return keywords; }
    public void setKeywords(List<Map<String, Object>> keywords) { this.keywords = keywords != null ? keywords : new ArrayList<>(); }
    public List<Map<String, Object>> getQuestions() { return questions; }
    public void setQuestions(List<Map<String, Object>> questions) { this.questions = questions != null ? questions : new ArrayList<>(); }
    public List<Map<String, Object>> getVocabCards() { return vocabCards; }
    public void setVocabCards(List<Map<String, Object>> vocabCards) { this.vocabCards = vocabCards != null ? vocabCards : new ArrayList<>(); }
    public List<Map<String, Object>> getSentences() { return sentences; }
    public void setSentences(List<Map<String, Object>> sentences) { this.sentences = sentences != null ? sentences : new ArrayList<>(); }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public String getPdfUrl() { return pdfUrl; }
    public void setPdfUrl(String pdfUrl) { this.pdfUrl = pdfUrl; }
    public String getPdfMode() { return pdfMode; }
    public void setPdfMode(String pdfMode) { this.pdfMode = pdfMode; }
    public boolean isAllowHints() { return allowHints; }
    public void setAllowHints(boolean allowHints) { this.allowHints = allowHints; }
    public boolean isHidden() { return hidden; }
    public void setHidden(boolean hidden) { this.hidden = hidden; }
    public boolean isScheduled() { return scheduled; }
    public void setScheduled(boolean scheduled) { this.scheduled = scheduled; }
    public String getSourceDictationId() { return sourceDictationId; }
    public void setSourceDictationId(String sourceDictationId) { this.sourceDictationId = sourceDictationId; }
    public String getLinkedAssignmentId() { return linkedAssignmentId; }
    public void setLinkedAssignmentId(String linkedAssignmentId) { this.linkedAssignmentId = linkedAssignmentId; }
    public LocalDate getSrReviewDate() { return srReviewDate; }
    public void setSrReviewDate(LocalDate srReviewDate) { this.srReviewDate = srReviewDate; }
    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
