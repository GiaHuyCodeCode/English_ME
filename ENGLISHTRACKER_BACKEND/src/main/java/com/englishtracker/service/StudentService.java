package com.englishtracker.service;

import com.englishtracker.common.ApiException;
import com.englishtracker.dto.StudentDtos.*;
import com.englishtracker.entity.StudentEntity;
import com.englishtracker.entity.UserEntity;
import com.englishtracker.repository.StudentRepository;
import com.englishtracker.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class StudentService {
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String defaultStudentPin;

    public StudentService(
            StudentRepository studentRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.seed.student-pin}") String defaultStudentPin
    ) {
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.defaultStudentPin = defaultStudentPin;
    }

    public List<StudentPublicDto> listPublic() {
        return studentRepository.findAllByOrderByCreatedAtAsc().stream()
                .map(s -> new StudentPublicDto(s.getId(), s.getName(), s.getColor(), s.getAvatar()))
                .toList();
    }

    public List<StudentDto> listAll() {
        return studentRepository.findAllByOrderByCreatedAtAsc().stream()
                .map(s -> toDto(s, true))
                .toList();
    }

    @Transactional
    public StudentDto create(CreateStudentRequest req) {
        if (req == null || req.name() == null || req.name().trim().isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Tên học viên không được để trống.");
        }
        String cleanName = req.name().trim();
        if (studentRepository.existsByNameIgnoreCase(cleanName) || userRepository.findByUsernameIgnoreCase(cleanName).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "DUPLICATE_RESOURCE", "Học viên đã tồn tại!");
        }

        String pin = (req.pin() != null && !req.pin().trim().isEmpty()) ? req.pin().trim() : defaultStudentPin;
        if (pin.length() < 4) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Mã PIN học viên tối thiểu 4 ký tự.");
        }

        UserEntity user = new UserEntity();
        user.setUsername(cleanName);
        user.setRole("student");
        user.setPinOrPasswordHash(passwordEncoder.encode(pin));
        user.setActive(true);
        user = userRepository.save(user);

        StudentEntity st = new StudentEntity();
        st.setUser(user);
        st.setName(cleanName);
        st.setColor(req.color() != null && !req.color().isBlank() ? req.color().trim() : "#8B5CF6");
        st.setAvatar(req.avatar() != null && isMascotAvatar(req.avatar().trim())
                ? req.avatar().trim()
                : computeAvatar(cleanName));
        st.setSrsMode(resolveSrsMode(req.srsMode()));
        st = studentRepository.save(st);

        return toDto(st, true);
    }

    /** "personal" or "class" (also the default when nothing is chosen). */
    private static String resolveSrsMode(String requested) {
        if (requested == null || requested.isBlank() || "class".equals(requested.trim())) return "class";
        if ("personal".equals(requested.trim())) return "personal";
        throw new ApiException(HttpStatus.BAD_REQUEST, "SRS_MODE_INVALID", "Chế độ SRS không hợp lệ.");
    }

    @Transactional
    public StudentDto update(UUID id, UpdateStudentRequest req) {
        StudentEntity st = studentRepository.findByIdWithUser(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy học viên."));
        if (req.name() != null && !req.name().isBlank()) {
            String newName = req.name().trim();
            if (!newName.equalsIgnoreCase(st.getName())
                    && (studentRepository.existsByNameIgnoreCase(newName) || userRepository.findByUsernameIgnoreCase(newName).isPresent())) {
                throw new ApiException(HttpStatus.CONFLICT, "DUPLICATE_RESOURCE", "Tên tài khoản hoặc học viên đã tồn tại.");
            }
            st.setName(newName);
            st.getUser().setUsername(newName);
            if ((req.avatar() == null || req.avatar().isBlank()) && !isMascotAvatar(st.getAvatar())) {
                st.setAvatar(computeAvatar(newName));
            }
        }
        if (req.color() != null && !req.color().isBlank()) st.setColor(req.color().trim());
        if (req.avatar() != null && !req.avatar().isBlank()) {
            String a = req.avatar().trim();
            st.setAvatar(isMascotAvatar(a) ? a : a.toUpperCase());
        }

        if (req.srsMode() != null && !req.srsMode().isBlank()) st.setSrsMode(resolveSrsMode(req.srsMode()));

        userRepository.save(st.getUser());
        st = studentRepository.save(st);
        return toDto(st, st.getUser().isActive());
    }

    @Transactional
    public void resetPin(UUID id, ResetPinRequest req) {
        StudentEntity st = studentRepository.findByIdWithUser(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy học viên."));
        String newPin = (req != null && req.newPin() != null && !req.newPin().isBlank())
                ? req.newPin().trim()
                : defaultStudentPin;
        if (newPin.length() < 4) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Mã PIN tối thiểu 4 ký tự.");
        }
        st.getUser().setPinOrPasswordHash(passwordEncoder.encode(newPin));
        userRepository.save(st.getUser());
    }

    @Transactional
    public void delete(UUID id) {
        StudentEntity st = studentRepository.findByIdWithUser(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy học viên."));
        userRepository.delete(st.getUser());
    }

    public StudentEntity resolveRequired(UUID studentId, String studentName) {
        if (studentId != null) {
            return studentRepository.findById(studentId)
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy học viên."));
        }
        if (studentName != null && !studentName.isBlank()) {
            return studentRepository.findByNameIgnoreCase(studentName)
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy học viên: " + studentName));
        }
        throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Thiếu thông tin học viên.");
    }

    /** Mascot avatars look like `pig:astro` (case-insensitive); anything else is treated as initials. */
    private static boolean isMascotAvatar(String avatar) {
        return avatar != null && avatar.matches("(?i)^pig:[a-z]{2,10}$");
    }

    private String computeAvatar(String name) {
        String joined = Arrays.stream(name.trim().split("\\s+"))
                .filter(p -> !p.isEmpty())
                .map(p -> p.substring(0, 1).toUpperCase())
                .collect(Collectors.joining());
        if (joined.isEmpty()) return "ST";
        return joined.length() > 2 ? joined.substring(0, 2) : joined;
    }

    private StudentDto toDto(StudentEntity st, boolean active) {
        return new StudentDto(st.getId(), st.getName(), st.getColor(), st.getAvatar(), st.getCreatedAt(), active, st.getSrsMode());
    }
}
