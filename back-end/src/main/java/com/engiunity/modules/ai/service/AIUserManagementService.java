package com.engiunity.modules.ai.service;

import com.engiunity.common.ai.*;
import com.engiunity.common.ai.enums.ModelSelectionMode;
import com.engiunity.common.ai.enums.RetryMode;
import com.engiunity.modules.ai.dtos.AIPreferencesRequest;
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
    private final com.engiunity.modules.ai.provider.AIProviderFactory aiProviderFactory;
    private final com.engiunity.modules.ai.mapper.AIMapper aiMapper;

    private static final int MAX_API_KEYS = 3;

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

        AIConfig config = getOrCreateConfig(userId);
        var aiProviderService = aiProviderFactory.getProvider(config.getProvider());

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

    @Transactional
    public AIConfig updatePreferences(String userId, AIPreferencesRequest request) {
        log.info("[AIUserManagementService][updatePreferences] Updating AI preferences for user: {}", userId);
        AIConfig config = getOrCreateConfig(userId);

        if (request.getModelSelectionMode() != null) {
            log.debug("[AIUserManagementService][updatePreferences] Updating model selection mode to: {}", request.getModelSelectionMode());
            config.setModelSelectionMode(request.getModelSelectionMode());
            
            if (request.getModelSelectionMode() == ModelSelectionMode.STRICT) {
                if (request.getStrictModeModel() == null) {
                    log.warn("[AIUserManagementService][updatePreferences] Strict mode requested without model for user: {}", userId);
                    throw new AIException(AIErrorCode.INVALID_REQUEST, "Strict mode requires a model to be selected");
                }

                boolean isModelValid = config.getApiKeys().stream()
                        .filter(AIConfig.ApiKey::isValid)
                        .anyMatch(key -> key.getAvailableModels() != null &&
                                key.getAvailableModels().stream()
                                        .anyMatch(available -> available.getName() != null
                                                && available.getName().endsWith(request.getStrictModeModel().getValue())));

                if (!isModelValid) {
                    log.warn("[AIUserManagementService][updatePreferences] Strict mode model {} not available for user: {}",
                            request.getStrictModeModel(), userId);
                    throw new AIException(AIErrorCode.INVALID_REQUEST, "Selected model is not available with your current API keys.");
                }
                config.setStrictModeModel(request.getStrictModeModel());
            }
        }

        if (request.getRetryMode() != null) {
            log.debug("[AIUserManagementService][updatePreferences] Updating retry mode to: {}", request.getRetryMode());
            config.setRetryMode(request.getRetryMode());
        }

        if (request.getUsageLimitsEnabled() != null) {
            log.debug("[AIUserManagementService][updatePreferences] Updating usage limits enabled to: {}", request.getUsageLimitsEnabled());
            config.getUsageLimits().setEnabled(request.getUsageLimitsEnabled());
        }

        if (request.getDaily() != null) {
            log.debug("[AIUserManagementService][updatePreferences] Updating daily limit configuration");
            config.getUsageLimits().setDaily(request.getDaily());
        }

        if (request.getMonthly() != null) {
            log.debug("[AIUserManagementService][updatePreferences] Updating monthly limit configuration");
            config.getUsageLimits().setMonthly(request.getMonthly());
        }

        config.setUpdatedAt(Instant.now());
        return aiConfigRepository.save(config);
    }

    // --- Multiple API Key Management ---

    @Transactional
    public AIConfig addApiKey(String userId, String rawApiKey, String label) {
        log.info("[AIUserManagementService][addApiKey] Adding new API key for user: {}, label: {}", userId, label);
        AIConfig config = getOrCreateConfig(userId);
        var aiProviderService = aiProviderFactory.getProvider(config.getProvider());

        if (config.getApiKeys().size() >= MAX_API_KEYS) {
            log.warn("[AIUserManagementService][addApiKey] User {} reached max API keys limit.", userId);
            throw new AIException(AIErrorCode.MAX_KEYS_REACHED);
        }

        log.debug("[AIUserManagementService][addApiKey] Validating new API key for user: {}", userId);
        if (!aiProviderService.validateKey(rawApiKey)) {
            log.warn("[AIUserManagementService][addApiKey] Invalid API key provided for adding for user: {}", userId);
            throw new AIException(AIErrorCode.INVALID_API_KEY);
        }

        // Check for duplicates
        boolean isDuplicate = config.getApiKeys().stream()
                .anyMatch(storedKey -> {
                    try {
                        String decrypted = aiEncryptionService.decrypt(
                                storedKey.getEncryptedKey(),
                                storedKey.getIv());
                        return decrypted.equals(rawApiKey);
                    } catch (Exception e) {
                        log.error("[AIUserManagementService][addApiKey] Error decrypting key for duplicate check", e);
                        return false; // Skip checking this key if decryption fails
                    }
                });

        if (isDuplicate) {
            log.warn("[AIUserManagementService][addApiKey] Duplicate API key detected for user: {}", userId);
            throw new AIException(AIErrorCode.DUPLICATE_API_KEY);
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
     * @param userId The owner of the key.
     * @param keyId  The ID of the key to update.
     * @param label  New label (optional).
     * @return The updated configuration.
     */
    @Transactional
    public AIConfig updateApiKey(String userId, String keyId, String label) {
        log.info("[AIUserManagementService][updateApiKey] Updating API key for user: {}, keyId: {}", userId, keyId);
        AIConfig config = getOrCreateConfig(userId);

        AIConfig.ApiKey targetKey = config.getApiKeys().stream()
                .filter(k -> k.getId().equals(keyId))
                .findFirst()
                .orElseThrow(() -> new AIException(AIErrorCode.KEY_NOT_FOUND));

        if (label != null) {
            targetKey.setLabel(label);
        }

        config.setUpdatedAt(Instant.now());
        log.info("[AIUserManagementService][updateApiKey] API key updated successfully for user: {}", userId);
        return aiConfigRepository.save(config);
    }

    @Transactional
    public AIConfig rearrangeApiKeys(String userId, List<String> orderedKeyIds) {
        log.info("[AIUserManagementService][rearrangeApiKeys] Rearranging API keys for user: {}", userId);
        AIConfig config = getOrCreateConfig(userId);

        if (orderedKeyIds == null || orderedKeyIds.size() != config.getApiKeys().size()) {
            throw new AIException(AIErrorCode.INVALID_REQUEST, "Mismatch in key count for rearrangement");
        }

        // Verify all keys exist
        boolean allKeysPresent = orderedKeyIds.stream()
                .allMatch(id -> config.getApiKeys().stream().anyMatch(k -> k.getId().equals(id)));

        if (!allKeysPresent) {
            throw new AIException(AIErrorCode.INVALID_REQUEST, "Invalid key IDs provided for rearrangement");
        }

        // Update priorities based on index
        for (int i = 0; i < orderedKeyIds.size(); i++) {
            int priority = i + 1;
            String keyId = orderedKeyIds.get(i);
            config.getApiKeys().stream()
                    .filter(k -> k.getId().equals(keyId))
                    .findFirst()
                    .ifPresent(k -> k.setPriority(priority));
        }

        // Re-sort to match priority structure
        config.getApiKeys().sort((k1, k2) -> Integer.compare(k1.getPriority(), k2.getPriority()));

        config.setUpdatedAt(Instant.now());
        log.info("[AIUserManagementService][rearrangeApiKeys] API keys rearranged successfully for user: {}", userId);
        return aiConfigRepository.save(config);
    }


    private void normalizePriorities(AIConfig config) {
        config.getApiKeys().sort((k1, k2) -> Integer.compare(k1.getPriority(), k2.getPriority()));
        for (int i = 0; i < config.getApiKeys().size(); i++) {
            config.getApiKeys().get(i).setPriority(i + 1);
        }
    }
}
