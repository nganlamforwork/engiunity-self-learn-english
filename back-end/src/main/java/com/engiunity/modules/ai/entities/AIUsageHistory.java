package com.engiunity.modules.ai.entities;

import com.engiunity.common.ai.*;
import lombok.Data;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.CompoundIndexes;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Document(collection = "ai_usage_history")
@CompoundIndexes({
        @CompoundIndex(name = "user_time_idx", def = "{'userId': 1, 'timestamp': -1}"),
        @CompoundIndex(name = "user_feature_time_idx", def = "{'userId': 1, 'feature': 1, 'timestamp': -1}")
})
public class AIUsageHistory {

    @Id
    private String id;

    @Indexed
    private String userId; // Reference to PostgreSQL User ID

    private String keyId; // Which API key was used

    private AIProvider provider;

    private String model;

    private AIFeature feature;

    private int inputTokens;

    private int outputTokens;

    private int totalTokens;

    private double cost; // In USD

    private AICallStatus status;

    private AIErrorCode errorCode; // Null if success

    private long latency; // In milliseconds

    @Indexed
    private Instant timestamp;

    private java.util.Map<String, String> metadata;

    @CreatedDate
    private Instant createdAt;
}
