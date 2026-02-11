package com.engiunity.modules.ai.service;

import com.engiunity.common.ai.*;
import com.engiunity.modules.ai.dtos.AIUsageLimitsRequest;
import com.engiunity.modules.ai.provider.AIProviderService;
import com.engiunity.common.ai.enums.ModelSelectionMode;
import com.engiunity.common.ai.enums.RetryMode;
import com.engiunity.modules.ai.dtos.AIPreferencesRequest;
import com.engiunity.modules.ai.entities.AIModelInfo;
import com.engiunity.modules.ai.entities.AIConfig;
import com.engiunity.modules.ai.mapper.AIMapper;
import com.engiunity.modules.ai.provider.AIProviderFactory;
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
    private final AIProviderFactory aiProviderFactory;
    private final AIMapper aiMapper;

    /**
     * Retrieves the existing AI configuration for a user or creates a new one with default settings if it doesn't exist.
     *
     * @param userId The unique identifier of the user.
     * @return The AIConfig entity for the given user.
     */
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

    /**
     * Performs the initial setup for a user's AI configuration by adding their first API key.
     * This method validates the key with the provider and fetches the available models before saving.
     *
     * @param userId The ID of the user performing the setup.
     * @param rawApiKey The plaintext API key provided by the user.
     * @param label A descriptive label for the API key (e.g., "Main Key").
     * @return The updated AI configuration.
     * @throws AIException if the key is invalid or if setup has already been completed.
     */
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
        newKey.setLastSynced(System.currentTimeMillis());

        config.getApiKeys().add(newKey);
        config.setUpdatedAt(Instant.now());

        log.info("[AIUserManagementService][setupFirstApiKey] First API key setup successful for user: {}", userId);
        return aiConfigRepository.save(config);
    }

    /**
     * Updates the user's AI preferences, including model selection mode, preferred model, and usage limits.
     * If strict mode is enabled, it validates that the preferred model is supported by the current provider.
     *
     * @param userId The ID of the user whose preferences are being updated.
     * @param request The DTO containing the new preference values.
     * @return The updated AI configuration.
     * @throws AIException if the preferred model is not supported in strict mode.
     */
    @Transactional
    public AIConfig updatePreferences(String userId, AIPreferencesRequest request) {
        log.info("[AIUserManagementService][updatePreferences] Updating AI preferences for user: {}", userId);
        AIConfig config = getOrCreateConfig(userId);

        if (request.getSelectionMode() != null) {
            log.debug("[AIUserManagementService][updatePreferences] Updating selection mode to: {}", request.getSelectionMode());
            config.setSelectionMode(request.getSelectionMode());
            
            if (request.getSelectionMode() == ModelSelectionMode.STRICT) {
                if (request.getPreferredModel() == null) {
                    log.warn("[AIUserManagementService][updatePreferences] Strict mode requested without model for user: {}", userId);
                    throw new AIException(AIErrorCode.INVALID_REQUEST, "Strict mode requires a model to be selected");
                }

                var aiProviderService = aiProviderFactory.getProvider(config.getProvider());
                boolean isModelSupported = aiProviderService.getAllSupportedModelIds().contains(request.getPreferredModel());

                if (!isModelSupported) {
                    log.warn("[AIUserManagementService][updatePreferences] Preferred model {} not supported for provider: {}",
                            request.getPreferredModel(), config.getProvider());
                    throw new AIException(AIErrorCode.INVALID_REQUEST, "Selected model is not supported by the current provider.");
                }
                config.setPreferredModel(request.getPreferredModel());
                
                // CRITICAL: Strict mode requires Automatic Retry (RETRY_IN_ORDER) 
                // to ensure we can find a key that supports the strict model.
                log.info("[AIUserManagementService][updatePreferences] Forcing retry mode to RETRY_IN_ORDER for strict mode");
                config.setRetryMode(RetryMode.RETRY_IN_ORDER);
            }
        }

        if (request.getPreferredModel() != null) {
            log.debug("[AIUserManagementService][updatePreferences] Updating preferred model to: {}", request.getPreferredModel());
            config.setPreferredModel(request.getPreferredModel());
        }

        if (request.getRetryMode() != null && config.getSelectionMode() != ModelSelectionMode.STRICT) {
            log.debug("[AIUserManagementService][updatePreferences] Updating retry mode to: {}", request.getRetryMode());
            config.setRetryMode(request.getRetryMode());
        }

        config.setUpdatedAt(Instant.now());
        return aiConfigRepository.save(config);
    }

    /**
     * Update AI usage limits configuration.
     */
    @Transactional
    public AIConfig updateUsageLimits(String userId, AIUsageLimitsRequest request) {
        log.info("[AIUserManagementService][updateUsageLimits] Updating usage limits for user: {}", userId);
        AIConfig config = getOrCreateConfig(userId);

        if (request.getEnabled() != null) {
            log.debug("[AIUserManagementService][updateUsageLimits] Updating enabled to: {}", request.getEnabled());
            config.getUsageLimits().setEnabled(request.getEnabled());
        }

        if (request.getDaily() != null) {
            log.debug("[AIUserManagementService][updateUsageLimits] Updating daily limit configuration");
            var daily = request.getDaily();
            if (daily.isEnabled() && (daily.getTokenLimit() <= 0 || daily.getTokenLimit() > 10_000_000)) {
                throw new AIException(AIErrorCode.INVALID_REQUEST, "Daily token limit must be between 1 and 10,000,000");
            }
            config.getUsageLimits().setDaily(daily);
        }

        if (request.getMonthly() != null) {
            log.debug("[AIUserManagementService][updateUsageLimits] Updating monthly limit configuration");
            var monthly = request.getMonthly();
            if (monthly.isEnabled() && (monthly.getTokenLimit() <= 0 || monthly.getTokenLimit() > 100_000_000)) {
                throw new AIException(AIErrorCode.INVALID_REQUEST, "Monthly token limit must be between 1 and 100,000,000");
            }
            config.getUsageLimits().setMonthly(monthly);
        }

        // Final consistency check if enabled
        if (config.getUsageLimits().isEnabled()) {
            if (!config.getUsageLimits().getDaily().isEnabled() && !config.getUsageLimits().getMonthly().isEnabled()) {
                throw new AIException(AIErrorCode.INVALID_REQUEST, "Usage limits are enabled, but neither daily nor monthly limit is active.");
            }
        }

        config.setUpdatedAt(Instant.now());
        return aiConfigRepository.save(config);
    }

    // --- Multiple API Key Management ---

    /**
     * Adds an API key to the user's configuration.
     * Ensures the maximum number of keys (MAX_API_KEYS) is not exceeded and checks for duplicate keys.
     *
     * @param userId The ID of the user.
     * @param rawApiKey The plaintext API key to add.
     * @param label A label for the new key.
     * @return The updated AI configuration.
     * @throws AIException if max keys are reached, the key is invalid, or a duplicate is detected.
     */
    @Transactional
    public AIConfig addApiKey(String userId, String rawApiKey, String label) {
        log.info("[AIUserManagementService][addApiKey] Adding new API key for user: {}, label: {}", userId, label);
        AIConfig config = getOrCreateConfig(userId);
        var aiProviderService = aiProviderFactory.getProvider(config.getProvider());

        if (config.getApiKeys().size() >= AIConstants.MAX_API_KEYS) {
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
        newKey.setLastSynced(System.currentTimeMillis());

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
     * Synchronizes the available models for a specific API key from the AI provider.
     * Decrypts the key to make the external request and updates the local cache.
     *
     * @param userId The ID of the user.
     * @param keyId  The ID of the key to sync.
     * @return The updated AI configuration.
     */
    @Transactional
    public AIConfig syncAvailableModels(String userId, String keyId) {
        log.info("[AIUserManagementService][syncAvailableModels] Syncing models for user: {}, keyId: {}", userId, keyId);
        AIConfig config = getOrCreateConfig(userId);

        AIConfig.ApiKey targetKey = config.getApiKeys().stream()
                .filter(k -> k.getId().equals(keyId))
                .findFirst()
                .orElseThrow(() -> new AIException(AIErrorCode.KEY_NOT_FOUND));

        try {
            // Decrypt key to use for fetch
            String decryptedKey = aiEncryptionService.decrypt(targetKey.getEncryptedKey(), targetKey.getIv());

            // Fetch latest models from provider
            AIProviderService provider = aiProviderFactory.getProvider(config.getProvider());
            List<? extends AIModelInfo> models = provider.fetchAvailableModels(decryptedKey);

            if (models.isEmpty()) {
                log.warn("[AIUserManagementService][syncAvailableModels] Provider returned no models for key: {}", keyId);
                targetKey.setValid(false);
            } else {
                targetKey.setAvailableModels((List<AIModelInfo>) models);
                targetKey.setValid(true);
            }

            targetKey.setLastSynced(System.currentTimeMillis());
            targetKey.setLastValidated(System.currentTimeMillis());
            config.setUpdatedAt(Instant.now());

            log.info("[AIUserManagementService][syncAvailableModels] Successfully synced models for key: {}", keyId);
            return aiConfigRepository.save(config);
        } catch (Exception e) {
            log.error("[AIUserManagementService][syncAvailableModels] Failed to sync models for key: {}", keyId, e);
            throw new AIException(AIErrorCode.PROVIDER_ERROR, "Failed to synchronize models: " + e.getMessage());
        }
    }

    @Transactional
    public AIConfig syncAllKeys(String userId) {
        log.info("[AIUserManagementService][syncAllKeys] Syncing all keys for user: {}", userId);
        AIConfig config = getOrCreateConfig(userId);

        if (config.getApiKeys().isEmpty()) {
            return config;
        }

        AIProviderService provider = aiProviderFactory.getProvider(config.getProvider());
        boolean anyUpdated = false;

        for (AIConfig.ApiKey key : config.getApiKeys()) {
            try {
                String decryptedKey = aiEncryptionService.decrypt(key.getEncryptedKey(), key.getIv());
                List<? extends AIModelInfo> models = provider.fetchAvailableModels(decryptedKey);

                if (models.isEmpty()) {
                    key.setValid(false);
                } else {
                    key.setAvailableModels((List<AIModelInfo>) models);
                    key.setValid(true);
                }
                key.setLastSynced(System.currentTimeMillis());
                key.setLastValidated(System.currentTimeMillis());
                anyUpdated = true;
            } catch (Exception e) {
                log.error("[AIUserManagementService][syncAllKeys] Failed to sync key: {}", key.getId(), e);
                key.setValid(false);
                key.setLastSynced(System.currentTimeMillis());
                anyUpdated = true;
            }
        }

        if (anyUpdated) {
            config.setUpdatedAt(Instant.now());
            return aiConfigRepository.save(config);
        }
        return config;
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
