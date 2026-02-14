package com.engiunity.modules.vocab.dtos;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.engiunity.modules.vocab.entities.VocabMasterySession;
import com.engiunity.modules.vocab.entities.VocabProductionHistory;
import com.engiunity.modules.vocab.enums.SessionPhase;
import com.engiunity.modules.vocab.enums.SessionStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Standard API response for a Vocab Mastery Session.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class VocabSessionResponse {
    private String id;
    private ConfigDto config;
    private LearningJourneyDto journey;
    private LearningContentDto content;
    private List<VocabProductionHistory> productionHistory;
    private Long createdAt;
    private Long updatedAt;
    private SyncStatusDto syncStatus;

    /**
     * Synchronization status with Wordbook.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public static class SyncStatusDto {
        private boolean syncedToWordbook;
        private Long syncedAt;
    }

    /**
     * Simplified configuration details for the frontend.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public static class ConfigDto {
        private String topic;
        private String subTopic;
        private String level;
        private String sourceTag;
        private Integer wordCount;
    }

    /**
     * Current path and overall status in the learning journey.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public static class LearningJourneyDto {
        private SessionPhase currentPhase;
        private SessionStatus overallStatus;
        private Integer discoveryEditCount;
        private PhaseStatesDto phaseStates;

        @Data
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        @JsonInclude(JsonInclude.Include.NON_NULL)
        public static class PhaseStatesDto {
            private PhaseStateDto discovery;
            private PhaseStateDto contextualization;
            private PhaseStateDto production;
        }

        @Data
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        @JsonInclude(JsonInclude.Include.NON_NULL)
        public static class PhaseStateDto {
            private com.engiunity.modules.vocab.enums.PhaseStatus status;
            private Long updatedAt;
        }
    }

    /**
     * The actual learning materials available for the current state.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public static class LearningContentDto {
        private List<VocabMasterySession.LearningContent.WordEntry> words;
        private Boolean isWordsLocked;
        private List<VocabMasterySession.LearningContent.ContextualNarrative> narratives;
    }
}
