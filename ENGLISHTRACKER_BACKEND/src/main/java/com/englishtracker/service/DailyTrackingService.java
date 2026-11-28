package com.englishtracker.service;

import com.englishtracker.common.ApiException;
import com.englishtracker.common.DateTimeUtils;
import com.englishtracker.dto.TrackingAndVocabDtos.*;
import com.englishtracker.entity.DailyTrackingEntity;
import com.englishtracker.entity.MediaFileEntity;
import com.englishtracker.entity.StudentEntity;
import com.englishtracker.repository.DailyTrackingRepository;
import com.englishtracker.repository.MediaFileRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class DailyTrackingService {
    private static final Set<String> VALID_CATEGORIES = Set.of("Vocabulary", "Dictation", "Grammar", "Reading", "Listening");

    private final DailyTrackingRepository dailyTrackingRepository;
    private final MediaFileRepository mediaFileRepository;
    private final StudentService studentService;

    public DailyTrackingService(
            DailyTrackingRepository dailyTrackingRepository,
            MediaFileRepository mediaFileRepository,
            StudentService studentService
    ) {
        this.dailyTrackingRepository = dailyTrackingRepository;
        this.mediaFileRepository = mediaFileRepository;
        this.studentService = studentService;
    }

    public List<DailyTrackingDto> list(UUID studentId, String category) {
        List<DailyTrackingEntity> raw = studentId != null
                ? dailyTrackingRepository.findByStudentIdWithRefs(studentId)
                : dailyTrackingRepository.findAllWithRefsOrderBySubmittedAtDesc();
        return raw.stream()
                .filter(d -> category == null || category.isBlank() || category.equalsIgnoreCase(d.getCategory()))
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public DailyTrackingDto create(CreateTrackingRequest req, UUID actorStudentId, boolean isAdmin) {
        if (req == null || req.category() == null || !VALID_CATEGORIES.contains(req.category().trim())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Danh mục Daily Tracking không hợp lệ.");
        }
        int score = req.score() != null ? req.score() : -1;
        if (score < 0 || score > 100) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Điểm phải nằm trong khoảng 0 đến 100.");
        }

        StudentEntity student;
        if (!isAdmin) {
            if (actorStudentId == null) {
                throw new ApiException(HttpStatus.FORBIDDEN, "FORBIDDEN", "Tài khoản không gắn với học viên hợp lệ.");
            }
            student = studentService.resolveRequired(actorStudentId, null);
        } else {
            student = studentService.resolveRequired(req.studentId(), req.studentName());
        }

        Instant submittedAt = Instant.now();
        if (req.customDate() != null && !req.customDate().isBlank()) {
            submittedAt = DateTimeUtils.parseCustomDate(req.customDate());
        } else if (req.submittedAt() != null && !req.submittedAt().isBlank()) {
            submittedAt = DateTimeUtils.parseCustomDate(req.submittedAt());
        }

        MediaFileEntity media = null;
        if (req.mediaFileId() != null) {
            media = mediaFileRepository.findById(req.mediaFileId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy ảnh minh chứng."));
        }

        DailyTrackingEntity entity = new DailyTrackingEntity();
        entity.setStudent(student);
        entity.setCategory(req.category().trim());
        entity.setScore(score);
        entity.setEvidenceMedia(media);
        entity.setSubmittedAt(submittedAt);
        entity.setTrackedDate(DateTimeUtils.toLocalDateVn(submittedAt));
        entity = dailyTrackingRepository.save(entity);
        return toDto(entity);
    }

    @Transactional
    public DailyTrackingDto update(UUID id, UpdateTrackingRequest req) {
        DailyTrackingEntity entity = dailyTrackingRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy bản ghi Daily Tracking."));
        if (req.score() != null) {
            if (req.score() < 0 || req.score() > 100) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Điểm phải nằm trong khoảng 0 đến 100.");
            }
            entity.setScore(req.score());
        }
        if (req.submittedAt() != null && !req.submittedAt().isBlank()) {
            Instant ts = DateTimeUtils.parseCustomDate(req.submittedAt());
            entity.setSubmittedAt(ts);
            entity.setTrackedDate(DateTimeUtils.toLocalDateVn(ts));
        }
        entity = dailyTrackingRepository.save(entity);
        return toDto(entity);
    }

    @Transactional
    public void delete(UUID id) {
        DailyTrackingEntity entity = dailyTrackingRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy bản ghi Daily Tracking."));
        dailyTrackingRepository.delete(entity);
    }

    public DailyTrackingDto toDto(DailyTrackingEntity e) {
        UUID mediaId = e.getEvidenceMedia() != null ? e.getEvidenceMedia().getId() : null;
        String imgUrl = mediaId != null ? "/api/media/" + mediaId : null;
        return new DailyTrackingDto(
                e.getId(),
                e.getStudent().getId(),
                e.getStudent().getName(),
                e.getCategory(),
                e.getScore(),
                mediaId,
                imgUrl,
                e.getTrackedDate(),
                e.getSubmittedAt()
        );
    }
}
