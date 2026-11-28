package com.englishtracker.controller;

import com.englishtracker.config.UserPrincipal;
import com.englishtracker.dto.TrackingAndVocabDtos.MediaUploadResponse;
import com.englishtracker.service.MediaStorageService;
import org.springframework.core.io.Resource;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;
import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/api/v1/media")
public class MediaController {
    private final MediaStorageService mediaStorageService;

    public MediaController(MediaStorageService mediaStorageService) {
        this.mediaStorageService = mediaStorageService;
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public MediaUploadResponse upload(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestPart("file") MultipartFile file,
            @RequestParam(value = "category", defaultValue = "TRACKING_IMAGE") String category
    ) {
        UUID studentId = principal != null ? principal.studentId() : null;
        boolean isAdmin = principal != null && principal.isAdmin();
        return mediaStorageService.upload(file, category, studentId, isAdmin);
    }

    @GetMapping("/{fileId}")
    public ResponseEntity<Resource> stream(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID fileId
    ) {
        MediaStorageService.LoadedMedia loaded = mediaStorageService.load(fileId, principal);
        MediaType mediaType = MediaType.parseMediaType(loaded.metadata().getMimeType());
        ContentDisposition disposition = ContentDisposition.inline()
                .filename(loaded.metadata().getOriginalFilename() != null ? loaded.metadata().getOriginalFilename() : "file")
                .build();

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .cacheControl(CacheControl.maxAge(1, TimeUnit.DAYS).cachePrivate())
                .body(loaded.resource());
    }
}
