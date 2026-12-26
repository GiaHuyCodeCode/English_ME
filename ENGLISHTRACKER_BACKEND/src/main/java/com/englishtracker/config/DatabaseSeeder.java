package com.englishtracker.config;

import com.englishtracker.entity.StudentEntity;
import com.englishtracker.entity.TeacherConfigEntity;
import com.englishtracker.entity.UserEntity;
import com.englishtracker.repository.StudentRepository;
import com.englishtracker.repository.TeacherConfigRepository;
import com.englishtracker.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Component
public class DatabaseSeeder implements ApplicationRunner {
    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final TeacherConfigRepository teacherConfigRepository;
    private final PasswordEncoder passwordEncoder;
    private final String defaultAdminPassword;
    private final String defaultStudentPin;
    private final AppLanguage language;

    public DatabaseSeeder(
            UserRepository userRepository,
            StudentRepository studentRepository,
            TeacherConfigRepository teacherConfigRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.seed.admin-password}") String defaultAdminPassword,
            @Value("${app.seed.student-pin}") String defaultStudentPin,
            AppLanguage language
    ) {
        this.language = language;
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.teacherConfigRepository = teacherConfigRepository;
        this.passwordEncoder = passwordEncoder;
        this.defaultAdminPassword = defaultAdminPassword;
        this.defaultStudentPin = defaultStudentPin;
    }

    private record SeedStudent(String name, String color, String avatar) {}

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        UserEntity admin = userRepository.findByUsernameIgnoreCase("Admin").orElseGet(() -> {
            UserEntity u = new UserEntity();
            u.setUsername("Admin");
            u.setRole("admin");
            u.setPinOrPasswordHash(passwordEncoder.encode(defaultAdminPassword));
            u.setActive(true);
            return userRepository.save(u);
        });

        if (teacherConfigRepository.findById((short) 1).isEmpty()) {
            TeacherConfigEntity cfg = new TeacherConfigEntity();
            cfg.setId((short) 1);
            cfg.setAdminUser(admin);
            cfg.setLockPasswordHash(admin.getPinOrPasswordHash());
            teacherConfigRepository.save(cfg);
        }

        // The demo class belongs to the English server; other servers start with the teacher alone.
        if (language.isEnglish() && studentRepository.count() == 0) {
            List<SeedStudent> defaults = List.of(
                    new SeedStudent("Minh Uyên", "#EF4444", "MU"),
                    new SeedStudent("Khả Nhi", "#3B82F6", "KN"),
                    new SeedStudent("Ngọc Huy", "#10B981", "NH"),
                    new SeedStudent("Dương Lâm", "#F59E0B", "DL")
            );
            for (SeedStudent s : defaults) {
                UserEntity user = userRepository.findByUsernameIgnoreCase(s.name()).orElseGet(() -> {
                    UserEntity u = new UserEntity();
                    u.setUsername(s.name());
                    u.setRole("student");
                    u.setPinOrPasswordHash(passwordEncoder.encode(defaultStudentPin));
                    u.setActive(true);
                    return userRepository.save(u);
                });
                StudentEntity student = new StudentEntity();
                student.setUser(user);
                student.setName(s.name());
                student.setColor(s.color());
                student.setAvatar(s.avatar());
                studentRepository.save(student);
            }
        }
    }
}
