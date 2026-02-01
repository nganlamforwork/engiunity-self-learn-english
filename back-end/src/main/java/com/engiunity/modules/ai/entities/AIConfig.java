package com.engiunity.modules.ai.entities;

import com.engiunity.common.ai.*;
import com.engiunity.modules.ai.dtos.AIModelInfo;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Data
@Document(collection = "ai_config")
@Builder
@NoArgsConstructor
@AllArgsConstructor
/**
 * MongoDB Document representing a user's AI configuration.
 * <p>
 * This single document stores all AI-related settings for a user, including:
 * <ul>
 * <li><b>API Keys:</b> List of encrypted keys with metadata (label,
 * priority).</li>
 * <li><b>Preferences:</b> Model selection mode, retry mode.</li>
 * <li><b>Limits:</b> User-defined usage thresholds.</li>
 * </ul>
 * Indexed by `userId` for fast retrieval.
 */
public class AIConfig {

    @Id
    private String id;

    @Indexed(unique = true)
    private String userId; // Reference to PostgreSQL User ID

    @Builder.Default
    private AIProvider provider = AIProvider.GOOGLE_GEMINI;

    @Builder.Default
    private List<ApiKey> apiKeys = new ArrayList<>();

    @Builder.Default
    private boolean isActive = true;

    @Builder.Default
    private ModelSelectionMode modelSelectionMode = AIConstants.DEFAULT_MODEL_SELECTION_MODE;

    private GeminiModel strictModeModel;

    @Builder.Default
    private RetryMode retryMode = AIConstants.DEFAULT_RETRY_MODE;

    @Builder.Default
    private UsageLimits usageLimits = new UsageLimits();

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ApiKey {
        private String id;
        private String label;
        private String encryptedKey; // AES-256 encrypted
        private String iv; // Initialization Vector for encryption
        private int priority;
        private boolean isValid;
        private Long lastValidated;
        private Long lastUsed;
        private Long createdAt;

        @Builder.Default
        private List<AIModelInfo> availableModels = new ArrayList<>();
    }

    @Data
    public static class UsageLimits {
        private boolean enabled = false;
        private LimitConfig daily = new LimitConfig();
        private LimitConfig monthly = new LimitConfig();

        @Data
        public static class LimitConfig {
            private boolean enabled = false;
            private int tokenLimit;
            private List<Integer> alertThresholds = AIConstants.DEFAULT_ALERT_THRESHOLDS;
        }
    }
}
