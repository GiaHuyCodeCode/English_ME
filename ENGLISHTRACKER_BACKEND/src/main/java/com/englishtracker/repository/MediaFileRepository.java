package com.englishtracker.repository;

import com.englishtracker.entity.MediaFileEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface MediaFileRepository extends JpaRepository<MediaFileEntity, UUID> {
}
