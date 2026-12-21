package com.englishtracker.controller;

import com.englishtracker.dto.TrackingAndVocabDtos.ClearAllDataRequest;
import com.englishtracker.service.AdminIntegrityService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {
    private final AdminIntegrityService adminIntegrityService;

    public AdminController(AdminIntegrityService adminIntegrityService) {
        this.adminIntegrityService = adminIntegrityService;
    }

    @PostMapping("/integrity-check")
    public Map<String, Object> integrityCheck() {
        return adminIntegrityService.runIntegrityCheck();
    }

    public record LegacyVocabularyCleanupRequest(List<UUID> cardIds, String teacherPassword) {}

    @PostMapping("/legacy-vocabulary/preview")
    public Map<String, Object> previewLegacyVocabulary(@RequestBody LegacyVocabularyCleanupRequest request) {
        return adminIntegrityService.previewLegacyVocabularyCleanup(request.cardIds());
    }

    @PostMapping("/legacy-vocabulary/cleanup")
    public Map<String, Object> cleanLegacyVocabulary(@RequestBody LegacyVocabularyCleanupRequest request) {
        return adminIntegrityService.cleanLegacyVocabulary(request.cardIds(), request.teacherPassword());
    }

    public record CatchupRepairRequest(String teacherPassword) {}

    /** Dry run: lists the surplus catch-up lessons (second of a type onward) the repair would revert. */
    @PostMapping("/catchup-repair/preview")
    public Map<String, Object> previewCatchupRepair() {
        return adminIntegrityService.previewCatchupRepair();
    }

    @PostMapping("/catchup-repair/apply")
    public Map<String, Object> applyCatchupRepair(@RequestBody CatchupRepairRequest request) {
        return adminIntegrityService.repairCatchupDuplicates(request != null ? request.teacherPassword() : null);
    }

    @PostMapping("/clear-all-data")
    public Map<String, Object> clearAllData(@RequestBody ClearAllDataRequest request) {
        adminIntegrityService.clearAllData(request != null ? request.teacherPassword() : null);
        return Map.of("success", true, "message", "Đã xóa toàn bộ dữ liệu học tập.");
    }
}
