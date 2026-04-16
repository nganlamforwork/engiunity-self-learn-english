package com.engiunity.modules.ai.controller;

import com.engiunity.common.ai.AggregationPeriod;
import com.engiunity.common.ai.AICallStatus;
import com.engiunity.common.ai.AIErrorCode;
import com.engiunity.common.ai.AIFeature;
import com.engiunity.common.annotations.CurrentUser;
import com.engiunity.modules.ai.dtos.*;
import com.engiunity.modules.ai.entities.AIConfig;
import com.engiunity.modules.ai.entities.AIUsageHistory;
import com.engiunity.modules.ai.service.AIUsageService;
import com.engiunity.modules.ai.service.AIUserManagementService;
import com.engiunity.modules.user.entities.User;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * REST Controller for managing user AI settings.
 *
 * <p>Provides endpoints for:
 * <ul>
 *   <li>Initial setup of AI features (BYOK)</li>
 *   <li>CRUD operations for API keys</li>
 *   <li>Updating preferences (Model Selection, Retry Mode)</li>
 *   <li>Usage history and cost analytics</li>
 * </ul>
 */
@Slf4j
@RestController
@RequestMapping("/api/v1/users/ai")
@RequiredArgsConstructor
public class AIUserManagementController {

    private final AIUserManagementService aiUserManagementService;
    private final AIUsageService aiUsageService;

    @GetMapping("/history")
    public ResponseEntity<Page<AIUsageHistory>> getUsageHistory(
            @CurrentUser User user,
            @RequestParam(required = false) AIFeature feature,
            @RequestParam(required = false) AICallStatus status,
            @RequestParam(required = false) AIErrorCode errorCode,
            @RequestParam(required = false) Long fromDate,
            @RequestParam(required = false) Long toDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        log.info("getUsageHistory user={} page={} size={}", user.getId(), page, size);
        String userId = String.valueOf(user.getId());
        Pageable pageable = PageRequest.of(page, size, Sort.by("timestamp").descending());
        return ResponseEntity.ok(aiUsageService.getUsageHistory(userId, feature, status, errorCode, fromDate, toDate, pageable));
    }

    @GetMapping("/usage")
    public ResponseEntity<AIUsageSummaryDto> getUsageSummary(
            @CurrentUser User user,
            @RequestParam(defaultValue = "CURRENT_MONTH") AggregationPeriod period) {
        log.info("getUsageSummary user={} period={}", user.getId(), period);
        return ResponseEntity.ok(aiUsageService.getUsageSummary(String.valueOf(user.getId()), period));
    }

    @PostMapping("/setup")
    public ResponseEntity<AIConfig> setupAI(
            @CurrentUser User user,
            @Valid @RequestBody AddApiKeyRequest request) {
        log.info("setupAI user={}", user.getId());
        AIConfig config = aiUserManagementService.setupFirstApiKey(
                String.valueOf(user.getId()), request.getApiKey(), request.getLabel());
        return ResponseEntity.ok(config);
    }

    @GetMapping("/config")
    public ResponseEntity<AIConfig> getConfig(@CurrentUser User user) {
        return ResponseEntity.ok(aiUserManagementService.getOrCreateConfig(String.valueOf(user.getId())));
    }

    @PutMapping("/preferences")
    public ResponseEntity<AIConfig> updatePreferences(
            @CurrentUser User user,
            @Valid @RequestBody AIPreferencesRequest request) {
        log.info("updatePreferences user={}", user.getId());
        return ResponseEntity.ok(aiUserManagementService.updatePreferences(String.valueOf(user.getId()), request));
    }

    @PutMapping("/usage-limits")
    public ResponseEntity<AIConfig> updateUsageLimits(
            @CurrentUser User user,
            @Valid @RequestBody AIUsageLimitsRequest request) {
        log.info("updateUsageLimits user={}", user.getId());
        return ResponseEntity.ok(aiUserManagementService.updateUsageLimits(String.valueOf(user.getId()), request));
    }

    @PostMapping("/keys")
    public ResponseEntity<AIConfig> addApiKey(
            @CurrentUser User user,
            @Valid @RequestBody AddApiKeyRequest request) {
        log.info("addApiKey user={} label={}", user.getId(), request.getLabel());
        return ResponseEntity.ok(
                aiUserManagementService.addApiKey(String.valueOf(user.getId()), request.getApiKey(), request.getLabel()));
    }

    @DeleteMapping("/keys/{keyId}")
    public ResponseEntity<Void> removeApiKey(
            @CurrentUser User user,
            @PathVariable String keyId) {
        log.info("removeApiKey user={} keyId={}", user.getId(), keyId);
        aiUserManagementService.removeApiKey(String.valueOf(user.getId()), keyId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/keys/{keyId}/sync")
    public ResponseEntity<AIConfig> syncApiKeyModels(
            @CurrentUser User user,
            @PathVariable String keyId) {
        log.info("syncApiKeyModels user={} keyId={}", user.getId(), keyId);
        return ResponseEntity.ok(aiUserManagementService.syncAvailableModels(String.valueOf(user.getId()), keyId));
    }

    @PutMapping("/keys/{keyId}")
    public ResponseEntity<AIConfig> updateApiKey(
            @CurrentUser User user,
            @PathVariable String keyId,
            @Valid @RequestBody UpdateApiKeyRequest request) {
        log.info("updateApiKey user={} keyId={}", user.getId(), keyId);
        return ResponseEntity.ok(aiUserManagementService.updateApiKey(String.valueOf(user.getId()), keyId, request.getLabel()));
    }

    @PostMapping("/keys/rearrange")
    public ResponseEntity<AIConfig> rearrangeApiKeys(
            @CurrentUser User user,
            @Valid @RequestBody RearrangeApiKeysRequest request) {
        log.info("rearrangeApiKeys user={}", user.getId());
        return ResponseEntity.ok(aiUserManagementService.rearrangeApiKeys(String.valueOf(user.getId()), request.getOrderedKeyIds()));
    }

    @PostMapping("/keys/sync-all")
    public ResponseEntity<AIConfig> syncAllApiKeyModels(@CurrentUser User user) {
        log.info("syncAllApiKeyModels user={}", user.getId());
        return ResponseEntity.ok(aiUserManagementService.syncAllKeys(String.valueOf(user.getId())));
    }
}
