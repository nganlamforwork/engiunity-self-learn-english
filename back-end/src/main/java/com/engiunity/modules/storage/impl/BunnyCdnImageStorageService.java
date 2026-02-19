package com.engiunity.modules.storage.impl;

import com.engiunity.modules.storage.ImageStorageService;
import com.engiunity.modules.storage.config.StorageProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

/**
 * Uploads images to BunnyCDN Storage via their HTTP API.
 * Public URL is built from the configured Pull Zone (publicBaseUrl).
 * See docs/setup/image-upload-setup.md for obtaining Storage Zone password and Pull Zone URL.
 */
@Slf4j
@Service
@RequiredArgsConstructor
@ConditionalOnProperty(name = "app.storage.provider", havingValue = "BUNNY_CDN")
public class BunnyCdnImageStorageService implements ImageStorageService {

    private final StorageProperties properties;
    private final HttpClient httpClient = HttpClient.newBuilder().build();

    @Override
    public String upload(byte[] bytes, String contentType, String objectKey) {
        StorageProperties.BunnyCdn cfg = properties.getBunny();
        String region = cfg.getRegion();
        String zone = cfg.getStorageZoneName();
        String endpoint = "https://" + region + ".storage.bunnycdn.com/" + zone + "/" + objectKey;

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(endpoint))
                .header("AccessKey", cfg.getStorageZonePassword())
                .header("Content-Type", contentType)
                .PUT(HttpRequest.BodyPublishers.ofByteArray(bytes))
                .build();

        try {
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                log.error("BunnyCDN upload failed key={} status={} body={}", objectKey, response.statusCode(), response.body());
                throw new RuntimeException("Failed to upload image to BunnyCDN: " + response.statusCode());
            }
        } catch (IOException | InterruptedException e) {
            log.error("BunnyCDN upload error key={}", objectKey, e);
            throw new RuntimeException("Failed to upload image to storage", e);
        }

        return resolvePublicUrl(objectKey);
    }

    @Override
    public void delete(String objectKey) {
        StorageProperties.BunnyCdn cfg = properties.getBunny();
        String region = cfg.getRegion();
        String zone = cfg.getStorageZoneName();
        String endpoint = "https://" + region + ".storage.bunnycdn.com/" + zone + "/" + objectKey;

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(endpoint))
                .header("AccessKey", cfg.getStorageZonePassword())
                .DELETE()
                .build();

        try {
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                // Ignore 404 - file already gone or key was wrong, no need to fail cleanup
                if (response.statusCode() != 404) {
                    log.error("BunnyCDN delete failed key={} status={} body={}", objectKey, response.statusCode(), response.body());
                }
            }
        } catch (IOException | InterruptedException e) {
            log.warn("BunnyCDN delete error key={}", objectKey, e);
        }
    }

    @Override
    public String getProviderName() {
        return "BunnyCDN";
    }

    private String resolvePublicUrl(String objectKey) {
        String base = properties.getBunny().getPublicBaseUrl();
        if (base == null || base.isBlank()) {
            throw new IllegalStateException("app.storage.bunny.public-base-url must be set for BunnyCDN (Pull Zone URL)");
        }
        return base.endsWith("/") ? base + objectKey : base + "/" + objectKey;
    }
}
