package com.englishtracker.controller;

import com.englishtracker.dto.TrackingAndVocabDtos.ClearAllDataRequest;
import com.englishtracker.service.AdminIntegrityService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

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

    @PostMapping("/clear-all-data")
    public Map<String, Object> clearAllData(@RequestBody ClearAllDataRequest request) {
        adminIntegrityService.clearAllData(request != null ? request.teacherPassword() : null);
        return Map.of("success", true, "message", "Đã xóa toàn bộ dữ liệu học tập.");
    }
}
