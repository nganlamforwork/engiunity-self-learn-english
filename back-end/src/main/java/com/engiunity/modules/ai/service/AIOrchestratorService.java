package com.engiunity.modules.ai.service;

import com.engiunity.common.ai.*;
import com.engiunity.common.ai.enums.ModelSelectionMode;
import com.engiunity.common.ai.enums.RetryMode;
import com.engiunity.modules.ai.entities.AIConfig;
import com.engiunity.modules.ai.dtos.AIRequest;
import com.engiunity.modules.ai.dtos.AIResponse;
import com.engiunity.modules.ai.provider.AIProviderFactory;
import com.engiunity.modules.ai.provider.AIProviderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

/**
 * Service orchestrator for all AI operations.
 *
 * Responsibilities:
 * - Validating usage limits before execution
 * - Selecting the appropriate API key based on priority and availability
 * - Resolving the correct AI model (Flexible vs Strict mode)
 * - Executing the request via the appropriate {@link AIProviderService}
 * - Handling retry logic (First Only vs Retry in Order)
 * - Recording usage history and costs
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AIOrchestratorService {

    private final AIUserManagementService aiUserManagementService;
    private final AIUsageService aiUsageService;
    private final AIEncryptionService aiEncryptionService;
    private final AIProviderFactory aiProviderFactory;

    /**
     * Orchestrates the generation of content using AI.
     *
     * New validation sequence:
     * 1. Check if user has exceeded daily/monthly limits.
     * 2. Retrieve user's AI configuration.
     * 3. Select valid API keys sorted by priority.
     * 4. Validate that a model is provided in the request or strict mode is
     * enforced.
     * 5. Execute request with retry strategy.
     * 6. Log success or failure to usage history.
     *
     * @param userId  The ID of the user finding the content.
     * @param request The AI generation request details.
     * @return The response from the AI provider.
     * @throws com.engiunity.common.ai.AIException if no valid keys are found or
     *                                             limits are
     *                                             exceeded.
     */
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
            throw new AIException(AIErrorCode.NO_AVAILABLE_KEYS);
        }

        // 4. Resolve Model (Strict overrides request, otherwise request model must be
        // present)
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
        // 1. Strict Mode: Always use the strict model configured by the user
        if (config.getModelSelectionMode() == ModelSelectionMode.STRICT) {
            if (config.getStrictModeModel() == null) {
                throw new AIException(AIErrorCode.INVALID_MODEL_CONFIGURATION,
                        "Strict mode is enabled but no model is configured.");
            }
            return config.getStrictModeModel();
        }

        // 2. Flexible Mode / Manual: The request MUST specify the model
        if (request.getModel() == null) {
            throw new AIException(AIErrorCode.INVALID_MODEL_CONFIGURATION,
                    "No model specified in request and user is not in Strict mode.");
        }

        return request.getModel();
    }

    private AIResponse executeRequest(AIConfig.ApiKey key, AIProvider providerType, AIRequest request) {
        AIProviderService provider = aiProviderFactory.getProvider(providerType);

        String decryptedKey = aiEncryptionService.decrypt(key.getEncryptedKey(), key.getIv());

        return provider.generate(request, decryptedKey);
    }
}
