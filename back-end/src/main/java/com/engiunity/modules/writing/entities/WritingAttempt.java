package com.engiunity.modules.writing.entities;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Records a user's attempt at a writing task.
 * Tracks the lifecycle from start to submission and grading.
 */
@Document(collection = "writing_attempts")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WritingAttempt {

    @Id
    private String id;

    @Indexed
    private String taskId;

    @Indexed
    private Long userId;

    /** Current state of the attempt. */
    @Indexed
    private WritingAttemptStatus status;

    /** Mode used for this practice. */
    private WritingPracticeMode practiceMode;

    /** The actual content written by the user. */
    private String content;

    // Timeline
    private Long createdAt;
    private Long startedAt;
    private Long submittedAt;
    private Long abandonedAt;
    private Long gradingAt;

    /** Actual time spent on the attempt in seconds (excluding pauses). */
    private Integer timeSpentSeconds;

    /** Results from AI grading. */
    private Double overallBand;

    private GradingContent gradingContent;

    /** List of AI generated example responses for this attempt. */
    private List<ExampleResponse> exampleResponses;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class GradingContent {
        private Double overallBand;
        private String generalAssessment;
        private Map<String, CriterionGrade> criteria;
        private List<SegmentFeedback> segmentFeedback;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CriterionGrade {
        private Double score;
        private List<String> feedback; // Bullet points
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SegmentFeedback {
        private String span;
        private String criterion; // e.g., GRAMMAR, LEXICAL_RESOURCE, COHERENCE, TASK_ACHIEVEMENT
        private String category; // e.g., ERROR, SUGGESTION, POSITIVE
        private String message;
        private String suggestion;
        private String sampleSentence;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ExampleResponse {
        private String content;
        private Long generatedAt;
    }

    /** Call before first persist: set id, status, createdAt. */
    public void onBeforeCreate() {
        if (id == null) {
            id = UUID.randomUUID().toString();
        }
        if (status == null) {
            status = WritingAttemptStatus.NOT_STARTED;
        }
        if (createdAt == null) {
            createdAt = System.currentTimeMillis();
        }
    }
}
