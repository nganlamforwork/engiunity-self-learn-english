package com.engiunity.modules.storage.impl;

import com.engiunity.modules.storage.ImageStorageService;
import com.engiunity.modules.storage.config.StorageProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.S3Exception;

import jakarta.annotation.PostConstruct;
import java.net.URI;

/**
 * Uploads images to Cloudflare R2 using the S3-compatible API.
 * R2 requires: path-style access, chunked encoding disabled for signature compatibility.
 */
@Slf4j
@Service
@RequiredArgsConstructor
@ConditionalOnProperty(name = "app.storage.provider", havingValue = "CLOUDFLARE_R2")
@org.springframework.boot.autoconfigure.condition.ConditionalOnProperty(
        prefix = "app.storage.cloudflare", name = "account-id", matchIfMissing = false)
public class CloudflareR2ImageStorageService implements ImageStorageService {

    private final StorageProperties properties;
    private S3Client s3Client;

    @PostConstruct
    void init() {
        StorageProperties.CloudflareR2 cfg = properties.getCloudflare();
        String endpoint = "https://" + cfg.getAccountId() + ".r2.cloudflarestorage.com";

        this.s3Client = S3Client.builder()
                .region(Region.of("auto"))
                .endpointOverride(URI.create(endpoint))
                .credentialsProvider(StaticCredentialsProvider.create(
                        AwsBasicCredentials.create(cfg.getAccessKeyId(), cfg.getSecretAccessKey())))
                .serviceConfiguration(c -> c
                        .pathStyleAccessEnabled(true)
                        .chunkedEncodingEnabled(false))
                .build();
        log.info("Image storage: Cloudflare R2 (bucket={})", cfg.getBucketName());
    }

    @Override
    public String upload(byte[] bytes, String contentType, String objectKey) {
        StorageProperties.CloudflareR2 cfg = properties.getCloudflare();
        String bucket = cfg.getBucketName();

        PutObjectRequest request = PutObjectRequest.builder()
                .bucket(bucket)
                .key(objectKey)
                .contentType(contentType)
                .contentLength((long) bytes.length)
                .build();

        try {
            s3Client.putObject(request, RequestBody.fromBytes(bytes));
        } catch (S3Exception e) {
            log.error("R2 upload failed key={} status={}", objectKey, e.awsErrorDetails().httpStatusCode());
            throw new RuntimeException("Failed to upload image to storage", e);
        }

        return resolvePublicUrl(objectKey);
    }

    @Override
    public String getProviderName() {
        return "Cloudflare R2";
    }

    private String resolvePublicUrl(String objectKey) {
        String base = properties.getCloudflare().getPublicBaseUrl();
        if (base == null || base.isBlank()) {
            throw new IllegalStateException(
                    "app.storage.cloudflare.public-base-url must be set (e.g. R2 public bucket URL or custom domain). " +
                    "See docs/setup/image-upload-setup.md");
        }
        return base.endsWith("/") ? base + objectKey : base + "/" + objectKey;
    }
}
