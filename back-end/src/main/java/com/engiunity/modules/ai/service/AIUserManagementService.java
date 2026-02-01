package com.engiunity.modules.ai.service;

import com.engiunity.common.ai.*;
import com.engiunity.modules.ai.entities.AIModelInfo;
import com.engiunity.modules.ai.entities.AIConfig;
import com.engiunity.modules.ai.repositories.AIConfigRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
/**
 * Service for managing User AI Configuration.
 *
 * Handles the lifecycle of API keys and user preferences:
 * - Encrypted storage of API keys using {@link AIEncryptionService}
 * - Management of multiple keys (up to
 * {@link AIConstants#MAX_API_KEYS})
 * - Priority management and reordering of keys
 * - Model selection mode configuration
 */
public class AIUserManagementService {

    private final AIConfigRepository aiConfigRepository;
    private final AIEncryptionService aiEncryptionService;
    private final com.engiunity.modules.ai.provider.AIProviderService aiProviderService;
    private final com.engiunity.modules.ai.mapper.AIMapper aiMapper;

    public AIConfig getOrCreateConfig(String userId) {
        log.debug("[AIUserManagementService][getOrCreateConfig] Fetching or creating AI config for user: {}", userId);
        return aiConfigRepository.findByUserId(userId)
                .orElseGet(() -> {
                    log.info(
                            "[AIUserManagementService][getOrCreateConfig] No AI config found for user: {}, creating new one.",
                            userId);
                    AIConfig config = new AIConfig();
                    config.setUserId(userId);
                    config.setCreatedAt(Instant.now());
                    config.setUpdatedAt(Instant.now());
                    return aiConfigRepository.save(config);
                });
    }

    public AIConfig setupFirstApiKey(String userId, String rawApiKey, String label) {
        // Feature 1: Initial Setup
        log.info("[AIUserManagementService][setupFirstApiKey] Setting up first API key for user: {}", userId);

        log.debug("[AIUserManagementService][setupFirstApiKey] Validating API key for user: {}", userId);
        boolean isValid = aiProviderService.validateKey(rawApiKey);
        if (!isValid) {
            log.warn("[AIUserManagementService][setupFirstApiKey] Invalid API key provided during setup for user: {}",
                    userId);
            throw new AIException(AIErrorCode.INVALID_API_KEY);
        }

        // Fetch available models
        List<? extends AIModelInfo> models = aiProviderService.fetchAvailableModels(rawApiKey);
        List<AIModelInfo> availableModels = new ArrayList<>(models);

        AIConfig config = getOrCreateConfig(userId);

        if (!config.getApiKeys().isEmpty()) {
            log.warn("[AIUserManagementService][setupFirstApiKey] User {} attempted setup but keys already exist.",
                    userId);
            throw new AIException(AIErrorCode.KEY_SETUP_ALREADY_COMPLETED);
        }

        log.debug("[AIUserManagementService][setupFirstApiKey] Encrypting API key for user: {}", userId);
        AIEncryptionService.EncryptedData encryptedData = aiEncryptionService.encrypt(rawApiKey);

        AIConfig.ApiKey newKey = aiMapper.toApiKey(
                label != null && !label.isEmpty() ? label : "Primary Key",
                encryptedData,
                1,
                isValid,
                availableModels);

        config.getApiKeys().add(newKey);
        config.setUpdatedAt(Instant.now());

        log.info("[AIUserManagementService][setupFirstApiKey] First API key setup successful for user: {}", userId);
        return aiConfigRepository.save(config);
    }

    public AIConfig updateModelSelectionMode(String userId, ModelSelectionMode mode, GeminiModel strictModeModel) {
        log.info(
                "[AIUserManagementService][updateModelSelectionMode] Updating model selection mode for user: {}, mode: {}, strictModel: {}",
                userId, mode,
                strictModeModel);
        AIConfig config = getOrCreateConfig(userId);

        config.setModelSelectionMode(mode);
        if (mode == ModelSelectionMode.STRICT) {
            if (strictModeModel == null) {
                log.warn(
                        "[AIUserManagementService][updateModelSelectionMode] Strict mode requested without model for user: {}",
                        userId);
                throw new AIException(AIErrorCode.INVALID_REQUEST, "Strict mode requires a model to be selected");
            }

            // Verify if the model is available in at least one valid key
            // The fetchAvailableModels returns objects with names like
            // "models/gemini-1.5-flash-001" usually.
            // We verify by checking if the stored model name ends with the selected model
            // value.

            boolean isModelValid = config.getApiKeys().stream()
                    .filter(AIConfig.ApiKey::isValid)
                    .anyMatch(key -> key.getAvailableModels() != null &&
                            key.getAvailableModels().stream()
                                    .anyMatch(available -> available.getName() != null
                                            && available.getName().endsWith(strictModeModel.getValue())));

            if (!isModelValid) {
                log.warn(
                        "[AIUserManagementService][updateModelSelectionMode] Strict mode model {} not available in any valid key for user: {}",
                        strictModeModel, userId);
                throw new AIException(AIErrorCode.INVALID_REQUEST,
                        "Selected model is not available with your current API keys.");
            }

            config.setStrictModeModel(strictModeModel);
        }

        config.setUpdatedAt(Instant.now());
        return aiConfigRepository.save(config);
    }

    // --- Multiple API Key Management ---

