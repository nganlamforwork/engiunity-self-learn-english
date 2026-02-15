package com.engiunity.modules.speaking.dtos;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Request DTO for submitting responses for a specific part.
 * Supports different structures for Part 1/3 (Q&A) and Part 2 (Cue Card).
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SubmitPartRequest {
    private Integer partNumber; // 1, 2, or 3
    
    // For Part 1 and Part 3 (multiple Q&A)
    private List<QuestionResponse> responses;
    
    // For Part 2 (Cue Card with preparation notes)
    private Part2Response part2Response;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class QuestionResponse {
        private String questionId;
        private String responseText;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Part2Response {
        private String preparationNotes; // Private notes, not graded
        private String mainResponse; // Main answer to cue card
    }
}
