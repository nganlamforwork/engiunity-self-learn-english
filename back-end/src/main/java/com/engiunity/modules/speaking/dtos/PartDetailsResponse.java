package com.engiunity.modules.speaking.dtos;

import com.engiunity.modules.speaking.entities.SpeakingSimulationSession.*;
import com.engiunity.modules.speaking.enums.PartStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Response DTO containing details for a specific part.
 * Includes questions, current responses, and grading (if available).
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PartDetailsResponse {
    private Integer partNumber;
    private PartStatus status;
    
    // For Part 1 and Part 3
    private List<SimulationContent.Question> questions;
    
    // For Part 2
    private SimulationContent.CueCard cueCard;
    
    // Current responses (if any)
    private List<SimulationContent.Response> currentResponses; // Part 1 & 3
    private String preparationNotes; // Part 2
    private String mainResponse; // Part 2
    private Integer wordCount; // Part 2
    
    // Grading results (null if not graded yet)
    private SimulationContent.PartGrading grading;

    // AI Suggested Responses
    private List<SimulationContent.SuggestedVersion> suggestionHistory;
}
