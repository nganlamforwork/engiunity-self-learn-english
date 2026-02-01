package com.engiunity.modules.ai.service;

import com.engiunity.common.ai.*;
import com.engiunity.modules.ai.entities.AIConfig;
import com.engiunity.modules.ai.repositories.AIConfigRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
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

    public AIConfig getOrCreateConfig(String userId) {
        return aiConfigRepository.findByUserId(userId)
                .orElseGet(() -> {
                    AIConfig config = new AIConfig();
                    config.setUserId(userId);
                    config.setCreatedAt(Instant.now());
                    config.setUpdatedAt(Instant.now());
                    return aiConfigRepository.save(config);
                });
    }

    public AIConfig setupFirstApiKey(String userId, String rawApiKey) {
        // Feature 1: Initial Setup
        // Steps: Validate (mock for now), Encrypt, Save

        boolean isValid = aiProviderService.validateKey(rawApiKey);
        if (!isValid) {
            throw new AIException(AIErrorCode.INVALID_API_KEY);
        }

        AIConfig config = getOrCreateConfig(userId);

        if (!config.getApiKeys().isEmpty()) {
            throw new AIException(AIErrorCode.KEY_SETUP_ALREADY_COMPLETED);
        }

        AIEncryptionService.EncryptedData encryptedData = aiEncryptionService.encrypt(rawApiKey);

        AIConfig.ApiKey newKey = new AIConfig.ApiKey();
        newKey.setId(UUID.randomUUID().toString());
        newKey.setLabel("Primary");
        newKey.setEncryptedKey(encryptedData.getEncryptedString());
        newKey.setIv(encryptedData.getIv());
        newKey.setPriority(1);
        newKey.setValid(isValid);
        newKey.setCreatedAt(Instant.now().toEpochMilli());
        newKey.setLastValidated(Instant.now().toEpochMilli());

        config.getApiKeys().add(newKey);
        config.setUpdatedAt(Instant.now());

        return aiConfigRepository.save(config);
    }

    public AIConfig updateModelSelectionMode(String userId, ModelSelectionMode mode, GeminiModel strictModeModel) {
        AIConfig config = getOrCreateConfig(userId);

        config.setModelSelectionMode(mode);
        if (mode == ModelSelectionMode.STRICT) {
            if (strictModeModel == null) {
                throw new AIException(AIErrorCode.INVALID_REQUEST, "Strict mode requires a model to be selected");
            }
            config.setStrictModeModel(strictModeModel);
        }

        config.setUpdatedAt(Instant.now());
        return aiConfigRepository.save(config);
    }

    // --- Multiple API Key Management ---

    @Transactional
    public AIConfig addApiKey(String userId, String rawApiKey, String label) {
        AIConfig config = getOrCreateConfig(userId);

        if (config.getApiKeys().size() >= AIConstants.MAX_API_KEYS) {
            throw new AIException(AIErrorCode.MAX_KEYS_REACHED);
        }

        if (!aiProviderService.validateKey(rawApiKey)) {
            throw new AIException(AIErrorCode.INVALID_API_KEY);
        }

        AIEncryptionService.EncryptedData encryptedData = aiEncryptionService.encrypt(rawApiKey);

        AIConfig.ApiKey newKey = new AIConfig.ApiKey();
        newKey.setId(UUID.randomUUID().toString());
        newKey.setLabel(label != null ? label : "Key " + (config.getApiKeys().size() + 1));
        newKey.setEncryptedKey(encryptedData.getEncryptedString());
        newKey.setIv(encryptedData.getIv());

        // Priority defaults to the next available slot
        int maxPriority = config.getApiKeys().stream()
                .mapToInt(AIConfig.ApiKey::getPriority)
                .max().orElse(0);
        newKey.setPriority(maxPriority + 1);

        newKey.setValid(true);
        newKey.setCreatedAt(Instant.now().toEpochMilli());
        newKey.setLastValidated(Instant.now().toEpochMilli());

        config.getApiKeys().add(newKey);
        config.setUpdatedAt(Instant.now());

        return aiConfigRepository.save(config);
    }

    @Transactional
    public AIConfig removeApiKey(String userId, String keyId) {
        AIConfig config = getOrCreateConfig(userId);

        boolean removed = config.getApiKeys().removeIf(key -> key.getId().equals(keyId));
        if (!removed) {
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
        return aiConfigRepository.save(config);
    }

    @Transactional
    public AIConfig updateRetryMode(String userId, RetryMode retryMode) {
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
