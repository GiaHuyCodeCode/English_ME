package com.englishtracker.controller;

import com.englishtracker.dto.StudentDtos.*;
import com.englishtracker.dto.StudentInsightsDtos.StudentInsightsDto;
import com.englishtracker.service.StudentInsightsService;
import com.englishtracker.service.StudentService;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/students")
public class StudentController {
    private final StudentService studentService;
    private final StudentInsightsService insightsService;

    public StudentController(StudentService studentService, StudentInsightsService insightsService) {
        this.studentService = studentService;
        this.insightsService = insightsService;
    }

    @GetMapping("/public")
    public List<StudentPublicDto> listPublic() {
        return studentService.listPublic();
    }

    @GetMapping
    public List<StudentDto> listAll() {
        return studentService.listAll();
    }

    @GetMapping("/{id}/insights")
    @PreAuthorize("hasRole('ADMIN')")
    public StudentInsightsDto insights(@PathVariable UUID id) {
        return insightsService.insights(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    public StudentDto create(@RequestBody CreateStudentRequest request) {
        return studentService.create(request);
    }

    @PatchMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public StudentDto update(@PathVariable UUID id, @RequestBody UpdateStudentRequest request) {
        return studentService.update(id, request);
    }

    @PostMapping("/{id}/reset-pin")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> resetPin(@PathVariable UUID id, @RequestBody(required = false) ResetPinRequest request) {
        studentService.resetPin(id, request);
        return Map.of("success", true, "message", "Đã đặt lại mã PIN cho học viên.");
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> delete(@PathVariable UUID id) {
        studentService.delete(id);
        return Map.of("success", true);
    }
}
