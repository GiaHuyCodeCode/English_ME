package com.englishtracker.repository;

import com.englishtracker.entity.BadgeEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BadgeRepository extends JpaRepository<BadgeEntity, String> {
}
