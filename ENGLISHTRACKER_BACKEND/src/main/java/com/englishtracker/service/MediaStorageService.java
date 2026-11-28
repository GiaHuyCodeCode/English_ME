package com.englishtracker.service;

import com.englishtracker.common.ApiException;
import com.englishtracker.config.UserPrincipal;
import com.englishtracker.dto.TrackingAndVocabDtos.MediaUploadResponse;
import com.englishtracker.entity.MediaFileEntity;
import com.englishtracker.entity.StudentEntity;
import com.englishtracker.repository.MediaFileRepository;
import com.englishtracker.repository.StudentRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.UUID;

@Service
public class MediaStorageService {
    private static final long MAX_PDF_BYTES = 15L * 1024 * 1024;
    private static final long MAX_IMAGE_BYTES = 10L * 1024 * 1024;

    private final Path storageRoot;
    private final MediaFileRepository mediaFileRepository;
    private final StudentRepository studentRepository;

    public MediaStorageService(
            @Value("${app.storage.root}") String storageRoot,
            MediaFileRepository mediaFileRepository,
            StudentRepository studentRepository
    ) {
        this.storageRoot = Path.of(storageRoot).toAbsolutePath().normalize();
        this.mediaFileRepository = mediaFileRepository;
        this.studentRepository = studentRepository;
    }

    @Transactional
    public MediaUploadResponse upload(MultipartFile file, String category, UUID ownerStudentId, boolean isAdmin) {
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Vui lòng chọn tệp tải lên.");
        }

        String normalizedCategory = category != null ? category.trim().toUpperCase() : "TRACKING_IMAGE";
        boolean isPdf = "GRAMMAR_PDF".equals(normalizedCategory);
        if (isPdf && !isAdmin) {
            throw new ApiException(HttpStatus.FORBIDDEN, "FORBIDDEN", "Chỉ Giáo viên mới được tải lên tài liệu PDF.");
        }

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Không đọc được nội dung tệp.");
        }

        String mediaType;
        String subFolder;
        String ext;
        String detectedMime;

        if (isPdf) {
            if (bytes.length > MAX_PDF_BYTES) {
                throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "PAYLOAD_TOO_LARGE", "File PDF vượt quá giới hạn 15MB.");
            }
            if (!isPdfMagic(bytes)) {
                throw new ApiException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "UNSUPPORTED_MEDIA_TYPE", "File không đúng định dạng PDF hợp lệ.");
            }
            mediaType = "grammar_pdf";
            subFolder = "pdfs";
            ext = ".pdf";
            detectedMime = "application/pdf";
        } else {
            if (bytes.length > MAX_IMAGE_BYTES) {
                throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "PAYLOAD_TOO_LARGE", "Ảnh minh chứng vượt quá giới hạn 10MB.");
            }
            detectedMime = detectImageMime(bytes);
            if (detectedMime == null) {
                throw new ApiException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "UNSUPPORTED_MEDIA_TYPE", "Chỉ hỗ trợ ảnh JPEG, PNG hoặc WebP.");
            }
            mediaType = "tracking_image";
            subFolder = "images";
            ext = switch (detectedMime) {
                case "image/png" -> ".png";
                case "image/webp" -> ".webp";
                default -> ".jpg";
            };
        }

        String key = subFolder + "/" + UUID.randomUUID() + ext;
        Path target = storageRoot.resolve(key).normalize();
        if (!target.startsWith(storageRoot)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", "Đường dẫn lưu trữ không hợp lệ.");
        }

        try {
            Files.createDirectories(target.getParent());
            Files.write(target, bytes);
        } catch (IOException e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "INTERNAL_ERROR", "Không thể ghi tệp vào bộ nhớ máy chủ.");
        }

        StudentEntity owner = ownerStudentId != null ? studentRepository.findById(ownerStudentId).orElse(null) : null;
        MediaFileEntity entity = new MediaFileEntity();
        entity.setOwnerStudent(owner);
        entity.setMediaType(mediaType);
        entity.setOriginalFilename(sanitizeFilename(file.getOriginalFilename(), ext));
        entity.setMimeType(detectedMime);
        entity.setSizeBytes(bytes.length);
        entity.setStorageProvider("LOCAL");
        entity.setStorageKey(key);
        entity.setChecksumSha256(sha256(bytes));
        entity = mediaFileRepository.save(entity);

        return new MediaUploadResponse(
                entity.getId(),
                "/api/media/" + entity.getId(),
                entity.getOriginalFilename(),
                entity.getMimeType(),
                entity.getSizeBytes()
        );
    }

    public record LoadedMedia(MediaFileEntity metadata, Resource resource) {}

    public LoadedMedia load(UUID fileId, UserPrincipal principal) {
        MediaFileEntity entity = mediaFileRepository.findById(fileId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Không tìm thấy tệp."));
        if ("tracking_image".equals(entity.getMediaType()) && (principal == null || !principal.isAdmin())) {
            UUID ownerId = entity.getOwnerStudent() != null ? entity.getOwnerStudent().getId() : null;
            if (principal == null || ownerId == null || !ownerId.equals(principal.studentId())) {
                throw new ApiException(HttpStatus.FORBIDDEN, "FORBIDDEN", "Bạn không có quyền xem ảnh minh chứng của học viên khác.");
            }
        }
        Path target = storageRoot.resolve(entity.getStorageKey()).normalize();
        if (!target.startsWith(storageRoot) || !Files.exists(target)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Tệp không còn tồn tại trên bộ nhớ.");
        }
        return new LoadedMedia(entity, new FileSystemResource(target));
    }

    public void deleteAllFiles() {
        for (String sub : new String[]{"pdfs", "images"}) {
            Path dir = storageRoot.resolve(sub).normalize();
            if (!dir.startsWith(storageRoot) || !Files.exists(dir)) continue;
            try (var stream = Files.walk(dir)) {
                stream.filter(Files::isRegularFile).forEach(p -> {
                    try { Files.deleteIfExists(p); } catch (IOException ignored) {}
                });
            } catch (IOException ignored) {}
        }
    }

    private boolean isPdfMagic(byte[] bytes) {
        return bytes.length >= 5
                && bytes[0] == '%'
                && bytes[1] == 'P'
                && bytes[2] == 'D'
                && bytes[3] == 'F'
                && bytes[4] == '-';
    }

    private String detectImageMime(byte[] bytes) {
        if (bytes.length >= 3 && (bytes[0] & 0xFF) == 0xFF && (bytes[1] & 0xFF) == 0xD8 && (bytes[2] & 0xFF) == 0xFF) {
            return "image/jpeg";
        }
        if (bytes.length >= 8
                && (bytes[0] & 0xFF) == 0x89 && bytes[1] == 'P' && bytes[2] == 'N' && bytes[3] == 'G'
                && bytes[4] == 0x0D && bytes[5] == 0x0A && bytes[6] == 0x1A && bytes[7] == 0x0A) {
            return "image/png";
        }
        if (bytes.length >= 12
                && bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F'
                && bytes[8] == 'W' && bytes[9] == 'E' && bytes[10] == 'B' && bytes[11] == 'P') {
            return "image/webp";
        }
        return null;
    }

    private String sanitizeFilename(String raw, String fallbackExt) {
        if (raw == null || raw.isBlank()) return "file" + fallbackExt;
        return Path.of(raw).getFileName().toString().replaceAll("[^a-zA-Z0-9._\\- ]", "_");
    }

    private String sha256(byte[] bytes) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(bytes));
        } catch (Exception e) {
            return null;
        }
    }
}
