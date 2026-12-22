package com.englishtracker.service;

import com.englishtracker.dto.StudentDtos.CreateStudentRequest;
import com.englishtracker.dto.StudentDtos.UpdateStudentRequest;
import com.englishtracker.entity.StudentEntity;
import com.englishtracker.entity.UserEntity;
import com.englishtracker.repository.StudentRepository;
import com.englishtracker.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class StudentServiceTest {
    private StudentRepository students;
    private UserRepository users;
    private StudentService service;

    @BeforeEach
    void setUp() {
        students = mock(StudentRepository.class);
        users = mock(UserRepository.class);
        PasswordEncoder encoder = mock(PasswordEncoder.class);
        when(encoder.encode(any())).thenReturn("hash");
        when(users.save(any(UserEntity.class))).thenAnswer(i -> i.getArgument(0));
        when(students.save(any(StudentEntity.class))).thenAnswer(i -> i.getArgument(0));
        service = new StudentService(students, users, encoder, "123456");
    }

    private StudentEntity existing(String name, String avatar) {
        UserEntity user = new UserEntity();
        user.setUsername(name);
        user.setActive(true);
        StudentEntity st = new StudentEntity();
        st.setUser(user);
        st.setName(name);
        st.setColor("#FDB9BF");
        st.setAvatar(avatar);
        return st;
    }

    @Test
    void create_withMascotAvatar_storesIt() {
        assertEquals("pig:astro", service.create(new CreateStudentRequest("Minh Uyên", "#FDB9BF", null, "pig:astro", null)).avatar());
    }

    @Test
    void create_withInvalidAvatar_fallsBackToInitials() {
        assertEquals("MU", service.create(new CreateStudentRequest("Minh Uyên", "#FDB9BF", null, "hack;drop", null)).avatar());
    }

    @Test
    void create_withoutAvatar_keepsInitials() {
        assertEquals("MU", service.create(new CreateStudentRequest("Minh Uyên", "#FDB9BF", null, null, null)).avatar());
    }

    @Test
    void update_rename_keepsMascotAvatar() {
        UUID id = UUID.randomUUID();
        when(students.findByIdWithUser(id)).thenReturn(Optional.of(existing("An", "pig:astro")));
        assertEquals("pig:astro", service.update(id, new UpdateStudentRequest("Bình Minh", null, null, null)).avatar());
    }

    @Test
    void update_rename_withLegacyAvatar_stillRecomputesInitials() {
        UUID id = UUID.randomUUID();
        when(students.findByIdWithUser(id)).thenReturn(Optional.of(existing("An", "AN")));
        assertEquals("BM", service.update(id, new UpdateStudentRequest("Bình Minh", null, null, null)).avatar());
    }

    @Test
    void update_withMascotAvatar_preservesCase() {
        UUID id = UUID.randomUUID();
        when(students.findByIdWithUser(id)).thenReturn(Optional.of(existing("An", "AN")));
        assertEquals("pig:crown", service.update(id, new UpdateStudentRequest(null, null, "pig:crown", null)).avatar());
    }

    @Test
    void create_withPersonalOption_storesPersonalMode_andDefaultsToClass() {
        assertEquals("personal", service.create(new CreateStudentRequest("An Mới", "#FDB9BF", null, null, "personal")).srsMode());
        assertEquals("class", service.create(new CreateStudentRequest("Bình Cũ", "#FDB9BF", null, null, null)).srsMode());
    }

    @Test
    void create_withUnknownSrsMode_isRejected() {
        var ex = org.junit.jupiter.api.Assertions.assertThrows(com.englishtracker.common.ApiException.class,
                () -> service.create(new CreateStudentRequest("Chi", "#FDB9BF", null, null, "weird")));
        assertEquals("SRS_MODE_INVALID", ex.getCode());
    }
}
