package com.engiunity.modules.writing.dtos;

import com.engiunity.modules.writing.entities.WritingAttempt;
import com.engiunity.modules.writing.entities.WritingAttemptStatus;
import com.engiunity.modules.writing.entities.WritingPracticeMode;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WritingAttemptSummary {
    private String id;
    private String taskId;
    private WritingAttemptStatus status;
    private WritingPracticeMode practiceMode;
    private Long createdAt;
    private Long startedAt;
    private Long submittedAt;
    private Long abandonedAt;
    private Long gradingAt;
    private Integer timeSpentSeconds;
    private GradingSummary gradingContent;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class GradingSummary {
        private Double overallBand;
    }

    public static WritingAttemptSummary fromEntity(WritingAttempt attempt) {
        if (attempt == null) return null;

        GradingSummary gradingSummary = null;
        if (attempt.getGradingContent() != null) {
            gradingSummary = GradingSummary.builder()
                    .overallBand(attempt.getGradingContent().getOverallBand())
                    .build();
        }

        return WritingAttemptSummary.builder()
                .id(attempt.getId())
                .taskId(attempt.getTaskId())
                .status(attempt.getStatus())
                .practiceMode(attempt.getPracticeMode())
                .createdAt(attempt.getCreatedAt())
                .startedAt(attempt.getStartedAt())
                .submittedAt(attempt.getSubmittedAt())
                .abandonedAt(attempt.getAbandonedAt())
                .gradingAt(attempt.getGradingAt())
                .timeSpentSeconds(attempt.getTimeSpentSeconds())
                .gradingContent(gradingSummary)
                .build();
    }
}
