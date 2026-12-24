package com.englishtracker.service;

import com.englishtracker.common.ApiException;
import com.englishtracker.config.UserPrincipal;
import com.englishtracker.dto.TrackingAndVocabDtos.MediaUploadResponse;
import com.englishtracker.entity.MediaFileEntity;
import com.englishtracker.entity.StudentEntity;
import com.englishtracker.repository.MediaFileRepository;
import com.englishtracker.repository.StudentRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.ArrayList;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class MediaStorageService {
    private static final long MAX_PDF_BYTES = 15L * 1024 * 1024;
    private static final long MAX_IMAGE_BYTES = 10L * 1024 * 1024;
    /** The web app's host refuses request bodies over 4.5 MB before they get here. */
    private static final long MAX_ASSIGNMENT_IMAGE_BYTES = 4L * 1024 * 1024;
    private static final long MAX_AUDIO_BYTES = 4L * 1024 * 1024;
    private static final String[] FOLDERS = {"pdfs", "images", "audio"};

    private final Path storageRoot;
    private final MediaFileRepository mediaFileRepository;
    private final StudentRepository studentRepository;
    private final ObjectMapper objectMapper;
    private final String supabaseUrl;
    private final String supabaseServiceRoleKey;
    private final String supabaseBucket;
    private final boolean supabaseEnabled;
    private final HttpClient httpClient;
    private volatile boolean bucketEnsured = false;

    public MediaStorageService(
            @Value("${app.storage.root}") String storageRoot,
            @Value("${app.storage.supabase.url:}") String supabaseUrl,
            @Value("${app.storage.supabase.service-role-key:}") String supabaseServiceRoleKey,
            @Value("${app.storage.supabase.bucket:englishtracker-media}") String supabaseBucket,
            MediaFileRepository mediaFileRepository,
            StudentRepository studentRepository,
            ObjectMapper objectMapper
    ) {
        this.storageRoot = Path.of(storageRoot).toAbsolutePath().normalize();
        this.supabaseUrl = supabaseUrl != null ? supabaseUrl.trim().replaceAll("/+$", "") : "";
        this.supabaseServiceRoleKey = supabaseServiceRoleKey != null ? supabaseServiceRoleKey.trim() : "";
        this.supabaseBucket = (supabaseBucket != null && !supabaseBucket.isBlank()) ? supabaseBucket.trim() : "englishtracker-media";
        this.supabaseEnabled = !this.supabaseUrl.isEmpty() && !this.supabaseServiceRoleKey.isEmpty();
        this.mediaFileRepository = mediaFileRepository;
        this.studentRepository = studentRepository;
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(15)).build();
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
        boolean isSentenceAudio = "SENTENCE_AUDIO".equals(normalizedCategory);
        if (isSentenceAudio && !isAdmin) {
            throw new ApiException(HttpStatus.FORBIDDEN, "FORBIDDEN", "Chỉ Giáo viên mới được tải lên audio bài nghe.");
        }
        boolean isAssignmentImage = "ASSIGNMENT_IMAGE".equals(normalizedCategory);
        if (isAssignmentImage && !isAdmin) {
            throw new ApiException(HttpStatus.FORBIDDEN, "FORBIDDEN", "Chỉ Giáo viên mới được tải lên ảnh đề bài.");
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
        } else if (isSentenceAudio) {
            if (bytes.length > MAX_AUDIO_BYTES) {
                throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "PAYLOAD_TOO_LARGE", "Audio bài nghe vượt quá giới hạn 4MB.");
            }
            if (!isMp3Magic(bytes)) {
                throw new ApiException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "UNSUPPORTED_MEDIA_TYPE", "File không đúng định dạng MP3 hợp lệ.");
            }
            mediaType = "sentence_audio";
            subFolder = "audio";
            ext = ".mp3";
            detectedMime = "audio/mpeg";
        } else {
            if (isAssignmentImage && bytes.length > MAX_ASSIGNMENT_IMAGE_BYTES) {
                throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "PAYLOAD_TOO_LARGE", "Ảnh đề bài vượt quá giới hạn 4MB.");
            }
            if (bytes.length > MAX_IMAGE_BYTES) {
                throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "PAYLOAD_TOO_LARGE", "Ảnh minh chứng vượt quá giới hạn 10MB.");
            }
            detectedMime = detectImageMime(bytes);
            if (detectedMime == null) {
                throw new ApiException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "UNSUPPORTED_MEDIA_TYPE", "Chỉ hỗ trợ ảnh JPEG, PNG hoặc WebP.");
            }
            mediaType = isAssignmentImage ? "assignment_image" : "tracking_image";
            subFolder = "images";
            ext = switch (detectedMime) {
                case "image/png" -> ".png";
                case "image/webp" -> ".webp";
                default -> ".jpg";
            };
        }

        String key = subFolder + "/" + UUID.randomUUID() + ext;
        String provider;
        if (supabaseEnabled) {
            uploadToSupabase(key, bytes, detectedMime);
            provider = "SUPABASE";
        } else {
            writeToLocalDisk(key, bytes);
            provider = "LOCAL";
        }

        StudentEntity owner = ownerStudentId != null ? studentRepository.findById(ownerStudentId).orElse(null) : null;
        MediaFileEntity entity = new MediaFileEntity();
        entity.setOwnerStudent(owner);
        entity.setMediaType(mediaType);
        entity.setOriginalFilename(sanitizeFilename(file.getOriginalFilename(), ext));
        entity.setMimeType(detectedMime);
        entity.setSizeBytes(bytes.length);
        entity.setStorageProvider(provider);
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

        if ("SUPABASE".equalsIgnoreCase(entity.getStorageProvider())) {
            if (!supabaseEnabled) {
                throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "STORAGE_UNAVAILABLE", "Chưa cấu hình kết nối Supabase Storage.");
            }
            byte[] bytes = downloadFromSupabase(entity.getStorageKey());
            return new LoadedMedia(entity, new ByteArrayResource(bytes));
        }

        Path target = storageRoot.resolve(entity.getStorageKey()).normalize();
        if (!target.startsWith(storageRoot) || !Files.exists(target)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Tệp không còn tồn tại trên bộ nhớ.");
        }
        return new LoadedMedia(entity, new FileSystemResource(target));
    }

    public void deleteAllFiles() {
        for (String sub : FOLDERS) {
            Path dir = storageRoot.resolve(sub).normalize();
            if (!dir.startsWith(storageRoot) || !Files.exists(dir)) continue;
            try (var stream = Files.walk(dir)) {
                stream.filter(Files::isRegularFile).forEach(p -> {
                    try { Files.deleteIfExists(p); } catch (IOException ignored) {}
                });
            } catch (IOException ignored) {}
        }
        if (supabaseEnabled) {
            deleteAllFromSupabase();
        }
    }

    private void writeToLocalDisk(String key, byte[] bytes) {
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
    }

    private void ensureSupabaseBucket() {
        if (bucketEnsured) return;
        synchronized (this) {
            if (bucketEnsured) return;
            try {
                String body = objectMapper.writeValueAsString(Map.of(
                        "id", supabaseBucket,
                        "name", supabaseBucket,
                        "public", false
                ));
                HttpRequest req = HttpRequest.newBuilder()
                        .uri(URI.create(supabaseUrl + "/storage/v1/bucket"))
                        .timeout(Duration.ofSeconds(15))
                        .header("Authorization", "Bearer " + supabaseServiceRoleKey)
                        .header("apikey", supabaseServiceRoleKey)
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(body))
                        .build();
                HttpResponse<String> res = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
                if (res.statusCode() == 200 || res.statusCode() == 201 || res.statusCode() == 409
                        || (res.statusCode() == 400 && res.body() != null && res.body().toLowerCase().contains("already exists"))) {
                    bucketEnsured = true;
                }
            } catch (Exception ignored) {
                // Proceed to upload; if bucket genuinely missing, upload error will report it clearly.
            }
        }
    }

    private void uploadToSupabase(String key, byte[] bytes, String contentType) {
        ensureSupabaseBucket();
        try {
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(supabaseUrl + "/storage/v1/object/" + supabaseBucket + "/" + key))
                    .timeout(Duration.ofSeconds(45))
                    .header("Authorization", "Bearer " + supabaseServiceRoleKey)
                    .header("apikey", supabaseServiceRoleKey)
                    .header("Content-Type", contentType)
                    .header("x-upsert", "true")
                    .POST(HttpRequest.BodyPublishers.ofByteArray(bytes))
                    .build();
            HttpResponse<String> res = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (res.statusCode() < 200 || res.statusCode() >= 300) {
                throw new ApiException(HttpStatus.BAD_GATEWAY, "STORAGE_UPLOAD_FAILED",
                        "Không thể lưu tệp lên Supabase Storage (" + res.statusCode() + ").");
            }
            bucketEnsured = true;
        } catch (ApiException e) {
            throw e;
        } catch (Exception e) {
            throw new ApiException(HttpStatus.BAD_GATEWAY, "STORAGE_UPLOAD_FAILED", "Lỗi kết nối Supabase Storage khi tải lên.");
        }
    }

    private byte[] downloadFromSupabase(String key) {
        try {
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(supabaseUrl + "/storage/v1/object/authenticated/" + supabaseBucket + "/" + key))
                    .timeout(Duration.ofSeconds(45))
                    .header("Authorization", "Bearer " + supabaseServiceRoleKey)
                    .header("apikey", supabaseServiceRoleKey)
                    .GET()
                    .build();
            HttpResponse<byte[]> res = httpClient.send(req, HttpResponse.BodyHandlers.ofByteArray());
            if (res.statusCode() == 404 || res.statusCode() == 400) {
                throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Tệp không còn tồn tại trên Supabase Storage.");
            }
            if (res.statusCode() < 200 || res.statusCode() >= 300) {
                throw new ApiException(HttpStatus.BAD_GATEWAY, "STORAGE_DOWNLOAD_FAILED",
                        "Không thể tải tệp từ Supabase Storage (" + res.statusCode() + ").");
            }
            return res.body();
        } catch (ApiException e) {
            throw e;
        } catch (Exception e) {
            throw new ApiException(HttpStatus.BAD_GATEWAY, "STORAGE_DOWNLOAD_FAILED", "Lỗi kết nối Supabase Storage khi tải xuống.");
        }
    }

    private void deleteAllFromSupabase() {
        List<String> keys = new ArrayList<>();
        for (String prefix : FOLDERS) {
            try {
                String listBody = objectMapper.writeValueAsString(Map.of("prefix", prefix, "limit", 1000, "offset", 0));
                HttpRequest listReq = HttpRequest.newBuilder()
                        .uri(URI.create(supabaseUrl + "/storage/v1/object/list/" + supabaseBucket))
                        .timeout(Duration.ofSeconds(20))
                        .header("Authorization", "Bearer " + supabaseServiceRoleKey)
                        .header("apikey", supabaseServiceRoleKey)
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(listBody))
                        .build();
                HttpResponse<String> res = httpClient.send(listReq, HttpResponse.BodyHandlers.ofString());
                if (res.statusCode() >= 200 && res.statusCode() < 300) {
                    JsonNode arr = objectMapper.readTree(res.body());
                    if (arr.isArray()) {
                        for (JsonNode item : arr) {
                            String name = item.path("name").asText("");
                            if (!name.isBlank()) {
                                keys.add(prefix + "/" + name);
                            }
                        }
                    }
                }
            } catch (Exception ignored) {}
        }
        if (keys.isEmpty()) return;
        try {
            String delBody = objectMapper.writeValueAsString(Map.of("prefixes", keys));
            HttpRequest delReq = HttpRequest.newBuilder()
                    .uri(URI.create(supabaseUrl + "/storage/v1/object/" + supabaseBucket))
                    .timeout(Duration.ofSeconds(20))
                    .header("Authorization", "Bearer " + supabaseServiceRoleKey)
                    .header("apikey", supabaseServiceRoleKey)
                    .header("Content-Type", "application/json")
                    .method("DELETE", HttpRequest.BodyPublishers.ofString(delBody))
                    .build();
            httpClient.send(delReq, HttpResponse.BodyHandlers.discarding());
        } catch (Exception ignored) {}
    }

    /** An ID3 tag, or the sync bits of an MPEG audio frame with layer III. */
    private static boolean isMp3Magic(byte[] b) {
        if (b.length < 4) return false;
        if (b[0] == 'I' && b[1] == 'D' && b[2] == '3') return true;
        return (b[0] & 0xFF) == 0xFF && (b[1] & 0xE0) == 0xE0 && (b[1] & 0x06) == 0x02;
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
                && (bytes[4] & 0xFF) == 0x0D && (bytes[5] & 0xFF) == 0x0A && (bytes[6] & 0xFF) == 0x1A && (bytes[7] & 0xFF) == 0x0A) {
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
