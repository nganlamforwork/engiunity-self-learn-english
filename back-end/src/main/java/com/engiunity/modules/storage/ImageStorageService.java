package com.engiunity.modules.storage;

/**
 * Abstraction for uploading images and resolving their public URL.
 * Implementations: Cloudflare R2 (S3-compatible), BunnyCDN (HTTP API).
 * Used e.g. for Writing Task 1 illustration images.
 */
public interface ImageStorageService {

    /**
     * Upload image bytes and return the public URL to access it.
     *
     * @param bytes       file content
     * @param contentType e.g. image/png, image/jpeg
     * @param objectKey   path/key without leading slash (e.g. writing/illustrations/uuid.png)
     * @return public URL of the uploaded file
     */
    String upload(byte[] bytes, String contentType, String objectKey);

    /**
     * Delete an image from storage.
     *
     * @param objectKey path/key without leading slash
     */
    void delete(String objectKey);

    /**
     * Provider name for logging and configuration.
     */
    String getProviderName();
}
