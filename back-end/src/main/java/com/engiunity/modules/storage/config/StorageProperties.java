package com.engiunity.modules.storage.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * Configuration for image/file storage. Supports Cloudflare R2 (current) and BunnyCDN (future).
 * Set app.storage.provider to CLOUDFLARE_R2 or BUNNY_CDN and the corresponding section.
 */
@Data
@Component
@ConfigurationProperties(prefix = "app.storage")
public class StorageProperties {

    /**
     * Active provider: CLOUDFLARE_R2 (default) or BUNNY_CDN.
     */
    private StorageProvider provider = StorageProvider.CLOUDFLARE_R2;

    /**
     * Max file size for image uploads (bytes). Default 5MB.
     */
    private long maxImageSizeBytes = 5 * 1024 * 1024;

    /**
     * Allowed image content types (e.g. image/jpeg, image/png, image/webp).
     */
    private String[] allowedImageTypes = {"image/jpeg", "image/png", "image/webp", "image/gif"};

    private CloudflareR2 cloudflare = new CloudflareR2();
    private BunnyCdn bunny = new BunnyCdn();

    public enum StorageProvider {
        CLOUDFLARE_R2,
        BUNNY_CDN
    }

    @Data
    public static class CloudflareR2 {
        /**
         * Cloudflare account ID (found in R2 dashboard URL or Account Overview).
         */
        private String accountId = "";
        /**
         * R2 API token Access Key ID (from R2 Manage R2 API Tokens).
         */
        private String accessKeyId = "";
        /**
         * R2 API token Secret Access Key.
         */
        private String secretAccessKey = "";
        /**
         * Bucket name created in R2.
         */
        private String bucketName = "";
        /**
         * Optional. Public URL base for the bucket (e.g. https://pub-xxx.r2.dev or custom domain).
         * If empty, R2 public bucket URL will be derived from bucket settings.
         */
        private String publicBaseUrl = "";
    }

    @Data
    public static class BunnyCdn {
        /**
         * Storage zone name (e.g. my-app-storage).
         */
        private String storageZoneName = "";
        /**
         * Storage zone password (FTP & API Access tab). Used as AccessKey header.
         */
        private String storageZonePassword = "";
        /**
         * Region code (e.g. ny, la, sg). Used in endpoint: https://{region}.storage.bunnycdn.com
         */
        private String region = "ny";
        /**
         * Pull zone hostname for public URLs (e.g. https://my-pullzone.b-cdn.net).
         * Files are accessed as {publicBaseUrl}/{path}.
         */
        private String publicBaseUrl = "";
    }
}
