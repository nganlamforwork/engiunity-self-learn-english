package com.engiunity.modules.speaking.dtos;

import com.engiunity.modules.speaking.entities.SpeakingSimulationSession;
import com.engiunity.modules.speaking.enums.GradingMode;
import com.engiunity.modules.speaking.enums.PartStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Response DTO for session summary with all parts grading
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SessionSummaryResponse {
    private String id;
    private GradingMode gradingMode;
    
    private PartSummary part1;
    private PartSummary part2;
    private PartSummary part3;
    
    private SpeakingSimulationSession.GradingSummary gradingSummary;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PartSummary {
        private Integer partNumber;
        private PartStatus status;
        private SpeakingSimulationSession.SimulationContent.PartGrading grading;
        private List<SpeakingSimulationSession.SimulationContent.SuggestedVersion> suggestionHistory;
    }
}
