package com.engiunity.modules.storage;

import com.engiunity.exceptions.ErrorCode;
import com.engiunity.modules.storage.config.StorageProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBean;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.Arrays;
import java.util.Map;
import java.util.UUID;

/**
 * Image upload for use in the app (e.g. Writing Task 1 illustrations).
 * Uploaded files are stored in the configured provider (Cloudflare R2 or BunnyCDN)
 * and the public URL is returned.
 */
@Slf4j
@RestController
@RequestMapping("/api/v1/upload")
@RequiredArgsConstructor
@ConditionalOnBean(ImageStorageService.class)
public class UploadImageController {

    private final ImageStorageService imageStorageService;
    private final StorageProperties storageProperties;

    /**
     * Upload a single image. Returns the public URL to use (e.g. in writing prompt illustrationImageUrl).
     * Allowed types: image/jpeg, image/png, image/webp, image/gif (configurable).
     * Max size: app.storage.max-image-size-bytes (default 5MB).
     */
    @PostMapping(value = "/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, String>> uploadImage(@RequestPart("file") MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException(ErrorCode.INVALID_REQUEST.getMessage() + ": file is required");
        }

        long maxSize = storageProperties.getMaxImageSizeBytes();
        if (file.getSize() > maxSize) {
            throw new IllegalArgumentException("File size exceeds maximum allowed " + (maxSize / 1024 / 1024) + "MB");
        }

        String contentType = file.getContentType();
        if (contentType == null || contentType.isBlank()) {
            throw new IllegalArgumentException("File content-type is required");
        }
        String[] allowed = storageProperties.getAllowedImageTypes();
        if (allowed != null && allowed.length > 0) {
            boolean allowedType = Arrays.stream(allowed).anyMatch(t -> t.equalsIgnoreCase(contentType));
            if (!allowedType) {
                throw new IllegalArgumentException("File type not allowed. Allowed: " + String.join(", ", allowed));
            }
        }

        String extension = extensionFromContentType(contentType);
        String objectKey = "writing/illustrations/" + UUID.randomUUID() + extension;

        try {
            byte[] bytes = file.getBytes();
            String url = imageStorageService.upload(bytes, contentType, objectKey);
            return ResponseEntity.status(org.springframework.http.HttpStatus.CREATED).body(Map.of("url", url));
        } catch (IllegalStateException e) {
            throw e;
        } catch (Exception e) {
            log.error("Upload failed for key={}", objectKey, e);
            throw new RuntimeException("Upload failed", e);
        }
    }

    private static String extensionFromContentType(String contentType) {
        return switch (contentType.toLowerCase().split(";")[0].trim()) {
            case "image/jpeg" -> ".jpg";
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            case "image/gif" -> ".gif";
            default -> ".bin";
        };
    }
}
