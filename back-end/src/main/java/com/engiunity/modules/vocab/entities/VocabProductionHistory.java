package com.engiunity.modules.vocab.entities;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.ArrayList;
import java.util.List;

import com.engiunity.modules.vocab.enums.ProductionStatus;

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

    private String userParagraph;

    private ProductionStatus status;

    private AIEvaluation aiEvaluation;

    private AICorrection aiCorrection;

    private int attemptIndex;

    @CreatedDate
    private Long createdAt;

    /**
     * AI-generated feedback on a writing attempt.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AIEvaluation {
        private int score;
        private String overallFeedback;
        private List<VocabAnalysis> vocabAnalysis;
        private List<String> grammarNotes;
        private RefinedVersion refinedVersion;

        @Builder.Default
        private List<VocabMasterySession.LearningContent.AIUsageLog> aiUsageHistory = new ArrayList<>();
    }

    /**
     * Detailed analysis for each target word.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VocabAnalysis {
        private String word;

        @com.fasterxml.jackson.annotation.JsonProperty("used")
        private boolean used;

        @com.fasterxml.jackson.annotation.JsonProperty("correctContext")
        private boolean correctContext;

        private String userSentence;
        private String comment;
        private String suggestion;
    }

    /**
     * AI-generated refined version of the user's draft.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RefinedVersion {
        private String text;
        private List<String> improvements;
    }

    /**
     * Optional AI-generated rewrite/correction of the user's draft.
     * @deprecated Use RefinedVersion inside AIEvaluation instead.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @Deprecated
    public static class AICorrection {
        private boolean isRequested;
        private String correctedContent;
        
        @Builder.Default
        private List<VocabMasterySession.LearningContent.AIUsageLog> aiUsageHistory = new ArrayList<>();
    }
}
