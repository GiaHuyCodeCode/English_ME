package com.englishtracker.repository;

import com.englishtracker.entity.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<UserEntity, UUID> {
    @Query("SELECT u FROM UserEntity u WHERE LOWER(TRIM(u.username)) = LOWER(TRIM(:username))")
    Optional<UserEntity> findByUsernameIgnoreCase(@Param("username") String username);
}
