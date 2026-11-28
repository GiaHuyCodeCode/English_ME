package com.englishtracker.service;

import com.englishtracker.common.ApiException;
import com.englishtracker.config.JwtService;
import com.englishtracker.config.UserPrincipal;
import com.englishtracker.dto.AuthDtos.*;
import com.englishtracker.entity.StudentEntity;
import com.englishtracker.entity.TeacherConfigEntity;
import com.englishtracker.entity.UserEntity;
import com.englishtracker.repository.StudentRepository;
import com.englishtracker.repository.TeacherConfigRepository;
import com.englishtracker.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Service
public class AuthService {
    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final TeacherConfigRepository teacherConfigRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            StudentRepository studentRepository,
            TeacherConfigRepository teacherConfigRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.teacherConfigRepository = teacherConfigRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public LoginResponse login(LoginRequest req) {
        if (req == null || req.role() == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Vui lòng nhập đầy đủ thông tin đăng nhập.");
        }

        if ("admin".equalsIgnoreCase(req.role())) {
            if (req.passwordOrPin() == null || req.passwordOrPin().isBlank()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Vui lòng nhập mật khẩu Giáo viên.");
            }
            UserEntity admin = userRepository.findByUsernameIgnoreCase("Admin")
                    .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Không tìm thấy tài khoản Giáo viên."));
            if (!passwordEncoder.matches(req.passwordOrPin(), admin.getPinOrPasswordHash())) {
                throw new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Mật khẩu Giáo viên không chính xác.");
            }
            UserPrincipal principal = new UserPrincipal(admin.getId(), admin.getUsername(), "admin", null);
            String token = jwtService.generateToken(principal);
            return new LoginResponse(
                    token,
                    Instant.now().plusMillis(jwtService.getExpirationMs()),
                    new UserInfo(admin.getId(), admin.getUsername(), "Giáo viên", "admin", null, null, "GV")
            );
        }

        if ("student".equalsIgnoreCase(req.role())) {
            StudentEntity student = resolveStudentForLogin(req);
            UserEntity user = student.getUser();
            if (!user.isActive()) {
                throw new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Tài khoản học viên hiện đang bị khóa.");
            }
            UserPrincipal principal = new UserPrincipal(user.getId(), student.getName(), "student", student.getId());
            String token = jwtService.generateToken(principal);
            return new LoginResponse(
                    token,
                    Instant.now().plusMillis(jwtService.getExpirationMs()),
                    new UserInfo(user.getId(), student.getName(), student.getName(), "student", student.getId(), student.getColor(), student.getAvatar())
            );
        }

        throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Vai trò đăng nhập không hợp lệ.");
    }

    private StudentEntity resolveStudentForLogin(LoginRequest req) {
        if (req.studentId() != null && !req.studentId().isBlank()) {
            try {
                UUID id = UUID.fromString(req.studentId().trim());
                return studentRepository.findByIdWithUser(id)
                        .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Học viên không tồn tại."));
            } catch (IllegalArgumentException e) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Mã học viên không hợp lệ.");
            }
        }
        if (req.studentName() != null && !req.studentName().isBlank()) {
            return studentRepository.findByNameIgnoreCase(req.studentName())
                    .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Học viên không tồn tại."));
        }
        throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Vui lòng chọn học viên trước khi đăng nhập.");
    }

    public UserInfo me(UserPrincipal principal) {
        if (principal == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", "Chưa đăng nhập.");
        }
        if (principal.isAdmin()) {
            return new UserInfo(principal.userId(), principal.username(), "Giáo viên", "admin", null, null, "GV");
        }
        StudentEntity st = principal.studentId() != null
                ? studentRepository.findById(principal.studentId()).orElse(null)
                : null;
        return new UserInfo(
                principal.userId(),
                st != null ? st.getName() : principal.username(),
                st != null ? st.getName() : principal.username(),
                "student",
                principal.studentId(),
                st != null ? st.getColor() : "#8B5CF6",
                st != null ? st.getAvatar() : "ST"
        );
    }

    @Transactional
    public void changePassword(UserPrincipal principal, ChangePasswordRequest req) {
        if (req == null || req.currentSecret() == null || req.newSecret() == null || req.newSecret().trim().length() < 4) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Mật khẩu / mã PIN mới phải có ít nhất 4 ký tự.");
        }
        UserEntity user = userRepository.findById(principal.userId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy tài khoản."));
        if (!passwordEncoder.matches(req.currentSecret(), user.getPinOrPasswordHash())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_CREDENTIALS", "Mật khẩu / mã PIN hiện tại không đúng.");
        }
        String encoded = passwordEncoder.encode(req.newSecret().trim());
        user.setPinOrPasswordHash(encoded);
        userRepository.save(user);

        if ("admin".equalsIgnoreCase(user.getRole())) {
            teacherConfigRepository.findById((short) 1).ifPresent(cfg -> {
                cfg.setLockPasswordHash(encoded);
                teacherConfigRepository.save(cfg);
            });
        }
    }

    public boolean verifyTeacherPassword(String password) {
        if (password == null || password.isBlank()) return false;
        TeacherConfigEntity cfg = teacherConfigRepository.findById((short) 1).orElse(null);
        if (cfg != null) {
            return passwordEncoder.matches(password, cfg.getLockPasswordHash());
        }
        return userRepository.findByUsernameIgnoreCase("Admin")
                .map(u -> passwordEncoder.matches(password, u.getPinOrPasswordHash()))
                .orElse(false);
    }
}
