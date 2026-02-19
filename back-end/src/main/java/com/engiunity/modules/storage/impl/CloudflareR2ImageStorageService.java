package com.engiunity.modules.storage.impl;

import com.engiunity.modules.storage.ImageStorageService;
import com.engiunity.modules.storage.config.StorageProperties;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

import java.net.URI;

/**
 * Uploads images to Cloudflare R2 using the S3-compatible API.
 * Requires app.storage.provider=CLOUDFLARE_R2 and R2 credentials.
 * See docs/setup/image-upload-setup.md.
 */
@Slf4j
@Service
@ConditionalOnProperty(name = "app.storage.provider", havingValue = "CLOUDFLARE_R2")
public class CloudflareR2ImageStorageService implements ImageStorageService {

    private final StorageProperties properties;
    private volatile S3Client s3Client;

    public CloudflareR2ImageStorageService(StorageProperties properties) {
        this.properties = properties;
        StorageProperties.CloudflareR2 cfg = properties.getCloudflare();
        if (cfg.getAccountId() != null && !cfg.getAccountId().isBlank()
            && cfg.getBucketName() != null && !cfg.getBucketName().isBlank()) {
            this.s3Client = buildS3Client(cfg);
        } else {
            this.s3Client = null;
        }
    }

    private static S3Client buildS3Client(StorageProperties.CloudflareR2 cfg) {
        String accountId = cfg.getAccountId().trim();
        String endpoint = "https://" + accountId + ".r2.cloudflarestorage.com";
        AwsBasicCredentials credentials = AwsBasicCredentials.create(
            cfg.getAccessKeyId() != null ? cfg.getAccessKeyId() : "",
            cfg.getSecretAccessKey() != null ? cfg.getSecretAccessKey() : "");

        software.amazon.awssdk.services.s3.S3Configuration serviceConfig =
            software.amazon.awssdk.services.s3.S3Configuration.builder()
                .pathStyleAccessEnabled(true)
                .chunkedEncodingEnabled(false)
                .build();

        return S3Client.builder()
            .endpointOverride(URI.create(endpoint))
            .credentialsProvider(StaticCredentialsProvider.create(credentials))
            .region(Region.of("auto"))
            .serviceConfiguration(serviceConfig)
            .build();
    }

    @Override
    public String upload(byte[] bytes, String contentType, String objectKey) {
        StorageProperties.CloudflareR2 cfg = properties.getCloudflare();
        if (s3Client == null) {
            throw new IllegalStateException(
                "R2 not configured. Set CLOUDFLARE_R2_ACCOUNT_ID, CLOUDFLARE_R2_BUCKET_NAME, "
                    + "CLOUDFLARE_R2_ACCESS_KEY_ID, CLOUDFLARE_R2_SECRET_ACCESS_KEY, "
                    + "CLOUDFLARE_R2_PUBLIC_BASE_URL. See docs/setup/image-upload-setup.md.");
        }
        String bucket = cfg.getBucketName();
        if (bucket == null || bucket.isBlank()) {
            throw new IllegalStateException(
                "app.storage.cloudflare.bucket-name (CLOUDFLARE_R2_BUCKET_NAME) must be set");
        }

        PutObjectRequest request = PutObjectRequest.builder()
            .bucket(bucket)
            .key(objectKey)
            .contentType(contentType)
            .build();

        try {
            s3Client.putObject(request, RequestBody.fromBytes(bytes));
        } catch (Exception e) {
            log.error("R2 upload failed key={}", objectKey, e);
            throw new RuntimeException("Failed to upload image to R2: " + e.getMessage(), e);
        }

        return resolvePublicUrl(objectKey);
    }

    @Override
    public void delete(String objectKey) {
        StorageProperties.CloudflareR2 cfg = properties.getCloudflare();
        if (s3Client == null) {
            log.warn("R2 not configured, skipping delete for key={}", objectKey);
            return;
        }
        String bucket = cfg.getBucketName();
        if (bucket == null || bucket.isBlank()) {
            log.warn("app.storage.cloudflare.bucket-name not set, skipping delete for key={}", objectKey);
            return;
        }

        try {
            s3Client.deleteObject(software.amazon.awssdk.services.s3.model.DeleteObjectRequest.builder()
                .bucket(bucket)
                .key(objectKey)
                .build());
        } catch (Exception e) {
            log.warn("R2 delete failed key={}", objectKey, e);
        }
    }

    @Override
    public String getProviderName() {
        return "CloudflareR2";
    }

    private String resolvePublicUrl(String objectKey) {
        String base = properties.getCloudflare().getPublicBaseUrl();
        if (base == null || base.isBlank()) {
            throw new IllegalStateException(
                "app.storage.cloudflare.public-base-url (CLOUDFLARE_R2_PUBLIC_BASE_URL) must be set for public image URLs");
        }
        return base.endsWith("/") ? base + objectKey : base + "/" + objectKey;
    }
}
