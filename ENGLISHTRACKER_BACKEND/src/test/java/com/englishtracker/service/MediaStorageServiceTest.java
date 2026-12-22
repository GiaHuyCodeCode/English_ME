package com.englishtracker.service;

import com.englishtracker.common.ApiException;
import com.englishtracker.entity.MediaFileEntity;
import com.englishtracker.repository.MediaFileRepository;
import com.englishtracker.repository.StudentRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.mockito.ArgumentCaptor;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockMultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class MediaStorageServiceTest {
    /** MPEG-2 Layer III frame header, as written by the browser encoder. */
    private static final byte[] MP3 = {(byte) 0xFF, (byte) 0xF3, (byte) 0x84, (byte) 0xC4, 0, 0, 0, 0};

    @TempDir
    Path root;
    private MediaFileRepository files;
    private MediaStorageService service;

    @BeforeEach
    void setUp() {
        files = mock(MediaFileRepository.class);
        when(files.save(any())).thenAnswer(i -> i.getArgument(0));
        service = new MediaStorageService(root.toString(), "", "", "", files, mock(StudentRepository.class), new ObjectMapper());
    }

    private static MockMultipartFile file(byte[] bytes) {
        return new MockMultipartFile("file", "bai-nghe.mp3", "audio/mpeg", bytes);
    }

    private void assertRefused(HttpStatus status, byte[] bytes, boolean admin) {
        ApiException e = assertThrows(ApiException.class, () -> service.upload(file(bytes), "SENTENCE_AUDIO", null, admin));
        assertEquals(status, e.getStatus());
        verify(files, never()).save(any());
    }

    @Test
    void teacherStoresLessonAudio() throws Exception {
        service.upload(file(MP3), "SENTENCE_AUDIO", null, true);

        ArgumentCaptor<MediaFileEntity> saved = ArgumentCaptor.forClass(MediaFileEntity.class);
        verify(files).save(saved.capture());
        assertEquals("sentence_audio", saved.getValue().getMediaType());
        assertEquals("audio/mpeg", saved.getValue().getMimeType());
        assertTrue(saved.getValue().getStorageKey().matches("audio/.+\\.mp3"));
        assertTrue(Files.exists(root.resolve(saved.getValue().getStorageKey())));
    }

    @Test
    void acceptsMp3WithId3Tag() {
        service.upload(file(new byte[]{'I', 'D', '3', 4, 0, 0, 0, 0}), "SENTENCE_AUDIO", null, true);
        verify(files).save(any());
    }

    @Test
    void studentCannotUploadLessonAudio() {
        assertRefused(HttpStatus.FORBIDDEN, MP3, false);
    }

    @Test
    void refusesFilesThatAreNotMp3() {
        assertRefused(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "<html><script>".getBytes(), true);
        assertRefused(HttpStatus.UNSUPPORTED_MEDIA_TYPE, new byte[]{(byte) 0xFF}, true);
        assertRefused(HttpStatus.UNSUPPORTED_MEDIA_TYPE, new byte[]{(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, (byte) 0xE0}, true);
    }

    @Test
    void refusesAudioOverFourMegabytes() {
        byte[] big = new byte[4 * 1024 * 1024 + 1];
        System.arraycopy(MP3, 0, big, 0, MP3.length);
        assertRefused(HttpStatus.PAYLOAD_TOO_LARGE, big, true);
    }

    @Test
    void deleteAllRemovesLessonAudio() throws Exception {
        service.upload(file(MP3), "SENTENCE_AUDIO", null, true);
        service.deleteAllFiles();
        try (var left = Files.walk(root)) {
            assertFalse(left.anyMatch(Files::isRegularFile));
        }
    }
}
