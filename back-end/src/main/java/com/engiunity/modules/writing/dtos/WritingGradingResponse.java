package com.engiunity.modules.writing.dtos;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

/**
 * DTO for the AI's response when grading a writing attempt.
 * Matches the JSON structure defined in grading_v1.txt.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WritingGradingResponse {
    
    private Map<String, CriterionGrade> criteria;
    private List<SegmentFeedback> segmentFeedback;
    private String generalAssessment;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CriterionGrade {
        private Double score;
        private List<String> feedback;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SegmentFeedback {
        private String span;
        private String criterion;
        private String category;
        private String message;
        private String suggestion;
        private String sampleSentence;
    }
}
