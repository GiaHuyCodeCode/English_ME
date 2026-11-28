package com.englishtracker.repository;

import com.englishtracker.entity.TeacherConfigEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TeacherConfigRepository extends JpaRepository<TeacherConfigEntity, Short> {
}
