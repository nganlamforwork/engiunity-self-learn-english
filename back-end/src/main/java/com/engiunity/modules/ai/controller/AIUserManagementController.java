package com.engiunity.modules.ai.controller;

import com.engiunity.common.ai.AggregationPeriod;
import com.engiunity.modules.ai.dtos.*;
import com.engiunity.modules.ai.entities.AIConfig;
import com.engiunity.modules.ai.entities.AIUsageHistory;
import com.engiunity.modules.ai.service.AIUsageService;
import com.engiunity.modules.ai.service.AIUserManagementService;
import com.engiunity.common.annotations.CurrentUser;
import com.engiunity.modules.user.entities.User;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/users/ai")
@RequiredArgsConstructor
/**
 * REST Controller for managing user AI settings.
 *
 * Provides endpoints for:
 * - Initial setup of AI features
 * - CRUD operations for API keys
 * - Updating preferences (Model Selection, Retry Mode)
 *
 * Secured by Spring Security (requires authenticated user).
 */
@Slf4j
public class AIUserManagementController {

        private final AIUserManagementService aiUserManagementService;
        private final AIUsageService aiUsageService;

    @GetMapping("/history")
    public ResponseEntity<Page<AIUsageHistory>> getUsageHistory(
            @CurrentUser User user,
            @RequestParam(required = false) com.engiunity.common.ai.AIFeature feature,
            @RequestParam(required = false) com.engiunity.common.ai.AICallStatus status,
            @RequestParam(required = false) com.engiunity.common.ai.AIErrorCode errorCode,
            @RequestParam(required = false) java.time.Instant fromDate,
            @RequestParam(required = false) java.time.Instant toDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        log.info("[AIUserManagementController][getUsageHistory] Received getUsageHistory request for user: {}, page: {}, size: {}, filters: [feature={}, status={}, errorCode={}, from={}, to={}]",
                user.getId(), page, size, feature, status, errorCode, fromDate, toDate);
        String userIdStr = String.valueOf(user.getId());
        Pageable pageable = org.springframework.data.domain.PageRequest.of(page, size, org.springframework.data.domain.Sort.by("timestamp").descending());
        return ResponseEntity.ok(aiUsageService.getUsageHistory(userIdStr, feature, status, errorCode, fromDate, toDate, pageable));
    }

        @GetMapping("/usage")
        public ResponseEntity<AIUsageSummaryDto> getUsageSummary(
                        @CurrentUser User user,
                        @RequestParam(defaultValue = "CURRENT_MONTH") AggregationPeriod period) {
                log.info("[AIUserManagementController][getUsageSummary] Received getUsageSummary request for user: {}, period: {}",
                                user.getId(), period);
                String userIdStr = String.valueOf(user.getId());
                return ResponseEntity.ok(aiUsageService.getUsageSummary(userIdStr, period));
        }

        @PostMapping("/setup")
        public ResponseEntity<AIConfig> setupAI(@CurrentUser User user,
                        @RequestBody AddApiKeyRequest request) {
                log.info("[AIUserManagementController][setupAI] Received setupAI request for user: {}", user.getId());
                String userIdStr = String.valueOf(user.getId());
                AIConfig config = aiUserManagementService.setupFirstApiKey(userIdStr, request.getApiKey(),
                                request.getLabel());
                log.info("[AIUserManagementController][setupAI] Successfully completed setupAI for user: {}",
                                user.getId());
                return ResponseEntity.ok(config);
        }

        @GetMapping("/config")
        public ResponseEntity<AIConfig> getConfig(@CurrentUser User user) {
                log.info("[AIUserManagementController][getConfig] Received getConfig request for user: {}",
                                user.getId());
                String userIdStr = String.valueOf(user.getId());
                AIConfig config = aiUserManagementService.getOrCreateConfig(userIdStr);
                return ResponseEntity.ok(config);
        }

