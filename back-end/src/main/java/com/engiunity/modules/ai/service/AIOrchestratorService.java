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
     * This method follows a robust execution sequence:
     * 1. Validates user usage limits (daily/monthly).
     * 2. Retrieves the user's AI configuration and available keys.
     * 3. Resolves the appropriate model based on configuration and request features.
     * 4. Executes the request through the provider with configurable retry logic.
     * 5. Tracks usage history for both successful and failed calls.
     *
     * @param userId The ID of the user initiating the request.
     * @param request The generation request details (prompt, feature, optional model).
     * @return The AI response containing generated text and token usage metadata.
     * @throws AIException if limits are exceeded or no valid API keys are available.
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

        // 4. Resolve Model
        String modelToUse = resolveModel(config, request);
        request.setModel(modelToUse);

        // 5. Execute with Retry Logic
        AIResponse response = null;
        AIErrorCode lastError = null;
        
        if (config.getRetryMode() == RetryMode.FIRST_ONLY) {
            AIConfig.ApiKey key = availableKeys.get(0);
            long startTime = System.currentTimeMillis();
            try {
                response = executeRequest(key, config.getProvider(), request);
                trackSuccess(userId, key.getId(), modelToUse, request, response);
            } catch (AIException e) {
                lastError = e.getErrorCode();
                trackFailure(userId, key.getId(), modelToUse, request, lastError, System.currentTimeMillis() - startTime);
            } catch (Exception e) {
                lastError = AIErrorCode.NETWORK_ERROR;
                trackFailure(userId, key.getId(), modelToUse, request, lastError, System.currentTimeMillis() - startTime);
            }
        } else {
            // RETRY_IN_ORDER
            for (AIConfig.ApiKey key : availableKeys) {
                long startTime = System.currentTimeMillis();
                try {
                    response = executeRequest(key, config.getProvider(), request);
                    trackSuccess(userId, key.getId(), modelToUse, request, response);
                    break; // Success!
                } catch (AIException e) {
                    lastError = e.getErrorCode();
                    trackFailure(userId, key.getId(), modelToUse, request, lastError, System.currentTimeMillis() - startTime);
                    log.warn("AI Request failed for key: {}. Error: {}. Retrying next key...", key.getLabel(), e.getErrorCode());
                } catch (Exception e) {
                    lastError = AIErrorCode.NETWORK_ERROR;
                    trackFailure(userId, key.getId(), modelToUse, request, lastError, System.currentTimeMillis() - startTime);
                    log.warn("Unexpected error for key: {}. Retrying next key...", key.getLabel(), e);
                }
            }
        }

        if (response == null) {
            throw new AIException(
                lastError != null ? lastError : AIErrorCode.UNKNOWN_ERROR,
                "AI Request failed after attempts. Last error: " + (lastError != null ? lastError.name() : "UNKNOWN")
            );
        }

        return response;
    }

    private void trackSuccess(String userId, String keyId, String model, AIRequest request, AIResponse response) {
        aiUsageService.trackUsage(
                userId,
                keyId,
                model,
                request.getFeature(),
                response.getInputTokens(),
                response.getOutputTokens(),
                response.getLatencyMs(),
                AICallStatus.SUCCESS,
                null,
                request.getMetadata());
    }

    private void trackFailure(String userId, String keyId, String model, AIRequest request, AIErrorCode errorCode, long latencyMs) {
        aiUsageService.trackUsage(
                userId,
                keyId,
                model,
                request.getFeature(),
                0, 0,
                latencyMs,
                getCallStatus(errorCode),
                errorCode,
                request.getMetadata());
    }

    private AICallStatus getCallStatus(AIErrorCode errorCode) {
        if (errorCode == AIErrorCode.INVALID_API_KEY) {
            return AICallStatus.INVALID_KEY;
        }
        return AICallStatus.ERROR;
    }

    /**
     * Resolves the AI model to be used for the current request.
     *
     * Resolution Priority:
     * 1. **STRICT Mode**: If the user has enabled strict mode, the globally configured preferred model is used.
     *    **Fallback**: If the preferred model is not supported by the specific feature, it automatically falls back
     *    to the recommended model for that feature to ensure service continuity.
     * 2. **Explicit Override**: If the request specifies a model ID, that model is used.
     * 3. **Feature Recommendation**: Defaults to the provider's recommended model for the specific AI feature.
     *
     * @param config The user's AI configuration.
     * @param request The current AI request.
     * @return The resolved model ID as a string.
     * @throws AIException if no model can be resolved or recommendation is missing.
     */
    private String resolveModel(AIConfig config, AIRequest request) {
        AIProviderService provider = aiProviderFactory.getProvider(config.getProvider());

        // 1. Strict Mode: Use the preferred model if supported by the feature, else fallback to recommended
        if (config.getSelectionMode() == ModelSelectionMode.STRICT) {
            String preferred = config.getPreferredModel();
            if (preferred == null) {
                throw new AIException(AIErrorCode.INVALID_MODEL_CONFIGURATION,
                        "Strict mode is enabled but no model is configured.");
            }

            // Normalize: Google API often returns "models/gemini-..." but we use "gemini-..."
            String normalizedPreferred = preferred.startsWith("models/") ? preferred.substring(7) : preferred;

            if (provider.isModelSupported(request.getFeature(), normalizedPreferred)) {
                return normalizedPreferred;
            } else {
                log.warn("[AIOrchestratorService][resolveModel] Preferred model {} (normalized: {}) not supported for feature: {}. Falling back to recommendation.",
                        preferred, normalizedPreferred, request.getFeature());
                // Fallthrough to recommendation logic below
            }
        }

        // 2. Flexible Mode / Manual:
        if (request.getModel() != null) {
            String model = request.getModel();
            return model.startsWith("models/") ? model.substring(7) : model;
        }

        // 3. Fallback to Recommended Model for the feature
        String recommended = provider.getRecommendedModel(request.getFeature());
        if (recommended == null) {
            throw new AIException(AIErrorCode.INVALID_MODEL_CONFIGURATION,
                    "No model specified and no recommendation for feature: " + request.getFeature());
        }

        return recommended;
    }

    private AIResponse executeRequest(AIConfig.ApiKey key, AIProvider providerType, AIRequest request) {
        AIProviderService provider = aiProviderFactory.getProvider(providerType);

        String decryptedKey = aiEncryptionService.decrypt(key.getEncryptedKey(), key.getIv());

        return provider.generate(request, decryptedKey);
    }
}
