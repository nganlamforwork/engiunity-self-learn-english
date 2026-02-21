package com.engiunity.modules.writing.dtos;

import com.engiunity.modules.writing.entities.WritingAttempt;
import com.engiunity.modules.writing.entities.WritingAttemptStatus;
import com.engiunity.modules.writing.entities.WritingPracticeMode;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WritingAttemptResponse {
    private String id;
    private String taskId;
    private Long userId;
    private WritingAttemptStatus status;
    private WritingPracticeMode practiceMode;
    private String content;
    private Long createdAt;
    private Long startedAt;
    private Long submittedAt;
    private Long abandonedAt;
    private Long gradingAt;
    private Integer timeSpentSeconds;
    private GradingContent gradingContent;
    private List<ExampleResponse> exampleResponses;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class GradingContent {
        private Double overallBand;
        private String generalAssessment;
        private Map<String, CriterionGrade> criteria;
        private List<SegmentFeedback> segmentFeedback;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CriterionGrade {
        private Double score;
        private List<String> feedback;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SegmentFeedback {
        private String span;
        private String criterion;
        private String category;
        private String message;
        private String suggestion;
        private String sampleSentence;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ExampleResponse {
        private String content;
        private Long generatedAt;
    }

    public static WritingAttemptResponse fromEntity(WritingAttempt attempt, boolean full) {
        if (attempt == null) return null;

        WritingAttemptResponse response = WritingAttemptResponse.builder()
                .id(attempt.getId())
                .taskId(attempt.getTaskId())
                .userId(attempt.getUserId())
                .status(attempt.getStatus())
                .practiceMode(attempt.getPracticeMode())
                .content(full ? attempt.getContent() : null)
                .createdAt(attempt.getCreatedAt())
                .startedAt(attempt.getStartedAt())
                .submittedAt(attempt.getSubmittedAt())
                .abandonedAt(attempt.getAbandonedAt())
                .gradingAt(attempt.getGradingAt())
                .timeSpentSeconds(attempt.getTimeSpentSeconds())
                .build();

        if (attempt.getGradingContent() != null) {
            if (full) {
                response.setGradingContent(GradingContent.builder()
                        .overallBand(attempt.getGradingContent().getOverallBand())
                        .generalAssessment(attempt.getGradingContent().getGeneralAssessment())
                        .criteria(attempt.getGradingContent().getCriteria() != null ? 
                                attempt.getGradingContent().getCriteria().entrySet().stream().collect(Collectors.toMap(
                                        Map.Entry::getKey,
                                        e -> CriterionGrade.builder()
                                                .score(e.getValue().getScore())
                                                .feedback(e.getValue().getFeedback())
                                                .build()
                                )) : null)
                        .segmentFeedback(attempt.getGradingContent().getSegmentFeedback() != null ?
                                attempt.getGradingContent().getSegmentFeedback().stream().map(f -> SegmentFeedback.builder()
                                        .span(f.getSpan())
                                        .criterion(f.getCriterion())
                                        .category(f.getCategory())
                                        .message(f.getMessage())
                                        .suggestion(f.getSuggestion())
                                        .sampleSentence(f.getSampleSentence())
                                        .build()).collect(Collectors.toList()) : null)
                        .build());
            } else {
                // List optimization: only return score
                response.setGradingContent(GradingContent.builder()
                        .overallBand(attempt.getGradingContent().getOverallBand())
                        .build());
            }
        }

        if (full && attempt.getExampleResponses() != null) {
            response.setExampleResponses(attempt.getExampleResponses().stream().map(e -> ExampleResponse.builder()
                    .content(e.getContent())
                    .generatedAt(e.getGeneratedAt())
                    .build()).collect(Collectors.toList()));
        }

        return response;
    }
}
