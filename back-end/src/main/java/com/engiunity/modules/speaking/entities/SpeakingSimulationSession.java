package com.engiunity.modules.speaking.entities;

import com.engiunity.modules.speaking.enums.GradingMode;
import com.engiunity.modules.speaking.enums.PartStatus;
import com.engiunity.modules.speaking.enums.SessionStatus;
import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * MongoDB entity for Speaking Simulation sessions (IELTS-style typing practice).
 * Follows the pattern established by VocabMasterySession.
 */
@Data
@Document(collection = "speaking_simulation_sessions")
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SpeakingSimulationSession {

    public enum Difficulty {
        NONE, EASY, MEDIUM, HARD
    }

    @Id
    private String id;

    @Indexed
    private Long userId; // Reference to Postgres User ID

    /**
     * Immutable configuration set during session creation
     */
    private SessionConfig config;

    /**
     * Dynamic state tracking progress through the test
     */
    private SimulationJourney journey;

    /**
     * Test content including questions, responses, and grading
     */
    private SimulationContent content;

    /**
     * Session-wide summary for FINAL grading mode
     */
    private GradingSummary gradingSummary;

    /**
     * Temporary notice message for frontend (not persisted)
     */
    @org.springframework.data.annotation.Transient
    private String noticeMessage;

    // Soft Delete & Archive
    private Long archivedAt;
    private Long deletedAt;

    @CreatedDate
    private Long createdAt;

    @LastModifiedDate
    private Long updatedAt;

    /**
     * Immutable configuration for the simulation session
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SessionConfig {
        private GradingMode gradingMode; // PER_PART or FINAL
        private Map<Integer, Boolean> selectedParts; // Part number (1,2,3) -> enabled
        private com.engiunity.modules.speaking.enums.QuestionsSource questionsSource; // AI_GENERATED or MANUAL
        
        // Topic configuration (primarily for AI generation, but can be metadata for manual)
        private String name;
        private String part1Topic;
        private String part1Subtopic;
        private String part2And3Topic; // Shared for Part 2 & 3
        private String part2And3Subtopic;

        // Session-wide metadata
        private SessionMetadata metadata;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SessionMetadata {
        private String source; // e.g., "Cambridge 17", "AI Generated"
        private Difficulty difficulty;
        private String notes;

        @JsonIgnore
        private String clonedFrom; // Reference to original session ID
    }

    /**
     * Dynamic state of the user's progress through the simulation
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SimulationJourney {
        @Builder.Default
        private Integer currentPart = 1; // Current part being worked on (1, 2, or 3)
        
        @Builder.Default
        private SessionStatus overallStatus = SessionStatus.IN_PROGRESS;
        
        @Builder.Default
        private PartStates partStates = new PartStates();

        @Data
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        public static class PartStates {
            @Builder.Default
            private PartState part1 = new PartState();
            
            @Builder.Default
            private PartState part2 = new PartState();
            
            @Builder.Default
            private PartState part3 = new PartState();
        }

        @Data
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        public static class PartState {
            @Builder.Default
            private PartStatus status = PartStatus.PENDING;
            private Long startedAt;
            private Long submittedAt;
            private Long gradedAt;
        }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class GradingSummary {
        private Double overallBand;
        private String strongestCriterion;
        private String weakestCriterion;
        @Builder.Default
        private List<String> improvementPriorities = new ArrayList<>();
    }

    /**
     * Container for all test content: questions, user responses, and AI grading
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SimulationContent {
        @Builder.Default
        private Part1Content part1 = new Part1Content();
        
        @Builder.Default
        private Part2Content part2 = new Part2Content();
        
        @Builder.Default
        private Part3Content part3 = new Part3Content();

        @Data
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        public static class Part1Content {
            @Builder.Default
            private List<Question> questions = new ArrayList<>();
            
            @Builder.Default
            private List<Response> responses = new ArrayList<>();
            
            @Builder.Default
            private List<SuggestedVersion> suggestionHistory = new ArrayList<>();
            
            private PartGrading grading;
        }

        @Data
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        public static class Part2Content {
            private CueCard cueCard;
            private String preparationNotes; // User's notes during 1-minute prep
            private String mainResponse; // User's main answer
            private Integer wordCount;

            @Builder.Default
            private List<SuggestedVersion> suggestionHistory = new ArrayList<>();

            private PartGrading grading;
        }

        @Data
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        public static class Part3Content {
            @Builder.Default
            private List<Question> questions = new ArrayList<>();
            
            @Builder.Default
            private List<Response> responses = new ArrayList<>();
            
            @Builder.Default
            private List<SuggestedVersion> suggestionHistory = new ArrayList<>();
            
            private PartGrading grading;
        }

        /**
         * Question for Part 1 or Part 3
         */
        @Data
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        public static class Question {
            private String id;
            private String questionText;
        }


        /**
         * Cue card for Part 2 (Long Turn)
         */
        @Data
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        public static class CueCard {
            @Builder.Default
            private List<String> bulletPoints = new ArrayList<>();
            private String instructions; // "You should say:"
            private Integer preparationTimeSeconds; // Usually 60
        }

        /**
         * User's response to a question (Part 1 or Part 3)
         */
        @Data
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        public static class Response {
            private String questionId;
            private String responseText;
            private Integer wordCount;
            private Long submittedAt;
        }

        /**
         * AI grading results for a part
         */
        @Data
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        public static class PartGrading {
            private Double overallBand; // 0-9 scale
            
            private CriteriaScores criteria;
            private VietnameseDetection vietnameseDetection;
            
            private String generalFeedback;
            private Long gradedAt;
        }

        @Data
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        public static class CriteriaScores {
            private CriterionScore fluencyCoherence;
            private CriterionScore lexicalResource;
            private CriterionScore grammar;
            // Note: Pronunciation is bypassed in text mode
        }

        @Data
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        public static class CriterionScore {
            private Double score; // 0-9
            private String feedback;
            @Builder.Default
            private List<String> strengths = new ArrayList<>();
            @Builder.Default
            private List<String> improvements = new ArrayList<>();
        }

        @Data
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        public static class VietnameseDetection {
            @Builder.Default
            private List<String> vietnameseWords = new ArrayList<>();
            private Integer vietnameseWordCount;
            private Integer totalWords;
            private Double penaltyApplied; // Band score reduction
            private String feedback;
        }

        /**
         * A set of suggested example responses generated by AI for a part.
         * Sharing a common band score and generation context.
         */
        @Data
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        public static class SuggestedVersion {
            private Double bandScore; // Shared band score for this version
            private Double targetBandIncrement; // The increment used for generation
            private String type; // CREATE or REFINE
            private Long generatedAt;
            
            @Builder.Default
            private List<SuggestedResponseItem> responses = new ArrayList<>();
        }

        /**
         * Individual response item within a suggestion set.
         */
        @Data
        @Builder
        @NoArgsConstructor
        @AllArgsConstructor
        public static class SuggestedResponseItem {
            private String questionId; // Null for Part 2
            private String content; // The actual response text
            @Builder.Default
            private List<String> explanation = new ArrayList<>();
        }
    }
}