    @Transactional
    public AIConfig addApiKey(String userId, String rawApiKey, String label) {
        log.info("[AIUserManagementService][addApiKey] Adding new API key for user: {}, label: {}", userId, label);
        AIConfig config = getOrCreateConfig(userId);

        if (config.getApiKeys().size() >= AIConstants.MAX_API_KEYS) {
            log.warn("[AIUserManagementService][addApiKey] User {} reached max API keys limit.", userId);
            throw new AIException(AIErrorCode.MAX_KEYS_REACHED);
        }

        log.debug("[AIUserManagementService][addApiKey] Validating new API key for user: {}", userId);
        if (!aiProviderService.validateKey(rawApiKey)) {
            log.warn("[AIUserManagementService][addApiKey] Invalid API key provided for adding for user: {}", userId);
            throw new AIException(AIErrorCode.INVALID_API_KEY);
        }

        List<? extends AIModelInfo> models = aiProviderService.fetchAvailableModels(rawApiKey);
        List<AIModelInfo> availableModels = new ArrayList<>(models);

        log.debug("[AIUserManagementService][addApiKey] Encrypting new API key for user: {}", userId);
        AIEncryptionService.EncryptedData encryptedData = aiEncryptionService.encrypt(rawApiKey);

        // Priority defaults to the next available slot
        int maxPriority = config.getApiKeys().stream()
                .mapToInt(AIConfig.ApiKey::getPriority)
                .max().orElse(0);

        AIConfig.ApiKey newKey = aiMapper.toApiKey(
                label != null ? label : "Key " + (config.getApiKeys().size() + 1),
                encryptedData,
                maxPriority + 1,
                true,
                availableModels);

        config.getApiKeys().add(newKey);
        config.setUpdatedAt(Instant.now());

        log.info("[AIUserManagementService][addApiKey] New API key added successfully for user: {}", userId);
        return aiConfigRepository.save(config);
    }

    @Transactional
    public AIConfig removeApiKey(String userId, String keyId) {
        log.info("[AIUserManagementService][removeApiKey] Removing API key for user: {}, keyId: {}", userId, keyId);
        AIConfig config = getOrCreateConfig(userId);

        boolean removed = config.getApiKeys().removeIf(key -> key.getId().equals(keyId));
        if (!removed) {
            log.warn("[AIUserManagementService][removeApiKey] API key not found for removal. User: {}, KeyId: {}",
                    userId, keyId);
            throw new AIException(AIErrorCode.KEY_NOT_FOUND);
        }

        if (config.getApiKeys().isEmpty()) {
            // If all keys removed, should we do anything? Documentation says users must
            // have at least one key to use AI.
            // But they can be in a state of "AI setup incomplete".
        } else {
            // Re-normalize priorities
            normalizePriorities(config);
        }

        config.setUpdatedAt(Instant.now());
        log.info("[AIUserManagementService][removeApiKey] API key removed successfully for user: {}", userId);
        return aiConfigRepository.save(config);
    }

    /**
     * Updates an existing API key's label or priority.
     * <p>
     * If priority is changed, this method automatically reorders other keys
     * to maintain a consistent 1..N sequence without gaps or duplicates.
     *
     * @param userId   The owner of the key.
     * @param keyId    The ID of the key to update.
     * @param label    New label (optional).
     * @param priority New priority (optional).
     * @return The updated configuration.
     */
    @Transactional
    public AIConfig updateApiKey(String userId, String keyId, String label, Integer priority) {
        log.info("[AIUserManagementService][updateApiKey] Updating API key for user: {}, keyId: {}", userId, keyId);
        AIConfig config = getOrCreateConfig(userId);

        AIConfig.ApiKey targetKey = config.getApiKeys().stream()
                .filter(k -> k.getId().equals(keyId))
                .findFirst()
                .orElseThrow(() -> new AIException(AIErrorCode.KEY_NOT_FOUND));

        if (label != null) {
            targetKey.setLabel(label);
        }

        if (priority != null && priority > 0 && priority <= config.getApiKeys().size()) {
            // Priority swap logic
            int oldPriority = targetKey.getPriority();
            if (oldPriority != priority) {
                // Push other keys around
                config.getApiKeys().forEach(k -> {
                    if (k.getId().equals(keyId))
                        return;

                    // If moving down (e.g., 1 -> 3), shift intermediate keys up
                    if (oldPriority < priority) {
                        if (k.getPriority() > oldPriority && k.getPriority() <= priority) {
                            k.setPriority(k.getPriority() - 1);
                        }
                    }
                    // If moving up (e.g., 3 -> 1), shift intermediate keys down
                    else {
                        if (k.getPriority() < oldPriority && k.getPriority() >= priority) {
                            k.setPriority(k.getPriority() + 1);
                        }
                    }
                });
                targetKey.setPriority(priority);
            }
        }

        normalizePriorities(config); // Ensure consistent state
        config.setUpdatedAt(Instant.now());
        log.info("[AIUserManagementService][updateApiKey] API key updated successfully for user: {}", userId);
        return aiConfigRepository.save(config);
    }

    @Transactional
    public AIConfig updateRetryMode(String userId, RetryMode retryMode) {
        log.info("[AIUserManagementService][updateRetryMode] Updating retry mode for user: {}, retryMode: {}", userId,
                retryMode);
        AIConfig config = getOrCreateConfig(userId);
        config.setRetryMode(retryMode);
        config.setUpdatedAt(Instant.now());
        return aiConfigRepository.save(config);
    }

    private void normalizePriorities(AIConfig config) {
        config.getApiKeys().sort((k1, k2) -> Integer.compare(k1.getPriority(), k2.getPriority()));
        for (int i = 0; i < config.getApiKeys().size(); i++) {
            config.getApiKeys().get(i).setPriority(i + 1);
        }
    }
}
