package com.englishtracker.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "students")
public class StudentEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private UserEntity user;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, length = 16)
    private String color = "#8B5CF6";

    @Column(nullable = false, length = 16)
    private String avatar;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    /** "class": the class's shared review schedule. "personal": this student's own schedule from their join day. */
    @Column(name = "srs_mode", nullable = false, length = 16)
    private String srsMode = "class";

    @PrePersist
    void onCreate() {
        if (createdAt == null) createdAt = Instant.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public UserEntity getUser() { return user; }
    public void setUser(UserEntity user) { this.user = user; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public String getAvatar() { return avatar; }
    public void setAvatar(String avatar) { this.avatar = avatar; }
    public String getSrsMode() { return srsMode; }
    public void setSrsMode(String srsMode) { this.srsMode = srsMode; }
    public boolean isPersonalSrs() { return "personal".equals(srsMode); }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
