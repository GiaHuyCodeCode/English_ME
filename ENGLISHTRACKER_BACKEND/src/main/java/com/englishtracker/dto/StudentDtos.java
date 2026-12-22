package com.englishtracker.dto;

import java.time.Instant;
import java.util.UUID;

public class StudentDtos {
    public record StudentPublicDto(UUID id, String name, String color, String avatar) {}
    public record StudentDto(UUID id, String name, String color, String avatar, Instant createdAt, boolean active, String srsMode) {}
    public record CreateStudentRequest(String name, String color, String pin, String avatar, String srsMode) {}
    public record UpdateStudentRequest(String name, String color, String avatar, String srsMode) {}
    public record ResetPinRequest(String newPin) {}
}
