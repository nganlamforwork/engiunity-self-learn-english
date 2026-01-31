package com.engiunity.modules.ai.config;

import com.engiunity.common.ai.*;
import lombok.Data;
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
public class AIConfig {

    @Id
    private String id;

    @Indexed(unique = true)
    private String userId; // Reference to PostgreSQL User ID

    private AIProvider provider = AIProvider.GOOGLE_GEMINI;

    private List<ApiKey> apiKeys = new ArrayList<>();

    private ModelSelectionMode modelSelectionMode = ModelSelectionMode.FLEXIBLE;

    private GeminiModel strictModeModel;

    private RetryMode retryMode = RetryMode.FIRST_ONLY;

    private UsageLimits usageLimits = new UsageLimits();

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    @Data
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
