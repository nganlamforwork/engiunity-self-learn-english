package com.engiunity.modules.vocab.entities;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/**
 * Tracks individual writing attempts and their corresponding AI evaluations.
 * This entity supports the "Production" phase by storing history and feedback.
 */
@Data
@Document(collection = "vocab_production_history")
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VocabProductionHistory {

    @Id
    private String id;

    @Indexed
    private String sessionId; // Reference to VocabMasterySession ID

    @Indexed
    private Long userId;

    private String userDraft;

    private AIEvaluation aiEvaluation;

    private AICorrection aiCorrection;

    private int attemptIndex;

    @CreatedDate
    private Instant createdAt;

    /**
     * AI-generated feedback on a writing attempt.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AIEvaluation {
        private int score;
        private List<String> grammarCheck;
        private String logicConsistency;
        private List<String> vocabularyIntegration;
        
        @Builder.Default
        private List<VocabMasterySession.LearningContent.AIUsageLog> aiUsageHistory = new ArrayList<>();
    }

    /**
     * Optional AI-generated rewrite/correction of the user's draft.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AICorrection {
        private boolean isRequested;
        private String correctedContent;
        
        @Builder.Default
        private List<VocabMasterySession.LearningContent.AIUsageLog> aiUsageHistory = new ArrayList<>();
    }
}