        @PutMapping("/preferences")
        public ResponseEntity<AIConfig> updatePreferences(@CurrentUser User user,
                        @RequestBody AIPreferencesRequest request) {
                log.info("[AIUserManagementController][updatePreferences] Received updatePreferences request for user: {}",
                                user.getId());
                String userIdStr = String.valueOf(user.getId());
                AIConfig config = aiUserManagementService.updatePreferences(userIdStr, request);
                return ResponseEntity.ok(config);
        }

        @PutMapping("/usage-limits")
        public ResponseEntity<AIConfig> updateUsageLimits(@CurrentUser User user,
                        @RequestBody AIUsageLimitsRequest request) {
                log.info("[AIUserManagementController][updateUsageLimits] Received updateUsageLimits request for user: {}",
                                user.getId());
                String userIdStr = String.valueOf(user.getId());
                AIConfig config = aiUserManagementService.updateUsageLimits(userIdStr, request);
                return ResponseEntity.ok(config);
        }

        @PostMapping("/keys")
        public ResponseEntity<AIConfig> addApiKey(@CurrentUser User user,
                        @RequestBody AddApiKeyRequest request) {
                log.info("[AIUserManagementController][addApiKey] Received addApiKey request for user: {}, label: {}",
                                user.getId(), request.getLabel());
                String userIdStr = String.valueOf(user.getId());
                AIConfig config = aiUserManagementService.addApiKey(userIdStr, request.getApiKey(), request.getLabel());
                log.info("[AIUserManagementController][addApiKey] Successfully added API key for user: {}",
                                user.getId());
                return ResponseEntity.ok(config);
        }

        @DeleteMapping("/keys/{keyId}")
        public ResponseEntity<AIConfig> removeApiKey(@CurrentUser User user,
                        @PathVariable String keyId) {
                log.info("[AIUserManagementController][removeApiKey] Received removeApiKey request for user: {}, keyId: {}",
                                user.getId(), keyId);
                String userIdStr = String.valueOf(user.getId());
                AIConfig config = aiUserManagementService.removeApiKey(userIdStr, keyId);
                return ResponseEntity.ok(config);
        }

        @PostMapping("/keys/{keyId}/sync")
        public ResponseEntity<AIConfig> syncApiKeyModels(@CurrentUser User user,
                        @PathVariable String keyId) {
                log.info("[AIUserManagementController][syncApiKeyModels] Received sync request for user: {}, keyId: {}",
                                user.getId(), keyId);
                String userIdStr = String.valueOf(user.getId());
                AIConfig config = aiUserManagementService.syncAvailableModels(userIdStr, keyId);
                return ResponseEntity.ok(config);
        }

        @PutMapping("/keys/{keyId}")
        public ResponseEntity<AIConfig> updateApiKey(@CurrentUser User user,
                        @PathVariable String keyId,
                        @RequestBody UpdateApiKeyRequest request) {
                log.info("[AIUserManagementController][updateApiKey] Received updateApiKey request for user: {}, keyId: {}",
                                user.getId(), keyId);
                String userIdStr = String.valueOf(user.getId());
                AIConfig config = aiUserManagementService.updateApiKey(
                                userIdStr,
                                keyId,
                                request.getLabel());
                return ResponseEntity.ok(config);
        }

        @PutMapping("/keys/rearrange")
        public ResponseEntity<AIConfig> rearrangeApiKeys(@CurrentUser User user,
                        @RequestBody RearrangeApiKeysRequest request) {
                log.info("[AIUserManagementController][rearrangeApiKeys] Received rearrangeApiKeys request for user: {}",
                                user.getId());
                String userIdStr = String.valueOf(user.getId());
                AIConfig config = aiUserManagementService.rearrangeApiKeys(
                                userIdStr,
                                request.getOrderedKeyIds());
                return ResponseEntity.ok(config);
        }

        @PostMapping("/keys/sync-all")
        public ResponseEntity<AIConfig> syncAllApiKeyModels(@CurrentUser User user) {
                log.info("[AIUserManagementController][syncAllApiKeyModels] Received sync all request for user: {}",
                                user.getId());
                String userIdStr = String.valueOf(user.getId());
                AIConfig config = aiUserManagementService.syncAllKeys(userIdStr);
                return ResponseEntity.ok(config);
        }
}
