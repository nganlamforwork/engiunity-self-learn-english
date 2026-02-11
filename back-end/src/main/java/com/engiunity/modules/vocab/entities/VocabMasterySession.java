package com.engiunity.modules.vocab.entities;

import com.engiunity.modules.vocab.enums.PhaseStatus;
import com.engiunity.modules.vocab.enums.SessionPhase;
import com.engiunity.modules.vocab.enums.SessionStatus;
import com.engiunity.modules.vocab.enums.VocabSourceTag;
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

/**
 * The primary entity for a CAM (Contextual, Active, Memorable) learning session.
 * Tracks the entire journey from Discovery (Step 1) to Immersion (Step 2) and Production (Step 3).
 */
@Data
@Document(collection = "vocab_mastery_sessions")
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VocabMasterySession {

    @Id
    private String id;

    @Indexed
    private Long userId; // Reference to MySQL User ID

    /**
     * Session metadata like topic, level, and word count.
     */
    private SessionConfig config;

    /**
     * Tracks the current state and progress within the learning phases.
     */
    private LearningJourney journey;

    /**
     * Holds the actual learning materials (vocab list, narratives, AI usage logs).
     */
    private LearningContent content;

    // Synchronization
    @Builder.Default
    private SyncStatus syncStatus = new SyncStatus();

    // Soft Delete & Archive
    private Instant archivedAt;
    private Instant deletedAt;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    /**
     * Immutable configuration for the session.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SessionConfig {
        private String topic;
        private String subTopic;
        private String level; // CEFR: A1, A2, B1, B2, C1, C2
        private VocabSourceTag sourceTag;
        private int wordCount;
    }

    /**
     * Dynamic state of the user's progress through the session phases.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LearningJourney {
        @Builder.Default
        private SessionPhase currentPhase = SessionPhase.DISCOVERY;
        
        @Builder.Default
        private SessionStatus overallStatus = SessionStatus.NEW;
        
        @Builder.Default
        private PhaseStates phaseStates = new PhaseStates();

        @Data
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        public static class PhaseStates {
            @Builder.Default
            private PhaseState discovery = new PhaseState();
            
            @Builder.Default
            private PhaseState immersion = new PhaseState();
            
            @Builder.Default
            private PhaseState production = new PhaseState();
        }

        @Data
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        public static class PhaseState {
            @Builder.Default
            private PhaseStatus status = PhaseStatus.NOT_STARTED;
            private Instant updatedAt;
            private int editCount; // Used for "Rule of 3" in Discovery
        }
    }

    /**
     * Container for all generated and user-provided learning content.
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LearningContent {
        @Builder.Default
        private VocabularyList vocabularyList = new VocabularyList();
        
        @Builder.Default
        private List<ImmersionNarrative> immersionNarratives = new ArrayList<>();

        @Data
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        public static class VocabularyList {
            @Builder.Default
            private List<WordEntry> words = new ArrayList<>();
            private boolean isLocked;
            
            @Builder.Default
            private List<AIUsageLog> aiUsageHistory = new ArrayList<>();
        }

        @Data
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        public static class WordEntry {
            private String word;
            private String transliteration;
            private String pos;
            private Translation definition;
            private Translation example;
        }

        @Data
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        public static class Translation {
            private String en;
            private String vi;
        }

        @Data
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        public static class ImmersionNarrative {
            private String versionId;
            private String textEn;
            private String textMixedVi;
            private Instant createdAt;
            
            @Builder.Default
            private List<AIUsageLog> aiUsageHistory = new ArrayList<>();
        }

        @Data
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        public static class AIUsageLog {
            private String aiRequestId;
            private int usage; // Tokens consumed
            private Instant timestamp;
            private String actionType; // e.g., "INITIAL_GEN", "REGEN"
        }
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SyncStatus {
        private boolean isSyncedToWordbook;
        private Instant syncedAt;
    }
}
