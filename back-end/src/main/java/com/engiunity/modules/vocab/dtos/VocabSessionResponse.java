package com.engiunity.modules.vocab.dtos;

import com.engiunity.modules.vocab.entities.VocabMasterySession;
import com.engiunity.modules.vocab.enums.SessionPhase;
import com.engiunity.modules.vocab.enums.SessionStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;

/**
 * Standard API response for a Vocab Mastery Session.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VocabSessionResponse {
    private String id;
    private ConfigDto config;
    private LearningJourneyDto journey;
    private LearningContentDto content;
    private Instant createdAt;
    private Instant updatedAt;

    /**
     * Simplified configuration details for the frontend.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ConfigDto {
        private String topic;
        private String subTopic;
        private String level;
        private String sourceTag;
        private int wordCount;
    }

    /**
     * Current path and overall status in the learning journey.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LearningJourneyDto {
        private SessionPhase currentPhase;
        private SessionStatus overallStatus;
        private int discoveryEditCount;
    }

    /**
     * The actual learning materials available for the current state.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LearningContentDto {
        private List<VocabMasterySession.LearningContent.WordEntry> words;
        private boolean isWordsLocked;
        private List<VocabMasterySession.LearningContent.ImmersionNarrative> narratives;
    }
}
