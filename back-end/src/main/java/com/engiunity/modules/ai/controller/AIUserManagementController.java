package com.engiunity.modules.ai.controller;

import com.engiunity.modules.ai.entities.AIConfig;
import com.engiunity.modules.ai.dtos.AISetupRequest;
import com.engiunity.modules.ai.dtos.UpdateModelSelectionRequest;
import com.engiunity.modules.ai.service.AIUserManagementService;
import com.engiunity.common.annotations.CurrentUser;
import com.engiunity.modules.user.entities.User;
import lombok.RequiredArgsConstructor;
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
public class AIUserManagementController {

    private final AIUserManagementService aiUserManagementService;

    @PostMapping("/setup")
    public ResponseEntity<AIConfig> setupAI(@CurrentUser User user,
            @RequestBody AISetupRequest request) {
        String userIdStr = String.valueOf(user.getId());
        AIConfig config = aiUserManagementService.setupFirstApiKey(userIdStr, request.getApiKey());
        return ResponseEntity.ok(config);
    }

    @GetMapping("/config")
    public ResponseEntity<AIConfig> getConfig(@CurrentUser User user) {
        String userIdStr = String.valueOf(user.getId());
        return ResponseEntity.ok(aiUserManagementService.getOrCreateConfig(userIdStr));
    }

    @PutMapping("/model-selection")
    public ResponseEntity<AIConfig> updateModelSelection(@CurrentUser User user,
            @RequestBody UpdateModelSelectionRequest request) {
        String userIdStr = String.valueOf(user.getId());
        AIConfig config = aiUserManagementService.updateModelSelectionMode(
                userIdStr,
                request.getMode(),
                request.getStrictModeModel());
        return ResponseEntity.ok(config);
    }

    @PostMapping("/keys")
    public ResponseEntity<AIConfig> addApiKey(@CurrentUser User user,
            @RequestBody com.engiunity.modules.ai.dtos.AddApiKeyRequest request) {
        String userIdStr = String.valueOf(user.getId());
        AIConfig config = aiUserManagementService.addApiKey(userIdStr, request.getApiKey(), request.getLabel());
        return ResponseEntity.ok(config);
    }

    @DeleteMapping("/keys/{keyId}")
    public ResponseEntity<AIConfig> removeApiKey(@CurrentUser User user,
            @PathVariable String keyId) {
        String userIdStr = String.valueOf(user.getId());
        AIConfig config = aiUserManagementService.removeApiKey(userIdStr, keyId);
        return ResponseEntity.ok(config);
    }

    @PutMapping("/keys/{keyId}")
    public ResponseEntity<AIConfig> updateApiKey(@CurrentUser User user,
            @PathVariable String keyId,
            @RequestBody com.engiunity.modules.ai.dtos.UpdateApiKeyRequest request) {
        String userIdStr = String.valueOf(user.getId());
        AIConfig config = aiUserManagementService.updateApiKey(
                userIdStr,
                keyId,
                request.getLabel(),
                request.getPriority());
        return ResponseEntity.ok(config);
    }

    @PutMapping("/retry-mode")
    public ResponseEntity<AIConfig> updateRetryMode(@CurrentUser User user,
            @RequestBody com.engiunity.modules.ai.dtos.UpdateRetryModeRequest request) {
        String userIdStr = String.valueOf(user.getId());
        AIConfig config = aiUserManagementService.updateRetryMode(userIdStr, request.getRetryMode());
        return ResponseEntity.ok(config);
    }
}
