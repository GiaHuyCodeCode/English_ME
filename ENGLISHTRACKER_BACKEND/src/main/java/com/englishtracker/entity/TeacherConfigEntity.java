package com.englishtracker.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "teacher_config")
public class TeacherConfigEntity {
    @Id
    private Short id = 1;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "admin_user_id", nullable = false)
    private UserEntity adminUser;

    @Column(name = "lock_password_hash", nullable = false)
    private String lockPasswordHash;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }

    public Short getId() { return id; }
    public void setId(Short id) { this.id = id; }
    public UserEntity getAdminUser() { return adminUser; }
    public void setAdminUser(UserEntity adminUser) { this.adminUser = adminUser; }
    public String getLockPasswordHash() { return lockPasswordHash; }
    public void setLockPasswordHash(String lockPasswordHash) { this.lockPasswordHash = lockPasswordHash; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
