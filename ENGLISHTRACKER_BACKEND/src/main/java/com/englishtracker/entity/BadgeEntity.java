package com.englishtracker.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "badges")
public class BadgeEntity {
    @Id
    @Column(length = 64)
    private String id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, length = 64)
    private String icon;

    @Column(nullable = false, length = 32)
    private String color;

    @Column(name = "condition_type", nullable = false, length = 32)
    private String conditionType;

    @Column(name = "condition_target", nullable = false, length = 64)
    private String conditionTarget = "";

    @Column(name = "condition_value", nullable = false)
    private int conditionValue = 0;

    @Column(nullable = false, columnDefinition = "text")
    private String description = "";

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getIcon() { return icon; }
    public void setIcon(String icon) { this.icon = icon; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public String getConditionType() { return conditionType; }
    public void setConditionType(String conditionType) { this.conditionType = conditionType; }
    public String getConditionTarget() { return conditionTarget; }
    public void setConditionTarget(String conditionTarget) { this.conditionTarget = conditionTarget; }
    public int getConditionValue() { return conditionValue; }
    public void setConditionValue(int conditionValue) { this.conditionValue = conditionValue; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
