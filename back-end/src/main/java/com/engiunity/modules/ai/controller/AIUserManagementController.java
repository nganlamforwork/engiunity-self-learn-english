package com.engiunity.modules.ai.controller;

import com.engiunity.modules.ai.entities.AIConfig;
import com.engiunity.modules.ai.dtos.AISetupRequest;
import com.engiunity.modules.ai.dtos.UpdateModelSelectionRequest;
import com.engiunity.modules.ai.service.AIUserManagementService;
import com.engiunity.modules.user.entities.User;
import com.engiunity.modules.user.repositories.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.userdetails.UsernameNotFoundException;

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
    private final UserRepository userRepository;

    private String getUserId(UserDetails userDetails) {
        User user = userRepository.findByEmailAndDeletedAtIsNull(userDetails.getUsername())
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        return String.valueOf(user.getId());
    }

    @PostMapping("/setup")
    public ResponseEntity<AIConfig> setupAI(@AuthenticationPrincipal UserDetails userDetails,
            @RequestBody AISetupRequest request) {
        String userId = getUserId(userDetails);
        AIConfig config = aiUserManagementService.setupFirstApiKey(userId, request.getApiKey());
        return ResponseEntity.ok(config);
    }

    @GetMapping("/config")
    public ResponseEntity<AIConfig> getConfig(@AuthenticationPrincipal UserDetails userDetails) {
        String userId = getUserId(userDetails);
        return ResponseEntity.ok(aiUserManagementService.getOrCreateConfig(userId));
    }

    @PutMapping("/model-selection")
    public ResponseEntity<AIConfig> updateModelSelection(@AuthenticationPrincipal UserDetails userDetails,
            @RequestBody UpdateModelSelectionRequest request) {
        String userId = getUserId(userDetails);
        AIConfig config = aiUserManagementService.updateModelSelectionMode(
                userId,
                request.getMode(),
                request.getStrictModeModel());
        return ResponseEntity.ok(config);
    }

    @PostMapping("/keys")
    public ResponseEntity<AIConfig> addApiKey(@AuthenticationPrincipal UserDetails userDetails,
            @RequestBody com.engiunity.modules.ai.dtos.AddApiKeyRequest request) {
        String userId = getUserId(userDetails);
        AIConfig config = aiUserManagementService.addApiKey(userId, request.getApiKey(), request.getLabel());
        return ResponseEntity.ok(config);
    }

    @DeleteMapping("/keys/{keyId}")
    public ResponseEntity<AIConfig> removeApiKey(@AuthenticationPrincipal UserDetails userDetails,
            @PathVariable String keyId) {
        String userId = getUserId(userDetails);
        AIConfig config = aiUserManagementService.removeApiKey(userId, keyId);
        return ResponseEntity.ok(config);
    }

    @PutMapping("/keys/{keyId}")
    public ResponseEntity<AIConfig> updateApiKey(@AuthenticationPrincipal UserDetails userDetails,
            @PathVariable String keyId,
            @RequestBody com.engiunity.modules.ai.dtos.UpdateApiKeyRequest request) {
        String userId = getUserId(userDetails);
        AIConfig config = aiUserManagementService.updateApiKey(
                userId,
                keyId,
                request.getLabel(),
                request.getPriority());
        return ResponseEntity.ok(config);
    }

    @PutMapping("/retry-mode")
    public ResponseEntity<AIConfig> updateRetryMode(@AuthenticationPrincipal UserDetails userDetails,
            @RequestBody com.engiunity.modules.ai.dtos.UpdateRetryModeRequest request) {
        String userId = getUserId(userDetails);
        AIConfig config = aiUserManagementService.updateRetryMode(userId, request.getRetryMode());
        return ResponseEntity.ok(config);
    }
}
