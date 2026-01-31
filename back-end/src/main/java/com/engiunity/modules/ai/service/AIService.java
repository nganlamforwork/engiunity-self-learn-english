package com.engiunity.modules.ai.service;

import com.engiunity.common.ai.*;
import com.engiunity.modules.ai.config.AIConfig;
import com.engiunity.modules.ai.dtos.AIRequest;
import com.engiunity.modules.ai.dtos.AIResponse;
import com.engiunity.modules.ai.provider.AIProviderFactory;
import com.engiunity.modules.ai.provider.AIProviderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class AIService {

    private final AIUserManagementService aiUserManagementService;
    private final AIUsageService aiUsageService;
    private final AIEncryptionService aiEncryptionService;
    private final AIProviderFactory aiProviderFactory;

    public AIResponse generateContent(String userId, AIRequest request) {
        // 1. Check Limits
        aiUsageService.checkLimits(userId);

        // 2. Get User Config
        AIConfig config = aiUserManagementService.getOrCreateConfig(userId);

        // 3. Select API Key(s) to try
        List<AIConfig.ApiKey> availableKeys = config.getApiKeys().stream()
                .filter(AIConfig.ApiKey::isValid)
                .sorted(Comparator.comparingInt(AIConfig.ApiKey::getPriority))
                .toList();

        if (availableKeys.isEmpty()) {
            throw new IllegalStateException("No valid API keys available.");
        }

        // 4. Resolve Model (Flexible vs Strict)
        GeminiModel modelToUse = resolveModel(config, request);
        request.setModel(modelToUse); // Ensure request has the resolved model

        // 5. Execute with Retry Logic
        AIResponse response = null;
        AIConfig.ApiKey usedKey = null;
        AIErrorCode lastError = null;
        if (config.getRetryMode() == RetryMode.FIRST_ONLY) {
            usedKey = availableKeys.get(0);
            try {
                response = executeRequest(usedKey, config.getProvider(), request);
            } catch (Exception e) {
                lastError = AIErrorCode.NETWORK_ERROR; // Simplified mapping
                log.error("AI Request failed with FIRST_ONLY mode", e);
                // Handle specific exceptions to map to AIErrorCode
            }
        } else {
            // RETRY_IN_ORDER
            for (AIConfig.ApiKey key : availableKeys) {
                usedKey = key;
                try {
                    response = executeRequest(key, config.getProvider(), request);
                    break; // Success!
                } catch (Exception e) {
                    log.warn("AI Request failed for key: " + key.getLabel() + ". Retrying next key...", e);
                    lastError = AIErrorCode.NETWORK_ERROR;
                    // Continue to next key
                }
            }
        }

        if (response == null) {
            // All attempts failed
            // Record failure usage (optional - usually we track failures too)
            aiUsageService.trackUsage(
                    userId,
                    usedKey != null ? usedKey.getId() : "unknown",
                    modelToUse,
                    request.getFeature(),
                    0, 0,
                    AICallStatus.ERROR,
                    lastError);
            throw new RuntimeException("AI Request failed after attempts. Last error: " + lastError);
        }

        // 6. Record Usage (Success)
        aiUsageService.trackUsage(
                userId,
                usedKey.getId(),
                modelToUse,
                request.getFeature(),
                response.getInputTokens(),
                response.getOutputTokens(),
                AICallStatus.SUCCESS,
                null);

        return response;
    }

    private GeminiModel resolveModel(AIConfig config, AIRequest request) {
        if (config.getModelSelectionMode() == ModelSelectionMode.STRICT) {
            return config.getStrictModeModel();
        } else {
            // Flexible Mode: Use system recommendation for the feature
            return AIConstants.DEFAULT_RECOMMENDED_MODELS.getOrDefault(
                    request.getFeature(),
                    GeminiModel.FLASH_002 // Fallback
            );
        }
    }

    private AIResponse executeRequest(AIConfig.ApiKey key, AIProvider providerType, AIRequest request) {
        AIProviderService provider = aiProviderFactory.getProvider(providerType);

        String decryptedKey = aiEncryptionService.decrypt(key.getEncryptedKey(), key.getIv());

        return provider.generate(request, decryptedKey);
    }
}
