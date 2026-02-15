package com.engiunity.modules.speaking.dtos;

import com.engiunity.modules.speaking.enums.GradingMode;
import com.engiunity.modules.speaking.enums.QuestionsSource;
import com.engiunity.modules.speaking.entities.SpeakingSimulationSession;
import com.engiunity.modules.speaking.entities.SpeakingSimulationSession.SimulationContent;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

/**
 * Request DTO for creating a new speaking simulation session.
 * Unified structure for both AI-generated and manual inputs.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateSimulationSessionRequest {
    
    private GradingMode gradingMode; // PER_PART or FINAL
    private Map<Integer, Boolean> selectedParts; // Part number (1,2,3) -> enabled
    private QuestionsSource questionsSource; // AI_GENERATED or MANUAL
    
    /**
     * Unified content structure. 
     * For AI_GENERATED: May contain topics (in metadata or specific fields).
     * For MANUAL: Contains full questions, cue cards, etc.
     */
    private SimulationContent content;

    private String name;
    
    // AI configuration can still reside here if we want to keep it simple for the user input
    private String part1Topic;
    private String part1Subtopic;
    private String part2And3Topic;
    private String part2And3Subtopic;

    // Session-wide metadata
    private SpeakingSimulationSession.SessionMetadata metadata;
}
